// Owner: sound. Which sound belongs to which event of the animation, how loud it is and how often it may be heard.
const pick = (a, b) => a + Math.random() * (b - a);
/** Loops, by file name; every file is -20 LUFS. db: level in the mix. fade: first fade-in, seconds. near(ctx): optional, 0 to 1, for a loop that belongs to a place.
 *  Example: music: { db: -10.5, fade: 6 }, wind: { db: -8, fade: 5 } */
export const BEDS = {};
/** Events, by event name. clip: name in effects.py when it differs, or (d) => name. db: level. semi: random pitch, half steps. gap: shortest pause between two, seconds [from, to]. max: at the same time.
 *  own: pause for the same d.id. also: further cues at the same moment. rate(d), cut(d, ctx): optional speed and low-pass frequency. A sound caused by a touch ignores the pause.
 *  Example: 'bell-swing': { db: -8, semi: 1, gap: [1, 3], max: 2 } */
export const CUES = {};
export const nextGap = (c) => pick(...(c.gap ?? [0, 0]));
export const semitones = (s) => Math.pow(2, pick(-s, s) / 12);
export const MAX_VOICES = 12;
