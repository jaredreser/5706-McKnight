# Room and era corrections

This pass applies Jared's corrections to the interactive site and its source. The selectable years remain **1981 and 1987**. His description of moving the old couch in 1986 is represented in the established later 1987 setting. The following inventory supersedes older statements that the Lincoln desk and dining decanter table await modeling, that the record player uses a projecting tray, or that the center table keeps its bowls and toys.

## Living and dining rooms

North is negative Z and east is positive X. Positions use the existing metre scale.

| Item | Position and direction | Years |
| --- | --- | --- |
| `living-lincoln-desk` | Northwest living-room corner, X −3.69, Z −6.08; writing side faces east from the living face of the short divider | Both |
| `dining-decanter-table` | Northeast dining-room corner, X −4.40, Z −6.08; directly opposite the desk across the divider | Both |
| `dining-corner-decanter` | Supported on the small table, with a faceted glass body and stopper | Both |
| `living-former-family-sofa` | North living-room wall, X −1.76, Z −6.23; faces south | 1987 |

The desk has a walnut writing top, drawers, brass pulls and turned legs. Its approximately 1.18 × 0.558 × 0.792 m envelope and exact design are estimates because the supplied photographs do not clearly show the Lincoln desk. The little table uses the curved walnut cabinet form from IMG_0186(2), scaled to an estimated 0.52 m diameter and 0.72 m height. It is a separate piece from the existing living-room bird cabinet. The doorway from the kitchen and the route around the short divider remain clear.

The later living-room sofa reuses the exact `addEarlySofa()` builder used by the 1981 family-room sofa, including the ribbed teal materials, sewn cushions, skirt, fish pillow and remote. Its collision is enabled only in 1987. The original early family-room version remains in 1981, and the pale-blue replacement remains in the family room in 1987. The separate panda stays with the early family-room setting. The relocated sofa has approximately 5.5 cm of rear clearance from the north wall and 63 cm of separation from the desk.

## Family room

The small center table, `family-end-table`, is completely empty in both years. Both bowls, the popcorn, all miniature horses and all miniature figures are removed. The table keeps its existing shape and walk-through behavior. The separate corner lamp and telephone tables retain their belongings and established year assignments.

The Yamaha YP-211, `family-yamaha`, is centered within the main `family-bookshelf` cupboard at X 0.18, Z −9.944. A clear **0.54 m middle bay** replaces several books in the lower row. The player's 0.466 × 0.38 m body rests within the cupboard ledge, and the adjacent record-storage section shares the cupboard's **0.42 m depth**. The former projecting tray is removed. Both years use this placement.

The matching second speaker, `family-mcintosh-right`, stands to the right of the television at X −0.93, Z −11.076. Its wood enclosure, charcoal grille, recessed foot and small badge use the same builder as the left speaker. Both speakers appear only in 1987; their spacing is estimated to clear the television, window and book cabinet.

## Year exclusions

The driveway Time Machine, including its collision and Travel interaction, is absent in 1981. It appears in 1987, where **Space** or **Travel** selects 1981. The normal year controls remain available for returning to 1987.

The complete yellow zip-line assembly, `backyard-cable-car`, is also 1987-only: cable, trolley, triangular handhold and grips disappear together in 1981. Its support trees remain in both years. The separate playset rope trapeze retains its existing assignment. This correction concerns the physical driveway machine and zip line; the bedroom comic retains its established 1987 assignment.

## Operating closet doors

| Closet | Door movement | Access |
| --- | --- | --- |
| Child | Paired paneled leaves fold outward into the bedroom | Space or Interact near the handle; entering the closet or using the closet-games, SMU or wardrobe detail link opens the doors |
| Office | Paired paneled leaves fold outward into the office | Space or Interact near the handle; entering the closet opens the doors |
| Upper hall | Single paneled leaf opens inward into the closet | Space or Interact near the handle; entering the closet opens the door |

The new doors fit the existing openings in both years and have moving collision bounds. Their state is independent of year selection. They open for a visitor already inside and avoid closing on an occupied opening. The existing entrance-hall and parents' closet doors remain operational. Door construction and swing choices are inferred details rather than claims about unseen hardware in the photographs.

## Bicycle and tricycle references

| Supplied file | Identity and use |
| --- | --- |
| `IMG_0230.jpeg` | Red childhood bicycle, including the soft carrying pouch suspended from its high handlebars |
| `IMG_0241.jpeg` | Low garage tricycle, with its dark-blue curved frame, broad black saddle and thick tires |
| `IMG_0186(2).jpeg` | Curved warm walnut cabinet form used for the little dining decanter table |
| `IMG_0071(1).jpeg` | Dining-room context; it does not establish the Lincoln desk's detailed design |

The bicycle has a soft red pouch with real depth, an open top, dark lining, bound edges and two handlebar straps. The padded crossbar, narrow black saddle, silver spokes, tires and pedals follow the photograph. The pouch replaces the earlier mistaken flat shield. The bicycle stays on the front grass east of the walkway in 1987.

The tricycle has a low, stretched blue frame and black saddle behind a larger front wheel, with two smaller thick rear wheels, a rear foot platform, curved chrome bars and black grips. It stays in its established rear-west garage position in both years. Hidden fittings, dimensions and exact colors remain interpretations. No raw reference photograph is added to the site or slideshow in this pass.

## Implementation and review

The main source files are [living-corner-pieces.js](../dist/js/living-corner-pieces.js), [tv-room-furniture.js](../dist/js/tv-room-furniture.js), [tables-storage.js](../dist/js/tables-storage.js), [tv-room-stereo.js](../dist/js/tv-room-stereo.js), [closet-doors.js](../dist/js/closet-doors.js), [photo-props.js](../dist/js/photo-props.js), [garage-contents.js](../dist/js/garage-contents.js), [driveway-time-machine.js](../dist/js/driveway-time-machine.js) and [backyard-memories.js](../dist/js/backyard-memories.js).

Focused checks cover the new room footprints, opposite corner placement, decanter support, reused sofa dimensions, year-specific sofa collision, empty tabletop and closet motion. The integrated geometry, era and application checks cover player clearance, speakers, outdoor exclusions and desktop/touch interactions. Earlier preview images may show superseded arrangements; this record and [ERAS.md](ERAS.md) describe the current behavior.
