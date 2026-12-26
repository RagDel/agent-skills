# Sound-effects integration and mix

Read this when game playback or integration is requested. Inspect the actual engine version, event owner, animation anchors, camera distance, bank, settings, and target platform. Use the project's existing editor and resource workflow; an MCP is optional. Preparing a sound file alone does not require these operations.

## Event ownership and variation

Let real event owners emit requests. A contact sound follows confirmed collision/damage, not a guessed delay from animation start. A cancelled windup may still play its already-heard preparation but must not produce a later impact. Footsteps should follow actual foot-contact markers or a verified distance/phase approach, and change with the resolved surface material.

Define per-event and global voice limits, priority, cooldown, and variation policy from a representative gameplay scene. Avoid immediate repetition where noticeable. Small pitch/gain variation can add variety but should not destroy tonal UI meanings or synchronize every footstep into the same pattern. One group command may need one acknowledgment; repeated movement updates should not flood it with speech.

Separate gameplay and presentation ownership. A pooled source needs a known owner and reset path. Specify what happens on pause, interruption, scene unload, object destruction, and return to the pool. Decide whether residual impact tails should finish after their emitter disappears; make that an explicit choice rather than a leak.

## Godot branch

Use the appropriate non-positional, 2D, or 3D player and route to existing named buses. Keep user-facing categories such as SFX and ambience compatible with persistent settings. Audio buses support routing and effects; the documented web Sample playback path has limitations, so test a browser export when that is a target. [Godot audio buses](https://docs.godotengine.org/en/stable/tutorials/audio/audio_buses.html)

`AudioStreamRandomizer` supports weighted stream choices and pitch/volume randomization; choose its playback mode deliberately, especially for avoiding immediate repeats. It does not replace a gameplay concurrency policy. [Godot AudioStreamRandomizer](https://docs.godotengine.org/en/stable/classes/class_audiostreamrandomizer.html) Inspect import settings for short effects versus long loops, preserving loop points and intended channel layout. [Godot audio importing](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_audio_samples.html)

## Unity branch

Route `AudioSource` output to the existing `AudioMixer` groups. Keep category volume separate from transient ducking or state changes so a snapshot cannot unexpectedly undo the user's setting. Use snapshots when the project needs controlled mix transitions. Web support differs from desktop; validate the actual target. [Unity AudioMixer](https://docs.unity3d.com/6000.0/Documentation/Manual/AudioMixer.html)

`PlayOneShot` does not cancel clips already playing on the source. Repeated calls therefore require an explicit overlap policy; do not assume one source means one audible voice. [Unity AudioSource.PlayOneShot](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AudioSource.PlayOneShot.html) Inspect spatial blend, attenuation, import settings, listener configuration, and pooled-source reset. An MCP hierarchy listing is insufficient to verify timing or the audible mix.

## Acceptance and delivery

For integration, select tests relevant to the changed event: missed/cancelled attacks, movement speed, concurrent emitters, mute/unmute, pause/resume, or scene replacement. Check important signals under the busiest relevant scene. Preserve existing captions/visual cues for meaningful offscreen sounds; audio-only information can exclude players who cannot hear it. [XAG 104](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104)

Deliver the applicable bank manifest, event bindings, import/routing settings, and listening evidence for the changed behavior. A newly made take can be a candidate; do not invent user approval. State which checks were listened to and which were only programmatically inspected. If the environment lacks audible playback, provide a usable audition artifact and mark perceptual acceptance pending.

