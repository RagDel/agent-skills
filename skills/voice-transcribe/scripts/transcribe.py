"""Offline local Whisper runner. No installation, download, or audio upload."""
import argparse
import fnmatch
import hashlib
import json
import os
import re
import subprocess
import sys
import time
from dataclasses import asdict
from pathlib import Path

DEFAULT_CONFIG = Path.home() / '.config' / 'voice-transcribe' / 'runtime.json'


def natural_key(path):
    return tuple(int(part) if index % 2 else part.casefold()
                 for index, part in enumerate(re.split(r'(\d+)', path.name)))


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


SUPPORTED = {'.wav', '.m4a'}


def decode_audio(path):
    import wave
    import numpy as np
    if path.suffix.casefold() == '.wav':
        try:
            with wave.open(str(path), 'rb') as wav:
                if (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) == (16000, 1, 2):
                    return np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2').astype(np.float32) / 32768.0
        except (wave.Error, EOFError):
            pass
    import av
    resampler = av.AudioResampler(format='s16', layout='mono', rate=16000)
    arrays = []
    with av.open(str(path), mode='r') as container:
        if not container.streams.audio:
            raise ValueError('No audio stream found')
        for frame in container.decode(audio=0):
            for converted in resampler.resample(frame):
                arrays.append(converted.to_ndarray().reshape(-1))
        for converted in resampler.resample(None):
            arrays.append(converted.to_ndarray().reshape(-1))
    if not arrays:
        return np.empty(0, dtype=np.float32)
    return np.concatenate(arrays).astype(np.float32) / 32768.0


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    config_file = Path(os.environ.get('VOICE_TRANSCRIBE_CONFIG', DEFAULT_CONFIG)).expanduser()
    if not config_file.is_absolute():
        raise SystemExit('VOICE_TRANSCRIBE_CONFIG must be an absolute path.')
    if not config_file.is_file():
        raise SystemExit(f'Missing runtime configuration at {config_file}. See the setup in SKILL.md.')
    try:
        config = json.loads(config_file.read_text(encoding='utf-8-sig'))
        runtime_python = Path(config['python']).expanduser()
        model_path = Path(config['model']).expanduser()
        for key in ('model_name', 'device', 'compute_type'):
            if not isinstance(config[key], str) or not config[key].strip():
                raise ValueError(f'Provide a nonempty string for {key}')
        if type(config['cpu_threads']) is not int or config['cpu_threads'] < 1:
            raise ValueError('Provide a positive integer for cpu_threads')
    except (OSError, KeyError, TypeError, ValueError) as exc:
        raise SystemExit(f'Invalid runtime configuration in {config_file}: {exc}') from exc
    if not runtime_python.is_absolute() or not model_path.is_absolute():
        raise SystemExit('Use absolute paths to Python and the model in runtime.json.')
    if not runtime_python.is_file() or not (model_path / 'model.bin').is_file():
        raise SystemExit('Configured local Whisper runtime/model is missing. No download or installation attempted.')
    # A virtual environment can symlink its interpreter to the system Python.
    if Path(sys.executable) != runtime_python:
        if os.environ.get('_VOICE_TRANSCRIBE_RELAUNCHED'):
            raise SystemExit('Set python to the runtime interpreter reported by sys.executable.')
        os.environ['_VOICE_TRANSCRIBE_RELAUNCHED'] = '1'
        raise SystemExit(subprocess.call([str(runtime_python), str(Path(__file__).resolve()), *sys.argv[1:]]))
    os.environ['HF_HUB_OFFLINE'] = '1'
    os.environ['HF_HUB_DISABLE_TELEMETRY'] = '1'
    from faster_whisper import WhisperModel
    from importlib.metadata import version

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--source', nargs='+', help='Readable WAV or M4A files or folders; direct children only.')
    parser.add_argument('--pattern', default='*', help='Filename filter for folders. Use *.wav or *.m4a for one format.')
    parser.add_argument('--output', type=Path, help='Task-local intermediate JSON folder.')
    parser.add_argument('--limit', type=int, help='First N recordings, usually 1 for a first-file test.')
    parser.add_argument('--language', default='el')
    parser.add_argument('--clip', nargs=2, type=float, metavar=('START', 'END'))
    parser.add_argument('--no-vad', action='store_true')
    parser.add_argument('--beam-size', type=int, default=5)
    args = parser.parse_args()
    if args.check:
        print(json.dumps({'ready': True, 'python': str(runtime_python), 'model': str(model_path),
                          'faster_whisper': version('faster-whisper'),
                          'ctranslate2': version('ctranslate2'), 'offline': True}))
        return
    if not args.source or not args.output:
        parser.error('--source and --output are required for transcription.')
    if args.limit is not None and args.limit < 1:
        parser.error('--limit must be positive.')
    if args.beam_size < 1:
        parser.error('--beam-size must be positive.')
    files = []
    for supplied in args.source:
        source = Path(supplied).resolve()
        if source.is_dir():
            files.extend(path.resolve() for path in source.iterdir()
                         if path.suffix.casefold() in SUPPORTED
                         and fnmatch.fnmatchcase(path.name.casefold(), args.pattern.casefold())
                         and not path.is_symlink() and path.is_file())
        elif source.is_file() and source.suffix.casefold() in SUPPORTED:
            files.append(source)
        else:
            parser.error(f'No readable WAV or M4A file/folder at {source}')
    files = sorted(dict.fromkeys(files), key=lambda p: (natural_key(p), str(p).casefold()))
    if not files:
        parser.error('No selected WAV or M4A recordings found.')
    if args.clip and len(files) != 1:
        parser.error('--clip requires exactly one recording.')
    if args.clip and not 0 <= args.clip[0] < args.clip[1]:
        parser.error('--clip must satisfy 0 <= START < END.')
    if args.limit:
        files = files[:args.limit]
    args.output.mkdir(parents=True, exist_ok=True)
    settings = {'language': args.language, 'beam_size': args.beam_size, 'temperature': 0,
                'word_timestamps': True, 'condition_on_previous_text': False,
                'vad_filter': not args.no_vad, 'clip': args.clip,
                'vad_parameters': {'min_silence_duration_ms': 2000, 'speech_pad_ms': 400}}
    model = None
    manifest = []
    for index, source in enumerate(files, 1):
        original_hash = digest(source)
        slug = re.sub(r'[<>:"/\\|?*\x00-\x1f]', '_', source.stem)
        destination = args.output / f'{index:03d}_{slug}.json'
        if destination.exists():
            cached = json.loads(destination.read_text(encoding='utf-8'))
            if (cached.get('source_sha256') != original_hash or cached.get('settings') != settings
                    or cached.get('source_path') != str(source) or cached.get('model') != config['model_name']):
                raise SystemExit(f'Existing result does not match current input/settings: {destination}. Use a new output folder.')
            print(f'Reusing {source.name}: {destination.name}', flush=True)
            manifest.append({'filename': source.name, 'source_path': str(source),
                             'source_sha256': original_hash, 'result': destination.name, 'reused': True})
            continue
        try:
            audio = decode_audio(source)
        except (ValueError, EOFError, OSError) as exc:
            raise SystemExit(f'Cannot decode {source.name}: {exc}') from exc
        source_duration = len(audio) / 16000
        if not len(audio):
            raise SystemExit(f'Empty audio: {source.name}; no transcription attempted.')
        offset = 0
        if args.clip:
            offset, end = args.clip
            if end > source_duration + 0.001:
                raise SystemExit(f'Clip exceeds {source.name} duration ({source_duration:.3f}s).')
            audio = audio[int(offset * 16000):int(end * 16000)]
        if model is None:
            print('Loading the configured Whisper model offline.', flush=True)
            model = WhisperModel(str(model_path), device=config['device'],
                                 compute_type=config['compute_type'],
                                 cpu_threads=config['cpu_threads'], local_files_only=True)
        print(f'Processing {index}/{len(files)}: {source.name}', flush=True)
        started = time.monotonic()
        segments, info = model.transcribe(
            audio, language=args.language, task='transcribe', beam_size=args.beam_size,
            temperature=0, word_timestamps=True, condition_on_previous_text=False,
            vad_filter=not args.no_vad, vad_parameters=settings['vad_parameters'])
        collected = []
        for segment in segments:
            data = asdict(segment)
            for key in ('start', 'end'):
                data[key] += offset
            for word in data.get('words') or []:
                word['start'] += offset
                word['end'] += offset
            collected.append(data)
            print(f'[{data["start"]:.2f}-{data["end"]:.2f}] {data["text"].strip()}', flush=True)
        if digest(source) != original_hash:
            raise RuntimeError(f'Source changed during processing: {source.name}')
        payload = {'filename': source.name, 'source_path': str(source),
                   'source_sha256': original_hash, 'source_unchanged': True,
                   'source_duration_seconds': source_duration, 'duration_after_vad': info.duration_after_vad,
                   'model': config['model_name'], 'engine': 'faster-whisper', 'offline': True,
                   'language_setting': args.language, 'settings': settings,
                   'elapsed_seconds': time.monotonic() - started,
                   'text': ' '.join(s['text'].strip() for s in collected), 'segments': collected,
                   'review_candidates': [w for s in collected for w in (s.get('words') or [])
                                         if w['probability'] < 0.6],
                   'segment_review_candidates': [s['id'] for s in collected
                                                 if s['avg_logprob'] < -1 or s['compression_ratio'] > 2.4]}
        destination.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
        manifest.append({'filename': source.name, 'source_path': str(source),
                         'source_sha256': original_hash, 'result': destination.name, 'reused': False})
    for entry in manifest:
        if digest(Path(entry['source_path'])) != entry['source_sha256']:
            raise RuntimeError(f'Final source check failed: {entry["filename"]}')
    (args.output / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'Completed {len(manifest)} recording(s); original hashes verified unchanged.', flush=True)


if __name__ == '__main__':
    main()
