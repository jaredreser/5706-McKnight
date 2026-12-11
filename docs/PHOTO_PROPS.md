# Objects from the childhood photographs

The exterior photographs resolve several remembered belongings more clearly than the original drawing. `dist/js/photo-props.js` reconstructs four separate objects using original Three.js geometry, with the adult bicycle built by `dist/js/mothers-bicycle.js`. The props use authored geometry. The complete uploaded photographs are included separately as compact images in the television slideshow.

| Reference | Object | Details carried into the model |
| --- | --- | --- |
| `IMG_9964(1).jpeg` | Red child's bicycle | Red frame and fork, blank red front shield, high silver handlebars with crossbar, dark grips and saddle, bright spoked rims, dark tires and pale sidewall lines |
| `IMG_9959.jpeg` | White spring rocking horse | Rounded white molded body, arched neck, shaped head and muzzle, ears, mane and flowing tail, dark painted eyes and hooves, raised bent forelegs, cream decorative saddle, red hand grips, four metal coil springs, silver tubular frame and red lower rails |
| `IMG_9952.jpeg` | Navy and cream baby carriage | Deep navy bassinet, broad curved cream side panels with scalloped lower edges, high folding hood with a cream lining, large cream spokes and thin dark tires, curved chassis and raised push handle |
| `IMG_9950.jpeg` | Mom's green bicycle with yellow rear child carrier | Adult dark green diamond frame, narrow silver-spoked wheels, dark drop handlebars and saddle, silver rear rack, large molded yellow bucket with high curved back, rounded sides, deep leg/spoke guards, foot wells and black restraints |

The spring horse and carriage are separate objects. The horse is supported by its own spring frame; it does not pull the baby carriage.

## Placement and estimated size

All coordinates are in the project's existing metre scale. North is negative Z and the street is positive Z.

| Object | Center X, Z | Estimated size and placement |
| --- | --- | --- |
| Red bicycle | −0.60, 15.40 | Approximately 1.35 m long, with 0.51 m diameter wheels and handlebars about 0.95 m above the road. It stands along the street between the parked family cars, clear of the driveway and front walk. A kickstand supports the resting pose. |
| Spring horse | −0.45, −16.65 | Approximately 1.08 m high, 1.05 m long including the frame, and 0.75 m wide before its placement rotation. Its size follows the horse's height relative to the child and standing adults. It stands on the grass north of the patio, south of the central backyard tree. |
| Baby carriage | −3.65, −24.00 | Approximately 1.19 m high, 1.29 m long including the projecting handle, and 0.69 m wide. Its proportions follow the photograph's wheel, siding and hood relationships. It stands beside the garage's east siding, north of the hammock attachment. |
| Mom's green bicycle | −11.39, −19.80 | Approximately 1.80 m long, 0.48 m wide and 1.22 m high, with 0.69 m diameter wheels and a 1.11 m wheelbase. It stands on the west edge of the paved garage approach, facing north, with a kickstand. Its resting location is inferred. |

The photographs support the objects' identities, main shapes and color relationships. They do not supply surveyed dimensions, readable brands, or precise ground locations. Sizes, hidden surfaces and resting positions are therefore estimates. The bicycle's red shield deliberately has no invented number or brand.

## Mom's adult bicycle and child carrier

The adult bicycle follows `IMG_9950.jpeg`, which shows Jared seated in the yellow rear carrier. The source supplied under `IMG_9959(1).jpeg` is an exact duplicate of the earlier spring-horse photograph and is not the bicycle reference.

The green frame uses slender steel-style tubes, a true diamond arrangement, rear seat and chain stays, and a green fork with silver lower blades. Each wheel has a narrow dark tire, thin warm sidewall lines, a silver rim and 36 individually modeled spokes. The dark drop bars have curved returns, brake hoods, silver levers and cables. A narrow dark-brown saddle, seat post, crank arms, pedals, chainrings, rear gear cluster and small derailleur make the adult road-bicycle silhouette recognizable. Small details obscured by people or the carrier in the photograph remain inferred; no brand or model is invented.

The yellow carrier is a deep molded shell rather than a small chair perched on a rack. Its rounded seat pan joins a curved high back with real openings, raised side wings and broad leg guards that descend beside the rear tire. The foot wells, raised toes and black foot restraints are integrated into those guards. Black shoulder and lap restraints rest inside the empty shell. The back's height follows its relationship to the adult handlebars in the photograph. A visible silver rack, crossbars, axle stays and mounting blocks support the shell. The model does not include a child or any other person.

The bike's exact visible X bounds are approximately −11.6305 to −11.1484 m, and its Z bounds are −20.7050 to −18.9050 m. Its tires and kickstand meet the flat driveway surface at world Y = 0.168 m. All geometry stays within the remembered property, so the green frame and yellow carrier retain their color under the existing surrounding-neighborhood grayscale rule. The existing main driveway walking route remains clear. The parked bicycle does not overlap the Volvo, backyard equipment or the garage wall. The placement is an interpretation within the already established paving geometry.

## Years and collision state

Mom's baby-equipped bicycle, the spring horse and the separate baby carriage appear in **1982**. The red child's bicycle appears in **1986**, the default view. The bicycles' era assignments do not imply exact acquisition dates for other belongings.

The stable adult-bicycle ID is `photo-mothers-bicycle`. Its six collision parts cover the two wheels, frame and saddle, drop handlebars, yellow carrier, and kickstand. They carry `eras: [1982]` and change `enabled` together with the corresponding mesh batches. Switching years and comparison visibility reuses the same arrays, records, geometry and materials. In 1982 the four-prop collection has three active objects and 17 active collision parts; in 1986 it has the red bicycle and its five collision parts.

## Implementation

`buildPhotoProps(THREE, site)` returns `group`, `items`, `colliders`, interpretation notes, `setEra(year)`, `getEra()` and `setVisible(on)`. Geometry is batched by material and era using the shared furnishing kit. Item records carry their source-photo filename and spatial scope. The red bicycle has `spatialScope: 'street'`; the adult bicycle, spring horse and carriage have `spatialScope: 'lot'`.

`addMothersBicycle(THREE, kit, site, localCollider)` adds the adult bicycle to the existing shared kit before batching and returns its ID, measured placement metadata and interpretation note. After constructing the model, transformed vertex bounds determine its width, depth, height and footprint. `placementOrigin`, `supportY`, `wheelDiameter`, `wheelbase`, `frameStyle`, `handlebarStyle`, `carrier`, `photoReference` and `eraBasis` retain the dimensions and evidence without publishing source-photo pixels on the prop.

These are static scenery objects. Their physical parts receive collision bounds, including bicycle wheels and handlebars, the horse's frame, and the carriage body and wheels. The horse and carriage use uniform scales of 0.76 and 0.87 respectively about their ground-level origins, applied equally to mesh geometry, item footprints and collision parts. The family cars remain the drivable vehicles.

The [1982 bicycle close-up](../dist/previews/mothers-bicycle.webp) shows the actual model and was compared with `IMG_9950.jpeg`. The combined geometry and era checks confirm that the bicycle is supported on the driveway, remains inside the colored lot, and leaves the established driveway walking route clear.
