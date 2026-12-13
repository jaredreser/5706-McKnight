# Extended kitchen peninsula and breakfast nook

This update follows Jared's correction to the peninsula and the breakfast-room video stills IMG_0207 through IMG_0216. North is negative Z in the model. The references show the room's arrangement and recognizable details, but do not provide measured furniture dimensions. Dimensions and concealed construction below are fitted estimates.

## Peninsula

The west-attached worktop now extends from X −7.0225 to −5.65 m. Its projecting portion is 1.3725 m, compared with the previous 0.5425 m, a ratio of approximately 2.53. The added length is 0.83 m and reaches beyond the main kitchen's center line. Its base includes four door/drawer sections. It remains connected to the west counter.

The previous overhead cupboard is retained, with a separate matching section from X −6.48 to −5.65 m over the extension. The cupboard underside is 1.48 m above the floor; the worktop is 0.90 m above the floor. The resulting 0.58 m gap stays open toward the breakfast nook, without posts.

## Furniture and photo evidence

| Feature | Evidence | Modeled interpretation |
| --- | --- | --- |
| Northwest buffet | IMG_0210, IMG_0215; Jared's placement | A deeper lower storage case supporting a narrower two-level china display. The lower front has three horizontal divisions. Closed fronts avoid inventing an unseen open shelf arrangement. |
| White and blue china | IMG_0208 | Six upright plates, bowls, cups and saucers, oval platter, tall pitcher, two-handled lidded tureen and small teapot. Blue floral clusters are original procedural approximations of the visible decoration. No manufacturer or named china pattern is inferred. |
| Buffet plants | IMG_0209, IMG_0210, IMG_0215 | Broad green foliage across the top and trailing down the left, plus a smaller pot at the right. Species and unseen stems are estimated. |
| Breakfast table | IMG_0211 through IMG_0215 | A pale rectangular top with a substantial plain apron, slender legs and three broad-backed chairs with thin metal-looking frames. Three seats are visible in the references. |
| Later tabletop | IMG_0211 through IMG_0214 | Two woven plant baskets at the window end, a pale divided caddy with a raised handle, stacked magazines and loose papers, and two small clear shakers. The indistinct printed pages are approximated without invented readable titles. |
| Northeast child's table | IMG_0207, IMG_0216; Jared's placement | A small rounded rectangular natural-wood table with two low ladder-back chairs, on its west and south sides. |
| Child's later tabletop | IMG_0207, IMG_0216 | A pale pencil/crayon cup, a small open booklet and a green book. |

## Shared table footprint and years

The main breakfast table is one shared piece of geometry at X −6.78, Z −11.24 m, with a 1.42 × 0.86 m top and a height of 0.75 m. Switching years does not move, resize or rotate it. The chairs, buffet and child's table also share their positions across the two supported states.

The application's established years are **1981 and 1987**. Jared describes this set of video stills as the **1986 breakfast table**. They guide the later household state without changing the whole application's year labels. The existing URL alias for year=1986 continues to select the later state.

| Detail | 1981 | Later application state, 1987 |
| --- | --- | --- |
| Main table and chairs | Shared footprint | Same footprint |
| Main tabletop | Blue placemats, condiment tray and brass bud vase retained from the earlier model | Plant baskets, handled caddy, magazines, loose papers and shakers |
| Child's table and chairs | Shared footprint | Same footprint |
| Child's tabletop | Earlier silver water cup and red food dish | Books and art supplies from the new stills |
| Buffet, china and plants | Shared reconstruction | Shared reconstruction |

The new photographed china hutch supersedes the earlier inferred buffet/bar arrangement with stools, pottery and snack packages. Those earlier modeled assets remain in source history; the new photographs establish the furnishing occupying this corner. No claim is made about a new location for the displaced items.

## Placement and circulation

The hutch stands against the north wall in the northwest corner and faces south. The child's table is in the northeast area, fitted west of the existing outside doorway so the doorway admits the full walking avatar. Both hand-drawn plans put the utility connection west of the child's table, so the internal utility opening follows that relationship. Exterior door positions and the calibrated house footprint are preserved.

The breakfast window and its wood trim move south together, keeping the window beside the hutch as shown in IMG_0210 and IMG_0215. Its width, height and sash proportions are retained. The north shutter opens approximately 90 degrees into the room, clear of the buffet. The backsplash respects the relocated window opening.

The main table sits north of the full-length peninsula. The north chair is tucked under the table, and the east chair is offset slightly south to leave a route out of the utility doorway. This is a compact nook with tucked chairs, consistent with the photographs. The general floorplan remains a reconstruction with estimated interior dimensions.

## Implementation and review

- `dist/js/breakfast-layout.js` holds shared table, chair, buffet and child-table transforms.
- `dist/js/breakfast-tables.js` builds the two tables, chairs and year-specific tabletop details.
- `dist/js/breakfast-buffet.js` builds the hutch, original china decoration and plants.
- `dist/js/kitchen-peninsula.js` builds the connected base and both overhead cabinet sections.
- The era checks verify identical table transforms, correct tabletop visibility, the extended projection and the gap under the added upper cabinet.
- The geometry checks use the actual collision geometry for exterior entries and routes through the house. App checks exercise the breakfast deep link and year controls without a WebGL renderer.
- Preview images render exported geometry from the actual Three.js model in Blender. They are model reviews, not alterations of the original family photographs.

Original family video stills remain private source references and are not copied into the public repository by this update.
