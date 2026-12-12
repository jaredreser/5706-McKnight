# TV-room paneling, childhood drawings and navy kitchen counters

The TV room is the existing `family` room. This refinement preserves the room layout, the wide kitchen connection, the family/hall doorway and the large courtyard-facing window. It adds thin interior finishes and replaces the existing kitchen countertop finish.

## Evidence from the supplied photographs

| Reference | Visible evidence | Interpretation retained in the model |
| --- | --- | --- |
| `IMG_9946.jpeg` | Blue/teal upholstered couch against a warm wood-paneled wall | The wall finish behind the existing couch uses honey oak paneling. Furniture reconstruction is handled separately. |
| `IMG_9947.jpeg` | Narrow vertical grooves and broad oak-like grain behind the couch | Panels have small wavy fibers and nested cathedral grain rather than a uniform flat brown surface. The precise timber species and stain are not independently established. |
| `IMG_9960.jpeg` | Warm vertical paneling and dark navy square ceramic tiles with pale joints on a kitchen counter/pass-through edge | The 1987 surfaces use navy ceramic and a pale front edge. The photograph does not show a navy tiled floor. |
| `IMG_9961.jpeg` | Three separate, unframed childhood artworks on the wood wall: portrait at left, larger landscape sheet in the middle, smaller abstract at right | Exact individual crop textures are placed in that order, with their original aspects and relative heights. The physical sheet sizes and their placement above the south-wall couch are inferred. |

The photographs have aged print color and variable lighting. Honey oak, navy glaze and ivory grout are photo-informed finishes, not calibrated color measurements. Extending the paneling to the other existing family-room faces, and extending the photographed tile finish to the unseen kitchen counters, are documented interpretations.

## Family-room wall finish

`dist/js/tv-room-shell.js` exports:

```js
buildTVRoomShell(THREE, site, plan, assets = {})
```

The returned object contains `group`, `items`, `colliders`, `notes` and `setCutaway(on)`. It uses `createFurnishingKit` to batch the finished geometry. There are four documented items: one wall-finish assembly and three separate paper artworks. There are no additional collision boxes. `setCutaway(true)` hides these wall-attached finishes and drawings with their walls.

The oak panel skins are **4 mm thick**, with **2.4 mm vertical gaps** showing a darker backing. Panel widths vary through a repeated **195–235 mm** sequence. Four subtle finish variants carry original procedural grain, with continuous vertical UV phase above and below the openings. The fine grain is generated with canvas in the browser and preview renderer; plain honey-colored materials remain available when no canvas exists.

Wood base and top trim finish the existing walls. Thin oak overlays cover the existing doorway casing faces while remaining outside the clear apertures. The panel extent derives from the current family-room polygon. The west and east doorway intervals derive from `floorPlan.walls`; the north window cutout derives from `site.house.exteriorOpenings.familyWindow` and the established courtyard window center. The shell adds no curtain, glazing, window, door or partition.

`group.userData.panels` records the actual intervals of the panel pieces, and `group.userData.apertures` records the preserved openings. These coordinates allow inspection without treating a whole room-sized finish item as a solid obstacle.

## Exact childhood drawing textures

The builder accepts these texture keys and aspect overrides:

| Drawing | Texture asset | Aspect override | Default aspect | Modeled width × height |
| --- | --- | --- | --- | --- |
| Left portrait | `drawingPortraitTexture` | `drawingPortraitAspect` | 192 / 272 = 12 / 17 | 0.33882 × 0.48000 m |
| Center landscape | `drawingLandscapeTexture` | `drawingLandscapeAspect` | 384 / 272 = 24 / 17 | 0.67765 × 0.48000 m |
| Right abstract | `drawingAbstractTexture` | `drawingAbstractAspect` | 256 / 200 = 32 / 25 | 0.44800 × 0.35000 m |

Optional `drawingPortraitWidth`, `drawingLandscapeWidth`, `drawingAbstractWidth` and `drawingsCenterX` values adjust physical placement without changing image aspect. The ordinary three-sheet arrangement spans approximately **1.824 m**, including two **0.18 m** gaps. Portrait and landscape sheet tops are **1.99 m** above the floor; the smaller abstract top is **1.92 m** above the floor.

The south wall faces north into the room. From that viewing direction, image-left is the east side of the model, so the portrait has the largest world X coordinate. Each image plane is rotated with its original UV coordinates intact. There is no mirroring, stretching, added frame or invented drawing content. If artwork textures are unavailable, the sheets remain plain paper rather than substituting generated drawings. No full family photograph is placed on a wall.

## Kitchen finishes by year

The 1981 kitchen has a smooth pale blue surface and matching backsplash, based on the continuous edge and absence of visible grout in IMG_0102. The 1987 version follows the square navy backsplash in IMG_0109 and the tiled counter in IMG_9960. The source images show different portions of the room. The extent and timing of this change remain estimates.

The later tile pitch is 100 mm, with 2.4 mm joints on the top and 4 mm joints on the wall. The light bullnose runs across the counter front. The tiled and laminate surfaces share the same supporting cabinets and collision boxes. Both versions leave the sink openings clear and preserve the floor.

The kitchen group records both finishes in its counterFinish metadata. The era checks verify that changing years swaps the counter and backsplash together while retaining the microwave, hardware, taps and table setting.

## Construction checks

Direct construction without DOM or texture assets succeeds for both builders. All position, normal and UV values are finite.

The 96 visible oak panel pieces have no overlap with either preserved doorway or the north window opening. There are no navy tile vertices inside the two open sink-bowl volumes. Artwork geometry preserves the three supplied aspect ratios.
