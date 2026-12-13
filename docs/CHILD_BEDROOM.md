# Childhood bedroom, closet and bath from family photographs

## The 1987 home video

**Color reference for future work.** Jared confirms the walls are white. Treat the tape’s orange and red cast and crushed shadows as recording artifacts. Preserve the differences between real reds, golds, greens and blues. Avoid sampling darkened corners to set base paint colors.

| Frame | Visible evidence and placement |
| --- | --- |
| IMG_0160 and IMG_0169 | Wood-framed corkboard on the east wall, snowman, bunny, school papers, dinosaur calendar and clock. Red shelves and the village picture meet it around the south corner. |
| IMG_0161 through IMG_0163 | Walnut kneehole desk at the north wall. Duck on a box, conch and scallops, Pinocchio, Kachina and the blue soldier lamp. The airplane panel hangs near the northeast corner beside the tied curtains. |
| IMG_0164 and IMG_0165 | Three games in the closet with a dark platform for the soldiers and Dad’s football cutout. The card uses the actual visible photo with a traced outline. |
| IMG_0166 through IMG_0168 | Red unit with three upper bays and two smaller right openings. The top holds the wooden skeleton, handmade barn, moccasins and two purple birds. Alphie and the rabbit sit above the airplane. |
| IMG_0170 | Two stuffed animals sit on the carpet at the west end of the desk, by the closet opening. The tawny one sits on the left and the one with a cowboy hat sits on the right. |
| IMG_0256 | Playskool Alphie has an ivory shell, a silver face surround, five answer keys on each side, six green keys and one blank. The face, addition card and its heading use the supplied photograph. |

The desk is estimated at 1.62 × 0.53 × 0.82 m. The west shelves are 1.69 × 0.36 × 1.44 m. The lower desk drawers, printed vehicles, barn detailing, colors and small toy shapes are interpretive. The model retains the hinged family photographs at their previous height. A low game platform leaves clearance for the moving uniform. The south window, bed and room retain their original dimensions. The east window center shifts from Z −3.57 to −3.99 m to fit the board alongside the window. That offset is an estimate.

The shelf view keeps Alphie beside the bunny. The shell, stepped head, ribbed arms, keys and striped shoes are modeled in three dimensions. Only the printed regions are sampled from the reference. The sides and depth are estimated from the front view.

The doorway view looks east toward the pair. The dark area around the left toy’s head is interpreted as a mane. The other toy has raised paws, a red shirt, a tied cord and a straw hat with a curled brim. Their exact identities, dimensions and colors remain uncertain.

The game uses three perspective-corrected video samples with mild channel balancing and three unaltered-color samples from the Alphie photograph. `scripts/extract_childhood_textures.mjs` records the sample positions and gains. Only these small regions of the new frames enter the build. The cutout silhouette in `childhood-games.js` follows the source image and preserves its low resolution. No replacement face or jersey lettering was drawn. The other objects use original geometry and lettering. The 1981 nursery retains its own dresser and lamp locations.

## Earlier 1987 photograph refinement

The closer `IMG_0055.jpeg`, dated **1987 by Jared**, replaces the earlier generic wall-art interpretation with a recreation of the specific photographed painting. Its size and position now follow the visible shelf relationship: 0.81 m wide, approximately 0.488 m high, center X 6.94 m and bottom 1.33 m above the floor. The image is unmirrored, faces north and has no added decorative frame. The existing painting item remains shared between 1981 and 1987, with its 1981 presence still an interpretation. [The new painting record](BEDROOM_PAINTING_1987.md) describes the source, restored areas, texture and validation.

The 1987 keepsakes also follow this closer photograph, including the boats, drummer lamp, handled case, blue globe, pale owl, radio and gray long-eared animal figure. See [current keepsake details](CHILD_KEEPSAKES.md). The shelf, bed, room shell and nursery support layout retain their established anchors.

The earlier implementation notes below retain their original 1982/1986 era labels where present. Current application eras are **1981/1987**.

## Earlier room reconstruction

The v9 interior photo pass adds the bedroom furniture and keepsakes, remembered closet garments, and the hall bathtub's photographed white tile and ceramic soap holder. Existing room boundaries and exterior openings remain unchanged.

The v10 refinement makes both lamps 18% smaller, places the toys along the east wall side facing west into the room, and improves the two photographed shirts. The Time Machine is on the low wooden table; Off on a Comet tops a closet comic stack on a small low shelf. See [keepsake placement](CHILD_KEEPSAKES.md), [shirt details](CHILD_CLOTHES_AND_BATH.md), and [comic sources](COMIC_COVERS.md) for the current dimensions and treatment.

The v21 table correction replaces its wooden legs and aprons with **four stacks of three open-front plastic bins**. Jared confirms that all four stacks supported the wooden slab; `IMG_0036.jpeg` supplies two sample stacks and their shape and colors. The table remains in its approved position and at its existing low height in both years.

The bedroom pass uses Jared's explicit orientation: he is **facing north while sitting on the bed in `IMG_9956.jpeg`**. The shelves and objects behind him are therefore at the south end of the room. For the camera looking south at him, photograph-left corresponds to east, or increasing model X.

The room remains inside its existing calibrated polygon, X **2.35 to 7.755964 m** and Z **−4.85 to −1.80 m**. The floor is Y **0.465 m**. Furniture sizes and precise resting positions are estimates from the photographs rather than recovered measurements.

## Evidence and modeled treatment

| Reference | Evidence used |
| --- | --- |
| `IMG_9962.jpeg` | Golden yellow mattress cover; dark lower bed fabric; dark bolster with yellow ties; very low wood play surface; dark curved rocking chair with red upholstery; white horizontal window louvers and red curtains gathered with dark ties |
| `IMG_9956.jpeg` | Open wooden headboard shelves behind the north-facing child, white wall, yellow drummer lamp, boats and smaller keepsakes, the small folk textile, and white ringer shirt with mirrored RESER lettering |
| `IMG_9955.jpeg` | Stuffed-animal silhouettes and colors, including the yarn-haired rag doll, large orange-and-black tiger, yellow cloth animal and small brown plush toy |
| `IMG_9948.jpeg` | Geometric patchwork in dark blue-gray, rust red and yellow, with visible stitched joins and small patterned yellow pieces |
| `IMG_9963(1).jpeg` | Tall red frame around the airplane needlepoint beside a red curtain; the upper four unobstructed airplanes supply the needlepoint texture |
| `IMG_9964(1).jpeg` | Red, cream and dark horizontal stripes and small collar of the bicycle polo, reproduced as a closet shirt |
| `IMG_9954.jpeg` | White square bath tiles and the central ceramic soap holder with rounded upper lip and lower tray |
| `IMG_0036.jpeg` | Two example stacks of molded open-front storage bins, red below yellow below blue, with low sloping front lips and raised side ribs; Jared specifies four such stacks beneath the play table |

The prints have aged and their color casts vary. The model uses the relative colors of the surfaces without treating any sampled pixel as a definitive paint measurement.

## Furniture and support surfaces

All heights below are relative to the room floor.

| Item | Position and size | Notes |
| --- | --- | --- |
| Yellow bed | Center X **7.10**, Z **−3.18**; **1.02 × 1.98 m** footprint | Pillow and bolster are at the south/head end. The yellow top is approximately **0.60 m** high. Navy fabric hangs below the mattress. |
| Dark bolster | Across the south end behind the ivory pillow | Cylindrical body, two yellow bindings, modeled bow loops and ribbon tails. |
| Folded geometric quilt | Center Z **−3.94** on the bed; **0.99 × 0.34 m** | Top approximately **0.66 m**. This resting position is inferred so the yellow cover remains visible. The geometric texture is original procedural artwork based on the photograph. |
| Headboard shelves | Center X **7.10**, Z **−1.995**; **1.27 × 0.27 m** footprint | Two open support surfaces at **0.73 m** and **1.13 m**. Existing wall color remains visible through the shelves. |
| Low play table | Center X **5.05**, Z **−3.22**; **1.08 × 0.80 m** | Top **0.36 m**, replacing the earlier 0.59 m table interpretation. The existing rounded wooden slab is supported by four corner stacks of open-front red, yellow and blue plastic bins. |
| Rocking chair | Center X **3.65**, Z **−2.47**; **0.74 × 0.94 m** footprint | Approximately **1.12 m** tall, with curved runners and arms, wood spindles, red seat and back cushions. Its exact position is inferred. |

In 1987 the desk and red shelving replace the provisional chest and low bookcase. Separate keepsake geometry uses the returned `anchors` object to place the lamps, boats, handled case, radio, globe toy, cat, owl and stuffed toys on actual supports. The yellow drummer lamp occupies the eastern end of the headboard's upper shelf, matching photograph-left. The blue soldier lamp uses the western low shelf's **1.08 m** top surface. Both lamps have modeled figures and pleated yellow shades.

In 1982, the newly supplied `IMG_0043.jpeg` establishes a dark changing dresser and a small pale cabinet holding the blue soldier lamp. The dresser faces east from the west wall, as Jared specified. The later western shelf is hidden in that year. The blue lamp uses the pale cabinet's **0.82 m** top, and the yellow drummer lamp rests on the existing northern drawer chest, an estimated placement. A pale draped cover, white contoured pad, pink-lidded powder container and enlarged rainbow mobile follow the photograph. The white woven carrier from `IMG_0042.jpeg` is placed near the crib; the exact position and low portable base are inferred. See [the changing arrangement](CHILD_CHANGING_TABLE.md) and [baby photo props](BABY_PHOTO_PROPS.md). All these nursery substitutions disappear in 1986.

### Four stacks beneath the play table

Each support column contains exactly three bins: **red on the bottom, yellow in the middle and blue on top**. Their fronts have an actual open mouth above a low trapezoid lip, tall side and rear walls, molded stacking ribs, narrow ledges and empty recessed interiors. The front shoulders slope toward the lip; darker interior plastic adds depth without closing the opening with a flat dark panel. The wooden slab remains the original **35 mm** thick. The previous legs and aprons are removed so they cannot hide the blue bins.

The bins are estimated at **0.24 m wide × 0.22 m deep × 0.10833 m high**. Three bins reach the slab underside at **0.325 m above the floor**, or world Y **0.790 m**. The bottom bins start at the floor, world Y **0.465 m**, and the top stays at world Y **0.825 m**. These compact dimensions fit the already approved low table. They are not measurements of the sample bins or recovered historical dimensions.

| Support column | Center X | Center Z | Opening direction |
| --- | --- | --- | --- |
| Northwest | 4.65 m | −3.49 m | North, away from the table center |
| Northeast | 5.45 m | −3.49 m | North, away from the table center |
| Southwest | 4.65 m | −2.95 m | South, away from the table center |
| Southeast | 5.45 m | −2.95 m | South, away from the table center |

All twelve bins are empty. The contemporary surroundings and objects in the example photograph are not added to the bedroom. The bin supports are visible in **1982 and 1986**, following the table's existing shared-era assignment. The race set, controller, cord and Time Machine comic retain their original positions, heights and 1986 visibility. The original conservative tabletop collider remains unchanged; individual bins do not add navigation obstacles.

The assembly remains `child-table`. Its `tableBinSupports` metadata records the source, dimensions, four columns and each bin's actual bounds. Bin geometry uses IDs of the form `child-table-bin-north-west-red`; the four corner names combine with the three colors to identify all twelve. The six plastic materials, one exterior and one recessed interior per color, are batched across the columns.

## Walls and window

The white finish consists of thin inside planes placed just in front of the existing wall faces. The north entry and closet openings come directly from `floorPlan.walls`. The original south window opening, **3.5701 m wide** at X **4.78255 m**, remains unchanged. Its bottom is **0.495 m** above the floor and its height is **1.48 m**.

Three white louvered panels, slim stiles and tilt rods sit inside that opening. Red cloth has modeled vertical folds and a narrower gathered section around each dark tie. The curtain assembly sits 55 mm farther into the room than its original position to clear the louvers. The eastern panel gathers 0.20 m farther west to clear the unchanged headboard bookcase. These offsets resolve mesh intersections while preserving the window opening. The window treatment is decorative and adds no walking collider.

The room receives a thin warm-brown carpet surface. The wall finish has its own material batch so `setCutaway(true)` can hide it with the original cutaway walls, while normal walking views show the white finish.

## Framed artwork

The red frame displays an **original-pixel crop containing the upper four unobstructed airplanes** from `IMG_9963(1).jpeg`. The crop is stored as `dist/assets/bedroom/airplane-needlepoint.webp`, **256 × 840 pixels**. The full photographed panel's lower-right portion is hidden behind the child, so the full panel has **not** been reconstructed. No generated or inferred airplane imagery fills that missing section.

`assets.airplaneTexture` supplies this crop to the module, and `assets.airplaneAspect` supplies its width-to-height ratio. The red frame preserves the crop's ratio while fitting a maximum visible area **0.43 m wide by 1.56 m high**. Its proportions therefore describe the visible crop, not a recovered measurement of the entire original framed panel.

The earlier procedural folk-textile interpretation has been superseded by the **IMG_0055 painting recreation** described above and in [BEDROOM_PAINTING_1987.md](BEDROOM_PAINTING_1987.md). The old procedural module is retained only as historical source and is no longer used by the bedroom renderer.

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

The bedroom uses the isolated airplane-art crop and the three later video samples. The television slideshow has its own selection of earlier photographs. Bedroom fabrics, garments, lamps, toys, bath surfaces and the small folk textile are authored geometry or procedural textures informed by the references. The two printed comic covers have separate sources documented in `COMIC_COVERS.md`.

The crop preserves the original visible artwork instead of fabricating the panel's occluded area. Color choices for the remaining model still reflect interpretation of aged prints rather than exact original paint or fabric measurements.

## Implementation and verification

`dist/js/childhood-bedroom.js` exports `buildChildhoodBedroom(THREE, site, plan, assets)`. It returns the normal furnishing kit result, `anchors`, notes, and a `setCutaway` method. The solid items are the bed, headboard shelves, low table and rocking chair. Wall liners, carpet, quilt, curtains and framed pictures are decorative.

The current bedroom furniture module contains **11 items**, **4 colliders**, **31 material batches**, and **22,762 triangles**. Its four solid footprints are the bed, headboard shelves, low table and rocker. Separate modules supply the shelf keepsakes, stuffed toys and garments.

The v21 checks build the actual scene and confirm four columns, twelve bins, the red/yellow/blue order, floor contact, contact between adjacent bins and contact with the slab underside. Twelve rays pass through the front openings and hit the recessed rear interiors. All position, normal and UV attributes are finite. The table footprint, top surface, all bedroom anchors, all other bedroom item metadata and the four bedroom colliders match the pre-edit baseline. The racing set and comic geometry hash is identical to that baseline. All **four racing-set regression groups** pass, including support heights, moving cars, controller start/stop and era switching. These are geometry and behavior checks, not live browser graphics tests.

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

## Single photographic closet toy scene

The v23 refinement combines all 17 unique requested toys into one continuous photographic scene on white above the closet clothes. The toys are manually isolated from the supplied and documented vintage reference pictures, then arranged on a common white ground with preserved proportions and relative sizes. Rancor remains substantially larger than Wicket and the TIE pilot. The original reference files remain unchanged.

One **1.82 × 0.435 m** image face sits in front of a white backing above a **1.88 × 0.30 m** wooden tray. The tray top remains **1.90 m above the floor**. The former individual cards and intermediate shelf are removed. The resulting two physical item records preserve the 17 collection-member IDs as metadata and retain one overhead collider. The clothes, comic shelf and closet access keep their existing positions.

The complete scene belongs to the **1986** memory view, including the requested **1989 Pretender Bumblebee** as an intentional memory exception. **1982** retains only the blank white backing and tray. A **3640 × 870 PNG** supplies one stable **2184 × 522 runtime texture**, shared across year changes. No image processing occurs in the animation loop.

`dist/assets/closet-toys/unified-scene.json` records the combined image's provenance, while `dist/assets/closet-toys/sources.json` remains the unchanged original-reference record. Source cutouts and composition scripts are retained in `assets/source/closet-toy-scene`. The combined image and downloaded toy references stay out of the television's unchanged 43-photo, five-second slideshow.

[Combined closet scene](../dist/previews/closet-toy-scene.webp) · [Walking-height doorway view](../dist/previews/closet-toy-scene-walking.webp) · [Display arrangement, sources and validation](CLOSET_TOYS.md).
