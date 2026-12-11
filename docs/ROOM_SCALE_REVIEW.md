# Television-room scale and new photograph review

This review responds to Jared's report that the TV room feels crowded and the walking viewpoint makes the house feel small. The measurements below describe the model, not recovered dimensions of the original house. The aerial provides the exterior scale, while the interior partition positions remain interpretations of the hand-drawn plan.

## Diagnosis

The family/TV-room polygon is approximately **3.89 × 4.55 m**, or **12.8 × 14.9 ft**. Between its finished wall faces the clear dimensions are approximately **3.77 × 4.48 m**. The ceiling is about **2.355 m above the floor**. Its 2.08 × 0.86 m sofa and 0.70 × 0.55 m table are already plausible furnishings for this space.

The main local obstruction was the angled east armchair. It left only **0.375 m** between its collision envelope and the table, less than the visitor's **0.44 m diameter**. The navigation system could still reach the room through a route on the other side, so general room-reachability checks did not establish that this particular gap was usable.

The previous walking camera also used the same 47-degree vertical lens as the aerial and front views. In a narrow portrait viewport that gave very little horizontal context. Camera eye height was 1.63 m above the current surface. Camera framing and physical furniture clearance are separate issues.

## Targeted adjustments

| Measure | Before | After |
| --- | --- | --- |
| Chair envelope, width × depth × height | 0.740 × 0.800 × 1.190 m | 0.696 × 0.744 × 1.071 m |
| East-chair center, x/z | -0.460 / -8.930 m | -0.090 / -8.950 m |
| East-chair yaw | -2.75 radians | -2.15 radians |
| Table-to-chair clearance | 0.375 m, about 14.8 in | 0.738 m, about 29.1 in |
| Walking eye above floor | 1.63 m | 1.50 m |
| Typical landscape walking vertical field of view | 47 degrees | 60 degrees |

The chair footprint is about 6 percent narrower and 7 percent shallower; its height is about 10 percent lower. The table and sofa retain their sizes. The cabinet remains the same furnishing ID and is shifted north along its existing wall, leaving the repositioned chair clear of the hall doorway.

The exterior, interior walls, door positions, other furniture and visitor collision radius remain at their existing metre scale. Lowering the camera changes the visitor's viewpoint without claiming a different physical room size. All walking spawn, movement, safe vehicle exit and era-recovery paths use the same 1.50 m eye height.

`dist/js/walk-view.js` configures a 60-degree preferred vertical walking field with a 58-degree horizontal target on narrow screens, capped at 82 degrees vertically to limit distortion. The cap takes priority: at 390 × 844 pixels the actual fields are about **82 degrees vertical and 43.77 degrees horizontal**. At 1920 × 1080 the fields are **60 and 91.49 degrees**. Very wide screens are limited to 96 degrees horizontally. The aerial, front, backyard, cutaway and vehicle chase camera retain the previous 47-degree lens. View changes, resizing and getting into or out of a car update the appropriate lens.

## New reference photographs

| Photograph | Evidence and implementation |
| --- | --- |
| `IMG_0026.jpeg` | Jared identifies this as the larger street-facing living/dining room. Taupe/olive-brown side curtains with a pale looping pattern and cream pleated sheers dress the existing front-room windows. The pattern is an authored repeat, not the full family portrait used as a wall texture. See `FRONT_ROOM_CURTAINS.md`. |
| `IMG_0027.jpeg` | TV-room furnishings: a warm oak lower cabinet with two doors, brass-colored knobs, shaped apron and books above; a large cream/tan rug with a thin brown angular border and dark elongated arrow/diamond motifs. |
| `IMG_9945.jpeg` | Replaces the earlier sculpted animal swing with a flat timber upright, shared plank seat, wooden cross-grip and round end discs, foot crossbar and four silver chains. |

The rug is estimated at **3.12 × 3.50 m**, centered at x -1.46, z -9.02. The existing `family-bookshelf` becomes the photographed cabinet, estimated at **1.02 × 0.40 × 1.57 m**, centered at x 0.20, z -10.05. Hidden construction, obscured rug portions, exact colors and dimensions are interpretations. Both room treatments appear in both years; the wooden tandem swing keeps the existing 1986 assignment. The photos do not independently date each object's installation.

All three new photographs also join the TV collection, bringing it to **34 unique photos** with the existing five-second interval, a nominal **170-second loop**.

## Corrected color ownership

The three family vehicles retain their original tan Mustang/Volvo and olive Jeep colors anywhere in the scene. The yellow zip-wire triangle and handles retain their dedicated yellow material even though the cable reaches the neighbor's tree. Neighbor-owned trees and houses stay monochrome; grass and streets remain colored.

## Verification and limits

The app integration test now walks the actual controller through the formerly blocked table/chair gap in both years, while keeping its original collision radius. It also checks eye height, portrait and landscape resizing, orbit views, vehicle entry and safe exit. The shader regression uses the real car and backyard models to verify color ownership and preserve the gray neighbor tree.

The available cloud browser could open the public site but reported that hardware-accelerated WebGL was unavailable. Visual review therefore uses offline renders exported from the actual model, alongside software geometry and app integration tests. This does not establish live GPU performance or guarantee a subjective sense of scale. If the room still feels wrong after the targeted adjustments, the provisional interior partition position should be compared with further photographs or a known dimension before enlarging the room or globally shrinking its contents.
