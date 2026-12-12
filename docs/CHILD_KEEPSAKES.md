# Photographed childhood keepsakes

This module recreates the small bedroom objects visible in Jared's family photographs as three-dimensional geometry. It uses the shelf and bed surfaces returned by `childhood-bedroom.js`, the bedroom carpet, and the existing room boundaries.

## Orientation and evidence

Jared explicitly identifies his seated position in `IMG_9956.jpeg` as facing north. The shelving behind him is therefore on the south side of the room. In the head-on photograph, the left side of the shelf maps to world east, so the yellow drummer lamp occupies the high-X end of the upper shelf.

| Reference | Details used |
| --- | --- |
| `IMG_9956.jpeg` | Yellow drummer lamp and pleated shade; small boats; brown handled case; seated gray animal figure; blue globe toy; books; pale owl; low red-brown bedside radio or clock |
| `IMG_0055.jpeg` | Clearer 1987 portrait: yellow drummer details, windowed cabin boat and rigging, dark handled case, low red-white boat with a tall red prow, long-eared gray figure with an extended tail, blue globe with suspended boatlike cradles, pale owl, and the radio’s pale rectangle at photo-right |
| `IMG_9955.jpeg` | Red yarn-haired rag doll; large orange and black tiger with white muzzle; yellow printed-cloth animal with drooping ears and gathered clothing; small brown plush toy |
| `IMG_9948.jpeg` | Blue-uniform toy-soldier lamp, red cap and white hat band, black boots, round dark base and pleated yellow shade |
| `IMG_9962.jpeg` | The yellow mattress and shelving relationship, with small objects supported by actual furniture |
| `IMG_0043.jpeg` | In 1981, the blue soldier lamp stands on a small pale cabinet beside the changing dresser |

The yellow cloth animal’s exact species, the gray long-eared figure’s identity, and the small brown plush toy’s full appearance are not established by the photographs. Their unseen surfaces are restrained interpretations. The keepsakes use authored model textures. Full-frame family photographs appear separately on the television through its slideshow.

## Modeled objects

- **Yellow drummer lamp:** the 1987 portrait resolves a pointed green cap, white side hair, a straight painted mouth, buttoned golden-yellow coat, white upper trousers, long black boots, bent arms and drumsticks, and a front drum with red triangular decoration. A dark stepped rectangular base supports the green plinth. The broad yellow shade is approximately 0.365 m across and 0.276 m tall, with distinct faceted pleats and a scalloped bound lower edge. The shorter lower figure preserves the face and head proportions within the approved overall lamp height. Separate coat and shade materials keep this refinement confined to the 1987 lamp.
- **Blue soldier lamp:** blue coat with dark horizontal braids, brass shoulder details, black belt and boots, golden trousers, cream hands and face, red cap with a white band, and a pleated yellow shade.
- **Cabin boat:** a recessed white hull, red gunwale and lower hull line, white cabin with three tall dark windows, flat red roof, brown mast, cross spars and fine stays. The deck is partly hidden in the portrait.
- **Tall-prowed boat:** a low open white hull with red edging, small colored side marks and a tall swept red prow. The earlier inferred mast, sail and jib have been removed. A tiny dark deck detail remains deliberately simple because the photograph does not resolve it.
- **Handled case:** dark brown body, pale edge binding, upper lid band, small latch and loop handle. Fine irregular geometry suggests the worn lower face without assigning a scene or motif to its indistinct pattern.
- **Gray long-eared animal figure:** a narrow chest, broad seated haunches, long upright ears, short bent forepaws, pale and dark fur ridges, long resting hind feet and a tapered tail extending toward photo-right. The old cat interpretation has been replaced with the observed silhouette and a neutral label.
- **Blue globe toy:** a glossy blue orb over a tapered reddish pedestal, a cross support, fine suspension wires, two small white boatlike cradles and a flared blue-red base with pale markings. Its name and mechanism remain unknown.
- **Other lower-shelf objects:** three plain cloth-covered books; a pale owl with soft rounded tufts, facial disks and side wings; and a low rounded red-brown radio with a long dark front and a pale rectangle on photo-right. Fine tuning and grille marks are restrained interpretations, without invented brand or display text.
- **Stuffed animals:** a seated orange tiger with separate white cheeks and stitched markings; a cloth rag doll with individual red yarn strands, rosy cheeks, striped stockings and faded blue dress; a yellow gathered-cloth animal with long soft ears; and a small brown plush companion.

Materials use original procedural cloth and mottled-surface textures. All shapes are genuine scene geometry. Approximate proportions follow the photographed objects, but the images do not provide measured dimensions.

## Refinement from the clearer 1987 portrait

`IMG_0055.jpeg` preserves the established shelf order. From photo-left to photo-right, the upper row is the yellow drummer, cabin boat, handled case, tall-prowed boat and gray figure. The lower row is the blue globe toy, partly hidden books, pale owl and radio. Photo-left continues to correspond to world east.

The shelf and bed anchors are unchanged. The gray figure’s origin shifts 0.025 m east along the existing upper board to accommodate its extended tail toward world west. Its full visible geometry remains within the board. The yellow lamp’s base shifts 0.030 m east to X = 7.54 m so its broader shade clears the painting and both nearby walls. The other existing item origins are retained; measured base alignment removes tiny gaps below their supporting surfaces. Foreground mast and animal details can overlap the wall painting in the view, as in the photograph, while their geometry remains physically in front of it.

The animal species, globe mechanism, case-front motif, small boat deck detail, exact materials, dimensions and hidden surfaces remain uncertain. The stable internal IDs `child-model-sailboat` and `child-gray-cat-figure` are retained for integration; their visible names and evidence now describe the tall-prowed boat and long-eared animal.

## Placement

All heights below are relative to the child's room floor, which is at world Y = 0.465 m.

| Support | Surface and use |
| --- | --- |
| South headboard upper shelf | Y = 1.13 m. Yellow lamp at X = 7.54 m; boats, case and gray figure distributed toward smaller X |
| South headboard lower shelf | Y = 0.73 m. Globe toy, books, owl and radio occupy the space below the upper shelf |
| Existing west low shelf, 1987 only | Y = 1.08 m. Blue soldier lamp at X = 2.65 m, Z = -2.92 m. Its placement is inferred because the close photograph does not establish its room coordinate |
| Pale cabinet beside changing dresser, 1981 only | Y = 0.82 m. Blue soldier lamp near X = 2.68 m, Z = -3.91 m, facing east. This cabinet and its relationship to the changing dresser follow IMG_0043; exact dimensions remain estimated |
| Northern drawer chest, 1981 only | Y = 0.82 m. Yellow drummer lamp near X = 5.98 m, Z = -4.45 m, facing south into the room. Version 33 turns only this lamp 180 degrees at Jared's request; its existing supported position remains inferred |
| Yellow mattress | Y = 0.60 m. Tiger and rag doll sit along the east bed edge, facing west into the room |
| Folded quilt | Y = 0.66 m. Yellow cloth animal sits at the east side of the bed foot, facing west |
| Bedroom carpet | Y = 0.006 m. Small brown plush sits beyond the bed foot against the east wall, facing west, with its back 0.08 m from the wall |

The three larger plush toys remain fully supported by the mattress or quilt, with their easternmost visible points at X = 7.59 m. That leaves about 0.17 m to the east wall while keeping their entire geometry on the bed. Their fronts face west, into the room. The small brown toy uses the carpet beyond the bed foot, outside the entrance route. This avoids making a single row cross the quilt's 0.06 m height step or crowd the pillow.

### Version 10 placement refinement

Both soldier lamps retain their **82% overall scale**, applied about their supported bases. The blue lamps and the 1981 yellow lamp retain the earlier approximately 0.248 m shade span. Version 26 gives the 1981 lamps the separate supported placements described above.

The clearer 1987 portrait requires a broader, taller yellow shade relative to the drummer. The 1987 yellow shade now measures approximately **0.365 m wide × 0.276 m tall**, while the complete lamp retains its original **0.575633 m height**. The lower figure is compressed vertically to 70% about the unchanged plinth; its face, hair and head keep their original proportions and shift downward separately. The base remains supported at the same shelf height. The shade extends about 0.048 m north of the board, as an overhanging lamp shade can, while clearing the south wall by approximately 0.009 m and the painting by approximately 0.012 m.

The following bounds describe the visible transformed toy geometry, not the earlier nominal footprints. Heights are above each object's support surface. Coordinates are in metres; displayed bounds are rounded to three decimal places.

| Toy | X bounds | Z bounds | Height | Support |
| --- | --- | --- | --- | --- |
| Tiger | 7.286 to 7.590 | -3.365 to -2.900 | 0.558 | Yellow mattress |
| Rag doll | 7.368 to 7.590 | -3.678 to -3.405 | 0.480 | Yellow mattress |
| Yellow cloth animal | 7.380 to 7.590 | -4.096 to -3.855 | 0.451 | Folded quilt |
| Small brown plush | 7.534 to 7.676 | -4.518 to -4.302 | 0.275 | Bedroom carpet |

The toy bounds are separated from one another. The tiger stops before the pillow; the quilt supports the yellow animal's complete footprint; and the brown toy clears the bed foot. Shelf objects and small toys add no separate walking collision volumes. The larger furniture remains responsible for walking collision.

### Version 33 yellow-lamp orientation

Only `child-yellow-drummer-lamp-1982`, the stable ID for the yellow drummer on the **1981** northern drawer chest, changes orientation. Its explicit `facing: 'south'` uses the existing facing logic to change yaw from **π to 0**, turning the face toward **+Z**, into the room. Its origin remains **X = 5.98 m, Z = -4.45 m**, its support remains `child-drawers` at **0.82 m above the floor**, and its uniform scale remains **0.82**. The lamp's position, dimensions, support height and model construction are unchanged.

The blue 1981 soldier continues to face east from its pale cabinet. Both 1987 lamps continue to face north from their existing shelves. Their geometry and metadata were compared with a pre-change snapshot and remain identical.

`node scripts/verify_soldier_lamps.mjs` checks all four lamps using the actual batched red-nose vertices, so the direction assertion is tied to the visible face rather than only to a metadata label. It also checks the supported origins, scale, dimensions relevant to placement, lack of separate lamp collisions and era visibility. The verification run with the optional `--baseline` snapshot confirmed the target's exact half-turn and unchanged support/size, and unchanged geometry hashes and metadata for the other three lamps.

## Integration

`buildChildhoodKeepsakes(THREE, site, plan, anchors)` returns the standard furnishing group, item records, collider array, and notes. `anchors.headboard`, `anchors.bed`, and `anchors.westShelf` are accepted from the bedroom builder. Version 26 also accepts `anchors.nursery.lampStand` from the changing-table builder. Per-item geometry bounds and photographs are recorded before material batching.

For the lamps, all nine headboard keepsakes and four reoriented plush toys, `fitSupportedItem` measures transformed vertices after scaling and rotation, aligns the lowest vertex with the intended support surface, and records the matching center, oriented width/depth, footprint, height, and geometry bounds. `uniformScale`, `facingDirection`, `support`, `supportId`, `supportSurfaceY`, and `placementOrigin` preserve the placement rationale. The refined yellow lamp also records `baseGeometryBounds`, `shadeGeometryBounds` and `lampSilhouette` so base support and shade clearance can be checked separately. All nine upper and lower headboard keepsakes now also receive measured support metadata. The four plush toys and blue 1981 lamp retain their previous geometry and placements. The yellow 1981 lamp retains its position, support and scale with the south-facing orientation described above. Lamp details add no additional colliders; their supporting furniture supplies the walking obstacles.


### 1987 shelf verification

The physical shelf board spans X = 6.465 to 7.735 m and Z = -2.130 to -1.860 m. Eight keepsakes fit entirely inside that board footprint. The wider 1987 lamp is supported by its base, whose measured bounds are X = 7.463 to 7.617 m and Z = -2.048 to -1.942 m; the shade can overhang the board while staying clear of the walls and painting. All nine objects’ lowest supported vertices meet the relevant surface. Every lower-shelf object clears the underside of the upper board at 1.096 m above the room floor.

| Object | Support surface above floor | Height above support |
| --- | ---: | ---: |
| Yellow drummer lamp | 1.130 m | 0.576 m |
| Cabin boat | 1.130 m | 0.264 m |
| Handled case | 1.130 m | 0.152 m |
| Tall-prowed boat | 1.130 m | 0.148 m |
| Gray long-eared figure | 1.130 m | 0.297 m |
| Blue globe toy | 0.730 m | 0.298 m |
| Books | 0.730 m | 0.050 m |
| Pale owl | 0.730 m | 0.225 m |
| Red-brown radio | 0.730 m | 0.094 m |

The 1987 yellow lamp retains its 0.82 scale and original measured height of approximately 0.575633 m. The version 31 shelf refinement preserved the assembled 1981 geometry and material data; version 33 subsequently changes only the yellow 1981 lamp's facing direction as documented above. No new walking colliders are added. The earlier shelf refinement added approximately 23,600 batched vertices for the clearer shelf details and revised shade; era and cutaway changes retain the existing mesh and material resources.
