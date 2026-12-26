# Sound-effects authoring and audition

For a standalone file, establish the requested sound character, duration, loop behavior, and delivery format. Use available references without requiring engine access. For playback/event integration, continue with [integration.md](integration.md).

## Define the requested sound

For a standalone coin sound, author/export the requested file, retain synthesis parameters or editable source, and provide audition evidence. Choose sources consistent with the user's existing tool, cost, and licensing constraints.

For a bank or integration, build a small event inventory for the requested feature. Record event ID, gameplay meaning, material, animation/contact anchor, source position, approximate duration, priority, and expected repetition. Separate a sword's swing from its hit, an explosion from the debris tail, and a button focus change from acceptance. Give every audible layer a reason to exist.

Use the intended camera and game pace when known to choose a sound direction. A top-down crowd needs different transient density from a first-person duel. Pixel graphics can use synthetic, recorded, or hybrid audio; visual resolution does not determine the soundtrack. Reuse accepted takes and existing routing before expanding the bank.

## Source and authoring choices

| Route | Good starting use | What to retain |
| --- | --- | --- |
| jsfxr procedural synthesis | Coins, jumps, short menu blips, retro impacts | Parameter definition, tool version, chosen WAV export |
| Recording or existing library | Material-specific foley and believable movement | Original recording/library identity and usage permission |
| Audacity or existing DAW | Trims, layers, envelopes, fades, loop editing | Editable project and untouched input |
| Verified text-to-SFX provider | Complex imagined machinery, creature textures, unusual ambience | Prompt, actual model/schema, job/asset ID if exposed, settings, delivered format |

[jsfxr's maintainer repository](https://github.com/chr15m/jsfxr) documents a JavaScript library, preset generation, and serialized sound parameters. Its [browser editor](https://sfxr.me/) is a practical lightweight audition route. Save the chosen parameters rather than relying on the name of a random preset to recreate a take. Procedural variation should be bounded after audition so a rare random output does not become harsh or misleading.

[Audacity](https://www.audacityteam.org/) is an optional audio editor, not a mandatory new dependency. Use whichever capable editor is already part of the project. An FFmpeg-based trim can be appropriate when its boundaries are known, but waveform checks cannot replace listening.

[ElevenLabs documents text-to-sound-effects generation](https://elevenlabs.io/docs/overview/capabilities/sound-effects), including duration and looping controls. That establishes an available service capability, not an installed connector or a recommendation to purchase it. Before a requested generation, inspect the current API/tool schema, account access, relevant cost, and delivered file format. Use current endpoint/model information. Keep the smallest meaningful audition batch and recover an uncertain submission before creating another one.

## Preserve sources and judge takes

Use stable IDs such as `ui_accept_b03` and distinguish candidate, accepted, integrated, and mix-reviewed. A take marked “interesting” is not automatically approved. Keep a source master, any audition edits, and the engine export separately; avoid silently normalizing or overwriting an accepted original.

For a bank or reusable pipeline, a useful manifest has: take ID, source path/hash, origin, permission or license record, edit recipe, sample rate/channels, duration, runtime path, import profile, event mappings, review state, and notes. Store only data available from the source. Mark unknown provenance explicitly so a placeholder does not silently become a shipped asset.

Inspect starts and tails for accidental silence, clipped transients, DC/click problems where measurable, truncation, and unwanted background. Check loops across multiple joins. Listen at a comfortable level in isolation, and against the actual mix when that is available and relevant. A louder audition often wins an unfair comparison, so compare with sensible level matching while keeping originals intact. Choose a runtime format based on asset length, memory, decode cost, and target platform; converting MP3 to WAV does not recover lost information.

## Authoring delivery

Deliver the requested files, editable sources or synthesis parameters, provenance, and audition status. A single edit needs only enough notes to explain the change; a bank benefits from stable take IDs and mappings. Do not infer user acceptance from a generated or technically valid file. Distinguish checks that were listened to from programmatic inspection. If audition is unavailable, provide a usable playback artifact and state that limitation.

## Source adaptation

Reworked from [game-audio-workflow at the pinned source commit](https://github.com/witnesstodark/mr-mak-workspace/blob/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/game-audio-workflow/SKILL.md). Procedural choices, engine-specific constraints, accessibility, and the narrower sound-effects trigger are additions. Full music composition and identity-based voice generation are outside this skill.
