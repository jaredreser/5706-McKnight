# Blue patio set from IMG_0053

The 1987 courtyard uses the blue patio furniture shown in `IMG_0053.jpeg`. Jared's clarification with `IMG_0053(1).jpeg` establishes **four tuft buttons on each backrest, arranged as one square**, and thicker, plumper gray cushions. The set retains its large blue umbrella with white trim, matching blue metal chairs, circular glass table with a blue frame, and flower planter around the umbrella pole.

The remembered table center stays at **X = −0.80 m, Z = −13.65 m**. The earlier cream-framed slatted table and four blue/cream web chairs remain in **1981 only**. The new set appears in **1987 only**. The separate green-and-cream folding lawn chair remains in both years at its established lawn position.

## Photo evidence and interpretation

| Detail | Modeled treatment | Remaining uncertainty |
| --- | --- | --- |
| Round glass table and blue edge | A transparent circular glass ring with a true center hole, thin glass edge, blue tubular rim, blue under-table supports and bowed legs | Exact diameter, hidden legs and lower bracing |
| Blue metal chairs | Curved broad blue arms, rounded back frames, swept legs, small dark feet and plump pale gray back and seat cushions | Four-chair arrangement, cushion dimensions and concealed rails |
| Four buttons per backrest | Four raised muted rose-gray buttons form one square. Each button has a short stem seated in a real cloth depression, with subtle diagonal fabric pulls | Button spacing and the depth of each pull are estimates; the count and square arrangement follow Jared's clarification |
| Blue umbrella with white trim | Broad eight-panel open canopy, scalloped blue valance, white edge piping, silver ribs and pole, ivory crank housing and a small crank | The photograph crops the full canopy, so the apex, complete open profile and rib layout are interpreted |
| Planter surrounding the pole | Low annular gray bowl with a visible join, soil surrounding the pole, broad pale-edged green leaves and small coral-pink flowers | Plant species, hidden pot profile and exact flower arrangement |

The cushions, button caps and stems, fabric depressions, edge seams, metalwork, glass, foliage and flowers are modeled geometry. No photograph is applied to the furniture. Each backrest has **four buttons, 16 across the four chairs**. The button centers lie at X/Y = ±0.105 m in the back cushion's local plane, forming a square 0.210 m on each side. The seats have plain gray padding. There is no printed dot or grid pattern and no additional central backrest button.

The back cushions are approximately 0.120 m thick at their fullest point, compared with the earlier 0.067 m model. Seat padding is approximately 0.112 m thick, compared with 0.072 m previously. The closed pillow surfaces have rounded corners, inflated centers and soft perimeter seams. Each backrest's front surface is pulled inward by about 0.02 m around its four buttons, with smaller diagonal folds close to the pulls. Each button is approximately 0.024 m across, with a shallow domed cap and a short stem embedded in the constructed cloth surface. The buttons face inward toward the table.

## Dimensions and placement

The yard surface is world Y = 0.15 m. Dimensions are reconstruction estimates from the photograph and the established courtyard, rather than surveyed measurements.

| Component | Dimensions or position |
| --- | --- |
| Table | Actual outer rim diameter 1.258 m; glass top at 0.755 m above the yard, world Y = 0.905 m |
| Umbrella | Nominal canopy diameter 2.60 m; complete visible width approximately 2.611 m including trim; top reaches world Y = 2.664 m |
| Umbrella lower edge | The lowest visible valance and piping remain above 1.85 m over the yard, allowing standing passage underneath |
| Pole planter | Bowl approximately 0.44 m across, with a central opening; its base rests at world Y = 0.905 m on the glass |
| Armchairs | Approximately 0.60 m visible width, 0.62 m depth and 1.03 m height above the yard; centers lie 1.08 m from the table center |
| Back cushion body | 0.495 m wide, 0.565 m high and 0.120 m maximum thickness; original 0.16 radian backward lean |
| Seat cushion body | 0.495 m wide, 0.480 m deep and 0.112 m maximum thickness |
| South chair | X = −0.80 m, Z = −12.57 m |
| East chair | X = 0.28 m, Z = −13.65 m |
| North chair | X = −0.80 m, Z = −14.73 m |
| West chair | X = −1.88 m, Z = −13.65 m |

The umbrella's full bounds are approximately X = −2.106 to 0.506 m and Z = −14.956 to −12.344 m. The complete set stays clear of the house and garage roof bounds, the existing green folding chair and the two rear-wall planters. The table anchor and surrounding building, paving and room geometry remain unchanged.

The thicker back padding moves 0.013 m inward within its existing frame. The seat cushion center adjusts slightly to settle the fuller padding onto the seat rails. The measured whole-chair bounds remain exactly the same as the preceding version: approximately **0.5990 m wide, 0.6206 m deep and 1.0313 m high**. The blue frames, chair anchors, solid collision footprints and walking routes retain their established dimensions and positions.

## Integration and collision

`dist/js/patio-photo-set.js` builds the set into the existing backyard furnishing kit. `dist/js/backyard-memories.js` supplies the established geometry helpers and solid-part collision registration. The normal backyard era and visibility controls handle the new set.

The new IDs are:

- `backyard-blue-patio-table-1987`
- `backyard-blue-patio-umbrella-1987`
- `backyard-umbrella-planter-1987`
- `backyard-blue-patio-chair-1-1987` through `backyard-blue-patio-chair-4-1987`

The earlier `backyard-patio-table` and `backyard-patio-chair-1` through `backyard-patio-chair-4` IDs remain intact with an explicit 1981 assignment. The new set contributes 16 solid-part colliders: table legs and narrow strips following its circular top, the actual umbrella pole, and the four chairs. The canopy contributes no collision box. The planter rests within the table’s existing solid footprint.

`group.userData.patioPhotoSet` records the references, center, IDs, canopy dimensions, uncertainty and `cushionDetails`. Each chair record also exposes `cushionDetails`, including nominal cushion dimensions, local transforms, measured bounds and the four button positions. Each button records its actual sampled cloth height, embedded stem position, crown height and batched part name. The set uses **19 material batches and 170,964 batched vertices**. The thicker sculpted cloth is constructed once; era changes reuse those resources and update their visibility and collider state.

## Verification

Run `node scripts/verify_patio_photo_set.mjs` to check eight focused groups against the actual assembled model:

- Shared anchor, object inventory and mutually exclusive era assignments.
- Exactly four real buttons in one square per backrest. Rays through the batched geometry check that each crown rises above its depressed cloth surface and each stem enters that surface. The check also excludes a fifth central button and printed dot/grid geometry.
- Increased cushion thickness, rounded inflated surfaces, padding inside the original frame bounds and unchanged chair collision footprints.
- Transparent circular glass, its center opening, and planter support height.
- Standing clearance below the umbrella trim and narrow pole-only collision.
- Courtyard, building and neighboring-prop clearances.
- Stable mesh, material and collider references during era and comparison changes.
- A 0.44 m visitor reaching both rear door landings and every patio chair from the yard in both years.

All eight groups pass. Visual review uses actual-model renders of the full patio arrangement and a close view of the corrected cushions.
