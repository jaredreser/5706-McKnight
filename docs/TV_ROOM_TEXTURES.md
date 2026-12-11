# Original photograph textures for the TV room

These four textures are direct extracts from Jared's supplied family photographs. The three childhood drawings use their actual photographed marks. The pillow uses its visible fish-pattern fabric. Perspective rectification and reduced image dimensions make the crops usable in the browser scene without redrawing or generating replacements.

## Source photographs

| Photograph | Dimensions | Use |
| --- | --- | --- |
| `IMG_9961.jpeg` | 1536 × 1152 | Three unobstructed drawings across the top of the wood-panel wall |
| `IMG_9946.jpeg` | 1152 × 1536 | Visible fish-pattern pillow behind the seated people |
| `IMG_9960.jpeg` | 1536 × 1152 | Inspected for room context; no pixels extracted |
| `IMG_9944.jpeg` | 1152 × 1536 | Inspected for the striped chair; no pixels extracted |
| `IMG_9947.jpeg` | 1536 × 1152 | Inspected for the ribbed sofa and panda; no pixels extracted |

These four wall and pillow textures contain only the selected artwork and fabric regions. The complete photographs are included separately as compact full-frame copies for the television slideshow. The original source files remain unchanged inputs to the extraction script.

## Texture contract

URLs below are relative to the site's `dist/` root. The pixel aspect ratio should also be used for the visible artwork or pillow panel so the marks are not stretched to an arbitrary square.

| Integration key | Asset URL | Pixels | Width / height | Encoded bytes |
| --- | --- | --- | --- | ---: |
| `drawingPortraitTexture` | `assets/tv-room/drawing-portrait.webp` | 192 × 272 | 12 / 17, approximately 0.705882 | 13,958 |
| `drawingLandscapeTexture` | `assets/tv-room/drawing-landscape.webp` | 384 × 272 | 24 / 17, approximately 1.411765 | 17,114 |
| `drawingAbstractTexture` | `assets/tv-room/drawing-abstract.webp` | 256 × 200 | 32 / 25, 1.28 | 11,948 |
| `fishPillowTexture` | `assets/tv-room/fish-pillow.webp` | 208 × 200 | 26 / 25, 1.04 | 8,262 |

The four textures total **51,282 bytes**. They use WebP quality 94 and original photographed colors. The source photos' lighting, softness and glare remain visible. No saturation adjustment, recoloring, sharpening, generative fill or painted replacement was applied.

The portrait extract retains the dark smiling figure with purple cheeks and blue/green marks. The middle sheet retains its pale colored strokes and dark face in the upper-right corner. The right sheet retains its turquoise, green, yellow, orange and dark abstract marks.

## Exact crop specification

Coordinates are measured in the original source pixels. Each row lists the corners clockwise: **top left, top right, bottom right, bottom left**. An inverse homography maps the output rectangle to that quadrilateral; bilinear sampling supplies the original photographic colors.

| Output | Source | Source quadrilateral |
| --- | --- | --- |
| Portrait drawing | `IMG_9961.jpeg` | `(185,157), (435,166), (449,533), (177,530)` |
| Landscape drawing | `IMG_9961.jpeg` | `(538,170), (1038,174), (1050,518), (551,534)` |
| Abstract drawing | `IMG_9961.jpeg` | `(1123,223), (1448,221), (1458,469), (1131,478)` |
| Fish pillow | `IMG_9946.jpeg` | `(682,477), (893,451), (964,663), (720,686)` |

The drawing crops follow the visible sheets and trim peripheral curled paper edges. A projective correction straightens the main perspective, but it does not flatten the paper's physical curl or remove reflections from the album photograph. The output aspect ratios estimate the visible photographed pieces; they are not measurements of the original sheets.

### Pillow coverage and limitation

The fish crop preserves the broad visible center and right portion of the dark pillow, including the visible cream and gold fish. The photograph partly hides the left fabric edge behind hair and the child. That region is excluded. It has not been reconstructed, mirrored, repeated or extended. The pillow's back, complete fabric repeat and full unoccluded face are not established by this photo.

Use this image once on the visible pillow panel, with edge clamping. A plain separately modeled back or border is an interpretation and should not be presented as extracted fabric. The pillow's existing softness and folds are photographed shading, not a measured surface-relief map.

## Reproduction and provenance

Run from the repository root:

```bash
node scripts/extract_tv_room_textures.mjs /path/to/reference-photos
```

The input directory must contain the original `IMG_9961.jpeg` and `IMG_9946.jpeg` at the dimensions above. An optional second argument selects another output directory for inspection without replacing the public assets:

```bash
node scripts/extract_tv_room_textures.mjs /path/to/reference-photos /path/to/review-output
```

The script uses `@napi-rs/canvas`, following the existing bedroom-artwork extraction convention. It checks source dimensions, solves the perspective transforms, resamples the selected original pixels and writes the four textures plus `dist/assets/tv-room/sources.json`. That manifest records source SHA-256 values, exact crop coordinates, output dimensions, aspect ratios, encoded byte counts, output SHA-256 values and the known limits of each crop.

The crops were visually inspected at output size. The inspected pixels contain artwork or pillow fabric, with no people or album borders. Asset generation does not change scene geometry, placement, controls or collision behavior.
