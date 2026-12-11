# Childhood bedroom, closet and bath from family photographs

The v9 interior photo pass adds the bedroom furniture and keepsakes, remembered closet garments, and the hall bathtub's photographed white tile and ceramic soap holder. Existing room boundaries and exterior openings remain unchanged.

The v10 refinement makes both lamps 18% smaller, places the toys along the east wall side facing west into the room, and improves the two photographed shirts. The Time Machine is on the low wooden table; Off on a Comet tops a closet comic stack on a small low shelf. See [keepsake placement](CHILD_KEEPSAKES.md), [shirt details](CHILD_CLOTHES_AND_BATH.md), and [comic sources](COMIC_COVERS.md) for the current dimensions and treatment.

The bedroom pass uses Jared's explicit orientation: he is **facing north while sitting on the bed in `IMG_9956.jpeg`**. The shelves and objects behind him are therefore at the south end of the room. For the camera looking south at him, photograph-left corresponds to east, or increasing model X.

The room remains inside its existing calibrated polygon, X **2.35 to 7.755964 m** and Z **−4.85 to −1.80 m**. The floor is Y **0.465 m**. Furniture sizes and precise resting positions are estimates from the photographs rather than recovered measurements.

## Evidence and modeled treatment

| Reference | Evidence used |
| --- | --- |
| `IMG_9962.jpeg` | Golden yellow mattress cover; dark lower bed fabric; dark bolster with yellow ties; very low wood play surface; dark curved rocking chair with red upholstery; white horizontal window louvers and red curtains gathered with dark ties |
| `IMG_9956.jpeg` | Open wooden headboard shelves behind the north-facing child, pale blue wall, yellow drummer lamp, boats and smaller keepsakes, the small folk textile, and white ringer shirt with mirrored RESER lettering |
| `IMG_9955.jpeg` | Stuffed-animal silhouettes and colors, including the yarn-haired rag doll, large orange-and-black tiger, yellow cloth animal and small brown plush toy |
| `IMG_9948.jpeg` | Geometric patchwork in dark blue-gray, rust red and yellow, with visible stitched joins and small patterned yellow pieces |
| `IMG_9963(1).jpeg` | Tall red frame around the airplane needlepoint beside a red curtain; the upper four unobstructed airplanes supply the only source-photo texture |
| `IMG_9964(1).jpeg` | Red, cream and dark horizontal stripes and small collar of the bicycle polo, reproduced as a closet shirt |
| `IMG_9954.jpeg` | White square bath tiles and the central ceramic soap holder with rounded upper lip and lower tray |

The prints have aged and their color casts vary. The model uses the relative colors of the surfaces without treating any sampled pixel as a definitive paint measurement.

## Furniture and support surfaces

All heights below are relative to the room floor.

| Item | Position and size | Notes |
| --- | --- | --- |
| Yellow bed | Center X **7.10**, Z **−3.18**; **1.02 × 1.98 m** footprint | Pillow and bolster are at the south/head end. The yellow top is approximately **0.60 m** high. Navy fabric hangs below the mattress. |
| Dark bolster | Across the south end behind the ivory pillow | Cylindrical body, two yellow bindings, modeled bow loops and ribbon tails. |
| Folded geometric quilt | Center Z **−3.94** on the bed; **0.99 × 0.34 m** | Top approximately **0.66 m**. This resting position is inferred so the yellow cover remains visible. The geometric texture is original procedural artwork based on the photograph. |
| Headboard shelves | Center X **7.10**, Z **−1.995**; **1.27 × 0.27 m** footprint | Two open support surfaces at **0.73 m** and **1.13 m**. Existing wall color remains visible through the shelves. |
| Low play table | Center X **5.05**, Z **−3.22**; **1.08 × 0.80 m** | Top **0.36 m**, replacing the earlier 0.59 m table interpretation. Rounded wooden top, low legs and aprons. |
| Rocking chair | Center X **3.65**, Z **−2.47**; **0.74 × 0.94 m** footprint | Approximately **1.12 m** tall, with curved runners and arms, wood spindles, red seat and back cushions. Its exact position is inferred. |

The existing northern drawer chest and western low shelf remain in their approved positions. Separate keepsake geometry uses the returned `anchors` object to place the lamps, boats, handled case, radio, globe toy, cat, owl and stuffed toys on actual supports. The yellow drummer lamp occupies the eastern end of the headboard's upper shelf, matching photograph-left. The blue soldier lamp uses the western low shelf's **1.08 m** top surface. Both lamps have modeled figures and pleated yellow shades. No extra standing furniture was introduced solely to support that lamp.

## Walls and window

The pale blue finish consists of thin inside planes placed just in front of the existing wall faces. The north entry and closet openings come directly from `floorPlan.walls`. The original south window opening, **3.5701 m wide** at X **4.78255 m**, remains unchanged. Its bottom is **0.495 m** above the floor and its height is **1.48 m**.

Three white louvered panels, slim stiles and tilt rods sit inside that opening. Red cloth has modeled vertical folds and a narrower gathered section around each dark tie. The curtain assembly sits 55 mm farther into the room than its original position to clear the louvers. The eastern panel gathers 0.20 m farther west to clear the unchanged headboard bookcase. These offsets resolve mesh intersections while preserving the window opening. The window treatment is decorative and adds no walking collider.

The room receives a thin warm-brown carpet surface. The wall finish has its own material batch so `setCutaway(true)` can hide it with the original cutaway walls, while normal walking views show the pale blue finish.

## Framed artwork

The red frame displays an **original-pixel crop containing the upper four unobstructed airplanes** from `IMG_9963(1).jpeg`. The crop is stored as `dist/assets/bedroom/airplane-needlepoint.webp`, **256 × 840 pixels**. The full photographed panel's lower-right portion is hidden behind the child, so the full panel has **not** been reconstructed. No generated or inferred airplane imagery fills that missing section.

`assets.airplaneTexture` supplies this crop to the module, and `assets.airplaneAspect` supplies its width-to-height ratio. The red frame preserves the crop's ratio while fitting a maximum visible area **0.43 m wide by 1.56 m high**. Its proportions therefore describe the visible crop, not a recovered measurement of the entire original framed panel.

The small folk textile above the headboard is an original procedural interpretation of the visible dark background, village shapes, figures, muted greens and warm reds. It is not represented as an exact copy of the photographed needlework.

## Closet garments

Three hanging garments occupy the existing child closet. Their modeled sizes and spacing are estimates; the closet opening and access remain unchanged.

| Garment | Photographed or remembered detail |
| --- | --- |
| RESER ringer shirt | White cotton, blue-gray collar and sleeve bands, and the navy surname **RESER** mirrored across the complete word and the glyphs themselves, as shown in the bed photograph. |
| Bicycle polo | Rust-red and cream horizontal bands with the photograph's thicker muted dark stripes, short sleeves and a small polo collar, from the red bicycle photograph. |
| Taekwondo uniform | White jacket and trousers, plain white belt, a basic black-and-white yin-yang chest patch and a red-and-blue taegeuk sleeve patch, following Jared's request. Exact patch placement is inferred; no school emblem or rank has been added. |

The garments are original geometry with procedural cloth, lettering and patch textures. The uniform replaces the earlier generic hanging uniform. The wardrobe review view isolates the clothes at their actual closet coordinates against a neutral backing so the details can be seen without the doorway piers.

## White-tile bath

The hall tub/shower stays in its approved position along the bathroom's north wall. The bath photograph supplies white glazed square tiles on the long wall and shower end, with the ceramic soap holder centered along the long wall. The holder has a rounded wall flange, shallow concave recess, curved upper lip, rounded lower tray and shallow drainage ridges.

The model estimates a **108 mm** tile module and places the holder center **1.12 m above the bathroom floor**. These are working dimensions inferred from the photograph. Other bathroom fixtures and the master shower retain their earlier interpretations.

## Source photographs and privacy

The full family photographs, portraits and bath photograph are private references and are not included in the public site or its source asset bundle. Only the isolated airplane-art crop is extracted from those photographs for use as a texture. The model includes no photographed people. Bedroom fabrics, garments, lamps, toys, bath surfaces and the small folk textile are authored geometry or procedural textures informed by the references. The two printed comic covers have separate sources documented in `COMIC_COVERS.md`.

The crop preserves the original visible artwork instead of fabricating the panel's occluded area. Color choices for the remaining model still reflect interpretation of aged prints rather than exact original paint or fabric measurements.

## Implementation and verification

`dist/js/childhood-bedroom.js` exports `buildChildhoodBedroom(THREE, site, plan, assets)`. It returns the normal furnishing kit result, `anchors`, notes, and a `setCutaway` method. The solid items are the bed, headboard shelves, low table and rocking chair. Wall liners, carpet, quilt, curtains and framed pictures are decorative.

The bedroom furniture module contains **10 items**, **4 colliders**, **20 material batches**, and **15,278 triangles**. All position, normal and UV attributes are finite, and all geometry stays within the room polygon. Its four solid footprints are the bed, headboard shelves, low table and rocker. Separate modules supply the shelf keepsakes, stuffed toys and garments.

The integrated v10 scene passes **27 geometry check groups** and contains **86 interior assemblies**. Its 5 cm navigation grid, using actual collision boxes and a 22 cm avatar radius, reaches all **17 rooms, closets and halls** and walking approaches to all **54 solid furnishings**. All **15 app DOM integration groups** pass, including the regression that hides the bedroom's inside wall finish in cutaway and restores it for walking views. These deterministic checks use renderer mocks and do not establish live WebGL rendering or mobile performance.

Offline previews use the actual exported scene geometry, material assignments, procedural textures and airplane-art crop. Their lighting approximates the browser renderer. The available cloud preview environment reports disabled WebGL, so live browser graphics remain unverified.

The generated furnished plan should omit decorative wall-finish/window-dressing footprints or draw them beneath furniture. Their metadata describes their real extents, including the nearly room-size wall-liner group.

## Review views and scene exports

- [Bedroom](../dist/previews/childhood-room.webp)
- [Headboard and keepsakes](../dist/previews/child-headboard.webp)
- [Airplane art, window and blue lamp](../dist/previews/child-window-details.webp)
- [Closet garments](../dist/previews/child-wardrobe.webp)
- [White-tile bath](../dist/previews/white-tile-bath.webp)

`--room-photos` removes the house roof and ceilings for offline lighting while keeping the wall finishes. `--wardrobe-only` exports the garments at their actual closet positions with a neutral review backing. From the repository root:

```sh
node scripts/export_preview_scene.mjs --room-photos --output /tmp/mcknight-room-photos/scene.json
blender -b --python scripts/render_previews.py -- --scene /tmp/mcknight-room-photos/scene.json --output dist/previews --views childhood-room,child-headboard
blender -b --python scripts/render_previews.py -- --scene /tmp/mcknight-room-photos/scene.json --output dist/previews --views white-tile-bath,child-window-details
node scripts/export_preview_scene.mjs --wardrobe-only --output /tmp/mcknight-wardrobe/scene.json
blender -b --python scripts/render_previews.py -- --scene /tmp/mcknight-wardrobe/scene.json --output dist/previews --views child-wardrobe
```
