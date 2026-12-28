# Sounds with earshot

For the builder of sound and page, and only when your brief names this file. Read it before you make any sound.

earshot is a program on this PC. From words it makes new takes of real recordings in seconds, without internet, credits or a listening model. Your brief names its command and its SKILL.md. **Each sound is made once:** decide first what comes from earshot and what from your own code. Never make a sound in code to replace it later.

From earshot's SKILL.md read only "How to ask" and "Reading the answer", also if your general brief says to read skills whole. The rest is long and for other jobs. Use only `earshot make` and `earshot sounds --search`: `build`, `--listen` and the listening commands can start a download of more than 1 GB, which is not allowed here.

## Order of work

1. **List** every event and every background loop, as `sound-and-page.md` says, and choose for each:
   - **earshot** for all that exists in the real world: weather, water, fire, animals, machines, steps, cloth, wood, stone, metal, glass.
   - **your code** for the music, always, and for what exists nowhere, such as a spell or a glowing crystal. A real sound under it often helps.
   - **silent**, with the reason.
2. **Ask for all of it in one call.** Write `audio-src/parts.json`, then run `<earshot> make --spec audio-src/parts.json -o audio-src/parts` in the project folder:

   ```json
   {"format": "flac", "sounds": [
     {"name": "door-shut", "want": "a heavy wooden door falls shut", "n": 3},
     {"name": "wind", "want": "a seamless loop of 31 seconds of wind in the mountains"}]}
   ```

   Name the thing and its material, then plain adjectives such as soft, dark or distant; no words for the scene or the mood. `"n": 3` or more for sounds that repeat. Every loop is "a seamless loop of N seconds of ...", each with another length.
3. **Check every line of the answer.** A sound is good when it says `clean` and its design (before the bracket) is the thing you meant. The bracket holds the only words that counted: a bell that came back as `coin/bright [bell, rings]` is a coin. In doubt, `earshot sounds --search <word>` describes the designs; try a second word before you decide that earshot does not have a thing. Repair all the others together, in the same `parts.json`: another `"seed"` where it is not clean, other words or `"sound": "<design>"` where it is the wrong thing. Then run the same call **once** more: the good ones come out the same. What is still wrong then, you make in code. A close relative may stand in, such as the creak of a door for that of a mill, if you name it in your report.
4. **Use them** through `parts.py`, and mix in your own layers where the image asks for it:

   ```python
   # effects.py
   from parts import takes, level
   def make(): return {'door-shut': takes('door-shut', hit=.05), 'crystal': level([x + glow(len(x)) for x in takes('glass')])}
   # ambience.py
   from parts import bed
   LOOPS = {'wind': (lambda: bed('wind', keep=.4), '192k')}
   ```

   - `hit=.05` where the answer says `peak at` later than about 0.1 s and the event is the moment of contact: it cuts the way there, so that sound and picture meet. `semi=-7` makes a thing bigger and slower, `fall=1.5` shorter.
   - `keep=.4` evens out a loop with strong gusts, which would otherwise be far too loud. Wind and water need 192k: with less, the MP3 fails the test of the seam.
   - Hard hits come out quieter than the rest, so that they do not clip: `build.py` prints the loudness of each, and `cues.js` makes up for it.
5. **Clean up:** take what you do not use out of `parts.json`, delete the folder `audio-src/parts` and run the call a last time. Levels, tests and the 6 MB stay as in `sound-and-page.md`.

If an event is added or changed later, add or change its line in `parts.json`, run the same call, and touch no other sound.

In your report, name the sounds from earshot, those in code, and what earshot did not have. Its answers are measurements: do not say how anything sounds.
