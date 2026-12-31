# Agent skills

Skills for Codex and Claude Code that help you study, transcribe recordings, name games and products, model in Blender, build games with Godot, Three.js or Unity, turn an image into an interactive 3D diorama, direct 3D scenes for the web, review work, choose skills for each project and publish your own.

| Skill | What it does | Codex | Claude Code |
| --- | --- | --- | --- |
| [3D Character Modeler](#3d-character-modeler) | Builds and repairs Blender characters, including hands, grips and joints | `3d-character-modeler` | `3d-character-modeler` |
| [Adaptive Tutor](#adaptive-tutor) | Teaches any topic in seven modes, from guided lessons to mastery checks | `adaptive-tutor-codex` | `adaptive-tutor-claude` |
| [Adaptive Tutor Mini](#adaptive-tutor-mini) | Teaches any topic in short visual steps | `adaptive-tutor-mini-codex` | `adaptive-tutor-mini-claude` |
| [Blender Asset Workflow](#blender-asset-workflow) | Builds props, edits materials and checks animation exports | `blender-asset-workflow` | `blender-asset-workflow` |
| [Game Sound Effects](#game-sound-effects) | Creates, edits and integrates game sound effects and ambience | `game-sound-effects` | `game-sound-effects` |
| [Game VFX](#game-vfx) | Designs, builds and reviews particles, trails, impacts and effect shaders | `game-vfx` | `game-vfx` |
| [Gauntlet Diorama](#gauntlet-diorama) | Turns one image into an interactive 3D diorama or open world for the browser | `gauntlet-diorama` | `gauntlet-diorama` |
| [Gauntlet Loop](#gauntlet-loop) | Improves work until a blind critic prefers it to a real reference | `gauntlet-loop` | `gauntlet-loop` |
| [Godot Gameplay Workflow](#godot-gameplay-workflow) | Integrates imported scenes, gameplay animation and navigation in Godot | `godot-gameplay-workflow` | `godot-gameplay-workflow` |
| [HTML Reviewer](#html-reviewer) | Presents work on a local page where you compare, approve and leave notes | `html-reviewer` | `html-reviewer` |
| [Include Skills](#include-skills) | Shows your switched-off skills and turns chosen ones on for one project | `include-skills` | `include-skills` |
| [Master Namer](#master-namer) | Develops and compares names for games, characters, places, products and businesses | `master-namer` | `master-namer` |
| [Skill Publisher](#skill-publisher) | Checks your own skills and publishes them to your GitHub repository | `skill-publisher` | `skill-publisher` |
| [Snow](#snow) | Builds and troubleshoots snow cover, tracks, glints and windblown powder | `snow-skill` | `snow-skill` |
| [Three.js Game Assets](#threejs-game-assets) | Builds procedural models and repairs imported assets in browser games | `threejs-game-assets` | `threejs-game-assets` |
| [Unity Editor Workflow](#unity-editor-workflow) | Edits and verifies scenes, prefabs and imported assets through Unity CLI or MCP | `unity-mcp-workflow` | `unity-mcp-workflow` |
| [Voice Transcribe](#voice-transcribe) | Transcribes Greek WAV and M4A recordings locally and organizes notes by topic | `voice-transcribe` | `voice-transcribe` |
| [Water Shaders](#water-shaders) | Builds and tunes real-time water, from reflections and refraction to wakes and splashes | `water-skill` | `water-skill` |
| [Web 3D Art Direction](#web-3d-art-direction) | Checks framing, lighting and the first interaction in 3D websites and browser games | `web-3d-art-direction` | `web-3d-art-direction` |

Each tutor comes in two versions that teach the same way. Each version uses its own app's interactive cards, so install the one made for your agent. In Codex, start a skill with `$` and its name. In Claude Code, use `/` and its name.

## 3D Character Modeler

Your agent works on the editable character and checks its proportions, pose and joint shapes from several angles. [Read the skill](skills/3d-character-modeler/SKILL.md).

**Use it for** building a character from reference images, fitting a hand to a handle or repairing a pinched wrist.

```text
$3d-character-modeler Adjust the fingers around this lantern handle. Preserve the hand size and the existing rig.
/3d-character-modeler Review the shoulder in the raised-arm pose and show me what needs fixing before editing.
```

**What you get**

- Checks for orientation, finger articulation and contact with held objects.
- Focused repairs that protect approved areas of the character.
- Four adjustable review checkpoints for substantial builds and close-ups for smaller corrections.

**Requirements** include an editable Blender model or a brief for a new one. The agent needs Blender access for edits and a way to inspect rendered views for visual checks.

## Adaptive Tutor

A tutor that makes you do the thinking. It asks, gives hints in small increments, repairs misconceptions and checks what you can do on your own.

**Use it for** a full study session, a learning plan, exam preparation, or explaining something back to find your gaps.

```text
$adaptive-tutor-codex Teach me SQL joins in 10 minutes. Use a bookstore example.
/adaptive-tutor-claude Quiz me on conditional probability, one problem at a time.
/adaptive-tutor-claude I have 6 hours to learn basic SQL reports. Make a plan.
```

**What you get**

- Seven modes: Learn, Socratic, Practice, Teach-back, Mastery Check, Rapid Plan and Review.
- A short form for topic, mode, time and depth. Anything you already said is not asked again.
- Answer cards with choices or free text, plus Hint, Show explanation and Skip.

**Requirements**

- [Codex version](skills/adaptive-tutor-codex/SKILL.md): the Visualize plugin, which includes the `visualize` skill, and Python 3.10+ for the form and cards. Without them, setup and questions happen in the chat.
- [Claude version](skills/adaptive-tutor-claude/SKILL.md): the Claude desktop app for the form and cards. In a terminal, setup uses Claude Code's question prompt and you answer questions in the chat.

## Adaptive Tutor Mini

A lighter tutor with brief turns. It splits a topic into 5 to 9 steps, shows your path, and builds examples from your work and interests.

**Use it for** a quick lesson, some practice, or finding your level.

```text
$adaptive-tutor-mini-codex Teach me SQL joins using a bookstore example.
/adaptive-tutor-mini-claude Teach me recursion. I make games in Godot.
/adaptive-tutor-mini-claude Test me on compound interest.
```

**What you get**

- Three modes: Learn, Practice and Test me.
- Question cards that respond to each wrong pick with a nudge, then hints.
- Step-through animations, graphs with sliders and a progress path.

**Requirements**

- [Codex version](skills/adaptive-tutor-mini-codex/SKILL.md): the Visualize plugin, which includes the `visualize` skill, and Python 3.10+ for cards and visuals. Without them, you get text diagrams and questions in the chat. It starts only when you name it.
- [Claude version](skills/adaptive-tutor-mini-claude/SKILL.md): the Claude desktop app for cards and visuals. In a terminal you get text diagrams and lettered choices.

## Blender Asset Workflow

Your agent can build a prop to scale, change its appearance or check how it moves after export. [Read the skill](skills/blender-asset-workflow/SKILL.md).

**Use it for** fitting moving parts, repairing a material or delivering a rigged prop to a game engine.

```text
$blender-asset-workflow Build a 40 cm toolbox and check that its lid clears the handle.
/blender-asset-workflow The wire disappears after export. Check the mesh and materials in the imported copy.
```

**What you get**

- Checks on dimensions, pivots and clearances at the intended viewing distance.
- Material edits that preserve the mesh and UVs, with changed images saved separately.
- Checks for missing fine details, animation timing and contact after export.

**Requirements** include Blender and an agent that can run Blender locally or use a connected add-on. Remote generation is optional. Testing in the destination engine requires access to it. The [3D Character Modeler](#3d-character-modeler) skill is optional: it takes over character anatomy, posing and grips, which this skill does not cover.

## Game Sound Effects

Your agent makes or edits a sound, keeps its editable source and connects it to the right moment in the game. [Read the skill](skills/game-sound-effects/SKILL.md).

**Use it for** footsteps, impacts and interface sounds, a seamless ambience loop, or a hit sound that plays when the attack missed.

```text
$game-sound-effects Make a short coin pickup sound and keep the settings, so I can adjust it later.
/game-sound-effects Find out why the impact sound plays when the sword misses.
```

**What you get**

- A choice between synthesis, recordings, sound libraries and sound generators that fits your tools and budget.
- Checks for clipping, cut-off endings and loop seams.
- Playback rules for Godot and Unity: variation, voice limits, pause, mute and cleanup.
- A clear note when nobody has listened to a sound yet.

**Requirements:** an agent that can edit files, plus a sound tool that fits the job, such as Audacity or a script. Connecting sounds to a game needs access to its project. If you want to use a paid generator such as ElevenLabs, you need your own account. A skill or connector for that generator is optional and not included. Without one, your agent reads the provider's documentation. Music and voices are outside this skill.

## Game VFX

Your agent designs an effect layer by layer, builds it in your engine and makes sure it stops and cleans up properly. [Read the skill](skills/game-vfx/SKILL.md).

**Use it for** hit sparks and explosions, a trail that streaks across the map after a teleport, or a glow that overwrites the team color.

```text
$game-vfx Design a frost impact in three layers that stays readable in a crowded fight.
/game-vfx The projectile trail draws a line across the map when the projectile is reused. Fix it.
```

**What you get**

- A purpose, shape, timing and intensity for each layer.
- Guidance for Godot, Unity and Three.js, including particle bounds, pooling and freeing memory.
- Checks at the real game camera, with many effects on screen and for strong flashing.

**Requirements:** a brief or reference for design work, and access to the project and its engine for building and testing. Two kinds of skill are optional and not included: one that generates images, for painted textures and concepts, and one for pixel art, for pixel flipbooks. Without them, your agent makes textures in code or asks you for images, and sets the pixel grid and palette itself.

## Gauntlet Diorama

Give your agent one image. It builds that image as a 3D scene you can turn, touch and listen to, and improves it with the [Gauntlet Loop](#gauntlet-loop). [Read the skill](skills/gauntlet-diorama/SKILL.md).

**Use it for** bringing an illustration, a piece of concept art or a photo to life in the browser.

```text
$gauntlet-diorama quick
/gauntlet-diorama cinematic Let the lantern flicker when I touch it.
```

Attach the image to the same message. The agent then asks one question, and any answer starts the run. You can then leave, but every permission question stops the run until you answer, so first switch your app to a mode that asks less. These words change what you get:

| Word | What it adds |
| --- | --- |
| `quick` | One repair after the critics instead of up to two, so it is faster |
| `drive` | A second file that opens in the preview of Google Drive |
| `world` | An open world to fly through, instead of a diorama seen from outside |
| `cinematic` | A camera flight through the finished scene |
| `no earshot` | All sound is made in code, even if you have the program earshot (see below) |
| `go` | Starts at once, without the question |

**What you get**

- One HTML file that works offline, and a desktop shortcut with its own logo. If your desktop has a folder `Diorama Shortcuts`, the shortcut goes in there.
- Things that move and react to a click, with sounds and music made for the image.
- Controls for mouse, keyboard and touch screens. If a device is too slow, the picture gets less sharp first, then runs at 30 frames per second, and recovers by itself.
- An honest report on what the critics preferred, what is weak and what nobody has tested. The agent cannot hear, so you judge the sound.
- A run report in the folder `Run reports` beside the project, or in `Other/Run reports` next to `Dioramas` if you made that folder: time and tokens for each step, and what the agent would improve in this skill. To measure this, a script reads the record of that session on your computer. The report stays on your computer.

**Requirements**

- Node.js 20.12+ with npm, Python 3.9+, and Chrome or Edge.
- Internet during setup. It installs Three.js and Playwright into the new project folder, and three Python packages if they are missing. That folder is made inside the current one, or in its folder `Dioramas` if it has one. If the current one doesn't suit, it goes into `Dioramas` in your home folder.
- In Claude Code, an image pasted without a file path is read from the record of that session on your computer.
- An agent that can see images, run commands and start subagents.
- A graphics card that can show the scene at 60 frames per second.
- Time and usage: a run takes hours, starts many subagents and uses a lot of tokens.

It has only been run on Windows, in Claude Code. The instructions cover Codex too, but no full run has been tested there. On macOS and Linux, the desktop shortcut is untested.

**Other skills** are all optional. Setup looks for all of them except `frontend-design` and says where to get the missing ones:

| Skill | What it is for | Without it |
| --- | --- | --- |
| [Gauntlet Loop](#gauntlet-loop) | The rounds of building and judging | A copy inside this skill is used |
| [Three.js Game Assets](#threejs-game-assets), [Web 3D Art Direction](#web-3d-art-direction), [Game VFX](#game-vfx), [Game Sound Effects](#game-sound-effects) | Advice for the builders | They work without that advice |
| [logo-design](https://github.com/kaankiziltug/logo-design-skill), by another author | The logo | The agent designs one by itself |
| [earshot](https://github.com/Leonxlnx/earshot), a program by another author with its own skill | Sounds of real things, used by default if you have it | All sound is made in code |
| `frontend-design`, an official Claude plugin | The buttons and the page | The agent designs them by itself |
| [Blender Asset Workflow](#blender-asset-workflow), [3D Character Modeler](#3d-character-modeler) | A realistic person or animal as the main figure, if you have Blender | Every model is made in code |

In Claude Code you can also give the builders their own agent, which costs less: copy [gauntlet-builder.md](skills/gauntlet-diorama/references/gauntlet-builder.md) to `~/.claude/agents/` and start a new session. Without it, general helpers do the same work.

To install it with the skills from this repository that it uses most, for Claude Code or, with `-a codex`, for Codex:

```sh
npx skills add RagDel/agent-skills --skill gauntlet-diorama gauntlet-loop threejs-game-assets web-3d-art-direction game-vfx game-sound-effects -a claude-code
```

## Gauntlet Loop

Your agent splits a goal into pieces. Builders improve each piece until a fresh critic, who doesn't know which version is yours, prefers it to a real reference. It is based on Matt Shumer's [Gauntlet Loop](https://somethingbig.ai/gauntlet-loop) method. [Read the skill](skills/gauntlet-loop/SKILL.md).

**Use it for** work where "good enough" isn't: a landing page, a chapter, an illustration or a set of icons that should beat an example you admire.

```text
$gauntlet-loop Improve this landing page until it beats the reference I attached.
/gauntlet-loop Rewrite the introduction of report.md. Suggest a reference to beat.
```

**What you get**

- Fixed criteria, a real reference and a limit on rounds, shown to you before any building starts.
- Two wins in a row, with the labels swapped, before a judged criterion passes. Anything that can be measured is tested directly.
- A final status for every criterion: pass, unmet, inconclusive, blocked or unfinished.

**Requirements:** an agent that can start subagents. A run starts many of them and uses a lot of tokens. It starts only when you name it. The same version works for Codex and Claude Code, but no full run has been tested in Codex.

In Claude Code you can give the critic its own agent, which can only read files and doesn't see your `CLAUDE.md`. Copy [gauntlet-critic.md](skills/gauntlet-loop/references/gauntlet-critic.md) to `~/.claude/agents/` and start a new session. Without it, and always in Codex, a general helper gets the same instructions. In both cases the critic is told to look only at the two versions but isn't locked to them, and the report says so.

## Godot Gameplay Workflow

Your agent traces a problem through the source asset, import settings, scene and running game. [Read the skill](skills/godot-gameplay-workflow/SKILL.md).

**Use it for** changes that disappear after reimport, animation events that fire after cancellation or routes an actor cannot traverse.

```text
$godot-gameplay-workflow Keep my collision shapes and scripts intact when I reimport this door.
/godot-gameplay-workflow Find out why a canceled attack still deals damage. Test the interrupted and normal attacks.
```

**What you get**

- A check of which file or scene should own the change.
- Tests of affected animation transitions, events or navigation routes.
- A report distinguishing file and import checks from observed gameplay.

**Requirements** include a Godot project and access to its files. Runtime checks require the matching Godot version. C# projects also need their .NET build tools. An MCP bridge is optional.

## HTML Reviewer

Your agent presents its work as an interactive page on your computer instead of a long message. [Read the skill](skills/html-reviewer/SKILL.md).

**Use it for** comparing alternatives, or reviewing designs, documents, plans, data, code changes and media.

```text
$html-reviewer Show me these three logo options side by side.
/html-reviewer Let me review this plan section by section.
```

**What you get**

- Alternatives grouped together, each with its version and status.
- Buttons to reject, keep as a candidate, or approve an exact version of an artwork.
- Notes with pasted screenshots, saved to disk so an agent can read them in a later session.
- Zoom and pan for every image, sprite and animation.

**Requirements:** an agent that can edit files and run a local server. The same version works for Codex and Claude Code.

## Include Skills

Keep most of your skills switched off, so they don't fill the agent's context, and turn on the ones a project needs. [Read the skill](skills/include-skills/SKILL.md).

**Use it for** starting a project that needs a few specialised skills, or finding one you forgot you had.

```text
$include-skills
/include-skills Which of my skills can help with animation?
/include-skills Add blender-asset-workflow and godot-gameplay-workflow to this project.
```

**What you get**

- A numbered list of your switched-off skills with a few words about each. Reply with numbers or names.
- The chosen skills in the current project only, for the app you are in. Your global skills and settings stay as they are.
- The folder your session belongs to is used, even when the agent has moved to another one. You are told when it cannot be found.
- In a Git project, the added files stay out of your commits. You get a warning if Git still sees them.

**Requirements:** Node.js 20.12+. Install it for your user, not in a project. The same version works for Codex and Claude Code, and it starts only when you name it. It offers the skills in your user folder that you have switched off there:

- Claude Code, in `~/.claude/settings.json`:

  ```json
  { "skillOverrides": { "blender-asset-workflow": "off" } }
  ```

- Codex, in `~/.codex/config.toml`, with the full path of the skill:

  ```toml
  [[skills.config]]
  path = "/home/you/.codex/skills/blender-asset-workflow/SKILL.md"
  enabled = false
  ```

## Master Namer

Your agent develops names and compares them where people will use them, from a spoken recommendation to a game menu. [Read the skill](skills/master-namer/SKILL.md).

**Use it for** a quick brainstorm, a shortlist with a recommendation or a review of names you already have.

```text
$master-namer Give me three titles for a puzzle game about a lighthouse that guides ships through time. Keep the ending secret.
/master-namer Review only. Compare Fixwell and Brass Finch for a repair shop. Most customers hear the name over the phone.
```

**What you get**

- Different ideas for the same brief, with a reason to choose one and the strongest case for another.
- Checks for repeated ideas, similar spellings, possible nicknames and confusion with nearby names.
- A record of earlier suggestions and rejections for ongoing projects with writable files.
- A distinction between what the wording shows and what would take real audience testing.

**Requirements** include a brief or names to review. The skill includes research summaries and works without a separate research library. The optional scripts use Python 3.9+ and its standard library. The agent can check names by hand and track suggestions in the conversation. A second agent can offer independent ideas when available. Live searches need web access and cannot establish trademark clearance.

## Skill Publisher

Your agent prepares a skill that works on your computer, so that other people can install and use it. [Read the skill](skills/skill-publisher/SKILL.md).

**Use it for** a first upload, an update, a rename, or deciding whether a skill needs separate Claude and Codex versions.

```text
$skill-publisher Upload my meeting-notes skill to my skills repository.
/skill-publisher Is my installed copy newer than the one on GitHub?
/skill-publisher Can this skill work in both Claude and Codex?
```

**What you get**

- One neutral skill where possible, or matching `-claude` and `-codex` versions where that would lose useful features.
- A check for private information, broken links, wrong names and leftovers from the other agent.
- A comparison of your installed and published copies that says when it cannot tell which is newer.
- A list of every commit, file and email address that an upload would make public.
- A short README block for each skill, and a summary to approve before anything is uploaded.

**Requirements:** Git and a GitHub account. The checks run as a script with Python 3.8+; without it, the agent checks by reading the files. The same version works for Codex and Claude Code.

## Snow

Your agent helps you build snow in a game or diorama and identify which layer to change when a shot looks wrong. [Read the skill](skills/snow-skill/SKILL.md).

**Use it for** a flat-looking mountainside, footprints that fill with fresh snow or sparkles that slide when the camera moves.

```text
$snow-skill Make the rolling ball leave a trench in the powder. Break the trail whenever it jumps.
/snow-skill The snow looks like rock in this clip. Which layer should I adjust first?
```

**What you get**

- Checks for twelve layers of snow, from the color of open shade to windblown streaks near the ground.
- A JavaScript example for boot prints, continuous tracks and gradual refill, with tests.
- A GLSL example for glints that stay attached to the surface as the camera moves.
- A guide to the [interactive snow demo by @wobsobby](https://dxu.github.io/wobble-fx/snow/) with timestamps for the accompanying video.

**Requirements** include a brief, image or clip for feedback, and access to the project and its renderer for edits and visual checks. The guidance works without the examples. The optional tests use Node.js 20+ and the glints example needs a GLSL ES 3.00 fragment shader or a port to your renderer.

## Three.js Game Assets

Your agent can build an adjustable model in code or fix an imported asset in the project's existing renderer. [Read the skill](skills/threejs-game-assets/SKILL.md).

**Use it for** repeated props, material changes that affect the wrong instance or animation playback problems.

```text
$threejs-game-assets Build a row of adjustable streetlights and keep each lamp selectable.
/threejs-game-assets Recolor one imported car without changing the others. Verify the result in the browser.
```

**What you get**

- Reproducible shape parameters and pivots for moving parts.
- Checks for shared textures, materials and animation targets.
- Browser verification of loading, interaction and playback when available.

**Requirements** include access to the Three.js project and its dependencies. Visual and performance checks need a working browser. Two other skills are optional: [Game VFX](#game-vfx), for particles and trails, and [img2threejs](https://github.com/witnesstodark/mr-mak-workspace/tree/f122637a26c584ae1d3e48470d11874517913748/.agents/skills/img2threejs), for its full reconstruction process, which is not in this repository. Without them, your agent follows this skill's own steps.

## Unity Editor Workflow

Your agent locates the right Unity Editor instance, makes changes and checks what survived a save or reimport. [Read the skill](skills/unity-mcp-workflow/SKILL.md).

**Use it for** editing prefab overrides, diagnosing broken asset references or checking animation events.

```text
$unity-mcp-workflow Fix the collider on this prefab instance and check that its siblings stayed unchanged.
/unity-mcp-workflow Check why this animation event fires twice during a transition.
```

**What you get**

- Project and scene checks before edits, including checks for unsaved work.
- Direct Unity CLI commands with a reusable background Editor for nonvisual tasks.
- Separate checks for saved changes, Play Mode behavior and visual results.

**Requirements** include a licensed Unity Editor matching the project and an agent with access to it. The direct route uses Unity CLI and the project's Unity Pipeline package. A compatible MCP integration is an alternative. Visual checks require graphics.

## Voice Transcribe

Your agent uses a local Whisper model to turn Greek recordings into timestamped transcripts and topic notes. [Read the skill](skills/voice-transcribe/SKILL.md).

**Use it for** a voice memo, a folder of lectures or a second pass over an unclear phrase.

```text
$voice-transcribe Transcribe this Greek M4A file. Keep the English technical terms and flag unclear words.
/voice-transcribe Review the WAV and M4A files in my meeting folder. Separate decisions from ideas in the notes.
```

**What you get**

- Punctuated Markdown transcripts with filenames, approximate timestamps and uncertainty markers.
- A combined transcript for a batch, plus topic notes with references to the recordings.
- Offline speech recognition, checks that the original files stayed unchanged and reuse of matching results.

**Requirements** include Python 3.11+ with `faster-whisper`, PyAV and NumPy, a local multilingual Whisper model in CTranslate2 format and an agent that can run Python. [Configure the runtime](skills/voice-transcribe/SKILL.md#first-use) before the first transcription. The skill includes no model or recordings. The helper runs locally. Your agent may process the resulting text in the cloud.

## Water Shaders

Your agent checks how the water looks from above and near the waterline, then follows a ripple from impact until it settles. [Read the skill](skills/water-skill/SKILL.md).

**Use it for** a pond that looks like tinted glass, a reflection that slips away from its object or a wake that vanishes when a boat stops.

```text
$water-skill Fix the reflection of this bridge in my Three.js scene. Keep the stones visible through the shallow water.
/water-skill Review this clip. Why does the splash look like confetti when the ball lands?
```

**What you get**

- Checks for depth, reflection, refraction, surface detail and patterns of light on the bed.
- Guidance for connecting waves, floating objects, foam and spray, with a guide to [@wobsobby's interactive demo](https://dxu.github.io/wobble-fx/realistic-water/).
- A JavaScript ripple field and a test that compares wake travel and decay at 30 and 90 frames per second.
- GLSL functions for above-water views and a Three.js guide to rendering, debugging and measuring cost.

**Requirements** include a brief, image or clip for feedback, and access to the project and renderer for edits and visual checks. The guidance works without the examples. The optional wake test uses Node.js 20+ with no extra packages. The optics example needs a GLSL shader or a port to your renderer.

## Web 3D Art Direction

Your agent checks what catches the eye first and whether a visitor can tell what to do next. [Read the skill](skills/web-3d-art-direction/SKILL.md).

**Use it for** a product that disappears into its background, a camera move that covers the headline or a game that starts before players understand the controls.

```text
$web-3d-art-direction Keep the watch face readable as it rotates behind the headline on a phone.
/web-3d-art-direction Review the first turn in this racing game. Why do I lose sight of the next gate?
```

**What you get**

- A review of the opening view and a difficult moment in motion, with the real interface visible.
- A focused correction for the most distracting problem and a comparison from the same camera angle when editing.
- Frame times for a repeatable sequence when smoothness matters and the target device is available.

**Requirements** include a browser and access to the page or game for live checks. Measuring performance on a specific device requires access to that device.

## Install

Run the commands for the skills you want in your project with [the skills CLI](https://github.com/vercel-labs/skills). Add `-g` to install for your user across projects.

**Codex**

```sh
npx skills add RagDel/agent-skills --skill 3d-character-modeler -a codex
npx skills add RagDel/agent-skills --skill adaptive-tutor-codex -a codex
npx skills add RagDel/agent-skills --skill adaptive-tutor-mini-codex -a codex
npx skills add RagDel/agent-skills --skill blender-asset-workflow -a codex
npx skills add RagDel/agent-skills --skill game-sound-effects -a codex
npx skills add RagDel/agent-skills --skill game-vfx -a codex
npx skills add RagDel/agent-skills --skill gauntlet-diorama -a codex
npx skills add RagDel/agent-skills --skill gauntlet-loop -a codex
npx skills add RagDel/agent-skills --skill godot-gameplay-workflow -a codex
npx skills add RagDel/agent-skills --skill html-reviewer -a codex
npx skills add RagDel/agent-skills --skill include-skills -g -a codex
npx skills add RagDel/agent-skills --skill master-namer -a codex
npx skills add RagDel/agent-skills --skill skill-publisher -a codex
npx skills add RagDel/agent-skills --skill snow-skill -a codex
npx skills add RagDel/agent-skills --skill threejs-game-assets -a codex
npx skills add RagDel/agent-skills --skill unity-mcp-workflow -a codex
npx skills add RagDel/agent-skills --skill voice-transcribe -a codex
npx skills add RagDel/agent-skills --skill water-skill -a codex
npx skills add RagDel/agent-skills --skill web-3d-art-direction -a codex
```

**Claude Code**

```sh
npx skills add RagDel/agent-skills --skill 3d-character-modeler -a claude-code
npx skills add RagDel/agent-skills --skill adaptive-tutor-claude -a claude-code
npx skills add RagDel/agent-skills --skill adaptive-tutor-mini-claude -a claude-code
npx skills add RagDel/agent-skills --skill blender-asset-workflow -a claude-code
npx skills add RagDel/agent-skills --skill game-sound-effects -a claude-code
npx skills add RagDel/agent-skills --skill game-vfx -a claude-code
npx skills add RagDel/agent-skills --skill gauntlet-diorama -a claude-code
npx skills add RagDel/agent-skills --skill gauntlet-loop -a claude-code
npx skills add RagDel/agent-skills --skill godot-gameplay-workflow -a claude-code
npx skills add RagDel/agent-skills --skill html-reviewer -a claude-code
npx skills add RagDel/agent-skills --skill include-skills -g -a claude-code
npx skills add RagDel/agent-skills --skill master-namer -a claude-code
npx skills add RagDel/agent-skills --skill skill-publisher -a claude-code
npx skills add RagDel/agent-skills --skill snow-skill -a claude-code
npx skills add RagDel/agent-skills --skill threejs-game-assets -a claude-code
npx skills add RagDel/agent-skills --skill unity-mcp-workflow -a claude-code
npx skills add RagDel/agent-skills --skill voice-transcribe -a claude-code
npx skills add RagDel/agent-skills --skill water-skill -a claude-code
npx skills add RagDel/agent-skills --skill web-3d-art-direction -a claude-code
```

**By hand:** choose **Code → Download ZIP**. Copy the complete folder of each skill you want from `skills/` into your project's `.agents/skills/` for Codex or `.claude/skills/` for Claude Code. Start a fresh session and try an example above.

### Updating from earlier names

Install the new version and try it. Before you delete the old folder, save any changes you made in it.

| Old name | New name |
| --- | --- |
| `adaptive-tutor` | `adaptive-tutor-codex` or `adaptive-tutor-claude` |
| `adaptive-tutor-mini` | `adaptive-tutor-mini-codex` or `adaptive-tutor-mini-claude` |

The first release used the name `adaptive-tutor-claude` for Mini. That name now belongs to the full tutor.

## Licence

Original work in this repository uses the [MIT licence](LICENSE). Keep the applicable licence texts and notices when sharing a skill.

The [Blender](skills/blender-asset-workflow/LICENSE), [Game Sound Effects](skills/game-sound-effects/LICENSE), [Game VFX](skills/game-vfx/LICENSE), [Godot](skills/godot-gameplay-workflow/LICENSE), [Three.js](skills/threejs-game-assets/LICENSE) and [Unity](skills/unity-mcp-workflow/LICENSE) skills include MIT notices from the Mr. Mak Workspace contributors. Three.js Game Assets also includes material adapted from img2threejs. Keep its [Apache 2.0 licence](skills/threejs-game-assets/LICENSE-APACHE-2.0) and [attribution and changes](skills/threejs-game-assets/NOTICE.md) with the skill.
