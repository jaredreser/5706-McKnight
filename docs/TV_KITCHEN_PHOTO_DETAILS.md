# TV room and kitchen photograph details

This pass uses Jared's original `IMG_9947.jpeg` and `IMG_9960.jpeg`. It adds the photographed objects to the existing furniture and counter layout. These general household objects appear in both 1982 and 1986. Exact sizes, hidden surfaces, and positions not resolved by the photographs remain estimates.

## Sofa and little table

`IMG_9947.jpeg` shows the black and white plush panda against the blue sofa. The model has a round white head, black ears and oval eye patches, a white muzzle, black shoulder band and limbs, and a soft seated body. It rests in a sofa cushion opposite the fish pillow. Its estimated seated height is 0.42 m. The toy's lowest surface is nested 8 mm into the existing cushion top.

`IMG_9960.jpeg` shows a clear bowl full of popcorn, a second white bowl with colored decoration, and a cluster of small painted figures and toy animals on the honey-colored table. The clear bowl keeps its previous footprint and glass shell. A packed interior and 64 small, irregular popcorn clusters replace its sparse contents. The white bowl has an open glazed interior and understated red and blue decoration. Its exact motif is not readable, and no maker is assigned.

The table now carries three tiny horses and three small painted figures. Their identities are interpreted from the indistinct miniatures in the photograph. The existing ivory horse moves within the tabletop to make room for the white bowl. The table's size, position, and collider are unchanged.

| Item ID | Position x, z (m) | Support height above floor (m) | Collision |
| --- | --- | --- | --- |
| `family-sofa-panda` | -1.040, -7.370 | 0.505 cushion; toy bottom 0.497 | Existing sofa only |
| `family-table-glass-bowl` | -1.780, -8.675 | 0.510 | Existing table only |
| `family-table-white-bowl` | -1.550, -8.785 | 0.510 | Existing table only |
| `family-table-toy-horse-brown` | -1.490, -8.510 | 0.510 | Existing table only |
| `family-table-toy-horse-ivory` | -1.430, -8.655 | 0.510 | Existing table only |
| `family-table-toy-horse-black` | -1.780, -8.470 | 0.510 | Existing table only |
| `family-table-toy-figure-red` | -1.415, -8.435 | 0.510 | Existing table only |
| `family-table-toy-figure-blue` | -1.645, -8.495 | 0.510 | Existing table only |
| `family-table-toy-figure-ivory` | -1.655, -8.855 | 0.510 | Existing table only |

## Counter stools and pottery

Two tall dark wooden stools are visible at the kitchen counter in `IMG_9960.jpeg`. The model adds a pair with compact rounded seats, splayed wooden legs, low foot stretchers, and horizontal wooden back rails. Their seat tops are 0.665 m above the floor, leaving 0.235 m below the existing 0.900 m counter top. The photographed placement does not resolve into an exact position in the approved plan, so they sit along the south edge of the existing north buffet. No new bar crosses the kitchen-family opening.

The partly visible brown vessels and low dark lid-like object in the same photo guide a large rounded open crock, a smaller lidded brown jar, and a shallow dark covered dish. Their dimensions, lid profiles, unseen sides, and exact counter positions are estimates. They have no assumed brand or contents. Existing Goldfish, animal crackers, Nilla Wafers, their plate, the cookie jar, and all appliances stay in place.

| Item ID | Position x, z (m) | Estimated size (m) | Collision |
| --- | --- | --- | --- |
| `kitchen-counter-stool-west` | -7.040, -11.660 | 0.43 × 0.39 footprint, 1.035 height envelope | Own compact floor collider |
| `kitchen-counter-stool-east` | -6.470, -11.660 | 0.43 × 0.39 footprint, 1.035 height envelope | Own compact floor collider |
| `kitchen-counter-brown-crock` | -6.800, -12.305 | 0.214 diameter envelope, 0.257 height | Existing buffet only |
| `kitchen-counter-small-lidded-jar` | -6.330, -12.325 | 0.148 diameter envelope, 0.215 height | Existing buffet only |
| `kitchen-counter-dark-lidded-dish` | -7.050, -12.040 | 0.190 diameter envelope, 0.078 height | Existing buffet only |

## Geometry and circulation verification

The focused check uses actual generated geometry bounds and the real partition/furnishing colliders. All new meshes are finite, stay in their declared room and size envelopes, and remain active in both years. The tabletop items and pottery are supported inside their existing tops with no mutual bounds overlap. The panda is seated inside the existing sofa bounds. All 19 pre-existing colliders in the two changed modules are unchanged, as are the real bounds of all existing objects except the fuller popcorn and the relocated tiny ivory horse.

A 5 cm navigation grid with the existing 0.22 m avatar radius remains connected from the family-room entrance to the family window, kitchen-family opening, eastern kitchen aisle, utility entrance, and dining entrance. Both stools have a reachable approach within 0.27 m of their colliders and do not intersect existing furniture colliders. The buffet and breakfast table leave tighter furniture spacing on the west side; the established eastern route is retained.

The TV module adds six material batches and 58,428 vertices; the kitchen module adds three material batches and 17,856 vertices. The shared furnishing batcher combines repeated popcorn, toy, and stool components by material. No new image files or external assets are required.

## Suggested render views

Use the established roof/cutaway preview setup so the camera can inspect the additions. Coordinates are in world metres, with the interior floor at y = 0.465.

| View | Camera x, y, z | Target x, y, z | Suggested vertical field of view |
| --- | --- | --- | --- |
| Blue sofa, panda, and little table | -2.50, 1.70, -10.00 | -1.45, 1.02, -8.05 | 50° |
| Stools, snacks, and brown counter pottery | -4.75, 2.65, -10.10 | -6.60, 1.10, -12.00 | 45° |

Scene metadata is exposed on the TV group's `photoDetails` and kitchen group's `photoCounterDetails`. Detail items also record their `supportId` and support height.
