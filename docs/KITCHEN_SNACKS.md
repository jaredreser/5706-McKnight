# Kitchen snacks

The kitchen buffet now holds Goldfish Cheddar, a generic animal-cracker carton, a Nilla Wafers box, and a small plate containing each kind of cracker. All four items belong to both the 1982 and 1986 scenes.

## Reference and interpretation

The family photograph `IMG_9955.jpeg` shows a cream paper Goldfish bag with red Pepperidge Farm and Cheddar lettering, large dark Goldfish lettering, fish illustrations, and red waves near the bottom. The new bag follows those visible cues and has a full paper body, side gussets, a pinched upper section, a folded top seam, and a curved printed front. Its artwork is drawn originally with the Canvas 2D API. No pixels from the family photograph are copied into it, and no modern cartoon mascot is added.

The animal-cracker carton has an original red-and-cream circus design with elephant, lion, and camel silhouettes, plus a small carry cord. Its brand is intentionally unspecified because the user did not identify one. The Nilla carton uses yellow and red, clear NILLA WAFERS lettering, and original round-wafer illustrations. These are recognizable interpretations, not claims to reproduce exact archival package artwork. Package dimensions and the buffet arrangement are estimates.

All package and cracker artwork is generated locally. There are no downloaded package images, external runtime image requests, or new dependencies. Four small textures are shared by the relevant meshes: three package prints and a fine baked-cracker grain. A runtime without Canvas can still build the geometry with plain material colors.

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

`addKitchenSnacks(THREE, kit, options)` in `dist/js/kitchen-snacks.js` adds the four surface-detail records to the existing furnishing kit before it batches the kitchen. Options specify the buffet center, support height, and optional rim material. The helper returns serializable reference, placement, era, cracker-count, and camera metadata, stored as `result.group.userData.snacks` by `buildKitchenUtility`.

Each item has `category: 'detail'`, `collide: false`, `supportId: 'kitchen-buffet'`, and `eras: [1982, 1986]`. Existing era, comparison, and cutaway handling therefore applies through the same furnishing-kit contract. No new movement collider is added.

Standalone snack geometry totals 5,984 triangles in 13 material batches. In the kitchen, the navy plate rim joins an existing countertop batch, so the addition requires 12 new draw batches. The three package maps are 384 × 640, 512 × 384, and 384 × 640 pixels. The shared cracker-grain map is 128 × 128 pixels.

## Validation and review

Syntax checks passed for both kitchen modules. A focused build with the real Canvas implementation confirmed all four items, both-year eligibility, no snack colliders, actual geometry supported at the buffet top, placement inside the kitchen polygon, and complete containment on the tabletop. A separate headless build passed without `document` or Canvas. The rendered original artwork proof was inspected for readable lettering and the intended package colors.

The integrated geometry, year-switching and application checks passed for desktop and touch inputs. [Kitchen close-up](../dist/previews/kitchen-snacks.webp) uses the actual exported scene geometry. Its camera is at `[-5.70, 1.95, -10.65]`, aimed at `[-6.56, 1.53, -12.25]`, with a 45 mm lens. The helper also exposes a more frontal camera at `[-6.47, 2.03, -10.925]`, looking toward `[-6.55, 1.47, -12.16]`. Offline review lighting approximates the interactive renderer.
