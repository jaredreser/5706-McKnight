# 1982 and 1986 furnishings

The reconstruction has two mutually exclusive years. **1986 is the default.** It keeps the photographed yellow bed, childhood keepsakes, school-sized clothes and comics. **1982** substitutes a small crib, shows the baby carriage and spring horse in the backyard, and adds Mom's green bicycle with its yellow rear child carrier on the garage approach. The two years reuse the existing room, exterior and furniture geometry. Switching years does not reload textures, reset the television, or rebuild the house.

The distinction comes from Jared's explicit baby-era and little-boy-era request. The supplied photographs do not establish a complete inventory for either year. Objects without a clear date remain available in both years unless their support is itself specific to one year.

## Object assignments and evidence

| Object or group | 1982 | 1986 | Basis |
| --- | --- | --- | --- |
| `child-crib-1982` | Visible | Hidden | Jared requested a crib for the baby era. Its exact design is not visible in the photographs, so the cream paint, plain wood details and dimensions are inferred. |
| `child-bed` | Hidden | Visible | The photographed yellow mattress, pillow, dark bolster with yellow ribbons, skirt and frame belong to the later-childhood sleeping arrangement. |
| `child-patchwork-quilt`, `child-headboard-shelves` | Hidden | Visible | These belong to the later bed and its photographed headboard arrangement. |
| Headboard boats, handled case, cat figure, globe toy, books, owl and radio | Hidden | Visible | These disappear with their headboard support. Their individual acquisition dates are unknown. |
| `child-stuffed-tiger`, `child-red-yarn-rag-doll`, `child-yellow-cloth-animal` | Hidden | Visible | They rest on the yellow mattress or folded quilt. They are not moved into the crib. |
| `child-small-brown-plush` | Visible | Visible | The small toy remains on the carpet outside both sleeping footprints. Its exact acquisition date is unknown. |
| `child-yellow-drummer-lamp-1982` | Visible | Hidden | An alternative supported placement of the same photographed lamp on the existing west shelf. This placement is inferred. |
| `child-yellow-drummer-lamp` | Hidden | Visible | Original photographed yellow drummer lamp position on the headboard upper shelf. |
| `child-blue-soldier-lamp` | Visible | Visible | Retains its existing west-shelf position. |
| `child-reser-shirt`, `child-red-striped-polo`, `child-taekwondo-uniform` | Hidden | Visible | Assigning these child-sized outfits to 1986 is an explicit later-childhood inference. Their individual hangers switch with the clothes. |
| `child-comic-stack`, `child-table-comic` | Hidden | Visible | Later-childhood inference. Their closet shelf and low table remain present in both years. |
| `photo-baby-carriage`, `photo-spring-horse` | Visible | Hidden | Jared explicitly requested both objects only in 1982. The carriage album photograph is labeled March 1982. |
| `photo-mothers-bicycle` | Visible | Hidden | Mom's dark green adult bicycle with the yellow rear child carrier follows `IMG_9950.jpeg` and Jared's baby-era request. Its dimensions and west-apron resting location are inferred. |
| `photo-red-bicycle` | Hidden | Visible | Later-childhood inference from the photograph of Jared riding the red bicycle. |
| `backyard-toddler-swing` | Visible | Hidden | The wooden slatted seat is visible in IMG_0023. Assigning it to the baby era is an interpretation, since this photograph is undated. |
| `backyard-horse-swing` | Hidden | Visible | The photographed flat wooden tandem horse swing occupies the same playset slot in the later era. Its acquisition date is unknown; this keeps the existing two-seat frame. |
| `backyard-child-picnic-table`, `kitchen-child-water-cup`, `kitchen-child-food-cup` | Visible | Visible | The new photo establishes their appearance but no exact dates. Cups are placed indoors as requested; the child table stays outdoors. |
| `child-closet-toy-shelf` | Lower tray and blank white backing visible | Lower tray and white backing visible | Display placement is an estimate; the intermediate shelf is removed. |
| `child-closet-toy-scene` | Hidden | Visible | One photographic scene holds all 17 requested collection members. Pretender Bumblebee is a 1989 exception; exact ownership dates are unknown. |
| `family-green-padded-chair`, `family-corner-hex-table`, `family-telephone-table` and their supported details | Visible | Visible | The baby-era photos establish the corner's appearance. Retaining these household furnishings in 1986 is an explicit continuity assumption; no replacement date was supplied. |
| Other furnishings, walls, curtains, rocking chair, low table, closet rail, drawer storage and room artwork | Visible | Visible | No unsupported date assignment is made. |

The television's complete 45-photo slideshow remains the same in both years, at five seconds per photograph. It presents the reference collection rather than claiming that each photograph was taken in the selected year. The rear photo's green woven chair, pale window curtains, concrete margin, roof ventilators, and electrical fittings are shared between both years because the photograph does not establish a dated change. Jared's confirmed kitchen and utility door assignments also apply to both years. The corrected ceramic cookie jar and four stacks of red/yellow/blue table-support bins are shared because no date-specific change was supplied. The six supplied object-reference photos are included on the television. Downloaded web references, isolated toy cutouts and the combined closet scene are excluded from that slideshow. Modern surrounding objects are not imported into either period scene.

The 17 requested toys appear together in one continuous white-background closet image in 1986, including the explicitly requested 1989 Pretender Bumblebee as a documented memory exception. The source toys are manually isolated and combined while the original files remain unchanged. The single scene uses one stable 2184 × 522 runtime texture from a 3640 × 870 PNG. Its lower tray and blank white backing remain in 1982; switching years only changes the scene's visibility. The 17 `child-closet-toy-*` member IDs remain collection metadata rather than separate physical photo cards. [Display arrangement and provenance](CLOSET_TOYS.md).

## Crib and support geometry

`dist/js/childhood-crib.js` exports `buildChildhoodCrib(THREE, site, plan, anchors)`. It takes the existing `anchors.bed` center and places the crib entirely inside the later bed footprint:

| Property | Value |
| --- | --- |
| Center | X = 7.10 m, Z = -3.18 m |
| Footprint | 0.82 m east-west by 1.46 m north-south |
| Total height above the room floor | 1.04 m |
| Flat yellow mattress | 0.69 m by 1.29 m by 0.07 m |
| Mattress top above the room floor | 0.37 m |
| Room floor elevation | World Y = 0.465 m |

Four cream posts, plain rails and vertical slats make a restrained period interpretation. The crib contains the flat mattress only. The later pillow, bolster, quilt, bulky plush toys and headboard objects remain hidden. This is a visual reconstruction, not a specification of the original crib.

Both soldier lamps retain the existing 82% scale. In 1982, the yellow drummer is centered at X = 2.65 m, Z = -2.52 m on the west shelf. The blue soldier remains at X = 2.65 m, Z = -2.92 m. Both bases contact the shelf's top at 1.08 m above the room floor, their complete footprints lie within the shelf, and their shades do not overlap. The 1986 yellow lamp and the 1982 alternative are built once and are mutually exclusive.

The floor-supported brown plush remains beyond the bed foot, against the east wall and outside the crib footprint. No plush is placed inside the crib. Furniture positions and the bed's south-facing headboard orientation are unchanged when returning to 1986.

## Runtime contract

The shared furnishing kit and the public furnishing and photo-prop builders expose:

```js
model.setEra(1982);      // Returns the selected number; accepts 1982 or 1986 only.
model.getEra();          // Returns 1982 or 1986; initial value is 1986.
model.setVisible(false);
model.setVisible(true);
```

`buildFurnishings` additionally exposes:

```js
furnishings.setCutaway(true);
furnishings.getRoomSummary('child');
furnishings.getRoomSummary('child-closet');
```

`furnishingRoomSummaries` remains the default 1986 lookup for compatibility. `furnishingEraRoomSummaries` contains the two child-bedroom and closet descriptions. The public `getRoomSummary(roomId)` selects the appropriate era description and falls back to the existing description for all other rooms.

### Item, batch and collider metadata

- Every item record has `eras`, an array containing `[1982]`, `[1986]`, or `[1982, 1986]`. Unspecified items receive both years. Unsupported values and empty era lists are rejected.
- `item.active` records eligibility in the current year. It is independent of the temporary furniture-comparison visibility setting.
- Batched meshes have `userData.eras` and `userData.furnishingIds`. Geometry is grouped by era, neighbor ownership, material and shadow flags. Items with different year assignments never merge into the same render batch.
- Each collider has the same `eras` membership as its item. Its `enabled` flag is true only when the selected year includes that item and furnishings are shown.
- `group.userData.currentYear` records the selected year. `setEra` rejects unsupported years before changing state.

The public `items` and `colliders` arrays, their record objects, and mesh, geometry, material and texture references remain stable. The photo props retain their existing detailed collision parts. Era switching changes their `enabled` flags instead of replacing those parts or appending new obstacles.

Comparison visibility and cutaway are composed with the year selection. Switching years while furnishings are hidden leaves their collision volumes disabled. Restoring comparison visibility enables only the selected year's objects. Bedroom wall skins and the TV-room finish group continue to honor cutaway. Era changes do not call the television's power switch or alter its current power and playback state.

### Neighbor geometry

The same batching update recognizes any case-insensitive `neighbor` substring in `spatialScope`, including the existing cable tree's `east-neighbor` scope. Such item records and their entire render batches carry `monochrome: true`. Their meshes stay separate from own-property meshes even when they use the same material or branches overhang the lot. The property-color controller applies the grayscale treatment. The furnishing kit does not clone or change material colors itself.

## Verification

Run the focused deterministic checks with:

```sh
node scripts/verify_eras.mjs
```

The checks cover era and neighbor batch separation, selected-year mesh and collision state, the crib's measured bounds and mattress, shelf support and lamp separation, comparison/cutaway composition, outdoor prop assignment, stable scene resources and collider references, preserved television power and texture identity, and the real east-neighbor cable tree's metadata. They do not require WebGL, a browser, original photographs or network access. The separate application and render checks cover the user controls and visual result.

## V24 refinements shared across eras

The front now has white shutters and simple six-pane window grids. The right/front window is narrowed to an estimated 2.20 m with its bedroom window dressing aligned. The fuller pre-v19 bushes are restored. The fan-shaped bedroom hanging, the two newer closet outfits and the tall patio plant are removed. The 1986 closet keeps the mirrored RESER shirt, striped polo and taekwondo uniform. Its existing 17-toy scene is unchanged. The red child bicycle remains a 1986 object and retains its original paint even on the street; Mom’s green bicycle with the yellow child seat remains exclusive to 1982.
