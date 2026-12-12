# Television slideshow photograph assets

The television slideshow includes **all 49 unique original photographs** supplied for the house reconstruction. Each appears once. The two differently framed photographs of the layout sketch remain separate. The reuploaded pool and spring-horse files are byte-identical to existing originals and are recorded as duplicate aliases instead of receiving extra slideshow slots.

The intended display is the **existing television screen**, with each image shown for **five seconds** before advancing and looping. With uninterrupted playback and prefetched images, one complete cycle is **245 seconds**, or 4 minutes 5 seconds. Pausing or waiting for an image to load extends that elapsed time. These assets and their catalog do not create a gallery, another television, or another display surface.

## Image preparation

The first 43 copies preserve each complete decoded source image: the photographed subject, album borders, adjacent visible album material, map controls, and screenshot framing all remain. The following two prints, `IMG_0040.jpeg` and `IMG_0041.jpeg`, retain their previously prepared manual print-boundary crops. The three baby prints, `IMG_0042.jpeg`, `IMG_0043.jpeg` and `IMG_0044.jpeg`, retain their earlier crops. All 48 existing encoded images and per-slide records remain unchanged by this extension. The new front-house print, `IMG_0045.jpeg`, uses the same authorized manual-crop workflow to remove surrounding display margins and straighten its visible photographic rectangle. The people and photographed context remain. No generative fill, object reconstruction, recoloring, glare removal or retouching is applied. All original source files remain read-only inputs.

Each image has its long edge limited to **960 pixels** and is encoded as **WebP quality 86**. The first 43 retain their original source-frame aspect ratios apart from integer-pixel rounding. The six explicitly cropped prints are rectified to **960 × 640**, using a visually estimated 3:2 landscape-print ratio. The original print size is not measured. The player fits each entire prepared image inside the TV screen, using blank margins where the prepared image and screen ratios differ.

The unique original photographs total **18,430,260 bytes**. The 49 optimized copies total **3,686,058 bytes**, approximately 80% smaller. No source is enlarged beyond its available photographic content. The newly cropped front-house photograph adds **91,050 bytes**; all earlier 48 image files retain their existing bytes.

### Recorded print-boundary crops

All six cropped original uploads are 1536 × 1152. Coordinates below identify the visible print corners, inset a few pixels to exclude the surrounding display surface. They are ordered **top-left, top-right, bottom-right, bottom-left** in source pixels. The original photographic glare and already-clipped source edges remain. In particular, `IMG_0043.jpeg` already clips part of the print at its left/lower edge, and `IMG_0044.jpeg` reaches the uploaded frame's left edge. The crops stay inside available source pixels; no missing edge content is invented.

| Source | Crop quadrilateral | Output | Bytes |
| --- | --- | --- | ---: |
| `IMG_0040.jpeg` | `(13,137), (1458,155), (1318,984), (140,999)` | 960 × 640 | 52,994 |
| `IMG_0041.jpeg` | `(40,187), (1511,134), (1433,1032), (150,1098)` | 960 × 640 | 47,844 |
| `IMG_0042.jpeg` | `(42,137), (1484,112), (1436,991), (155,1067)` | 960 × 640 | 38,822 |
| `IMG_0043.jpeg` | `(2,177), (1486,160), (1431,1079), (75,1149)` | 960 × 640 | 24,552 |
| `IMG_0044.jpeg` | `(2,139), (1432,146), (1339,1016), (93,1036)` | 960 × 640 | 32,398 |
| `IMG_0045.jpeg` | `(2,264), (1468,252), (1348,950), (59,964)` | 960 × 640 | 91,050 |

The preparation script solves a projective mapping from the output rectangle to these source points, uses Pillow bicubic resampling, and sends the resulting in-memory PNG through the existing Canvas WebP encoder. Each of these six manifest records contains a `sourceTreatment` object with its corners, point order, output ratio, interpolation and scope. The first 43 records have no such object because their full frames remain unchanged. The five earlier crop records are retained without alteration.

## Ordered inventory

The original order moves through the exterior and aerial references, both layout photographs, backyard memories, bedroom and bathroom photographs, then TV-room photographs. Mom's green bicycle and yellow child seat remains at position 29. The wooden playset and yellow child's table remain at positions 30 and 31. The front living/dining curtains, the TV-room cabinet and rug, and the tandem wooden swing remain at positions 32–34. The two historical front-house photographs remain at positions 35 and 36. The historical rear courtyard, window and green chair photograph follows at position 37. The ceramic cookie jar and colored table-bin references follow at positions 38 and 39. The collection shelf, Rancor, Wicket and Imperial TIE pilot photographs follow at positions 40–43. The two family photographs in the green TV-room chair follow at positions 44 and 45. The bassinet, changing table and mobile, and Super Coupe walker photographs follow at positions 46–48. The new 1982 front-house photograph, including the curb address and garage windows, follows at position 49. All previous positions are preserved. The sequence is not a claim that the images are in chronological order.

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

The catalog groups contain 13 exterior/aerial images, 2 layout images, 10 outdoor family images, 6 bedroom/bath images, 8 TV-room images, 1 front living/dining room image, 6 object-reference photographs and 3 baby-memory photographs. The outdoor-memory group, internally named `backyard`, includes nine backyard photographs plus Mom’s front-yard bicycle photograph. The `front-room` group records Jared's explicit identification of the curtain photograph as the large street-facing living/dining room. The new `baby-memories` group describes the subjects without assigning an uncertain room to the bassinet photograph. `IMG_9949(1).jpeg` duplicates `IMG_9949.jpeg`; `IMG_9959(1).jpeg` duplicates `IMG_9959.jpeg`. Their exact source hashes are recorded in the manifest's `duplicates` array.

## Catalog and manifest contract

`dist/js/tv-photo-catalog.js` exports `tvPhotoSlides`, an ordered array of 49 objects with these fields:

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

The manifest also records the encoding settings, group names, unique source count, verified duplicate aliases, five-second interval, and 245-second nominal loop duration. Its crop flags indicate the six explicitly named `croppedSources`; the `retainedFrames` statement and per-slide `sourceTreatment` fields distinguish them from the untouched first 43 full frames. The television runtime owns playback state, texture loading, screen fitting and power behavior.

## Reproduction and verification

Generate the assets, manifest and catalog from the directory containing all 49 unique originals and, optionally, the two known duplicate reuploads:

```bash
node scripts/prepare_tv_slideshow.mjs /path/to/original-uploads
```

The script uses `@napi-rs/canvas`, following the existing photographic-asset scripts, plus Python with Pillow for the six documented print crops. It selects `CODEX_PRIMARY_RUNTIME_PYTHON` when supplied, otherwise `python3`. Crop intermediates remain in memory. In full preparation mode, it verifies that the unique input image filenames exactly match the 49-entry plan. Existing manifest source hashes protect against silently substituting a changed source file. Only the two explicitly listed aliases may be omitted from the sequence, and each must match its original byte for byte. Unexpected inputs and unreviewed duplicate sources produce an error.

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

Append verification also recomputes the resize or recorded projective crop and exact encoded bytes for every original available in that directory. Missing earlier originals are verified through their existing asset hashes and recorded provenance; their original-to-output preparation cannot be independently recomputed without those originals. The manifest and catalog must reproduce exactly, all 49 source hashes must remain unique, and unexpected or missing output images fail validation.

For the current extension, `IMG_0045.jpeg` was directly inspected, its print boundary was cropped, and the output was visually reviewed to confirm that the curb number and garage windows remain visible. Append preparation retained all 48 earlier image bytes and complete slide records, and added this one distinct original. The original photograph remains unchanged. For the preceding nursery extension, `IMG_0042.jpeg`, `IMG_0043.jpeg` and `IMG_0044.jpeg` were directly inspected and compared with all earlier source hashes. They are three distinct new source files. Append preparation retained 45 assets and prepared these three recorded print crops. All three outputs were visually reviewed to confirm that the surrounding display margins are removed and the photographed people and objects remain. The previous extension added `IMG_0040.jpeg` and `IMG_0041.jpeg`, retaining 43 older assets. The toy extension before that added `IMG_0034.jpeg`, `IMG_0038.jpeg`, `IMG_0037.jpeg` and `IMG_0039.png`, retaining 39 earlier assets. Those complete toy-reference photographs are shown on the TV; the explicitly requested closet display separately uses selected toy reference views. Web-sourced collector photographs are not added to the TV. The preceding extension added `IMG_0035.jpeg` and `IMG_0036.jpeg`, retaining 37 older assets. Earlier extensions added `IMG_0032.jpeg`, then `IMG_0031.jpeg` and `IMG_0033.jpeg`, after `IMG_0026.jpeg`, `IMG_0027.jpeg` and `IMG_9945.jpeg`, and `IMG_0023.jpeg` and `IMG_0024.jpeg`. The initial 28 sources were reviewed in a labeled contact sheet, and the bicycle photograph and duplicate reuploads were inspected and hash-checked in their earlier extension.

The preparation command writes only the slideshow images, manifest and generated catalog. It does not alter house models, navigation, the television mesh, or the original uploads.
