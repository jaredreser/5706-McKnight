# Painting above the bed, 1987

## Reference and fidelity

Jared identifies `IMG_0055.jpeg` as his **1987 bedroom** and requests the specific painting above the bed, together with closer models of the headboard objects. The new photograph reveals most of the painting. The existing room orientation remains: the shelf is south of the bed, faces north, and photograph-left is model east, positive X.

The recreated image follows the visible composition: a navy sky strip with irregular pale clouds and an orange sun, a dark brown ground, pale green/teal/mustard trees at the left, small cream-clothed figures with red and patterned garments, village buildings on the lower left and upper right, large green leaves, ochre motifs, and gray and brown animals. It retains the handmade, uneven appearance instead of making the scene realistic. No room, child, lamp, shelf, photograph border, modern object, text or extra frame appears in the texture.

This is a **close reference-guided recreation**, not a claim of exact original-pixel recovery. The child's head hides a small lower portion, the upper edge is clipped by the photograph, and a small flash reflection obscures another patch. These areas are reconstructed conservatively. The generated version also makes stitching and the sun's fine rays more explicit than can be resolved in the source, so those surface details remain interpretations. The maker, origin, story and exact medium are unconfirmed. The visible surface resembles a textile or applique artwork, but the runtime label uses Jared's term, painting.

## Assets and provenance

| Role | File |
| --- | --- |
| Byte-identical original photograph | `assets/source/family-photos/IMG_0055.jpeg` |
| Full generated reference edit | `assets/source/bedroom-artwork/folk-painting-1987-reconstruction.png` |
| Runtime texture | `dist/assets/bedroom/folk-painting-1987.webp` |
| Hashes, dimensions and method | `dist/assets/bedroom/folk-painting-1987-source.json` |

The source photograph is **1536 × 1152** pixels, SHA-256 `b9133ae01b82704fdc94c7af67bce359654d5a4782ac5d84d4d5582db24ee246`. The built-in `image_gen.imagegen` reference edit returned a **1616 × 973** PNG. The runtime WebP preserves those dimensions and uses quality 94 encoding, with no subsequent creative editing. The original photograph remains unchanged. A separate deterministic print rectification supplies the TV's 51st photograph and preserves the photographed people.

## Geometry and loading

The stable item ID is `child-headboard-wall-textile`, with label **Photographed village painting above the bed**. It is decorative and adds no collider. Its width is **0.81 m**; height is `0.81 / (1616 / 973)`, approximately **0.4877 m**. It is centered at **X 6.94 m**, **Z −1.816 m**, with its bottom **1.33 m above the room floor**. The wall-mounted face is 4.5 mm north of the thin dark backing. The face points north, with photograph-left toward positive X, and retains the texture's full aspect without cropping or mirroring. The 8 mm backing has no visible added frame.

These dimensions and placement are estimates fitted to the unchanged **1.27 m headboard shelf**, whose upper surface remains **1.13 m** above the floor. The photograph suggests that the painting spans around three-fifths of the shelf and is shifted toward photograph-right. Small shelf ornaments can overlap its lower edge in a view from the room, as in the source image, while remaining physically north of the wall surface.

`bedroom-photo-assets.js` exports `bedroomFolkPainting` and creates one stable `folkPaintingTexture` before its asynchronous image load. `childhood-bedroom.js` uses that texture on the existing `child headboard folk textile` material. The actual-scene export loads the same asset and uses the same aspect, so the offline preview and browser use the same source. There is no per-frame image processing or texture replacement during year switching. The earlier procedural drawing module is no longer imported by the bedroom.

The existing shared **1981/1987** assignment is retained for the painting. The new photograph confirms **1987**, while its 1981 presence remains the earlier reconstruction assumption. Shelf models remain exclusive to 1987, with the original nursery lamp supports retained in 1981.

## Reference-edit prompt

The built-in image-generation tool was used with `IMG_0055.jpeg` as the reference and an opaque background. The prompt requested:

> A flat texture of only the exact artwork above the child's head, perspective-corrected to a straight-on landscape rectangle of approximately 1.66:1. Closely copy visible composition, shapes, spacing, colors and the irregular handmade stitched/applique appearance. Preserve the navy sky, pale clouds, orange sun, dark ground, trees, tiny pale figures, red and patterned garments, buildings, green leaves and animals in their observed positions. Remove photographic glare, the actual child, lamp, shelf, room and photograph border. Reconstruct only the small hidden lower patch and clipped top edge with restrained continuations, without adding extra figures or buildings. Do not mirror, reorganize, add writing, signatures, frames, borders or modern elements, or turn it into realistic scenery.

The image and source prompt are reconstruction evidence, not proof of the appearance of obscured parts of the original artwork.

## Review

The integration review uses the actual model and texture, with a headboard view and a close painting view. The first headboard render exposed an undersized lamp shade relative to the drummer. The final model has a 0.3653 m wide, 0.2762 m tall pleated shade, while the complete lamp retains its 0.5756 m height. Its base remains supported, and the shade has positive clearance from the painting and both nearby walls. The room's furniture support anchors and 1981 lamp geometry remain intact.

Verification passes **9 focused bedroom groups**, **39 geometry groups**, **10 era groups**, **39 desktop application event/state checks**, and **12 television-slideshow groups**. The bedroom checks compare every decoded painting pixel with the on-disk WebP, exercise loading and failure handling, verify north-facing unmirrored UVs, validate shelf/base support and shade clearance, and check stable resources across era changes. The wider model suite retains the established room navigation. The app checks use a mocked renderer; the preview browser's disabled WebGL prevents a live GPU playthrough in this environment.

Published review images are `dist/previews/child-headboard-1987-v31.webp` and `dist/previews/child-painting-1987-v31.webp`. The actual-scene render provenance records source-module and asset hashes, camera settings and selected year. Original generated artwork and the family photograph remain separately preserved.
