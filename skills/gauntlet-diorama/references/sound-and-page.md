# Brief for the builder of sound, music and page

Your files: `app/audio/`, `app/page/`, `app/index.html` (only the look of `#veil`; keep the scripts, the import map, the icon link and the element ids as they are, because the packer looks for them) and `audio-src/`. The kit's versions work and are neutral. Change what this image needs.

## Sound

All of it is made with code, by you. Only if your brief names `earshot.md`, read that first: sounds of real things then come from earshot. `audio-src/dsp.py` has the tools (filters, circular buffers, room, loudness). `audio-src/build.py` says which files you write, makes the MP3 files and `app/audio/bank.js`, and gives every loop an exact seam. `app/audio/cues.js` sets levels and rules.

- **Background:** only what belongs in this image, such as its weather, water, machines or animals. Two to four loops of 20 to 40 seconds with different lengths, so the mix never repeats exactly. `near(ctx)` in `BEDS` ties a loop to a place.
- **Events:** search the app for `events.emit(`. Give every event that would make a sound in real life one, triggered by that event alone. At least 3 takes for repeated sounds, small changes of pitch and level, few at the same time. What a touch sets off always sounds. List the other events you leave silent, and why.
- **Music:** your choice, original, from the mood of this image: its own instruments, scale, tempo and form, at least 90 seconds, real phrases, seamless. It stays at least 6 dB behind the background. If no music fits better, leave `music.py` out and say why; the page then hides that button.
- **Levels:** about -24 to -20 LUFS in normal playback, peak below -1 dB. The mixer has a limiter; do not lean on it.
- Sound starts with the first click, tap or key, pauses with the hidden tab, and never delays the first picture. Keep `state()`, `meter()`, `has`, `inside`, `setLevel`, `setMusic`, `setSounds` and `awake`: the page and the tests use them. The levels above hold with both sliders at 70 %, although the SFX start at 35 % on the first visit, half of the music; the peak limit also holds with both at the top.
- Audio files together stay under 6 MB.

Test: `node tools/audio-test.mjs chrome`, then `msedge`. Nobody can listen, so say what was measured and what the user must judge.

## Page

The scene fills the window; the interface almost disappears.

- Redraw `icons.js` and `page.css` in the image's own style: small, quiet buttons for music and SFX with a clear "off" state, the volume slider over each of them, one back to the first view that shows only when the view has changed, one with a question mark that shows the controls (touch screens only), and one that plays the film (only if `app/film.js` holds one). Take line, colour and a fitting system font from the image. No web fonts, no labels in capitals.
- Draw the five mouse cursors of the desktop version in `cursors.js`, in the image's style and with a motif from it: idle, point (something answers to a click), turn, pan and zoom. The pixel that points must be obvious, and what each one does must be clear at 32 x 32, the largest size that is safe. Give each a light and a dark line. Look at the picture `<browser>-cursors.png` of the page test: they must be clear on light, on dark and on the scene.
- Redraw the sheet with all controls, the choice of the frame rate and the switch for the line with fps and quality (key C, `keys.js`, `status.js`) in the same lines as the icons, and in an open world the two thumb pads (`pads.js`). Choose `--mark` and `--mark-core` in `page.css`, the line that key V, while held, draws around everything that can be clicked, so that it stands out from this scene. These marks also show what is left to discover: each has one colour until the visitor has touched its thing, and a clearly different one from then on. The colours, the look of the marks and how they appear and change are yours, to suit this world. Otherwise change their look, not what they do.
- The buttons stay readable on every background the camera can show, at least 44 px to touch, with visible keyboard focus.
- A click on one of the two sound buttons switches it off and back, and shows its own upright slider; so does the mouse over it. The slider hides itself about 3 seconds after the last use, but not while it is held, under the mouse or has the keyboard focus. At 0 the button shows "off". You may change the look and shape, not this behaviour.
- Keep: the camera controls (left button or one finger turns, right button or two fingers pan, wheel, pinch or middle button zooms), the short hint that names turning, moving, zooming, touching and key C until the first action, keys M, S (N in an open world), R, V, C, P, Q, E, arrows, + and -, the empty screen while the film plays, `?ui=0`, reduced motion, safe areas on phones, and that both sliders are remembered.
- The loading picture shows the logo. The orchestrator makes the logo; do not edit `app/logo.svg`.

Test: `node tools/page-test.mjs chrome --pics=<scratch folder>`, then look at the pictures, also the phone sizes, the open sliders, the sheet of controls and the marked things.
