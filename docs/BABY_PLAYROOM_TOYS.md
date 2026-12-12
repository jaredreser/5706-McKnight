# Photographed 1981 playroom toys

The early view now includes the polished wooden rocking horse from `IMG_0051.jpeg` and the stacking cone with colored donut rings from `IMG_0048(1).jpeg`. Jared requests both toys in **1981 only**. Their original photograph dates are not inferred from that scene assignment. The later 1987 view hides the toys and the horse's collision volume.

The objects are built in [baby-playroom-toys.js](../dist/js/baby-playroom-toys.js) and integrated through [furnishings.js](../dist/js/furnishings.js). Their geometry is authored from the photographs. No family portrait is used as a toy texture, and no child figure is included.

## Evidence and reconstruction

| Object | Visible evidence | Inferred details |
| --- | --- | --- |
| Wooden rocking horse | Polished reddish brown wood; a large downward-curving head and neck; ivory eye outline, muzzle marks and separate mane strokes; two deep side rocker panels with upswept ends; small riding seat; raised wooden hand grips; projecting foot rests and small fasteners | Overall dimensions, hidden-side construction and mirrored painted marks, transverse braces, and exact family-room position |
| Stacking cone | White square base; red tapered post; broad pink bottom ring followed by orange, red, blue and green; a separate yellow ring visible on the floor | Upright resting orientation, dimensions, and exact placement on the rug. In the photograph, the stack rests sideways on upholstery. No manufacturer or model is claimed. |

The horse uses two broad, beveled rocker panels. Their lower arcs rise toward both ends, with the center resting on the rug. The head is an extruded curved silhouette with a real open throat between its muzzle and neck. The paired hand grips, rounded seat, white painted eye and individual mane strokes are separate modeled details. The horse remains static and empty.

The five stacked rings are thick, rounded annular meshes with open centers around the red cone. Their outer diameters decrease toward the top. The red tip remains visible above the green ring, and the loose yellow ring has a separate open center. These are three-dimensional objects rather than bands painted on a solid cone.

## Placement and scale

The ring photograph's dark paneled room supports a family-room interpretation. It does not establish the precise floor location used here. The horse photograph also does not establish its exact room coordinate. Both toys occupy an inferred play area between the existing north striped chair and the television, with the horse facing south into the family room. Existing furniture, the kitchen opening, room proportions and television placement remain unchanged.

All values below are model estimates in metres. Dimensions are the documented footprint and height used by the furnishing records; visible curved geometry is slightly smaller.

| Item ID | Center X, Z | Footprint and height | Support and collision |
| --- | --- | --- | --- |
| `baby-wooden-rocking-horse` | -2.65, -10.55 | 1.20 m long × 0.46 m wide × 0.77 m high; length runs north-south | The curved middle of each rocker rests on the rug. One conservative collider covers the large toy. |
| `baby-colored-ring-stack` | -2.61, -9.58 | 0.23 × 0.23 × 0.326 m | White base rests on the rug. Non-blocking small floor detail. |
| `baby-loose-yellow-ring` | -2.33, -9.52 | 0.118 × 0.118 × 0.027 m | Separate ring rests flat on the rug. Non-blocking small floor detail. |

The lowest vertices are at world Y = **0.473 m**, which is 0.008 m above the room floor and matches the existing rug surface. The horse's visible bounds are X = -2.8665 to -2.4335 m, Z = -11.1449 to -9.9642 m, and Y = 0.4730 to 1.2334 m. Its collider stays within X = -2.88 to -2.42 m and Z = -11.15 to -9.95 m. It does not overlap the existing family-room furniture colliders.

## Era and runtime behavior

All three records have `eras: [1981]`, source photograph metadata, an explicit inferred-placement flag, and the existing family rug as their support. The 1981 family-room description includes the new toys. The 1987 description remains unchanged.

The shared furnishing kit batches the meshes by material and era. Switching years changes visibility and the horse collider's enabled state without rebuilding meshes, materials or item records. Hiding furnishings also disables the horse collider. The small ring stack and loose ring follow the existing convention for non-blocking floor keepsakes.

## Verification

The focused check passes **5 groups**:

```sh
node scripts/verify_baby_playroom_toys.mjs
```

It checks integration and source assignments; actual ray intersections through the paired rocker panels and open curved throat; swept rocker ends; the five hollow colored rings and loose ring opening; rug contact; room containment; no overlap with existing family-room colliders; and era/comparison behavior with stable resources.

The complete house navigation check is separate:

```sh
node scripts/verify_geometry.mjs
```

The focused checks establish the modeled geometry and controller behavior. The complete room render supplies the visual review; neither the estimated dimensions nor the inferred placement is treated as a surveyed historical measurement.
