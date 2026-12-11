# More details from the family photographs

This pass implements Jared's approved list of additional visible objects and refinements. The established house, room boundaries, bed/table anchors, windows, vehicles and street layout are retained. Photographs supply appearance and relationships; concealed surfaces, exact sizes and some resting positions remain interpretations.

## New objects and era choices

| Detail | Evidence | Era and placement |
|---|---|---|
| Two-lane toy racing circuit | `IMG_9962.jpeg`: black loops, pale cars, white barriers/supports and a yellow wired controller | 1986, on the existing low bedroom table |
| Yellow racing controller and lead | Same wide bedroom photograph | 1986, front-left corner of the table |
| Panda | `IMG_9947.jpeg`: white head, black patches, dark arms against the blue sofa | Both years, on the family-room sofa |
| Orange bath cup and turquoise pouring vessel | `IMG_9954.jpeg`: visible colors, hollow mouth and tapered sides | Both years, on the hall bathtub rim beneath the soap holder |
| Two wooden counter stools and brown pottery | `IMG_9960.jpeg`: stools and vessels behind the family group | Both years, along the existing kitchen buffet; exact resting positions inferred to preserve the approved passage |
| Cream upright toy with red top and yellow curved piece | `IMG_9962.jpeg`: partly visible beside the bed | 1986, on the carpet beside the bed; no assumed brand or mechanism |

## Playable racing set

Walk near the yellow controller in the 1986 bedroom. **Space** or the existing **Interact** button starts and stops the two cars. The action label changes between `Start toy cars` and `Stop toy cars`; no new permanent control panel or tutorial is added.

The circuit is a compact figure-eight fitted to the current 1.08 by 0.80 m table. Its crossing is a real raised bridge, with enough vertical space for the lower car. Two white miniature cars follow separate lane paths at approximately 0.23 and 0.215 m/s, with an arc-length lookup keeping their travel speed consistent through bends. Their heading and pitch follow the actual three-dimensional path. Guide grooves, metal pickup strips, barrier rails, bridge supports, a checked starting stripe and the yellow controller are geometry.

The Time Machine comic rests at the table's front center, at X 5.05, Z -3.015 m and the same 0.36 m support height. Its original cover texture and proportions are preserved. The printed bottom edge points toward the actual northwest room doorway, making the cover readable on approach. Its diagonal outline clears the actual racing surface by about 62 mm and stays fully on the table. The circuit and controller retain their positions. This arrangement follows Jared's latest instruction; it is not a claim about the photographed layout.

Cars are created once and moved without rebuilding meshes or textures. The animation pauses while the page is hidden. Switching to 1982 hides the track, controller, cord and cars together, stops the race and removes its interaction prompt. Returning to 1986 leaves the cars stopped until activated. Hiding furnishings also stops the race. The toy uses the table's existing collision volume, so it adds no obstacle to walking.

## Refinements

- The clear TV-table bowl is more fully filled with irregular pale popcorn. A second white decorated bowl and a small assortment of original miniature figures accompany the existing toy horses.
- The dark wooden rocking chair has more pronounced curled arm ends, within its established footprint.
- The small folk textile above the headboard has more specific visible figures, buildings, foliage and stitched color regions. Areas obscured by people or objects remain authored interpretations; no obscuring person is copied into the wall art.
- Three outfits remain on the closet rail: mirrored RESER shirt, striped polo and taekwondo uniform. Jared requested removal of the blue shirt with suspenders and navy tracksuit. The remaining garments keep their artwork and dimensions, with evenly spaced hangers. The comic stack and unified toy display retain their separate shelves.
- The fan-shaped hanging near the bedroom blinds is omitted at Jared's request. The red curtains, white louvers, rocking chair and folk textile remain.

For garment and bath construction, see [Photo clothes and bath](PHOTO_CLOTHES_AND_BATH.md). The integrated previews render the actual project meshes and materials with offline lighting. They are model reviews, not claims of browser GPU performance.

## Verification

`node scripts/verify_racing_set.mjs` checks real table support and clearance from the comic, upward-facing track surfaces and bridge clearance, moving cars staying on the table, unchanged GPU resource references, and complete era/visibility behavior. The app event checks exercise the actual RAF update and both Space and the touch action, including key-repeat protection and hidden-page pause. Existing geometry/navigation checks cover room and furnishing access in both years.
