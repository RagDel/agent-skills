---
name: gauntlet-diorama
description: Turns one pasted image into a finished, interactive 3D diorama or open world for the browser, with sound, music, a logo, one offline HTML file and a desktop shortcut, built and judged with the Gauntlet Loop. Start it with /gauntlet-diorama in Claude Code or $gauntlet-diorama in Codex, and an image. A run takes hours and starts many subagents.
argument-hint: "[quick] [drive] [world] [cinematic] [go] + image + your own words"
disable-model-invocation: true
---

# Gauntlet Diorama

The user (**U**) pastes one image, answers one question and leaves. You are **O**, the orchestrator. Build an interactive 3D diorama of that image with Three.js, and finish it without help.

`<this-skill>` below is the folder that holds this file. U's keywords and wishes stand in the message that started the skill, beside the image. At the end are short sections for Claude and for Codex: read yours now.

## 0. Keywords, and one question

| Keyword | What U gets |
|---|---|
| `quick` | at most 1 critic round per criterion instead of 3: faster |
| `drive` | also `<Name> - Drive.html`, made to open inside Google Drive's preview; the scene stays the same |
| `world` | an open world to fly through instead of a diorama seen from outside: once the run starts, before step 1.1, read `<this-skill>/references/world.md` |
| `cinematic` | a camera flight through the finished scene, started with a play button: read `<this-skill>/references/cinematic.md` before you make it |
| `go` | start at once, without the question |

A keyword counts where it stands as a switch, not inside a sentence such as "let the car drive". All other words are wishes, and wishes win over this skill.

**Unless U wrote `go`, your first message is only this question, in U's language. Then stop and wait, before any tool call:**

> **Before I start: do you want any of these? Reply with the words, or just `go`.**
>
> one line in plain words for each of `quick`, `drive`, `world` and `cinematic` that is not on yet
>
> Already on: the ones U has used, if any. You can also add wishes in your own words.
> The run takes hours, and every permission question stops it until you answer. If you want to leave, switch now to a mode that asks less.

- If the image is missing, ask for it in the same message. After `go` too: then wait for it.
- After `go`, your first message is two lines: what is on, and that the run takes hours and every permission question stops it, so U can switch now to a mode that asks less. With the image there, go on at once.
- If U wants to travel through the scene themself, or wants no base or edges with surroundings in every direction, put `world` under "Already on", say why in half a sentence, and that "no world" keeps a diorama. With `go`, just choose it and say so. In all other cases it is a diorama, also when the word "world" or a figure that travels appears in a wish.
- Any answer starts the run. Its keywords and wishes add to those of the first message. Then ask nothing more, except for an image that is still missing.

## Rules

- **The image decides everything**: objects, environment, mood and art style. Skills, earlier projects and this kit never do. Take nothing from other dioramas on this PC.
- **Three.js only.** Make every model in code. One exception: if the main figure is a realistic person or animal, its builder may model that figure in Blender. Stylised figures, and everything else in the scene, stay in code. A wish from U about Blender wins. Decide this when you look at the image, and note it in the ledger.
- **Ask nothing** after the question above. U has waived every approval checkpoint of every skill used here. Where the image doesn't show something, such as the back of a figure, choose what fits it best and note the choice for the report.
- If a tool or method fails, try another. Stop only if you cannot continue at all.
- You may install only what `setup.mjs` installs (npm: three, playwright-core; Python: pillow, numpy, imageio_ffmpeg), inside the new folder. No other downloads, no paid services or credits, no publishing, no git.

## 1. Set up

1. **Look at the image** closely and name the diorama after its subject: 2 to 4 plain English words, such as "The Lantern Hermit". Not a file name, not "Diorama".
2. **Make the project.** The message usually names the image's file.
   `node "<this-skill>/scripts/setup.mjs" --name="<Name>" --image="<path>"`, with `--drive`, `--world` and `--cinematic` at the end for the keywords that are on.
   Allow it 10 minutes. It makes a new folder in the current one, never touches an existing one, and prints the paths of the project, the skills, Python, Blender and the browsers. Look at `reference/image.png` to be sure that it is U's image.
3. **Read** the gauntlet-loop SKILL.md at the printed path and follow it, with the settings below. Setup prints that path, those of the other skills and that of the critic's text. You and the builders read each skill in that list by its path, never by starting it, so it also works when it is switched off. Where the loop asks for the critic's text, use the printed path; a missing critic agent is no reason to stop. If a skill is MISSING, go on without it, install nothing, and pass on at the end what setup says about where to get it.

Settings for the loop:

- U's request for this skill is also the request for the loop's helpers.
- The bar is `gauntlet/run/bar/bar.png`. Offer no other. The run folder is `gauntlet/run/`. Put the full path of this file at the top of the ledger beside the other one, with the keywords that are on, U's wishes and the reference files of `world` and `cinematic`. Re-read all of them after a restart or compaction.
- Cap: 3 rounds per criterion, 1 with `quick`. Show U the pieces and criteria, then start at once.
- No strict blindness: an image and a 3D scene can look different. Keep such verdicts, marked "not blind".
- Critics cannot hear, and see only stills. Sound, motion, speed and controls get direct tests.

## 2. Pieces and criteria

Split by what the image holds: usually the main figure or object (a detailed face or head is a piece of its own), the surroundings, and sound with page. One builder each. O owns `app/core/`, `app/main.js`, `app/parts.js`, the tools and the packing.

Give every visual piece one blind question about its quality and one direct check that it is complete from all sides. For the whole, use these:

| Check | Question or threshold |
|---|---|
| Blind | Which picture has the stronger composition? |
| Blind | Which picture has the richer and more consistent art style? Name the style's marks in the question, as you see them in the image. |
| Direct | From 8 directions, above and below: no holes, bare backs, floating parts, or things that hide the main subject |
| Direct | `tools/test-all.mjs`: speed (60 fps at 1920x1080), motion, page, sound, single file, and what the keywords add (flying, camera flight, Drive file), in Chrome and Edge |
| Direct | Logo in the tab and on the shortcut; the shortcut opens the diorama |

## 3. First you, alone

The kit runs already but is empty and neutral on purpose. In this order:

1. **Camera and simple shapes.** Set `PITCH` and `EYE` in `app/core/layout.js` so that horizon and viewpoint fit the image. `ref(px, py, z)` and `refGround(px, py, y)` turn an image pixel into a world point; place everything with them. Block out all big masses, compare `node tools/shot.mjs <folder> front` with the image side by side, and correct until they match. Decide what the diorama's edge and base look like, and what stands behind and beside the scene.
2. **The style.** Measure the palette in the image and write the shared look in `app/core/style.js`: one material for every solid object that carries the image's light, line work, brush or surface character. Set `LOOK` (contours, glow, vignette) only as the image asks. This decides most of the style verdicts, so prove it on one real object before any builder starts.
3. **Frame for the builders.** Give every piece its folder with a first `index.js` (your simple shapes) and its line in `app/parts.js`, which builders may not edit. Fix the names of the events each piece will emit.
4. **Test data.** In `tools/checks.json`, name the `regions` that must move and the `crops` of each blind criterion, both as [left, top, right, bottom] from 0 to 1. The page test wants at least 4 different touchable things in the opening view: decide which.
5. **Views.** Add close views of each piece to `app/core/views.js`.

## 4. Builders

Copy `<this-skill>/references/brief.md` to `gauntlet/run/briefs/common.md`, fill in every `<...>`, and give each builder that file plus a short one of its own: its piece, files, events, triangle share, and the SKILL.md paths it must read.

- Main figure: threejs-game-assets. Only under the Blender exception, also blender-asset-workflow and 3d-character-modeler, at the paths that setup printed; if setup says that Blender is MISSING, build it in code. Say in each builder's own brief whether it may use Blender.
- Surroundings: threejs-game-assets, web-3d-art-direction, game-vfx.
- Sound and page, started last, when the events exist: `<this-skill>/references/sound-and-page.md`, game-sound-effects, and a skill for web page design if you have one.

Before round 1, look at each piece yourself and send its builder a list of what is still weak. That costs no round.

**A common weak point:** the hero gets the best work, and the critics then prefer the image for the rest. Clouds, rock, sky and water need the same density of the style's own marks as the hero. Things behind the scene must not cover it from the side. A face needs both eyes and the mouth clearly readable from the opening view.

## 5. Logo

Make it before round 1. Follow logo-design's fast track without its checkpoint, if setup found it. In any case: sketch three ideas, choose the best yourself, and build no kit. The logo is one clear sign for the subject in the image's own colours and character, still readable at 16 px, without text. Save it as `app/logo.svg` (square, self-contained, no fonts); add a simpler `app/logo-small.svg` if small sizes need it. `node tools/logo.mjs` makes the icon and a sheet: look at it. The logo also shows while the diorama loads.

## 6. Rounds

1. **Direct tests first.** `node tools/test-all.mjs fps motion page audio`, in the background and with no other graphics work. Repair what fails before a critic sees anything, so that no verdict is spent on a picture that still has to change.
2. `node tools/freeze.mjs r1` copies the revision and takes its pictures. Look at `front.png` and `around.png` on every revision, not only at the end. Fix visible faults before you spend a critic.
3. `python tools/packet.py V1 r1` builds a packet and prints the two paths for the critic. For the second critic after our win, add the packet's name to swap the labels. Use the Python that setup printed.
4. After every revision, run the tests it could affect again. If the picture changes after the last verdict, freeze again and say which revision the verdicts belong to.

With `cinematic`, make the camera flight now, after the last round.

## 7. Deliver

1. Remove the files that this diorama doesn't use. Keep `app/`, `tools/`, `node_modules/`, `package.json`, `package-lock.json`, `.venv/` if it is there, `serve.mjs`, `Start diorama.cmd`, `reference/`, `audio-src/`, `gauntlet/` and the `.ico`, which the shortcut needs.
2. `node tools/test-all.mjs`, in the background, on the final state. It packs `<Name>.html` anew, with `drive` also `<Name> - Drive.html`, and runs every test in every browser found. After any later change, run it again.
3. `node tools/shortcut.mjs` puts the shortcut with the logo on the desktop. It never replaces one that belongs to something else.
4. Open the shortcut's target once and check that it runs. Start `Start diorama.cmd` once, or `node serve.mjs` where that file doesn't run, and check that it answers; then stop only what you started.
5. Close the ledger and stop all helpers.

Then the final message, short and in U's language:

> **<Name> is finished.**
>
> **Open it:** a link to `<Name>.html`, or the shortcut "<Name>" on your desktop
> **Full path:** `<absolute path>`
> **For another PC:** copy only that HTML file. It needs no internet.
> **For Google Drive** (only with `drive`): upload `<Name> - Drive.html` (also a link) and click it there.
>
> How to use it (one or two lines): the mouse, the two volume sliders, C shows all controls, V shows what can be clicked, a double click goes closer. Critic results (one line per criterion, honest: pass, unmet or inconclusive). What I chose myself. What is weak or not tested.

- Make each link relative to the session's folder, with `%20` for spaces, or absolute if the project is elsewhere. If the session can send files, send the HTML file and the opening picture too.
- With `drive`, say that this file was tested in a locked-down window but not in Google Drive itself, and that the page names the reason if it fails there. Send that file too.
- Always say that nobody has listened to the sound and that U must judge it.
- Never call the result better than the image unless both critics said so.

## When Claude runs this

- The mode that asks less is auto mode.
- The image's file usually stands in the message as `[Image: source: <path>]`. Without a path, leave `--image` out: setup then takes the last picture of this session.
- The skill for web page design is frontend-design, a Claude plugin. Load it once with the Skill tool, which shows its path, and give that path to the builder.

## When Codex runs this

- The mode that asks less is in the permission menu of the app. The run writes only inside the new folder and to the desktop, but setup needs the internet, and both setup and the tests start Chrome or Edge. If the sandbox blocks one of these, ask for permission for that command. "Neither Chrome nor Edge was found" can also mean that the sandbox blocked them: run setup again with permission.
- The path of an attached image stands in the message. Always give it to setup with `--image`.
