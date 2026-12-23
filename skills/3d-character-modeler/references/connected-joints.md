# Connected joints

Read the shared method and only the affected regions. For organic skin, seek continuous position, contour and volume through the attachment, while retaining anatomical creases and bony landmarks. Seamless does not mean featureless. Deliberate armor joints, clothing openings and modular boundaries follow their own design.

## Shared repair method

1. Locate the defect in a neutral view and, if relevant, an existing bent pose. Distinguish an actual open boundary, overlapping shells, mismatched cross-sections, a pinched transition, shading discontinuity, and deformation from wrong pivots or weights. Check the silhouette and wireframe as needed.
2. Establish the proximal and distal forms and their joint center. Align their positions and orientations before connecting them. Compare width, depth and surface direction on both sides; matching only one outline can leave a shelf on the hidden side.
3. On an existing continuous mesh, reshape a transition band across the junction with gradual falloff. Keep enough surrounding geometry to distribute the change; do not pull just one ring into a tight collar. Retain distinct stretched and compressed sides of a bent joint.
4. For disconnected skin that should be one surface, rebuild or bridge suitable open boundary loops. Remove internal caps or overlapping faces only within the repair, match vertex correspondence and twist, and shape intermediate loops into the intended volume. Weld intended coincident boundaries with a local tolerance that cannot collapse nearby fingers or features. Add only the topology needed for the silhouette and required bending.
5. Inspect the surface from opposing sides and in context. Check normals after geometry is correct, and restore affected UVs, weights or other attributes when topology changed. Do not add detail to conceal a gap or abrupt transition.

Blender's **Join** combines objects; it does not weld their skin. **Bridge Edge Loops** creates connecting geometry but its twist/interpolation still needs inspection. **Weighted Normal** adjusts shading; it cannot close a gap or correct a pinched silhouette. [Join](https://docs.blender.org/manual/en/5.2/scene_layout/object/editing/join.html), [Bridge Edge Loops](https://docs.blender.org/manual/en/5.2/modeling/meshes/editing/edge/bridge_edge_loops.html), [Weighted Normal](https://docs.blender.org/manual/en/5.2/modeling/modifiers/normals/weighted_normal.html)

## Wrist into hand

Carry the forearm's taper into a wrist with credible width and depth, then into the broader palm and its thumb/little-finger-side pads. Keep the palm arch and wrist landmarks; avoid a thin cylindrical stalk, abrupt cuff or swollen sphere at the join. Inspect palm and back-of-hand surfaces as well as both edges. Preserve approved hand size while repairing the transition.

If the palm roll is wrong, correct the arm/forearm orientation first; smoothing a corkscrewed wrist cannot fix its cause. Establish the thumb-side and little-finger-side anatomy separately, especially after mirroring. [Forearm construction](https://www.proko.com/course-lesson/how-to-draw-forearms-anatomy-for-artists)

## Forearm into elbow

Locate the elbow hinge and back-of-elbow point (olecranon). Wrap upper-arm and proximal forearm volumes around that joint rather than joining two capsules at a narrow waist. Preserve the fuller upper forearm and taper toward the wrist, with asymmetric muscle flow. In a bend, give the outside enough surface length and the inside room to compress without interpenetration. Avoid a detached ball, deep ring groove or uniformly inflated elbow. [Forearm anatomy](https://www.proko.com/course-lesson/how-to-draw-forearms-anatomy-for-artists)

## Shoulder into torso and upper arm

Check upper-arm placement and shoulder attachment before smoothing. For humanlike anatomy, the deltoid wraps the front, side and back of the shoulder and tapers down the upper arm; it should not read as a detached sphere. Preserve distinct chest, armpit and upper-back transitions instead of carving a ring around the arm or blending everything into one lump. Match the design's muscle definition, not a bodybuilding template. If the connection collapses only when the arm rises, inspect the existing shoulder/clavicle controls and weights before altering the rest shape. [Deltoid structure](https://www.proko.com/course-lesson/how-to-draw-deltoids-anatomy-for-artists/)

## Head, neck and torso

Judge neck width, depth, visible length and head placement from side as well as front. Preserve the intended head size while correcting its support. Connect beneath the skull and behind the jaw into a neck that blends forward toward the sternum/clavicles and back into the upper back/trapezius. Keep the jaw underside distinct; do not attach a vertical cylinder under the chin or float the skull above a thin peg. Use a curved, pose-appropriate support with different front/back transitions. Avoid shrinking the head or raising the shoulders merely to hide a neck mismatch. [Neck form](https://www.proko.com/course-lesson/how-to-draw-neck-muscles-form)

## Calf, ankle and foot

Taper the calf into the ankle while preserving ankle prominences (malleoli), the Achilles transition into the heel, and the front transition toward the instep. For human anatomy, the inner ankle prominence sits higher than the outer one; adapt for deliberate creature anatomy. Locate the leg over the heel/ankle structure, not the middle of a generic foot wedge. Retain heel, arch and forefoot masses, intended foot direction and ground contact. Avoid a pinched stem, circular cuff, melted heel or a foot rotated independently of its attachment. [Foot structure](https://www.proko.com/course-lesson/how-to-draw-feet)

For exposed humanlike toes, shape distinct toe masses emerging from the forefoot, with credible root transitions, varied lengths and widths, and a differentiated great toe. Express joints and pads at the intended style/detail level; shallow grooves on a single rounded block do not establish toe anatomy. Preserve web connections while keeping visible toe separations and tip silhouettes. Protect ankle landmarks, arch and toe gaps during smoothing; inspect a neutral shaded close-up from above/front and the side before texture polish. Do not add toes through footwear or replace deliberate creature anatomy with a human template.

Anatomy sources reviewed 12 September 2026; shoulder source reviewed 13 September 2026. Sources guide the form; local Blender repair procedures are a practical synthesis. Consult documentation for the installed Blender version when an operation's behavior is uncertain.
