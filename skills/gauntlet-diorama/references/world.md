# Open world (only with `world`)

Not a diorama to look at from outside, but a small world to travel through. Where this file and SKILL.md differ, this file wins; U's wishes win over both. "The diorama" means the world.

**What it is:** no base, frame, box or cut edge. Surroundings in every direction, also above, below and behind the opening view, with no visible end or seam. The things of the image stand at very different depths, so that moving feels like travelling. Each is finished from every side and from close by. The opening view still matches the image.

## Frame (you, before the builders)

1. **Size.** `WORLD` in `app/core/layout.js` is the radius around 0, 0, 0 that the camera cannot leave; 220 is a start. Setup has switched the controls to flying already, and chose a lens of about 32 degrees; `CAM.unit` changes it, and `ref` follows.
2. **Places.** One table there, `PLACE = { tower: { at: ref(...), r: pixels * refScale(z) }, ... }`, for every thing; long things also get `axes`. Pick a depth `z` for each, from beside the camera to far away, and use `ref(px, py, z)` for the centre and `refScale(z)` for the size: at any depth it then covers the same pixels of the image. Keep room to fly between them. If things stand on ground, their depth is not free: `refGround(px, py, y)` gives it from the pixel of their foot, and hills, terraces or floating things give more depth.
3. **Surroundings.** What is too far to reach (sky, clouds, stars, distant mountains) goes on something that follows the camera's position, so nobody can come closer to it or see it end. Only such things may be flat. If the world has ground or a sea bed, it reaches beyond `WORLD` and fades into the distance.
4. **Nothing to fly through.** Every solid object, including bridge decks and arch tops, gets an entry in `ctx.solids`, and ground sets `ctx.floor = (x, z) => height`; the form is in the head of `app/core/travel.js`. The entry's `at` must be the very vector that moves with the thing. A double click flies to these entries, so everything worth visiting needs one.
5. **Views.** For every thing in `PLACE`, add views from the front, from behind, from the side and close by to `app/core/views.js`.
6. **Bent light.** If the scene bends what is seen, such as a strong lens, `app/core/pick.js` must follow the same bending, or clicks miss.

## For the builders (add to `common.md`)

Wherever the brief says diorama, it means this world. Replace the first sentence of the line on seeing it from all sides with: "The user flies freely, up to the surface of every thing. Your things are finished from every side, from far away and at a distance of 1.3 times their radius: the shader adds finer detail as the camera comes closer. Nothing flat, no seams, no flicker." Replace the line on the mouse with: "A click or tap touches things; everything else belongs to flying. Never listen to the mouse or keys yourself." Add the rule about `ctx.solids` and `ctx.floor`, and each builder's entries of `PLACE`.

The budget counts for every view, not only the opening one: far things need fewer triangles.

## Checks

- Instead of all sides, the fault-finder gets every thing in its own four views, and the surroundings from the opening view in all directions.
- `tools/travel-test.mjs` (part of `test-all.mjs`) flies to every entry of `ctx.solids`, tries to push into it, and tries to leave the world.
- The speed test also finds and measures the slowest of your views in `views.js`.

## Controls

They work already; the page's builder only redraws them. W A S D or arrows fly, E and Q rise and sink, Shift with arrows turns, dragging turns, the wheel goes to what is under the mouse, a double click flies there. N switches the SFX, because S flies back. Touch screens get two faint thumb pads. Name the controls in the final message.
