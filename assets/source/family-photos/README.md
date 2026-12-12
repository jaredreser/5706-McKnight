# Original family-photograph archive

The Sites source archive retains the original photographs outside the published `dist/` directory. The public GitHub mirror includes this inventory and the prepared TV images. To reproduce the original-file checks from a GitHub checkout, supply the matching JPEGs locally in this directory. These archival inputs are read-only sources for the separately prepared television copies. Earlier slideshow sources are documented by their hashes in `dist/assets/tv-slideshow/manifest.json`; their availability outside this checkout does not imply that all earlier originals are archived here.

| Original file | Pixels | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `IMG_0046.jpeg` | 1152 × 1536 | 374,683 | `df60d81531c974814967e1c9c07c30c06008e264fe08047da3641f0a127fa12f` |
| `IMG_0055.jpeg` | 1536 × 1152 | 446,448 | `b9133ae01b82704fdc94c7af67bce359654d5a4782ac5d84d4d5582db24ee246` |
| `IMG_0051.jpeg` | 1536 × 1152 | 342,896 | `685461ed336d1810d0dc763a8fd47ebdf4a640824dd7958b467263aca3c758c8` |
| `IMG_0056.jpeg` | 1536 × 1152 | 559,025 | `f41a85af8f38103027feb642b53f1ec123dc1aab38ebfc92572dbebb077d311e` |
| `IMG_0062.jpeg` | 1320 × 1464 | 151,385 | `2b9df58b2c66051c9eb4b34800966bd72dfdd5cd327661a1e7a56b094dc5407e` |
| `IMG_0053.jpeg` | 1536 × 1152 | 477,828 | `64d7352cc39b02598ca04ae1f907d7750d8f080e1c6be2527faa2089ebe96e2e` |
| `IMG_0048(1).jpeg` | 1152 × 1536 | 346,346 | `bbd0bb8782de4a43c3d89ba8be3b2b5b43d23bff2a7eb91f901d462edd1d9554` |
| `IMG_0049.jpeg` | 1536 × 1152 | 432,299 | `8cf78683b967ab47d22ca836866efc5276a494ae934fa888fc88f3331a641209` |
| `IMG_0053(1).jpeg` | 1536 × 1152 | 477,828 | `64d7352cc39b02598ca04ae1f907d7750d8f080e1c6be2527faa2089ebe96e2e` |

`IMG_0046.jpeg` is an early family photograph showing an adult holding a baby in front of the blue double doors at 5706. Its date is not inferred from the application's selectable years. The archive copy is byte-identical to the supplied upload, including its modern surroundings, original color, photographic glare and file metadata.

The television derivative removes the modern display, speaker and desktop surrounding the visible print, then rectifies that print to a visually estimated 2:3 portrait rectangle. It preserves the people, door, hardware and address. Exact crop coordinates and derivative hashes are in the slideshow manifest. No generative fill, recoloring or retouching is applied.

`IMG_0055.jpeg` shows Jared in his bedroom in **1987**, the year he explicitly supplied. The byte-identical archive preserves the complete uploaded file, including the modern speaker and desktop around the print, original photographic glare and file metadata. Its television derivative rectifies the visible print to a visually estimated 3:2 landscape rectangle. Jared's photographed face, the painting, headboard shelves, lamp and keepsakes are retained. Parts of the original print already extend outside the uploaded frame; the crop stays within available pixels and does not reconstruct those missing edges. The photograph is not mirrored, recolored, retouched or replaced by generated imagery.

The next five archived photographs provide these references. Their TV titles distinguish the selected reconstruction era from an independently established photograph date:

| Source | Visible subject | Scene-reference label | TV preparation |
| --- | --- | --- | --- |
| `IMG_0051.jpeg` | Child on the polished wooden rocking horse | 1981 | Visible print rectified to 960 × 640, estimated 3:2 |
| `IMG_0056.jpeg` | Adult and child in the yard with a red plastic bat | 1987 | Narrow portrait print rectified to 480 × 960, estimated 1:2 |
| `IMG_0062.jpeg` | Close view of the red Radio Flyer wagon | 1987 | Complete supplied frame resized proportionally to 866 × 960 |
| `IMG_0053.jpeg` | Glass patio table, blue umbrella, padded chairs and flowers | 1987 | Visible print rectified to 960 × 640, estimated 3:2 |
| `IMG_0048(1).jpeg` | Child beside the striped chair and colorful stacking rings | 1981 | Visible print rectified to 640 × 960, estimated 2:3 |

The four print crops remove the modern display, speaker and desktop surrounding the original photographs. Glare, original colors and already-clipped source edges remain. The wagon was already closely cropped when supplied, so no additional crop is applied. All five archives retain the original upload bytes and metadata. The `(1)` filename suffix on the rings photograph is preserved; its bytes are distinct from all earlier catalog sources. The 1981 and 1987 scene-reference labels record requested or inferred reconstruction placement and do not assign unverified dates to the photographs.

`IMG_0049.jpeg` is the newly supplied family photograph beside a wooden crib and mobile, identified by Jared as **1981**. The TV derivative preserves both people, the crib, mobile, striped chair and room context after visible print-boundary rectification to an estimated 3:2 rectangle. The original remains unchanged, including the surrounding modern display, glare and already-clipped left edge. It adds the 57th unique slideshow image.

`IMG_0053(1).jpeg` is a byte-identical reupload of the already archived patio photograph `IMG_0053.jpeg`. Both original filenames are preserved, but the TV continues to show that photograph once at position 55. The manifest records the reupload as a duplicate alias; no new patio image is encoded and its earlier title, crop and bytes remain unchanged.

Reproduce or verify the appended derivatives from these archived inputs:

```bash
node scripts/prepare_tv_slideshow.mjs assets/source/family-photos --append
node scripts/prepare_tv_slideshow.mjs assets/source/family-photos --append --verify
```
