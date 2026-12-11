# Closet toy scene

## Completed photographic scene

The v23 display replaces the separate toy cards with **one continuous photographic scene on white**. Following Jared's approval of manual composition, all 17 toys were isolated from the original reference photographs and combined into the completed [collection image](../dist/assets/closet-toys/toy-collection-white.png). The final image and its source records pass all four asset verification groups. The [combined-scene manifest](../dist/assets/closet-toys/unified-scene.json) records the source files, cutouts, placements, dimensions and hashes. No image-generation output was used.

## Physical display

The intermediate shelf and all 17 individual photo planes are removed. A single lower wooden tray supports one continuous white backing, with short hidden support arms connecting it to the existing wall cleats. The wardrobe, comic shelf, closet footprint and walking approach remain unchanged.

| Element | Dimensions and placement |
| --- | --- |
| Lower tray | 1.88 × 0.30 m, 20 mm thick; top 1.90 m above the floor |
| White backing | 1.82 × 0.435 m, 8 mm thick; front at Z −5.170 m |
| Single image face | 1.82 × 0.435 m; Z −5.168 m, 2 mm in front of the backing |
| Full assembly | X 3.66–5.54, Y 2.345–2.800, Z −5.49–−5.16 m |

The assembly has **two physical item records**, **one overhead collider**, **five material batches** and **338 triangles**. The image face is exactly **two triangles**. The collider underside remains 1.88 m above the floor, preserving 30 mm of clearance above the walking body and approximately 83.2 mm above the hangers. The backing ends 20 mm below the ceiling.

## Collection and eras

The 17 unique catalog members retain their original `child-closet-toy-<id>` identifiers in `collectionMembers` metadata linked to `child-closet-toy-scene`. They no longer have independent geometry or overlapping physical item records. Granite and Serpentor appear once each.

The members are Rancor, Wicket, TIE pilot, Buzz-Off, Hordak, He-Man, Battle Armor Skeletor, Condor, Granite, Batman, Superman, Cy-Kill, Serpentor, Recondo, Copperhead, Twin Twist and Pretender Bumblebee.

The lower tray and blank white backing appear in **1982**. The single collection image appears in **1986**. The requested 1989 Pretender Bumblebee remains an intentional memory exception within that 1986 collection.

## Single-image contract

`buildClosetToyShelf` imports `toySceneArtwork` and `toyFigureCatalog` from `closet-toy-assets.js`. Runtime options supply one stable `toySceneTexture`. The image uses an opaque white `MeshBasicMaterial` with `toneMapped:false` and shadows disabled, preserving a continuous white background.

The final PNG is **3640 × 870 pixels** and **989,066 bytes**. The loader creates one stable **2184 × 522 pixel** canvas texture. Both images exactly match the physical panel's aspect ratio, so the scene fills the panel without cropping or stretching. Year changes retain the same texture, and image processing does not run in the animation loop.

The RGBA base texture requires **4,560,192 bytes**. A complete mipmap chain is estimated at approximately **6,080,256 bytes**, or **6.08 MB**. These are storage calculations for the image texture, not measured GPU memory usage.

## Manual masks and provenance

The **17 derived cutout files** are retained in [the source cutout directory](../assets/source/closet-toy-scene/cutouts). Their cropped original RGB pixels are preserved; masking changes alpha to remove the surrounding backgrounds, with antialiasing at the silhouette boundaries. Neutral-background selection and manually defined masks protect pale plastic, fine accessories and compound subjects. Condor with Brad Turner and Serpentor with the Cobra Air Chariot are each retained as one photographed group. The [first extraction record](../assets/source/closet-toy-scene/extraction-a.json), [second extraction record](../assets/source/closet-toy-scene/extraction-b.json) and [cutout inventory](../assets/source/closet-toy-scene/cutouts.json) document those operations and their checks.

All **16 original reference photographs** remain byte-for-byte intact. Their original [source manifest](../dist/assets/closet-toys/sources.json) is unchanged. The separate [combined-scene manifest](../dist/assets/closet-toys/unified-scene.json) records the derived image and each of its 17 source-to-cutout-to-placement relationships. Masks, preparation scripts and layout records are stored in [the scene source directory](../assets/source/closet-toy-scene).

The composition resizes the cutouts proportionally onto one shared white ground with soft contact shadows, a common baseline and no separate frames or tiers. One common scale preserves the large Rancor, smaller Wicket and TIE pilot, and the difference between the MOTU and smaller G.I. Joe figures. Relative sizes remain visual estimates rather than measured toy dimensions. [The saved layout](../assets/source/closet-toy-scene/layout.json) and combined-scene manifest specify the final image positions.

**Source limitation:** the original collection photograph clips the right fin of Serpentor's Cobra Air Chariot. That edge remains clipped in the combined image; no missing fin or other hidden part was synthesized.

The final composition is reproducible with the stored cutouts and [composition script](../scripts/compose_closet_toy_scene.py):

```sh
python3 scripts/compose_closet_toy_scene.py
```

The television remains unchanged at **43 supplied photographs**, five seconds each. Downloaded web references, isolated cutouts and the combined scene do not enter its slideshow.

## Headless verification

All **six geometry and behavior groups** pass without loading an image file. They verify one image face, absence of individual cards and the intermediate shelf, all 17 metadata IDs, actual bounds and support, proportion-preserving containment, stable material behavior and era switching.

The view check casts a nine-point grid across the continuous image from three reachable doorway positions at X 4.60 m and Z −4.70, −4.65 and −4.55 m. All **27 rays** pass through the actual room shell and furnishings. The largest required pitch is **60.21°**, below the app's **65.89°** limit at the real 1.50 m walking eye height.

```sh
node scripts/verify_closet_toys.mjs
node scripts/verify_closet_toys.mjs --output /tmp/closet-toy-scene-geometry.json
```

The optional geometry report explicitly records `imageContentValidated:false` because this checker deliberately does not load or judge the image pixels. That field describes the scope of the geometry checker, not the completion state of the final image.

## Completed asset verification

All **four asset test groups** pass against the actual final files. They verify preserved original sources and all 17 derived cutouts; decode the real combined scene into one stable opaque texture with a pure white background; connect that texture to the actual unlit closet mesh across year changes; and confirm that missing or malformed artwork settles on white without repeated requests. The unsupported headless mode makes no image requests.

```sh
node scripts/verify_closet_toy_assets.mjs
```

Visual review also checked the isolated silhouettes and the complete composition. Asset decoding and headless geometry checks do not establish native WebGL rendering or mobile GPU performance.
