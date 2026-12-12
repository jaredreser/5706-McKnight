# Television slideshow photograph assets

The television slideshow includes **all 57 unique original photographs** supplied for the house reconstruction. Each appears once. The two differently framed photographs of the layout sketch remain separate. The reuploaded pool, spring-horse and patio files are byte-identical to existing originals and are recorded as duplicate aliases instead of receiving extra slideshow slots.

The intended display is the **existing television screen**, with each image shown for **five seconds** before advancing and looping. With uninterrupted playback and prefetched images, one complete cycle is **285 seconds**, or 4 minutes 45 seconds. Pausing or waiting for an image to load extends that elapsed time. These assets and their catalog do not create a gallery, another television, or another display surface.

## Image preparation

The first 43 copies preserve each complete decoded source image, including album borders, adjacent visible material, map controls and screenshot framing. The twelve previously rectified prints retain their established crops, and the closely cropped wagon keeps its complete supplied frame. All **56 existing encoded images, catalog entries and complete per-slide records remain unchanged** by this extension. The new family-and-crib print, `IMG_0049.jpeg`, uses the authorized manual-crop workflow to remove the modern display, speaker and desktop surrounding its visible photographic boundaries. Both people, wooden crib, mobile, striped chair, lamp and room context remain. Its 1981 title uses the year supplied by Jared. No generative fill, object reconstruction, recoloring, glare removal, mirroring or retouching is applied. The patio reupload, `IMG_0053(1).jpeg`, has identical bytes to `IMG_0053.jpeg` and is represented only by a duplicate alias. Both new uploads are retained unchanged outside the published directory in `assets/source/family-photos/`; [the archive record](../assets/source/family-photos/README.md) records their dimensions, bytes and hashes.

Each image has its long edge limited to **960 pixels** and is encoded as **WebP quality 86**. The first 43 slides and the new wagon image preserve their original source-frame aspect ratios apart from integer-pixel rounding. Ten landscape prints are rectified to **960 × 640**, using a visually estimated **3:2** ratio. The front-door and stacking-ring portraits use **640 × 960** and **2:3**. The unusually narrow red-bat print uses **480 × 960** and **1:2**. Original print sizes are not measured. The wagon's 1320 × 1464 source becomes **866 × 960** with its full frame retained. The player fits each entire prepared image inside the TV screen, using blank margins where the prepared image and screen ratios differ.

The 57 unique original photographs total **21,561,170 bytes**. Their optimized copies total **4,140,626 bytes**, approximately 81% smaller. The new family-and-crib copy adds **66,798 bytes**; all earlier 56 image files retain their existing bytes. Duplicate uploads do not add slideshow image bytes or contribute to the unique-source total. Perspective rectification resamples observed prints into the documented output rectangles and adds no content beyond the selected source quadrilaterals.

### Recorded print-boundary crops

Eleven cropped uploads have **1536 × 1152** source dimensions, including the landscape upload containing the narrow red-bat portrait print. The front-door and stacking-ring uploads are **1152 × 1536**. Coordinates below identify the visible print corners, inset a few pixels to exclude the surrounding display surface. They are ordered **top-left, top-right, bottom-right, bottom-left** in source pixels. The original photographic glare and already-clipped source edges remain. `IMG_0043.jpeg`, `IMG_0044.jpeg`, `IMG_0055.jpeg`, `IMG_0051.jpeg`, `IMG_0048(1).jpeg` and `IMG_0049.jpeg` already meet or extend beyond an uploaded edge; the red-bat print meets the lower-left upload boundary. The selected quadrilaterals stay inside available source pixels. No missing edge content is invented. The wagon image is not in this crop table because it retains its full supplied frame.

| Source | Crop quadrilateral | Output | Bytes |
| --- | --- | --- | ---: |
| `IMG_0040.jpeg` | `(13,137), (1458,155), (1318,984), (140,999)` | 960 × 640 | 52,994 |
| `IMG_0041.jpeg` | `(40,187), (1511,134), (1433,1032), (150,1098)` | 960 × 640 | 47,844 |
| `IMG_0042.jpeg` | `(42,137), (1484,112), (1436,991), (155,1067)` | 960 × 640 | 38,822 |
| `IMG_0043.jpeg` | `(2,177), (1486,160), (1431,1079), (75,1149)` | 960 × 640 | 24,552 |
| `IMG_0044.jpeg` | `(2,139), (1432,146), (1339,1016), (93,1036)` | 960 × 640 | 32,398 |
| `IMG_0045.jpeg` | `(2,264), (1468,252), (1348,950), (59,964)` | 960 × 640 | 91,050 |
| `IMG_0046.jpeg` | `(100,385), (877,376), (839,1332), (196,1360)` | 640 × 960 | 37,302 |
| `IMG_0055.jpeg` | `(2,46), (1533,3), (1533,1036), (155,1083)` | 960 × 640 | 66,544 |
| `IMG_0051.jpeg` | `(2,138), (1409,104), (1332,973), (94,1071)` | 960 × 640 | 39,466 |
| `IMG_0056.jpeg` | `(255,59), (833,54), (805,1135), (334,1150)` | 480 × 960 | 90,632 |
| `IMG_0053.jpeg` | `(34,152), (1484,128), (1394,996), (131,1070)` | 960 × 640 | 82,616 |
| `IMG_0048(1).jpeg` | `(2,124), (1075,108), (902,1345), (160,1366)` | 640 × 960 | 38,612 |
| `IMG_0049.jpeg` | `(2,128), (1477,134), (1395,1014), (104,1091)` | 960 × 640 | 66,798 |

The preparation script solves a projective mapping from the output rectangle to the recorded source points, uses Pillow bicubic resampling, and sends the resulting in-memory PNG through the existing Canvas WebP encoder. Each of these thirteen manifest records contains a `sourceTreatment` object with its corners, point order, output ratio, interpolation and scope. The first 43 records and the wagon record have no such object because their complete supplied frames are preserved. All twelve earlier crop records are retained without alteration. The new family-and-crib configuration changes neither the dimensions nor the treatment metadata used to reproduce earlier images.

## Ordered inventory

The original order moves through the exterior and aerial references, both layout photographs, backyard memories, bedroom and bathroom photographs, then TV-room photographs. Mom's green bicycle and yellow child seat remains at position 29. The wooden playset and yellow child's table remain at positions 30 and 31. The front living/dining curtains, the TV-room cabinet and rug, and the tandem wooden swing remain at positions 32–34. The two historical front-house photographs remain at positions 35 and 36. The historical rear courtyard, window and green chair photograph follows at position 37. The ceramic cookie jar and colored table-bin references follow at positions 38 and 39. The collection shelf, Rancor, Wicket and Imperial TIE pilot photographs follow at positions 40–43. The two family photographs in the green TV-room chair follow at positions 44 and 45. The bassinet, changing table and mobile, and Super Coupe walker photographs follow at positions 46–48. The front-house photograph, including the curb address and garage windows, remains at position 49 with its existing 1982 source title. The early family photograph at the blue 5706 front doors remains at position **50**, with no exact date assigned. The **1987 bedroom, painting and headboard keepsakes** photograph remains at position **51**, with its year explicitly supplied by Jared. The preceding five photographs remain at **52–56**: wooden rocking horse, family with a red plastic bat, red Radio Flyer wagon, patio table and umbrella, and colorful stacking rings. Their titles call the horse and rings **1981 scene references**, and the bat, wagon and patio **1987 scene references**. These are requested or inferred model-era assignments, not independent claims of exact photograph dates. The new family-and-crib photograph follows at **57** with Jared's supplied **1981** date. The identical patio reupload does not receive a second position. All previous positions and titles are preserved. The sequence is not a claim that the images are in chronological order, and selectable application eras do not redate historical source images.

All output filenames below are under `dist/assets/tv-slideshow/`.

| # | Source attachment | Output filename | Pixels |
| ---: | --- | --- | --- |
| 1 | `IMG_9929.webp` | `01-aerial-block.webp` | 960 × 442 |
| 2 | `IMG_9930.webp` | `02-aerial-lot.webp` | 442 × 960 |
| 3 | `IMG_9931.webp` | `03-front-walk.webp` | 442 × 960 |
| 4 | `IMG_9924.webp` | `04-front-house.webp` | 960 × 442 |
| 5 | `IMG_9923.webp` | `05-front-yard.webp` | 960 × 442 |
| 6 | `IMG_9925.webp` | `06-house-side.webp` | 960 × 442 |
| 7 | `IMG_9926.webp` | `07-driveway-garage.webp` | 960 × 442 |
| 8 | `IMG_9927.webp` | `08-street-east.webp` | 960 × 442 |
| 9 | `IMG_9928.webp` | `09-street-west.webp` | 960 × 442 |
| 10 | `IMG_9964(1).jpeg` | `10-red-bicycle.webp` | 960 × 720 |
| 11 | `IMG_3787.jpeg` | `11-layout-original.webp` | 720 × 960 |
| 12 | `IMG_9940.jpeg` | `12-layout-detail.webp` | 790 × 960 |
| 13 | `IMG_9958.jpeg` | `13-backyard-gathering.webp` | 960 × 720 |
| 14 | `IMG_9959.jpeg` | `14-spring-horse.webp` | 960 × 720 |
| 15 | `IMG_9952.jpeg` | `15-hammock-carriage.webp` | 960 × 720 |
| 16 | `IMG_9951.jpeg` | `16-hammock-family.webp` | 960 × 720 |
| 17 | `IMG_9949.jpeg` | `17-inflatable-pool.webp` | 720 × 960 |
| 18 | `IMG_9962.jpeg` | `18-bedroom-wide.webp` | 960 × 720 |
| 19 | `IMG_9956.jpeg` | `19-bedroom-headboard.webp` | 960 × 720 |
| 20 | `IMG_9955.jpeg` | `20-bedroom-stuffed-animals.webp` | 960 × 720 |
| 21 | `IMG_9948.jpeg` | `21-bedroom-lamp.webp` | 720 × 960 |
| 22 | `IMG_9963(1).jpeg` | `22-bedroom-airplanes.webp` | 720 × 960 |
| 23 | `IMG_9954.jpeg` | `23-bathroom-white-tiles.webp` | 720 × 960 |
| 24 | `IMG_9960.jpeg` | `24-tv-room-table.webp` | 960 × 720 |
| 25 | `IMG_9944.jpeg` | `25-tv-room-striped-chair.webp` | 720 × 960 |
| 26 | `IMG_9947.jpeg` | `26-tv-room-panda.webp` | 960 × 720 |
| 27 | `IMG_9946.jpeg` | `27-tv-room-fish-pillow.webp` | 720 × 960 |
| 28 | `IMG_9961.jpeg` | `28-tv-room-drawings.webp` | 960 × 720 |
| 29 | `IMG_9950.jpeg` | `29-mothers-bicycle.webp` | 720 × 960 |
| 30 | `IMG_0023.jpeg` | `30-backyard-playset.webp` | 960 × 720 |
| 31 | `IMG_0024.jpeg` | `31-childs-outdoor-table.webp` | 960 × 720 |
| 32 | `IMG_0026.jpeg` | `32-front-room-curtains.webp` | 960 × 720 |
| 33 | `IMG_0027.jpeg` | `33-tv-room-cabinet-rug.webp` | 960 × 720 |
| 34 | `IMG_9945.jpeg` | `34-tandem-wooden-swing.webp` | 720 × 960 |
| 35 | `IMG_0031.jpeg` | `35-historical-front-house.webp` | 960 × 720 |
| 36 | `IMG_0033.jpeg` | `36-historical-front-street.webp` | 960 × 720 |
| 37 | `IMG_0032.jpeg` | `37-historical-rear-courtyard.webp` | 706 × 960 |
| 38 | `IMG_0035.jpeg` | `38-ceramic-cookie-jar.webp` | 960 × 720 |
| 39 | `IMG_0036.jpeg` | `39-colored-table-bins.webp` | 720 × 960 |
| 40 | `IMG_0034.jpeg` | `40-childhood-toy-collection.webp` | 960 × 720 |
| 41 | `IMG_0038.jpeg` | `41-rancor-toy.webp` | 960 × 960 |
| 42 | `IMG_0037.jpeg` | `42-wicket-toy.webp` | 680 × 960 |
| 43 | `IMG_0039.png` | `43-tie-pilot-toy.webp` | 500 × 500 |
| 44 | `IMG_0040.jpeg` | `44-tv-room-green-chair-family.webp` | 960 × 640 |
| 45 | `IMG_0041.jpeg` | `45-tv-room-chair-telephone.webp` | 960 × 640 |
| 46 | `IMG_0042.jpeg` | `46-baby-wicker-bassinet.webp` | 960 × 640 |
| 47 | `IMG_0043.jpeg` | `47-baby-changing-table-mobile.webp` | 960 × 640 |
| 48 | `IMG_0044.jpeg` | `48-baby-super-coupe-walker.webp` | 960 × 640 |
| 49 | `IMG_0045.jpeg` | `49-front-house-curb-garage.webp` | 960 × 640 |
| 50 | `IMG_0046.jpeg` | `50-family-front-door.webp` | 640 × 960 |
| 51 | `IMG_0055.jpeg` | `51-bedroom-headboard-1987.webp` | 960 × 640 |
| 52 | `IMG_0051.jpeg` | `52-wooden-rocking-horse.webp` | 960 × 640 |
| 53 | `IMG_0056.jpeg` | `53-red-plastic-bat.webp` | 480 × 960 |
| 54 | `IMG_0062.jpeg` | `54-radio-flyer-wagon.webp` | 866 × 960 |
| 55 | `IMG_0053.jpeg` | `55-patio-table-umbrella.webp` | 960 × 640 |
| 56 | `IMG_0048(1).jpeg` | `56-stacking-rings.webp` | 640 × 960 |
| 57 | `IMG_0049.jpeg` | `57-family-crib-1981.webp` | 960 × 640 |

The catalog groups contain 14 exterior/aerial images, 2 layout images, 13 outdoor family images, 7 bedroom/bath images, 8 TV-room images, 1 front living/dining room image, 6 object-reference photographs and 6 baby-memory photographs. The outdoor-memory group, internally named `backyard`, includes the new red-bat, wagon and patio references, as well as Mom's front-yard bicycle photograph. The `front-room` group records Jared's identification of the curtain photograph as the large street-facing living/dining room. The `baby-memories` group describes the younger-child references without assigning an uncertain room to the bassinet photograph. `IMG_9949(1).jpeg` duplicates `IMG_9949.jpeg`; `IMG_9959(1).jpeg` duplicates `IMG_9959.jpeg`; `IMG_0053(1).jpeg` duplicates `IMG_0053.jpeg`. Their exact source hashes are recorded in the manifest's `duplicates` array. Despite its filename suffix, `IMG_0048(1).jpeg` is a distinct new source whose hash differs from all earlier catalog photographs.

## Catalog and manifest contract

`dist/js/tv-photo-catalog.js` exports `tvPhotoSlides`, an ordered array of 57 objects with these fields:

```js
{
  id,
  filename,
  width,
  height,
  sourceFilename,
  title,
  url: new URL('../assets/tv-slideshow/FILENAME.webp', import.meta.url).href
}
```

`dist/assets/tv-slideshow/manifest.json` preserves the same order in its `slides` array. Each record contains the source filename, SHA-256, byte count and dimensions, plus the output filename, URL, SHA-256, byte count and dimensions. Source hashes use `sourceSha256`; optimized-image hashes use `outputSha256`.

The manifest also records the encoding settings, group names, unique source count, verified duplicate aliases, five-second interval, and 285-second nominal loop duration. Its crop flags indicate the thirteen explicitly named `croppedSources`; the `retainedFrames` statement and per-slide `sourceTreatment` fields distinguish those crops from the first 43 full frames and full-frame wagon image. The television runtime owns playback state, texture loading, screen fitting and power behavior.

## Reproduction and verification

Generate the assets, manifest and catalog from the directory containing all 57 unique originals and, optionally, the three known duplicate reuploads:

```bash
node scripts/prepare_tv_slideshow.mjs /path/to/original-uploads
```

The script uses `@napi-rs/canvas`, following the existing photographic-asset scripts, plus Python with Pillow for the thirteen documented print crops. It selects `CODEX_PRIMARY_RUNTIME_PYTHON` when supplied, otherwise `python3`. Crop intermediates remain in memory. In full preparation mode, it verifies that the unique input image filenames exactly match the 57-entry plan. Existing manifest source hashes protect against silently substituting a changed source file. Only the three explicitly listed aliases may be omitted from the sequence, and each must match its original byte for byte. Unexpected inputs and unreviewed duplicate sources produce an error.

To verify the existing files without writing:

```bash
node scripts/prepare_tv_slideshow.mjs /path/to/original-uploads --verify
```

Full verification checks source hashes, unique source coverage, documented image-preparation reproducibility, exact encoded output bytes, decoded output dimensions, maximum edge, full-frame aspect rounding or the specified rectified ratio, exact manifest/catalog text, and the absence of unexpected slideshow image files.

### Appending photographs when earlier originals are unavailable

The existing manifest and optimized images can be retained while newly supplied originals are added. Add the new source filenames and titles to `sourcePlan`, preserving its established order, then run:

```bash
node scripts/prepare_tv_slideshow.mjs /path/to/new-uploads --append
node scripts/prepare_tv_slideshow.mjs /path/to/new-uploads --append --verify
```

Append mode requires an existing manifest. It checks the recorded metadata, encoded image hashes, byte counts and decoded dimensions of every retained slide without rewriting that image. New sources receive the same documented preparation as full mode: a full-frame resize unless the filename has an explicitly configured print crop. A supplied original that is already recorded must still match its recorded source hash. Known duplicate-alias records are retained even when those original reuploads are not present in the input directory.

Append verification also recomputes the resize or recorded projective crop and exact encoded bytes for every original available in that directory. Missing earlier originals are verified through their existing asset hashes and recorded provenance; their original-to-output preparation cannot be independently recomputed without those originals. The manifest and catalog must reproduce exactly, all 57 source hashes must remain unique, and unexpected or missing output images fail validation.

For the current extension, both uploads were visually inspected and copied byte-for-byte into the source archive. `IMG_0053(1).jpeg` was compared directly with `IMG_0053.jpeg`: both are 477,828 bytes and have SHA-256 `64d7352cc39b02598ca04ae1f907d7750d8f080e1c6be2527faa2089ebe96e2e`. It is added as the third duplicate alias, preserving the first two alias records and the existing patio slide. `IMG_0049.jpeg` is a distinct 432,299-byte source with SHA-256 `8cf78683b967ab47d22ca836866efc5276a494ae934fa888fc88f3331a641209`. Its visible print was rectified to 960 × 640 and visually reviewed to confirm the people, crib/mobile, striped chair and room remain. Its WebP SHA-256 is `3a52e5c3e9bd8043714983d14d38b2cab7ee1c902af4ea127b23a7e114a3de8f`. An independent before/after comparison confirmed unchanged image hashes, complete slide records and catalog lines for all 56 earlier slides. Append verification reproduced the eight available unique archived sources, checked the duplicate upload, and reproduced the exact manifest/catalog. The slideshow verifier checks 57 unique records, thirteen crop configurations and three duplicate aliases while preserving its playback tests.

For the preceding five-photo extension, all original uploads were directly inspected and copied byte-for-byte into the project source archive. Four visible print boundaries were manually selected, the rectified outputs were visually reviewed, and the already cropped wagon retained its complete frame. Append preparation preserved all 51 earlier encoded images and complete slide records. An independent before/after comparison confirmed unchanged prior image hashes, catalog lines and duplicate-alias records. The five new source hashes are distinct. Append verification reproduced all seven available archived originals and the exact manifest/catalog. The slideshow verifier checks all 56 catalog records, twelve accepted crop formats, the wagon's full-frame dimensions, and the existing playback behavior. The new output hashes are recorded below.

| Source | New WebP SHA-256 |
| --- | --- |
| `IMG_0051.jpeg` | `4ee4d9308c157eb7182c7b6e87811b6b25edd99a623c6eefde094afa26efede0` |
| `IMG_0056.jpeg` | `070963477061027c695c1aefc52499ab390d7a55ab6398f8ad3b9675d30533ca` |
| `IMG_0062.jpeg` | `369cbb326abbcffa6e47985c129588200c7a830a20bfbb961871eb0dff26d032` |
| `IMG_0053.jpeg` | `3d733e0b768b267c696b3c7878b3e369346553a117493305c62733c8a863e30e` |
| `IMG_0048(1).jpeg` | `ad73bb990337314c9e7e034680472cb103acfb653b2e15eb9dce5652721e1be0` |

For the preceding bedroom extension, `IMG_0055.jpeg` was directly inspected and identified by Jared as his bedroom in 1987. Its visible print corners were manually selected and rectified to 960 × 640. The output was visually reviewed to confirm that his photographed face, painting, headboard shelves, lamp and keepsakes remain, with the surrounding speaker, desktop and dark margin removed. The source's already-clipped print edges and photographic glare are retained rather than reconstructed or retouched. Append preparation retained all 50 earlier images and records and added this one distinct source. Append verification reproduced the exact encoded bytes for both archived originals, including the new bedroom image, and reproduced the complete manifest and catalog. A separate before/after comparison confirmed all 50 earlier image hashes, complete slide records, catalog lines and duplicate-alias records were unchanged. The archived original compared byte-for-byte with the supplied upload. The original SHA-256 is `b9133ae01b82704fdc94c7af67bce359654d5a4782ac5d84d4d5582db24ee246`; the new WebP SHA-256 is `f208e110171ed613833940b0d4663ce3f4e9c208e0549f46a8656c4d0b720f82`.

For the preceding front-door extension, `IMG_0046.jpeg` was directly inspected as a portrait upload. Its visible print corners were manually selected and rectified to 640 × 960, then the output was visually reviewed to confirm the full adult and baby, front doors, brass hardware and 5706 address remain, with the modern display, speaker and desktop removed. Append preparation retained all 49 earlier images and records and added this one distinct source. Append verification reproduced its exact encoded bytes, manifest and catalog. A separate before/after comparison confirmed all earlier image hashes, complete slide records, catalog entries and duplicate-alias records were unchanged. The archived original also compared byte-for-byte with the supplied upload. Its original SHA-256 is `df60d81531c974814967e1c9c07c30c06008e264fe08047da3641f0a127fa12f`; its WebP SHA-256 is `b74f3e3c56b01300cff59dad89dc2806634840480d4220c68a2bd8c3a193a05c`.

For the preceding front-house extension, `IMG_0045.jpeg` was directly inspected, its print boundary was cropped, and the output was visually reviewed to confirm that the curb number and garage windows remain visible. Append preparation retained all 48 earlier image bytes and complete slide records, and added this one distinct original. The original photograph remains unchanged. For the preceding nursery extension, `IMG_0042.jpeg`, `IMG_0043.jpeg` and `IMG_0044.jpeg` were directly inspected and compared with all earlier source hashes. They are three distinct new source files. Append preparation retained 45 assets and prepared these three recorded print crops. All three outputs were visually reviewed to confirm that the surrounding display margins are removed and the photographed people and objects remain. The previous extension added `IMG_0040.jpeg` and `IMG_0041.jpeg`, retaining 43 older assets. The toy extension before that added `IMG_0034.jpeg`, `IMG_0038.jpeg`, `IMG_0037.jpeg` and `IMG_0039.png`, retaining 39 earlier assets. Those complete toy-reference photographs are shown on the TV; the explicitly requested closet display separately uses selected toy reference views. Web-sourced collector photographs are not added to the TV. The preceding extension added `IMG_0035.jpeg` and `IMG_0036.jpeg`, retaining 37 older assets. Earlier extensions added `IMG_0032.jpeg`, then `IMG_0031.jpeg` and `IMG_0033.jpeg`, after `IMG_0026.jpeg`, `IMG_0027.jpeg` and `IMG_9945.jpeg`, and `IMG_0023.jpeg` and `IMG_0024.jpeg`. The initial 28 sources were reviewed in a labeled contact sheet, and the bicycle photograph and duplicate reuploads were inspected and hash-checked in their earlier extension.

The preparation command writes only the slideshow images, manifest and generated catalog. It does not alter house models, navigation, the television mesh, or the original uploads.
