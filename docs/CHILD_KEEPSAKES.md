# Photographed childhood keepsakes

This module recreates the small bedroom objects visible in Jared's family photographs as three-dimensional geometry. It uses the shelf and bed surfaces returned by `childhood-bedroom.js`, the bedroom carpet, and the existing room boundaries.

## Orientation and evidence

Jared explicitly identifies his seated position in `IMG_9956.jpeg` as facing north. The shelving behind him is therefore on the south side of the room. In the head-on photograph, the left side of the shelf maps to world east, so the yellow drummer lamp occupies the high-X end of the upper shelf.

| Reference | Details used |
| --- | --- |
| `IMG_9956.jpeg` | Yellow drummer lamp and pleated shade; small boats; brown handled case; seated gray cat figure; blue globe toy; books; pale owl; low red-brown bedside radio or clock |
| `IMG_9955.jpeg` | Red yarn-haired rag doll; large orange and black tiger with white muzzle; yellow printed-cloth animal with drooping ears and gathered clothing; small brown plush toy |
| `IMG_9948.jpeg` | Blue-uniform toy-soldier lamp, red cap and white hat band, black boots, round dark base and pleated yellow shade |
| `IMG_9962.jpeg` | The yellow mattress and shelving relationship, with small objects supported by actual furniture |
| `IMG_0043.jpeg` | In 1982, the blue soldier lamp stands on a small pale cabinet beside the changing dresser |

The yellow cloth animal's exact species and the small brown plush toy's full appearance are not established by the photographs. Their unseen surfaces are restrained interpretations. The keepsakes use authored model textures. Full-frame family photographs appear separately on the television through its slideshow.

## Modeled objects

- **Yellow drummer lamp:** green hat and plinth, golden coat, dark boots, cream painted face, front drum with red triangular decoration, bent arms and drumsticks. The yellow shade has actual alternating pleats and bound upper/lower edges.
- **Blue soldier lamp:** blue coat with dark horizontal braids, brass shoulder details, black belt and boots, golden trousers, cream hands and face, red cap with a white band, and a pleated yellow shade.
- **Headboard keepsakes:** two painted model boats with fine masts and rigging; small brown case with a handle and metal straps; a gray seated cat with ears, paws and curved tail; blue orb toy on a colorful stand with suspended details; three plain cloth-covered books; a pale owl with facial disks and wings; a red-brown radio with dark front, grille, tuning line and cream square control.
- **Stuffed animals:** a seated orange tiger with separate white cheeks and stitched markings; a cloth rag doll with individual red yarn strands, rosy cheeks, striped stockings and faded blue dress; a yellow gathered-cloth animal with long soft ears; and a small brown plush companion.

Materials use original procedural cloth and mottled-surface textures. All shapes are genuine scene geometry. Approximate proportions follow the photographed objects, but the images do not provide measured dimensions.

## Placement

All heights below are relative to the child's room floor, which is at world Y = 0.465 m.

| Support | Surface and use |
| --- | --- |
| South headboard upper shelf | Y = 1.13 m. Yellow lamp at X = 7.51 m; boats, case and cat distributed toward smaller X |
| South headboard lower shelf | Y = 0.73 m. Globe toy, books, owl and radio occupy the space below the upper shelf |
| Existing west low shelf, 1986 only | Y = 1.08 m. Blue soldier lamp at X = 2.65 m, Z = -2.92 m. Its placement is inferred because the close photograph does not establish its room coordinate |
| Pale cabinet beside changing dresser, 1982 only | Y = 0.82 m. Blue soldier lamp near X = 2.68 m, Z = -3.91 m, facing east. This cabinet and its relationship to the changing dresser follow IMG_0043; exact dimensions remain estimated |
| Northern drawer chest, 1982 only | Y = 0.82 m. Yellow drummer lamp near X = 5.98 m, Z = -4.45 m. This position is inferred to retain the second lamp on an existing support |
| Yellow mattress | Y = 0.60 m. Tiger and rag doll sit along the east bed edge, facing west into the room |
| Folded quilt | Y = 0.66 m. Yellow cloth animal sits at the east side of the bed foot, facing west |
| Bedroom carpet | Y = 0.006 m. Small brown plush sits beyond the bed foot against the east wall, facing west, with its back 0.08 m from the wall |

The three larger plush toys remain fully supported by the mattress or quilt, with their easternmost visible points at X = 7.59 m. That leaves about 0.17 m to the east wall while keeping their entire geometry on the bed. Their fronts face west, into the room. The small brown toy uses the carpet beyond the bed foot, outside the entrance route. This avoids making a single row cross the quilt's 0.06 m height step or crowd the pillow.

### Version 10 placement refinement

Both soldier lamps are uniformly scaled to **82% of their previous dimensions**, an 18% reduction, about their supported bases. Their 1986 shelf coordinates and base support heights remain unchanged. Their measured height is now approximately 0.576 m, and the widest shade span is approximately 0.248 m. The shade pleats, soldier details, drumsticks, and cords scale together. Version 26 gives the 1982 lamps separate supported placements described above.

The following bounds describe the visible transformed toy geometry, not the earlier nominal footprints. Heights are above each object's support surface. Coordinates are in metres; displayed bounds are rounded to three decimal places.

| Toy | X bounds | Z bounds | Height | Support |
| --- | --- | --- | --- | --- |
| Tiger | 7.286 to 7.590 | -3.365 to -2.900 | 0.558 | Yellow mattress |
| Rag doll | 7.368 to 7.590 | -3.678 to -3.405 | 0.480 | Yellow mattress |
| Yellow cloth animal | 7.380 to 7.590 | -4.096 to -3.855 | 0.451 | Folded quilt |
| Small brown plush | 7.534 to 7.676 | -4.518 to -4.302 | 0.275 | Bedroom carpet |

The toy bounds are separated from one another. The tiger stops before the pillow; the quilt supports the yellow animal's complete footprint; and the brown toy clears the bed foot. Shelf objects and small toys add no separate walking collision volumes. The larger furniture remains responsible for walking collision.

## Integration

`buildChildhoodKeepsakes(THREE, site, plan, anchors)` returns the standard furnishing group, item records, collider array, and notes. `anchors.headboard`, `anchors.bed`, and `anchors.westShelf` are accepted from the bedroom builder. Version 26 also accepts `anchors.nursery.lampStand` from the changing-table builder. Per-item geometry bounds and photographs are recorded before material batching.

For the resized lamps and four reoriented plush toys, `fitSupportedItem` measures transformed vertices after scaling and rotation, aligns the lowest vertex with the intended support surface, and records the matching center, oriented width/depth, footprint, height, and geometry bounds. `uniformScale`, `facingDirection`, `support`, `supportId`, `supportSurfaceY`, and `placementOrigin` preserve the placement rationale. Other keepsakes retain their previous positions and geometry. Lamp details add no additional colliders; their supporting furniture supplies the walking obstacles.
