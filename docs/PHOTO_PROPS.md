# Objects from the childhood photographs

The new exterior photographs resolve several remembered belongings more clearly than the original drawing. `dist/js/photo-props.js` reconstructs three separate objects using original Three.js geometry. The props use authored geometry. The complete uploaded photographs are included separately as compact images in the television slideshow.

| Reference | Object | Details carried into the model |
| --- | --- | --- |
| `IMG_9964(1).jpeg` | Red child's bicycle | Red frame and fork, blank red front shield, high silver handlebars with crossbar, dark grips and saddle, bright spoked rims, dark tires and pale sidewall lines |
| `IMG_9959.jpeg` | White spring rocking horse | Rounded white molded body, arched neck, shaped head and muzzle, ears, mane and flowing tail, dark painted eyes and hooves, raised bent forelegs, cream decorative saddle, red hand grips, four metal coil springs, silver tubular frame and red lower rails |
| `IMG_9952.jpeg` | Navy and cream baby carriage | Deep navy bassinet, broad curved cream side panels with scalloped lower edges, high folding hood with a cream lining, large cream spokes and thin dark tires, curved chassis and raised push handle |

The spring horse and carriage are separate objects. The horse is supported by its own spring frame; it does not pull the baby carriage.

## Placement and estimated size

All coordinates are in the project's existing metre scale. North is negative Z and the street is positive Z.

| Object | Center X, Z | Estimated size and placement |
| --- | --- | --- |
| Red bicycle | −0.60, 15.40 | Approximately 1.35 m long, with 0.51 m diameter wheels and handlebars about 0.95 m above the road. It stands along the street between the parked family cars, clear of the driveway and front walk. A kickstand supports the resting pose. |
| Spring horse | −0.45, −16.65 | Approximately 1.08 m high, 1.05 m long including the frame, and 0.75 m wide before its placement rotation. Its size follows the horse's height relative to the child and standing adults. It stands on the grass north of the patio, south of the central backyard tree. |
| Baby carriage | −3.65, −24.00 | Approximately 1.19 m high, 1.29 m long including the projecting handle, and 0.69 m wide. Its proportions follow the photograph's wheel, siding and hood relationships. It stands beside the garage's east siding, north of the hammock attachment. |

The photographs support the objects' identities, main shapes and color relationships. They do not supply surveyed dimensions, readable brands, or precise ground locations. Sizes, hidden surfaces and resting positions are therefore estimates. The bicycle's red shield deliberately has no invented number or brand.

## Implementation

`buildPhotoProps(THREE, site)` returns `group`, `items`, `colliders`, and interpretation notes. Geometry is batched by material using the shared furnishing kit. Item records carry their source-photo filename and spatial scope. The bicycle has `spatialScope: 'street'`; the spring horse and carriage have `spatialScope: 'lot'`.

These are static scenery objects. Their physical parts receive collision bounds, including bicycle wheels and handlebars, the horse's frame, and the carriage body and wheels. The horse and carriage use uniform scales of 0.76 and 0.87 respectively about their ground-level origins, applied equally to mesh geometry, item footprints and collision parts. The family cars remain the drivable vehicles.
