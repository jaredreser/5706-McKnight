# Kitchen snacks

The kitchen buffet holds Goldfish Cheddar, a Barnum’s Animals carton, a Nilla Wafers box, and a small plate containing each kind of cracker. The three package faces now use documented older visual treatments. All four items belong to both the 1982 and 1986 scenes, with the same package artwork in both years. No exact 1982-versus-1986 edition change is claimed.

## Reference and interpretation

| Package | Evidence inspected | Visual treatment | Date and household confidence |
| --- | --- | --- | --- |
| Goldfish Cheddar | Jared’s family photograph `IMG_9955.jpeg`, also preserved as TV slide 20 | Cream paper, compact Pepperidge Farm serif lettering, a small mill illustration, red CHEDDAR, dark Goldfish lettering, unsmiling fish illustrations, and two red waves near the base | The package is directly visible in a family photograph from the remembered period. The photograph does not establish a separate 1982 or 1986 edition. |
| Nilla Wafers | Original peach-torte print advertisement offered as a **1983** ad; its package depiction was visually inspected | Yellow carton, diagonal cream title band edged in red, red serif NILLA with dark Wafers below, small red Nabisco corner treatment, a milk glass and a pile of wafers | The 1983 date is the artifact seller’s attribution. The scan’s coupon fine print is too soft to independently verify an expiration or copyright year. This is the reference for a shared early/mid-1980s approximation, not proof of either exact game-year carton. |
| Barnum’s Animals | Collector Jason Liebig’s scan of a surviving **1970s** carton from the Munktiki Collection | Red and yellow circus wagon, shallow arched white BARNUM’S ANIMALS sign, central CRACKERS ribbon, small diagonal oval Nabisco seal, illustrated animals behind vertical bars, green floor strips and spoked wheels | The user requested animal crackers without naming a brand. Barnum’s is an inferred household choice. The inspected original predates the game years, so carrying its design vocabulary into 1982 and 1986 is explicitly an approximation. |

The Goldfish body keeps its full paper shape, side gussets, pinched upper section, folded top seam and curved printed front. Its serif proportions are closer to the narrow lettering in the photograph. No modern fish mascot, smiling cracker or modern orange oval logo is added. Pepperidge Farm’s own history dates the introduction of its smiling Goldfish to **1997**, later than both game years.

The animal-cracker carton retains its existing carrying cord. Its original generic circus-tent artwork has been replaced by the older branded wagon vocabulary. The printed bear, hippopotamus, elephant and rhinoceros are small authored illustrations, not traced scan pixels. The actual crackers on the plate remain elephant, lion and camel shapes.

The Nilla carton’s former horizontal title and isolated three-cookie motif have been replaced by the diagonal label, milk and many-wafer arrangement visible in the period advertisement. Typography, small logos, animal outlines, cookie illustrations and paper color are authored approximations. Original-print colors are affected by aging, scanning and lighting, so the reconstruction follows the overall palette and composition without claiming exact ink matching.

### Sources and limits

- [Pepperidge Farm, Our Story](https://www.pepperidgefarm.com/our-story/): the brand’s own account identifies the smiling cracker’s introduction as 1997. This supports excluding the later smile; it does not date every other detail of the older paper bag.
- [Original Nilla peach-torte advertisement, attributed to 1983](https://www.ebay.com/itm/224103291031), with [the inspected scan](https://i.ebayimg.com/images/g/GnIAAOSwnuBfJuTq/s-l1600.jpg): a primary visual artifact hosted by a collector/seller. The seller supplies the year attribution. The image shows the package design directly.
- [Smithsonian National Museum of American History, *Nabisco Brands, New and Exciting Recipes with Nilla Wafers*](https://americanhistory.si.edu/de/collections/archival-item/sova-nmah-ac-0510-ref915), archival item `NMAH.AC.0510_ref915`: cataloged as **1983**. This corroborates a contemporaneous Nilla recipe-book promotion, but the record is for in-person material and does **not** verify the carton artwork or either exact game year.
- [Jason Liebig, original Barnum’s Animals carton, clown lid, 1970s](https://www.flickr.com/photos/jasonliebigstuff/3867905996): the collector describes this as a pre-UPC original from packaging saved in the 1970s. [Inspected carton scan](https://live.staticflickr.com/3507/3867905996_020e9da095_b.jpg). Its earlier date is retained in the provenance rather than relabeled as an exact 1980s package.

No separate year-specific editions are invented. Both scenes share the researched treatments until a dated family photograph or dated original carton provides a basis for a real difference. Package dimensions and the buffet arrangement remain estimates.

All game artwork is generated locally with Canvas. The downloaded scans were research references only and are not shipped as assets. There are no external runtime image requests or new dependencies. Four small textures are shared by the relevant meshes: three package prints and a fine baked-cracker grain. A runtime without Canvas can still build the geometry with plain material colors.

## Placement and scale

Coordinates are in metres in the existing house coordinate system. Each item rests on `kitchen-buffet`, whose tiled top is 0.900 m above the interior floor. With the current floor elevation of 0.465 m, the world support height is 1.365 m. Package fronts face the open kitchen, approximately toward positive Z, with slight individual rotations.

| Item ID | Center X | Center Z | Declared width × depth × height | Actual modeled height |
| --- | ---: | ---: | --- | ---: |
| `kitchen-goldfish-bag` | −7.020 | −12.240 | 0.174 × 0.104 × 0.272 m | 0.2682 m |
| `kitchen-animal-cracker-carton` | −6.570 | −12.250 | 0.173 × 0.067 × 0.154 m | 0.1516 m, including handle |
| `kitchen-nilla-wafers-box` | −6.130 | −12.240 | 0.158 × 0.080 × 0.239 m | 0.2357 m |
| `kitchen-snack-plate` | −6.570 | −12.035 | 0.226 × 0.226 × 0.054 m | 0.0208 m, including food |

The declared bounds include small allowances for trim and placement. The actual plate diameter is 0.224 m. All actual geometry stays within the buffet's top surface, including the front edge of the plate. The arrangement leaves the sink, cooker, other appliances, and the passage into the family room clear.

The plate contains seven approximately 24 mm fish crackers, three approximately 39 mm animal crackers, and four 36 mm round vanilla wafers. The fish and animal outlines are extruded with small beveled edges. The wafers have domed surfaces and baked dimples. The plate is glazed ivory with a narrow navy rim that shares the existing countertop material.

## Integration

`addKitchenSnacks(THREE, kit, options)` in `dist/js/kitchen-snacks.js` adds the four surface-detail records to the existing furnishing kit before it batches the kitchen. Options specify the buffet center, support height, and optional rim material. The helper returns serializable reference, placement, era, cracker-count, and camera metadata, stored as `result.group.userData.snacks` by `buildKitchenUtility`. The `packageReferences` object records source URLs, the shared-year treatment, the inferred animal-cracker brand, and `exactYearEditionsVerified: false`.

Each item has `category: 'detail'`, `collide: false`, `supportId: 'kitchen-buffet'`, and `eras: [1982, 1986]`. Existing era, comparison, and cutaway handling therefore applies through the same furnishing-kit contract. No new movement collider is added.

Standalone snack geometry totals 5,984 triangles in 13 material batches. In the kitchen, the navy plate rim joins an existing countertop batch, so the addition requires 12 new draw batches. The three package maps are 384 × 640, 512 × 384, and 384 × 640 pixels. The shared cracker-grain map is 128 × 128 pixels.

## Validation and review

The v21 package update was checked against immutable v20 commit `b7ba5496fb4a08553fdd785723a9f523fa34cb97`. A focused build with the real Canvas implementation confirmed that every batched mesh position array, UV array, geometry part, item dimension and item placement is unchanged. The result remains four items, 5,984 triangles, 13 standalone material batches and no snack colliders. Both 1982 and 1986 make all four items active. A separate build without `document` or Canvas also passed. The actual generated texture proof was visually reviewed for label spacing, period composition and color. These checks validate the rendering/placement contract, not the unverified exact-year editions. Earlier tabletop containment and room-placement checks remain applicable because the geometry and coordinates are identical.

The integrated geometry, year-switching and application checks passed for desktop and touch inputs. [Kitchen close-up](../dist/previews/kitchen-period-snacks.webp) uses the actual exported scene geometry. Its camera is at `[-5.70, 1.95, -10.65]`, aimed at `[-6.56, 1.53, -12.25]`, with a 45 mm lens. The helper also exposes a more frontal camera at `[-6.47, 2.03, -10.925]`, looking toward `[-6.55, 1.47, -12.16]`. Offline review lighting approximates the interactive renderer.
