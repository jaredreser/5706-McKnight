# Photographed sofa-side corner

`dist/js/tv-room-corner.js` reconstructs the corner shown in Jared's `IMG_0040.jpeg` and `IMG_0041.jpeg`. The photographs establish the objects, colors and arrangement. They do not establish exact measurements, concealed construction or manufacturer identities.

## What the photos show

- A six-sided dark brown wood end table with a broad beveled top and deep edge/apron.
- A brass-colored urn lamp with a plain ivory tapered shade and narrow dark binding around its lower edge. The upper shade is partly cropped in `IMG_0040`.
- A low, bulky, muted green padded chair with rounded arms, narrow piping and a small bright blue cushion.
- A crocheted afghan draped over the chair back. `IMG_0041` clearly resolves broad repeating zigzags in cream, pale pink, faded rust and sage/olive, with narrow lighter separator bands.
- A small brown lidded vessel, shallow white dish with dark looping marks, bronze-colored branching ornament, dried bouquet with blue ribbon and crinkled wrapper, and a small pale square coaster on the dark table. Their specific identities and tiny markings are not legible.
- A second smaller wooden table beside the chair, with a compact cream corded telephone, a small white milk-glass reading lamp and a little stemmed glass. The telephone handset hides the dialing controls; no make, model or dial layout is claimed. The coiled cord is visible and hangs beside the table.

## Model placement and dimensions

Coordinates are metres in the existing house model: positive X is east and negative Z is north. Heights below are measured from the room floor. In v29 the shared kitchen/family divider moves **0.65 m west**, following Jared's room-proportion correction. This whole sofa-side corner follows that move, preserving its furniture dimensions, the relationship between its objects and the kitchen/hall routes. The exterior footprint remains fixed.

| Furniture ID | Center X, Z | Facing / yaw | Width × depth × height |
| --- | --- | --- | --- |
| `family-corner-hex-table` | −3.52, −7.25 | 0 | 0.88 × 0.76 × 0.59 m |
| `family-green-padded-chair` | −3.52, −8.25 | East / π⁄2 | 0.79 × 0.86 × 1.04 m |
| `family-telephone-table` | −3.70, −8.95 | 0 | 0.43 × 0.40 × 0.55 m |

The chair seat is approximately 0.43 m above the floor. The brass urn lamp is about 0.565 m tall above its supporting table, with a roughly 0.43 m lower shade diameter. The smaller glass lamp is about 0.453 m tall, with a 0.224 m maximum glass diameter. The current telephone has a **0.266 × 0.146 × 0.127 m** declared envelope and a smooth, continuous **0.260 m** receiver. Its connected **64-turn coiled cord** runs over the room-facing east edge of the table, hangs about **0.33 m below the top**, and returns to the cradle. These are plausible model dimensions, not measurements recovered from the original house.

`buildTVRoomCorner(THREE, site, plan, {layout})` accepts independent `hexTable`, `chair` and `phoneTable` objects with `x`, `z`, `yaw`, `width`, `depth` and `height`. The exported `tvRoomCornerDefaults` derives from `tvRoomLayout.corner`, which uses the shared `kitchenFamilyLayout.shiftX` from `floorplan.js`. Standalone and assembled builds therefore use the same current anchors, while explicit layout overrides remain possible. Tabletop objects follow their table's position, rotation and surface height. The chair geometry and draped cloth follow its configured dimensions. This module moves the furnishings; the actual partition change and openings are built separately from `floorplan.js`.

The sofa and its snack table also move west by 0.65 m, keeping the **0.040 m** sofa-to-hex-table gap and the established seated reach to the snack table. The paintings follow the sofa. The rug recenters by half that shift without resizing. The north-window television, rear curtains, east chair and bookcase retain their positions. See [TV-room furniture](TV_ROOM_FURNITURE.md) and [Kitchen and family-room proportions](KITCHEN_FAMILY_PROPORTIONS.md).

## Object IDs and support

The hexagonal table supports:

- `family-corner-brass-urn-lamp`
- `family-corner-ceramic-jar`
- `family-corner-patterned-dish`
- `family-corner-branching-ornament`
- `family-corner-dried-bouquet`
- `family-corner-small-coaster`

`family-chair-chevron-afghan` is a separate draped detail on `family-green-padded-chair`; the small blue cushion belongs to the chair geometry. `family-telephone-table` supports `family-cream-corded-telephone`, `family-glass-reading-lamp` and `family-telephone-table-stemmed-glass`. `family-telephone-coiled-cord` has its own below-table bounds and a suspended support relationship to the phone.

Only the green chair creates a collider within this corner. Both small tables are walk-through at Jared's request, matching the separately built snack table. Lamps, tabletop decorations, the blanket and the suspended cord add no walking obstacles. All are built with the common furnishing kit, which records real bounds before batching their geometry by material. The v29 full-room audit confirms nonoverlapping solid furnishings, supported-detail offsets and hall-to-kitchen navigation in both years; the room has seven solid furnishings in 1982 and six in 1986 because of the year-specific baby walker.

## Interpretation and performance

Both photographs show the infant-era arrangement. The objects are present in both the 1982 and 1986 model states, with continued use in 1986 treated as an inference. Hidden table feet and lower shelf, the backs of the chair and lamps, exact flower species, ornament subject, small painted patterns and telephone controls are not established by the photos.

The afghan uses one 512 × 768 color texture and a 256 × 384 stitch-relief texture, generated deterministically from the visible colors and repeat. The cloth geometry drapes over the existing chair back. The textures are an interpretation of the crochet pattern, not a photographic crop. Wood uses the shared compact furnishing texture. No photo pixels are edited, no new external assets are loaded, and the runtime geometry is also the source for previews.
