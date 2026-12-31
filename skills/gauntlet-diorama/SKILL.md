---
name: gauntlet-diorama
description: Turns one pasted image into a finished, interactive 3D diorama or open world for the browser, with sound, music, a logo, one offline HTML file and a desktop shortcut, built and judged with the Gauntlet Loop. Start it with /gauntlet-diorama in Claude Code or $gauntlet-diorama in Codex, and an image. A run takes hours and starts many subagents.
argument-hint: "[quick] [drive] [world] [cinematic] [no earshot] [go] + image + your own words"
disable-model-invocation: true
---

# Gauntlet Diorama

The user (**U**) pastes one image, answers one question and leaves. You are **O**, the orchestrator. Build an interactive 3D diorama of that image with Three.js, and finish it without help.

`<this-skill>` below is the folder that holds this file. U's keywords and wishes stand in the message that started the skill, beside the image. At the end are short sections for Claude and for Codex: read yours now.

## 0. Keywords, and one question

| Keyword | What U gets |
|---|---|
| `quick` | one repair after the critics instead of two: faster |
| `drive` | also `<Name> - Drive.html`, made to open inside Google Drive's preview; the scene stays the same |
| `world` | an open world to fly through instead of a diorama seen from outside: once the run starts, before step 1.1, read `<this-skill>/references/world.md` |
| `cinematic` | a camera flight through the finished scene, started with a play button: read `<this-skill>/references/cinematic.md` before you make it |
| `no earshot` or `not earshot` | all sound is made in code. Without this keyword, sounds of real things come from the program earshot, if this PC has it, as new takes of real recordings; music and unreal sounds stay in code |
| `go` | start at once, without the question |

A keyword counts where it stands as a switch, not inside a sentence such as "let the car drive". All other words are wishes, and wishes win over this skill.

**Unless U wrote `go`, your first message is only this question, in U's language. Then stop and wait, before any tool call:**

> **Before I start: do you want any of these? Reply with the words, or just `go`.**
>
> one line in plain words for each of `quick`, `drive`, `world`, `cinematic` and `no earshot` that is not on yet
>
> Already on: the ones U has used, if any. You can also add wishes in your own words.
> The run takes hours, and every permission question stops it until you answer. If you want to leave, switch now to a mode that asks less.

- If the image is missing, ask for it in the same message. After `go` too: then wait for it.
- After `go`, your first message is two lines: what is on, and the warning above about permission questions. With the image there, go on at once.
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
   `node "<this-skill>/scripts/setup.mjs" --name="<Name>" --image="<path>"`, with `--quick`, `--drive`, `--world`, `--cinematic` and `--no-earshot` at the end for the keywords that are on.
   Allow it 10 minutes. It makes a new folder in the current one, or in its `Dioramas` folder if there is one, never touches an existing one, and prints the paths of the project, the skills, Python, Blender and the browsers. Look at `reference/image.png` to be sure that it is U's image.
3. **Read and follow** gauntlet-loop's SKILL.md; where the two differ, this file wins. You and the builders open skills, and the critic's text, by the paths that setup printed, never by starting them; switched-off skills work too. Go on without what is MISSING, install nothing, and pass on at the end where setup says to get it.

Settings for the loop:

- U's request for this skill is also the request for the loop's helpers.
- The bar is `gauntlet/run/bar/bar.png`. Offer no other. The run folder is `gauntlet/run/`. Put the full path of this file at the top of the ledger beside the other one, with the keywords that are on, setup's EARSHOT line, U's wishes and the reference files of `world` and `cinematic`. Re-read all of them after a restart or compaction.
- Cap: 3 critic rounds in all, 2 with `quick`, whatever passes. Show U the pieces and criteria, then start at once.
- No strict blindness: an image and a 3D scene can look different. Keep such verdicts, marked "not blind".

## 2. Pieces and criteria

Split by what the image holds: usually the main figure or object (a detailed face or head is a piece of its own), the surroundings, and sound with page. One builder each. O owns `app/core/`, `app/main.js`, `app/parts.js`, the tools and the packing.

Give every visual piece one blind question about its quality. Each blind question names what differs from the image on purpose, such as U's wishes, and asks for the loser's three biggest gaps. For the whole, use these:

| Check | Question or threshold |
|---|---|
| Blind | Which picture has the stronger composition: depth, where the eye goes, how clearly things stand apart? |
| Blind | Which picture has the richer and more consistent art style? Name the style's marks in the question, as you see them in the image. |
| Fault-finder | Nothing serious from any side, at rest or after a click |
| Direct | `tools/test-all.mjs`: motion, page, sound, single file, and what the keywords add (camera flight, Drive file), in Chrome and Edge; speed (60 fps at 1920x1080) and flying in Chrome only |
| Direct | Logo in the tab and on the shortcut; the shortcut opens the diorama |

## 3. First you, alone

The kit runs already but is empty and neutral on purpose. In this order:

1. **Camera and simple shapes.** Set `PITCH` and `EYE` in `app/core/layout.js` so that horizon and viewpoint fit the image. `ref(px, py, z)` and `refGround(px, py, y)` turn an image pixel into a world point; place everything with them. Block out all big masses, compare `node tools/shot.mjs <folder> front` with the image side by side, and correct until they match. Decide what the diorama's edge and base look like, and what stands behind and beside the scene: an upright image fills only a third of a PC screen.
2. **The style.** Measure the palette in the image and write the shared look in `app/core/style.js`: one material for every solid object that carries the image's light, line work, brush or surface character. Set `LOOK` (contours, glow, vignette) only as the image asks. **Solid things stay sharp at every zoom and from every side**, even where the image blurs them: the visitor decides what to look at. So no blur by distance (soft focus, depth of field); show depth with haze, colour, light and overlap. Only a backdrop that nobody can come near may be soft. Check every effect that depends on distance or on the camera on the whole way in, not only from afar and from close by. Prove it on the hardest real object before any builder starts: outside the rounds, a fresh critic compares it with its part of the image. If the image wins, try one quite different method, such as lines traced from the image, and keep the better one.
3. **Frame for the builders.** Give every piece its folder with a first `index.js` (your simple shapes) and its line in `app/parts.js`, which builders may not edit. Fix the names of the events each piece will emit.
4. **Test data.** In `tools/checks.json`, name the `regions` that must move and the `crops` of each blind criterion, both as [left, top, right, bottom] from 0 to 1. The page test wants at least 4 different touchable things in the opening view: decide which.
5. **Views.** Add close views of each piece to `app/core/views.js`.

## 4. Builders

Copy `<this-skill>/references/brief.md` to `gauntlet/run/briefs/common.md`, fill in every `<...>`, and give each builder that file plus a short one of its own: its piece, files, events, triangle share, and the SKILL.md paths it must read.

- Main figure: threejs-game-assets. Only under the Blender exception, also blender-asset-workflow and 3d-character-modeler, at the paths that setup printed; if setup says that Blender is MISSING, build it in code. Say in each builder's own brief whether it may use Blender.
  If the figure has hands, also `references/hands-and-articulation.md` beside 3d-character-modeler's SKILL.md. When the builder is done, add one view of each hand, each foot and the face to `app/core/views.js`, so close that it fills the picture, with these words in the names: `freeze.mjs` shows them enlarged on a sheet of their own.
- Surroundings: threejs-game-assets, web-3d-art-direction, game-vfx.
- Sound and page, started last, when the events exist: `<this-skill>/references/sound-and-page.md`, game-sound-effects, and a skill for web page design if you have one.
  If setup's EARSHOT line says yes: `<this-skill>/references/earshot.md` instead of game-sound-effects, with the command and the SKILL.md path that setup printed; do not read that SKILL.md yourself. If it is MISSING, also say so when you show the pieces.

**A common weak point:** clouds, rock, sky and water get less work than the hero, and the image wins there. They need the same density of the style's own marks. A face needs both eyes and the mouth clearly readable from the opening view.

## 5. Logo

Make it before round 1. Follow logo-design's fast track without its checkpoint, if setup found it. In any case: sketch three ideas, choose the best yourself, and build no kit. The logo is one clear sign for the subject in the image's own colours and character, still readable at 16 px, without text. Save it as `app/logo.svg` (square, self-contained, no fonts); add a simpler `app/logo-small.svg` if small sizes need it. `node tools/logo.mjs` makes the icon and a sheet: look at it. The logo also shows while the diorama loads.

## 6. Rounds

One builder pass costs more than all critics of a run: collect before you send. Round 1 starts with the first version of all visual pieces; the last round waits for sound and page. In every round:

1. `node tools/freeze.mjs r1` (one to three minutes) copies the revision and takes pictures of all that a visitor can see and click. Look at all of them.
2. **Direct tests:** `node tools/test-all.mjs fps motion page audio --root=gauntlet/run/revisions/r1/app`, as far as the parts exist, with `world` also `travel`, in the background. A failure that a busy PC can cause, such as speed or timing, counts only if it returns when that test runs alone, with nothing else using the graphics card. Real errors always count.
3. **Critics:** `python tools/packet.py V1 r1` builds a packet and prints the two paths for the critic. For the second critic after our win, add the packet's name to swap the labels. Use the Python that setup printed.
4. **Fault-finder:** one more fresh critic gets the request that `freeze.mjs` prints, with its blanks filled in and nothing added.
5. **One list per builder:** the critics' gaps, failed tests, faults that a visitor would notice, and what you see yourself; what two rounds name comes first. Check each fault in its picture before you pass it on.

In the last round, a critic also says which comes closer to the image, this revision or the one before: `packet.py all r3 --old=r2`. If it is the older one and a second critic with swapped labels agrees, restore the part they name. On a tie or split, restore nothing. Then repair only failed tests or serious faults, once, and freeze again if anything changed. After the last round, rerun direct tests only. Say which revision the critics judged.

With `cinematic`, make the camera flight now, after the last round.

## 7. Deliver

1. Remove the files that this diorama doesn't use. Keep `app/`, `tools/`, `node_modules/`, `package.json`, `package-lock.json`, `.venv/` if it is there, `serve.mjs`, `Start diorama.cmd`, `reference/`, `audio-src/`, `gauntlet/` and the `.ico`, which the shortcut needs.
2. `node tools/test-all.mjs`, in the background, on the final state. It packs `<Name>.html` anew, with `drive` also `<Name> - Drive.html`, and runs every test. After any later change, run it again.
3. `node tools/shortcut.mjs` puts the shortcut with the logo into the folder `Diorama Shortcuts` on the desktop, or on the desktop itself if there is no such folder, and prints where. It never replaces one that belongs to something else.
4. Open the shortcut's target once and check that it runs. Start `Start diorama.cmd` once, or `node serve.mjs` where that file doesn't run, and check that it answers; then stop only what you started.
5. Close the ledger and stop all helpers.
6. `node tools/report.mjs` measures the run and names a file with four questions, for whoever improves this skill: answer each there in one honest line. After a change that U asks for later, add it: `node tools/report.mjs --later="<U's wish in a few words>"`.

Then the final message, short and in U's language:

> **<Name> is finished.**
>
> **Open it:** a link to `<Name>.html`, or the shortcut "<Name>" <where shortcut.mjs put it>
> **Full path:** `<absolute path>`
> **For another PC:** copy only that HTML file. It needs no internet.
> **For Google Drive** (only with `drive`): upload `<Name> - Drive.html` (also a link) and click it there.
>
> How to use it (one or two lines): the mouse, the buttons for music and SFX, C shows all controls and the frame rate, holding V shows what can be clicked, a double click goes closer. Critic results (each criterion's loop status for the delivered revision). What I chose myself. Which faults are still open, and what was not tested.

- Make each link relative to the session's folder, with `%20` for spaces, or absolute if the project is elsewhere. If the session can send files, send the HTML file and the opening picture too.
- With `drive`, say that this file was tested in a locked-down window but not in Google Drive itself, and that the page names the reason if it fails there. Send that file too.
- Always say that nobody has listened to the sound and that U must judge it. If earshot was used, name in one line which sounds come from it and which from code.
- Never call the result better than the image unless both critics said so.

## When Claude runs this

- The mode that asks less is auto mode.
- Use the agent type `gauntlet-builder` for the builders if you have it: it costs less.
- **Repairs after a round go to a new builder**, not to the same one as gauntlet-loop says: after five minutes of waiting, a builder reads its whole memory in again, up to a third of all tokens of a run. So as soon as a builder hands back, read its handover: could a stranger go on from it and see why everything is as it is? If not, let it complete the handover at once. The new builder gets the same briefs, the handover, its list and the pictures of the faults. It reads the handover and the source first, changes nothing that has a reason there without a better one, and brings the handover up to date. Begin its name with "Repair", so that the run report counts it right.
- The image's file usually stands in the message as `[Image: source: <path>]`. Without a path, leave `--image` out: setup then takes the last picture of this session.
- The skill for web page design is frontend-design, a Claude plugin. Load it once with the Skill tool, which shows its path, and give that path to the builder.

## When Codex runs this

- The mode that asks less is in the permission menu of the app. The run writes only inside the new folder, to the folder `Run reports` and to the desktop, but setup needs the internet, and both setup and the tests start Chrome or Edge. If the sandbox blocks one of these, ask for permission for that command. "Neither Chrome nor Edge was found" can also mean that the sandbox blocked them: run setup again with permission.
- The path of an attached image stands in the message. Always give it to setup with `--image`.
