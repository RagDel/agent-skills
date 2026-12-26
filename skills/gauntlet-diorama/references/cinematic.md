# Camera flight (only with `cinematic`)

Add a camera flight that shows this scene at its best. It starts from the opening view, passes the sights most worth seeing, and returns there. You are the director: choose the sights, order, height, speed, pauses and length from what this scene offers. Go low, high, underwater or inside wherever that is most impressive. Let things happen as the camera passes, such as a touch reaction at its best moment.

**Limits:** one smooth movement without jolts or sudden turns. The camera never passes through anything solid. Nothing unfinished comes into view. Any click, key or touch hands control back at once, without a jump.

## How

Make it yourself, when the scene is finished: every later change of the scene can put something in its way. The player, the play button and key P are there and appear as soon as `app/film.js` holds a route. It never starts by itself.

```js
export const route = {
  length: 50, // seconds; the opening view is added at 0 and at the end
  stops: [
    { t: 7, eye: [-9, 1, 12], look: [-4, 2, 0] },
    // a function is asked in every frame, so the camera travels along with a moving thing
    { t: 13, eye: (ctx) => ctx.parts.ship.at.clone().add(new ctx.THREE.Vector3(3, 1, 4)), look: (ctx) => ctx.parts.ship.at },
  ],
  cues: [{ t: 12, do: (ctx) => ctx.touch('ship') }], // the same reaction and sound as a click; 'ship' is its userData.part
};
```

- `eye` and `look` are world points. The path runs softly through the stops; two equal stops are a pause, beside a moving thing a ride along with it. Between two stops the camera takes nearly the straight way: around something, place a stop about every 45 degrees and a little further out.
- The film can start at any moment, so moving things can be anywhere on their way. Keep their whole way free, or ride along with them, and arrive from the side that is always open. The test tries six moments, not all.
- Follow moving things where they really are, with a function. If a part keeps its position to itself, let it return it.
- A thing that only looks solid and may be flown through, such as a cloud or a curtain of light, gets `userData.air = true`.

## Check

`node tools/film-test.mjs <browser> --route` tests the whole route in one to three minutes for collisions, jolts, sudden turns and rushing past close things; the numbers name the second to repair. Without `--route` it also flies once for real, tries to take over, and with `--pics=<folder>` saves a sheet of pictures along the way. Look at them, improve the weak moments (empty, too far, too close, nothing happening), and repeat until none is left. `test-all.mjs` runs it too.

In the final message, name key P and the play button, the length, and the sights in one line.
