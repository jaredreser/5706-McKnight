# Family-room crib and era correction

## Current assignment

Jared's v33 clarification assigns the natural wooden family-room crib in [IMG_0049.jpeg](../assets/source/family-photos/IMG_0049.jpeg) to **1981**. It replaces the green chair and the smaller telephone-table group in that year. The large brass urn lamp visible at the left of the photograph remains on its separate six-sided table in both years.

This family-room crib is distinct from the existing cream and wood bedroom crib. The legacy bedroom ID `child-crib-1982` and its 1981 assignment remain unchanged. Neither crib contains a person.

| Furnishing | 1981 | 1987 |
| --- | --- | --- |
| Natural wooden family-room crib and its star/cloud mobile | Visible | Hidden |
| Green padded chair, its small blue cushion and chevron afghan | Hidden | Visible |
| Small wooden telephone table, cream telephone, suspended coiled cord, milk-glass reading lamp and stemmed glass | Hidden | Visible |
| Three childhood drawings above the sofa | Hidden | Visible |
| Separate six-sided table, large brass urn lamp and its existing small decorations | Visible | Visible |
| Existing bedroom crib | Visible | Hidden |

The current room description follows the selected year. The 1981 text names the natural wooden crib and mobile without describing the hidden chair, telephone group or drawings. Existing sofa, striped armchairs, TV, rug, playroom toys and room dimensions retain their previous geometry.

## What the photograph establishes

The new model uses light, warm natural wood; slender corner posts; open vertical slats; a taller far rail and a lower side facing the room; low caster wheels; pale mattress ticking; and rich blue fabric. The pale mobile stand curves overhead and holds a muted yellow star and a small white cloud with blue markings.

The model includes 16 separate slats on each long side and seven on each end, four caster wheels with small hubs and forks, softly rounded rails, a low mattress frame, a woven-looking mattress edge and softly folded blue bedding. The mobile has a curved tube, two visible clamps, thin hanging cords, an eight-point star, a rounded cloth-like cloud and small blue print on both faces. These are actual mesh details. The photograph is not pasted over the crib or used to reproduce the people in the original image.

The photograph supports appearance and relationships. Jared supplies the selected-year assignment. Exact dimensions, hidden joints, the small cloud print and precise corner placement are interpretations rather than survey measurements.

## Placement and geometry

`dist/js/family-room-crib.js` owns the new crib and mobile. `furnishings.js` includes that builder once. The crib sits in the west side of the family room in the space vacated by the later green-chair and telephone-table arrangement. Its long axis follows the west wall, and the lower long rail faces east into the room.

| Measurement | Value |
| --- | --- |
| Crib origin, world X / Z | -3.53 / -8.47 m |
| Crib yaw | π/2 |
| Nominal crib length / width / height | 1.30 / 0.70 / 0.91 m |
| Base clearance above the room floor | 0.008 m |
| Actual crib X bounds | -3.8565 to -3.2035 m |
| Actual crib Z bounds | -9.0960 to -7.8440 m |
| Actual crib Y bounds | 0.4730 to 1.3675 m |
| Conservative collider X bounds | -3.88 to -3.18 m |
| Conservative collider Z bounds | -9.12 to -7.82 m |
| Conservative collider Y bounds | 0.473 to 1.383 m |
| Mobile maximum world Y | 1.96905 m |
| Mobile height above the room floor at its highest point | 1.50405 m |

The crib uses the existing thin-rug base clearance and straddles the rug's west edge. Its front casters lie over the rug; the rear casters retain the same small clearance above the surrounding floor. The separate hex table has about 0.19 m between its nominal edge and the crib's south end. There is about 0.83 m between the crib's north edge and the wooden rocking horse's conservative footprint. These are gaps between model footprints, not claims about historical measurements.

The crib contributes one conservative collision volume around its body. The mobile is a nonblocking detail, clamped to the crib. Its actual bounds fit inside its own documented footprint. The west wall, widened kitchen opening, north return and room floor boundaries are unchanged.

## Era records and supports

The new 1981 records are:

- `family-wooden-crib-1981`
- `family-crib-star-cloud-mobile-1981`, supported by the crib through `supportMode: 'clamped'`

The following records are now 1987-only:

- `family-green-padded-chair`
- `family-chair-chevron-afghan`
- `family-telephone-table`
- `family-cream-corded-telephone`
- `family-telephone-coiled-cord`
- `family-glass-reading-lamp`
- `family-telephone-table-stemmed-glass`
- `family-drawing-portrait`
- `family-drawing-landscape`
- `family-drawing-abstract`

The blue cushion and its seam are geometry within the green-chair record. The afghan explicitly follows the chair's era. The telephone-table helper inherits the supporting table's era for its phone, lamp and glass. The suspended cord explicitly follows the same later assignment, so no tabletop or chair detail remains floating in the 1981 view.

The shared hex-table records remain `family-corner-hex-table`, `family-corner-brass-urn-lamp`, `family-corner-ceramic-jar`, `family-corner-patterned-dish`, `family-corner-branching-ornament`, `family-corner-dried-bouquet` and `family-corner-small-coaster`.

## Verification

Run the focused check from the repository root:

```sh
node scripts/verify_family_room_crib.mjs
```

The final v33 source passes **seven groups**:

1. Correct early, later and shared inventories, including the chair's blue cushion and the separate bedroom crib.
2. Real open gaps between slats, visible uprights, different rail heights, four caster meshes and blue bedding.
3. Visible star/cloud geometry, blue cloud print, curved stand, cords and clamp levels with adjacent rail or slat support.
4. Actual body geometry within the conservative collider, mobile geometry within its footprint, room containment and no overlap between active family-room furniture colliders in either year.
5. Hall-to-kitchen reachability using the actual assembled interior and furnishing colliders for both the 0.44 m avatar diameter and a 0.70 m probe, in both years. The bounded route grid uses 0.02 m spacing.
6. Repeated era, comparison visibility and aerial cutaway transitions with stable mesh, material, item and collider references.
7. Room descriptions that match the selected arrangement.

The focused script checks geometry, metadata and behavior in Node. It does not claim native WebGL coverage. The task's scene exports and camera renders provide separate visual review. Existing broader era, navigation and app checks remain maintained by their corresponding verification scripts.
