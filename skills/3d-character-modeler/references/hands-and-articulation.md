# Hands and articulation

Use joint landmarks as a construction guide, with a continuous skin surface over them. Adapt digit count and exaggeration to the approved design. The relaxed pose below is a useful default when no gesture is specified, not a requirement for every hand.

## Orient the palm before curling fingers

Read the palm plane, back of the hand, thumb side and wrist attachment in the character's frame. For a standing figure with arms hanging beside the body, a useful neutral starting point is palms inward toward the thighs, thumb sides toward the character's front. A hand supported on a lap or armrest often rests palm-down; its exact thumb direction depends on the forearm placement. Follow a specified gesture or support contact rather than forcing these defaults.

Separate forearm **pronation/supination** (rolling palm orientation through the radius/ulna arrangement) from shoulder internal/external rotation and wrist bending. Set the shoulder, elbow and forearm chain coherently; do not concentrate a large roll into the narrow wrist. Match left and right anatomically rather than assigning identical signed Euler rotations. Check thumb-base placement, not whether the thumb tip points like an arrow. [Movement anatomy](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements)

## Construct segments and pivots

| Landmark | What it controls in a humanlike hand |
| --- | --- |
| MCP: metacarpophalangeal joint, the palm knuckle | Finger-root flexion/extension and most finger spread; roots sit along a staggered knuckle arc. |
| PIP: proximal interphalangeal joint, the middle joint | Bend between proximal and middle phalanges, mainly like a hinge. |
| DIP: distal interphalangeal joint, near the fingertip | Bend between middle and distal phalanges, mainly like a hinge. |
| Thumb CMC, MCP and IP | A mobile carpometacarpal base, then MCP and one interphalangeal joint. The thumb has two phalanges and needs its own angled construction. |

Anatomical basis: [joint types and movement axes](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-4-synovial-joints).

Locate these centers inside the volume before reposing. Keep the spans between joints mostly straight with soft anatomical contour; distribute flexion between the joints instead of bending the whole digit into a constant-radius curve. Rotate each downstream segment around its parent joint and preserve segment lengths. Use local bend axes appropriate to each finger, not a single world axis or identical rotations for every digit. This joint-chain model does not require building a rig.

Keep a shallow palm arch, thumb-base mass (thenar region), little-finger-side mass (hypothenar region), and webbing between roots. Orient the thumb from its base so its pad can oppose the fingers; curling a duplicated finger's tip cannot create thumb opposition. [Hand construction](https://www.proko.com/course-lesson/how-to-draw-hands-from-imagination-step-by-step/), [palm and thumb masses](https://www.proko.com/course-lesson/how-to-draw-hands-muscle-anatomy-of-the-hand)

Build readable MCP knuckle masses and PIP/DIP changes of plane, with softer pads on the palmar side. Let joint width, segment contour and tendon/knuckle rhythm vary with the design and pose. Continuous tapered tubes plus skin creases do not supply this structure. Avoid bead-shaped knuckles, open hinge gaps and deep ring cuts. Establish these forms before detailed textures; if smoothing or remeshing is needed, protect the landmarks, pad volume and web gaps with local influence and verify their survival afterward. A smoother silhouette is not automatically a better hand.

## Relaxed hanging hand

- Use mostly straight segment spans with mild flexion distributed progressively across the joint chain; do not increase every joint by an equal angle or force each successive angle to be larger.
- Vary finger lengths, root heights and curl subtly according to the design. Often the little-finger side curls more; preserve intentional asymmetry rather than prescribing a numerical sequence.
- Keep comfortable gaps at rest and gentle convergence as fingers flex toward the palm. Do not aim every fingertip at one exact point or let neighboring fingers intersect.
- Retain fingertip pad volume and moderate taper. Avoid hooks, banana silhouettes, needle tips, parallel rods and a thumb pasted onto the palm edge.

Preserve approved palm width/length, segment lengths and arm proportions during repose. Check these stable dimensions instead of resizing the hand to restore its previous posed bounding box. Distinct joints should improve the form without making a soft or stylized character look mechanical.

## Grips and attachment

Place the actual held object in the intended action pose, then fit the palm and thumb around its handle. Derive finger bends from handle shape, thickness and contact: allow different MCP/PIP/DIP angles, oppose the thumb, and check the index-thumb web and each gripping finger. Do not replace a believable grip with identical closed loops or fingers passing through the handle. Object direction follows the current brief and action; there is no universal weapon-angle rule.

When the requested hand must work in motion, check a brief relevant existing action or its diagnostic moments. Palm and finger contact should follow the intended grasp; the handle must not unexpectedly slide, jump or drift relative to the hand. Diagnose parenting, constraints, weights and pose before resculpting a grip that works at rest. Preserve deliberate releases or sliding grips. A convincing still frame alone does not establish a working animated grasp; a static request needs no new action.

Check the wrist together with the palm: a correctly posed hand can still fail if attached by a pinched tube, abrupt width step or twist. For that defect, use the wrist section and repair method in [connected-joints.md](connected-joints.md).

## Focused acceptance

Inspect front, side and three-quarter views of each affected hand, including its wrist. In a neutral shaded close-up, require visible knuckle/segment transitions and fingertip pads appropriate to the style, as well as correct orientation, joint bends, spacing, size and contact. Do not pass a hand solely because the skin is seamless, the fingers are separate or the texture is clean. Check against the forearm and character once; do not expand a finger repair into a full-body redesign. Reuse these views at an agreed hand checkpoint instead of creating duplicate review sets.

Research reviewed 12 September 2026. Sources support the anatomy and construction principles; relaxed-pose preferences and their Blender repair application are practical modeling guidance, not universal anatomical ratios or joint-angle limits.
