# Photographed childhood keepsakes

This module recreates the small bedroom objects visible in Jared's family photographs as three-dimensional geometry. It uses the shelf and bed surfaces returned by `childhood-bedroom.js` and retains the existing room boundaries.

## Orientation and evidence

Jared explicitly identifies his seated position in `IMG_9956.jpeg` as facing north. The shelving behind him is therefore on the south side of the room. In the head-on photograph, the left side of the shelf maps to world east, so the yellow drummer lamp occupies the high-X end of the upper shelf.

| Reference | Details used |
| --- | --- |
| `IMG_9956.jpeg` | Yellow drummer lamp and pleated shade; small boats; brown handled case; seated gray cat figure; blue globe toy; books; pale owl; low red-brown bedside radio or clock |
| `IMG_9955.jpeg` | Red yarn-haired rag doll; large orange and black tiger with white muzzle; yellow printed-cloth animal with drooping ears and gathered clothing; small brown plush toy |
| `IMG_9948.jpeg` | Blue-uniform toy-soldier lamp, red cap and white hat band, black boots, round dark base and pleated yellow shade |
| `IMG_9962.jpeg` | The yellow mattress and shelving relationship, with small objects supported by actual furniture |

The yellow cloth animal's exact species and the small brown plush toy's full appearance are not established by the photographs. Their unseen surfaces are restrained interpretations. No people or full family photographs are included as model textures.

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
| Existing west low shelf | Y = 1.08 m. Blue soldier lamp at X = 2.65 m, Z = -2.92 m. Its placement is inferred because the close photograph does not establish its room coordinate |
| Yellow mattress | Y = 0.60 m. Tiger and rag doll sit in the footward portion of the bed |
| Folded quilt | Y = 0.66 m. Yellow cloth animal and small brown plush toy sit at the foot of the bed |

The four plush toys stay within the bedroom builder's reserved bed area. Shelf objects are placed on their support surfaces and add no separate floor collision volumes. The larger furniture remains responsible for walking collision.

## Integration

`buildChildhoodKeepsakes(THREE, site, plan, anchors)` returns the standard furnishing group, item records, collider array, and notes. `anchors.headboard`, `anchors.bed`, and `anchors.westShelf` are accepted from the bedroom builder. Per-item geometry bounds and photographs are recorded before material batching.
