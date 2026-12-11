# Full-photo television slideshow assets

The television slideshow includes **all 29 unique original photographs** supplied for the house reconstruction. Each appears once. The two differently framed photographs of the layout sketch remain separate. The reuploaded pool and spring-horse files are byte-identical to existing originals and are recorded as duplicate aliases instead of receiving extra slideshow slots.

The intended display is the **existing television screen**, with each image shown for **five seconds** before advancing and looping. One complete cycle is **145 seconds**, or 2 minutes 25 seconds. These assets and their catalog do not create a gallery, another television, or another display surface.

## Image preparation

The copies preserve each complete decoded source image: the photographed subject, album borders, adjacent visible album material, map controls, and screenshot framing all remain. No source crop, perspective correction, artwork extraction, overlay, color enhancement or creative edit is applied. The source files are read-only inputs.

Each image is resized with its long edge limited to **960 pixels** and encoded as **WebP quality 86**. The original aspect ratio is retained apart from the unavoidable rounding of the shorter dimension to a whole pixel. The player should fit that complete image inside the TV screen, using blank margins where the source and screen ratios differ.

The unique original photographs total **10,608,555 bytes**. The 29 optimized copies total **2,404,372 bytes**, approximately 77% smaller. No source is enlarged beyond its original dimensions.

## Ordered inventory

The original order moves through the exterior and aerial references, both layout photographs, backyard memories, bedroom and bathroom photographs, then TV-room photographs. The newly supplied photograph of Mom's green bicycle and yellow child seat is appended at position 29, preserving all previous positions. The sequence is not a claim that the images are in chronological order.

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

The catalog groups contain 10 exterior/aerial images, 2 layout images, 6 outdoor family images, 6 bedroom/bath images, and 5 TV-room images. The outdoor-memory group, internally named `backyard`, includes five backyard photographs plus Mom’s front-yard bicycle photograph. `IMG_9949(1).jpeg` duplicates `IMG_9949.jpeg`; `IMG_9959(1).jpeg` duplicates `IMG_9959.jpeg`. Their exact source hashes are recorded in the manifest's `duplicates` array.

## Catalog and manifest contract

`dist/js/tv-photo-catalog.js` exports `tvPhotoSlides`, an ordered array of 29 objects with these fields:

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

The manifest also records the encoding settings, group names, unique source count, verified duplicate aliases, five-second interval, and 145-second loop duration. The television runtime owns playback state, texture loading, screen fitting and power behavior.

## Reproduction and verification

Generate the assets, manifest and catalog from the directory containing all 29 unique originals and, optionally, the two known duplicate reuploads:

```bash
node scripts/prepare_tv_slideshow.mjs /path/to/original-uploads
```

The script uses `@napi-rs/canvas`, following the existing photographic-asset scripts. It verifies that the unique input image filenames exactly match the 29-entry plan. Existing manifest source hashes protect against silently substituting a changed source file. Only the two explicitly listed aliases may be omitted from the sequence, and each must match its original byte for byte. Unexpected inputs and unreviewed duplicate sources produce an error.

To verify the existing files without writing:

```bash
node scripts/prepare_tv_slideshow.mjs /path/to/original-uploads --verify
```

Verification checks source hashes, unique source coverage, full-frame resize reproducibility, exact encoded output bytes, decoded output dimensions, maximum edge, aspect rounding, exact manifest/catalog text, and the absence of unexpected slideshow image files.

The initial 28 source images were reviewed in a labeled contact sheet. The newly supplied bicycle photograph and the two reuploads were directly inspected and hash-checked before this extension. The asset preparation step changes only the slideshow asset directory, its generated catalog, this script and this documentation. It does not alter house models, navigation or the television mesh.
