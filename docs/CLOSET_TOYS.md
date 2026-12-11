# Closet toy collection

The requested collection contains **17 unique entries**. Repeated mentions of Granite and Serpentor are represented once each. Two compact, physical wooden shelves hold fixed photographic display panels above the existing child-closet garments. The original toy photographs face south toward the bedroom. Tight rectangular image windows retain the original photographic backgrounds, with warm off-white backboards bringing the display together.

The complete collection appears together in **1986**. The plain shelf remains in **1982**, with the toy images hidden. Jared's requested **1989 Pretender Bumblebee** is intentionally included with the later-childhood collection. This is a memory-display exception, not a claim that the figure was available in 1986. Individual acquisition dates for the other toys are not established.

## Shelf placement and support

The closet occupies X **3.55–5.65 m**, Z **−5.55–−4.85 m**. The shelf assembly occupies X **3.66–5.54 m**, Z **−5.49–−5.16 m**. Its two boards are **1.88 m wide**, **0.30 m deep** and **20 mm thick**. Three narrow rear cleats connect them to the inside face of the back wall at Z **−5.49 m**, with small visible steel fixings. Each tier has a thin **8 mm** warm off-white backboard, **1.82 m** wide. The total depth including the cleats is **0.33 m**.

| Surface or clearance | Height above floor | World Y |
| --- | ---: | ---: |
| Lower shelf underside | 1.880 m | 2.345 m |
| Lower shelf top | 1.900 m | 2.365 m |
| Upper shelf underside | 2.160 m | 2.625 m |
| Upper shelf top | 2.180 m | 2.645 m |
| Upper backboard top | 2.335 m | 2.800 m |
| Closet ceiling underside | 2.355 m | 2.820 m |

The hangers peak at approximately **1.797 m above the floor**, giving the lower shelf approximately **83 mm** of clearance. The lower row allows the larger Rancor to stand below the upper board. The upper row has at least **35 mm** of ceiling clearance at the configured maximum toy height of **0.14 m**. The upper backboard has **20 mm** of ceiling clearance. The clothes, rail, low comic shelf and comic stack remain in their existing positions.

Only the shelf assembly has a conservative collision box. Its underside is **30 mm above the game's 1.85 m walking-body height**, so it adds no floor-level obstruction. Toy images have no individual collision boxes. All figures are bottom-aligned to a real board top at Z **−5.168 m**, just behind the shelf's front edge.

This overhead arrangement is an inferred display solution for the shallow existing closet. The family photographs do not establish these shelf dimensions, shelf locations or exact toy positions.

## Collection and relative scale

The lower tier contains eight entries; the upper contains nine. Rancor is substantially larger than the small Star Wars figures. The approximately 5.5-inch MOTU figures use a **0.14 m** target height, while Recondo and Copperhead use approximately **0.095 m**. Condor and Serpentor have wider cells for their vehicles. These are approximate display sizes, not measurements of the particular objects Jared owned.

| Entry | Tier | Target height | Maximum cell width |
| --- | --- | ---: | ---: |
| Rancor | Lower | 0.240 m | 0.276 m |
| Wicket | Lower | 0.065 m | 0.096 m |
| TIE pilot | Lower | 0.095 m | 0.106 m |
| Condor with Brad Turner | Lower | 0.105 m | 0.256 m |
| Buzz-Off | Lower | 0.140 m | 0.196 m |
| Hordak | Lower | 0.140 m | 0.176 m |
| He-Man | Lower | 0.140 m | 0.176 m |
| Battle Armor Skeletor | Lower | 0.140 m | 0.196 m |
| Granite | Upper | 0.120 m | 0.156 m |
| Batman | Upper | 0.125 m | 0.156 m |
| Superman | Upper | 0.125 m | 0.156 m |
| Cy-Kill | Upper | 0.130 m | 0.166 m |
| Serpentor with Air Chariot | Upper | 0.130 m | 0.236 m |
| Recondo | Upper | 0.095 m | 0.116 m |
| Copperhead | Upper | 0.095 m | 0.116 m |
| Twin Twist | Upper | 0.100 m | 0.176 m |
| Pretender Bumblebee | Upper | 0.140 m | 0.176 m |

Each image fits within its cell using one uniform scale. Width is always height multiplied by the supplied crop aspect. A broad object can become shorter to fit its cell; no image is stretched or further cropped by the shelf geometry. The rectangular subject windows, aspect ratios and UVs come from the asset catalog.

## Photographic artwork and runtime contract

The asset inventory and image descriptors are maintained in [closet-toy-catalog.js](../dist/js/closet-toy-catalog.js). [closet-toy-assets.js](../dist/js/closet-toy-assets.js) supplies the same metadata to headless builds and creates the live image textures. The [source manifest](../dist/assets/closet-toys/sources.json) records the original hashes, source URLs or uploaded filenames, rectangular image windows and retained backgrounds. The **17 figures use 16 original photographs**; Condor and Serpentor share different windows in the supplied collection photograph. The original source files total **2,805,168 bytes** and remain byte-for-byte copies. Runtime textures are proportionally reduced once to a maximum edge of **512 pixels**, or **1024 pixels** for the shared collection photograph.

`buildClosetToyShelf(THREE, site, plan, options)` merges each catalog descriptor with `options.toyArtwork[id]`. A descriptor supplies `id`, `label`, `atlas`, `width`, `height`, `aspect`, `uvRect`, transparency and source information. Runtime entries additionally supply `texture`. The retained internal field name `atlas` identifies the shared source photograph; no generated image atlas is required. `uvRect` is **[u0, v0, u1, v1]**, using Three.js bottom-left texture coordinates; `aspect` describes the selected subject window rather than the full source image.

Figures using the same original source photograph share a photographic material. The source descriptors set `transparent:false`, retaining their white, gray or other original backgrounds. Materials use white color, roughness **1**, depth writing and double-sided faces. Each photo is a fixed, two-triangle plane with its lower edge at the supporting board. The module also accepts explicitly transparent assets with an alpha threshold of **0.15**, but that option is not used for the original opaque photographs. No required image or browser dependency is introduced into a headless geometry build.

The shelf ID is `child-closet-toy-shelf`. Figure IDs use `child-closet-toy-` followed by the unique catalog ID, for example `child-closet-toy-rancor`. Each figure records its source, aspect, photograph crop, requested height, fitted scale, era assignment and physical support. The returned `placements` array and group metadata make the final positions available to verification and preview tools.

## Walking view and verification

The live walking camera is **1.50 m above the floor**, with pitch limited to **±1.15 radians**, approximately **±65.9 degrees**. The shelves can be viewed from the child-side doorway approach at X **4.60 m**, Z approximately **−4.55 to −4.70 m**. Looking up is necessary.

Tests using the final original-photo windows, actual room shell, normal doorway headers, existing garments, furnishings and backboard-equipped shelf found clear rays to all 17 centers, upper points and left/right midpoints from three positions in that approach. All **204 view rays** passed, and the largest required pitch was **59.75 degrees**, below the live **65.89 degree** limit read from the application. The standing positions were clear for the existing 22 cm avatar radius. From farther back in the bedroom, the doorway header can hide the upper tips; the near-doorway view is the intended approach.

The boards, backboards and cleats are shared by both years. The 17 photographic planes follow the 1986 visibility mask. The module has **18 item records**, **one overhead collider**, **20 material batches** and **382 triangles**. Its four physical-shelf materials are accompanied by **16 shared-source photographic materials**. All **six verification groups** pass, covering the unique inventory, 17 downward support rays, 17 actual UV crops, source-pixel aspect ratios, finite attributes, closet containment, row separation, **83.2 mm** garment clearance, **30 mm** walking-body clearance, visibility switching and the walking view rays. Live browser graphics and the final photographic appearance are separate from these model-level checks.

Run the portable geometry and viewing checks from the repository root:

```sh
node scripts/verify_closet_toys.mjs
node scripts/verify_closet_toys.mjs --output /tmp/closet-toy-verification.json
```

The optional report includes the final positions, dimensions, UV windows, source-material count and each tested walking view. The separate asset verification checks the original image files, decoding and runtime texture loader.

## Original photograph sources

The display uses **16 original files for 17 panels**, totaling **2,805,168 bytes**. The Condor and Serpentor views share the supplied shelf photograph. Every source file is copied byte for byte; source hashes and the chosen geometry UV rectangles are recorded in [sources.json](../dist/assets/closet-toys/sources.json). No generated images are included.

| Display item | Photograph source |
| --- | --- |
| Rancor | `IMG_0038.jpeg`, supplied by Jared |
| Wicket the Ewok | `IMG_0037.jpeg`, supplied by Jared |
| Imperial TIE Fighter Pilot | `IMG_0039.png`, supplied by Jared |
| M.A.S.K. Condor with Brad Turner | `IMG_0034.jpeg`, supplied by Jared |
| Buzz-Off | [Collector or museum reference](https://battleramblog.com/buzz-off-heroic-spy-in-the-sky-1984/) |
| Hordak | [Collector or museum reference](https://battleramblog.com/hordak-ruthless-leader-of-the-evil-horde-1985/) |
| He-Man | [Collector or museum reference](https://motuvintagevariants.com/products/taiwan-he-man) |
| Battle Armor Skeletor | [Collector or museum reference](https://motuvintagevariants.com/products/usa-battle-armor-skeletor) |
| Rock Lords Granite | [Collector or museum reference](https://twistedtoys.co.uk/products/vintage-1986-80s-rock-lords-granite-good-rock-warrior-transforming-action-figure) |
| Super Powers Batman | [Collector or museum reference](https://thetoycollectorsguide.com/super-powers-collection-1984/) |
| Super Powers Superman | [Collector or museum reference](https://thetoycollectorsguide.com/super-powers-collection-1984/) |
| GoBots Cy-Kill | [Collector or museum reference](https://www.tfu.info/Gobots/Renegades/Cy-Kill/cy-kill.htm) |
| G.I. Joe Serpentor and Air Chariot | `IMG_0034.jpeg`, supplied by Jared |
| G.I. Joe Recondo | [Collector or museum reference](https://www.3djoes.com/recondo.html) |
| G.I. Joe Copperhead | [Collector or museum reference](https://www.3djoes.com/copperhead.html) |
| Transformers Twin Twist | [Collector or museum reference](https://collections.vam.ac.uk/item/O36382/twin-twist-transformer-takara/) |
| Pretender Bumblebee | [Collector or museum reference](https://www.tfu.info/1989/Autobot/Bumblebee/bumblebee.htm) |

### Limits of the photographs

These are flat photographic displays with retained white, gray or shelf backgrounds. They are not transparent cutouts or fully volumetric figures. The Condor window contains small parts of adjacent toys behind the motorcycle. Serpentor's rightmost chariot fin is already outside the source image. Those areas have not been invented or repainted. Buzz-Off's separate whole-figure reference includes the removable helmet, unlike the helmet-free figure in Jared's shelf photograph. Exact production variants and personal acquisition dates are unverified.

Each source becomes one stable canvas texture: individual views have a maximum edge of 512 pixels, and the shared shelf photo uses 1024 pixels. The total base texture data is 15,196,736 bytes before mipmaps. Loading happens once, and changing years reuses the same textures. The four real-image asset checks verify source integrity, decoded pixels, bounded dimensions, shared texture identity, era reuse and graceful failure without a retry loop.

The four newly supplied toy photos also appear, full-frame, in the 43-picture television slideshow. Each lasts five seconds, giving a nominal 215-second loop. The downloaded web references are not added to the TV.

## Review images

- [Complete shelf display](../dist/previews/closet-toy-display.webp): actual shelf and photograph geometry, isolated at the real coordinates for a clear review.
- [Walking-height doorway view](../dist/previews/closet-toys-walking.webp): actual room, wardrobe and header geometry. A wider review lens shows both ends of the shelf; the interactive view can pan between them.

The photographs' colors and texture selection are preserved, while the offline renderer's lighting and tone mapping approximate the interactive game. These renders do not test native WebGL or mobile GPU performance.
