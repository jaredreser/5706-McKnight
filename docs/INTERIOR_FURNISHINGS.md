# 5706 McKnight: first interior furnishing pass

This pass fills the approved room layout using Jared’s drawing, `IMG_9940.jpeg`. The exterior footprint, partitions, door openings, family-room window, utility exterior entrance, and parked family vehicles remain in their existing locations.

The current model contains **46 furnishing assemblies**, including **44 solid furniture or fixture obstacles** and 2 nonblocking floor-finish assemblies. Each major assembly can contain many small parts: for example, a vanity includes its basin, faucet and mirror, and the preparation counter includes a toaster and blender.

## What the drawing establishes

The drawing establishes the broad arrangements: the west kitchen work area, the refrigerator/oven/pantry bank on the kitchen’s east side, the kitchen buffet and two small tables, utility equipment and sewing area, west-side oval dining table, front-wall buffet and living table, the child’s table/drawers/shelf, and the office desk and shelving. These relationships guide the furnishing placement within the already approved room shapes.

The drawing does not provide furniture measurements, reliable cabinet dimensions, bathroom fixture positions, detailed appliance models, or exact materials. Those details are first-pass interpretations. The fixtures and furniture are original procedural meshes, not claims to reproduce a specific manufacturer or remembered product exactly.

## Covered rooms

| Room | Included in this pass | Assemblies |
|---|---|---:|
| Dining | Oval dining table and chairs. | 7 |
| Living | Coffee table and front-wall buffet. | 2 |
| Kitchen | Counters, sink, appliances, pantry, breakfast table, and children’s table. | 16 |
| Utility | Washer, dryer, water heater, and sewing table. | 4 |
| Family room | Bookcase at the east side of the family room. | 1 |
| Child’s room | Small table, chair, drawers, and low shelf. | 4 |
| Office | L-shaped desk, chair, and bookshelves. | 4 |
| Master bath | Shower, toilet, and sink vanity. | 4 |
| Hall bath | Bathtub and shower, toilet, and sink vanity. | 4 |

The master bedroom and closets remain available for later furnishing. Beds, sofas, televisions, detailed office electronics, and outdoor play equipment are outside this pass.

## Bathroom interpretation

The hall bathroom receives a bathtub with shower hardware along its north end, a toilet and a sink vanity. The master bathroom receives a separate shower, toilet and sink vanity. These are practical layouts fitted inside the existing bathroom polygons and clear doorways. The sketch establishes two bathrooms but does not establish this tub/shower allocation or their precise positions.

Porcelain, chrome, light tile and wood vanity finishes are provisional. Basin recesses, toilet bowls, tub interiors, drains, taps and shower fittings are modeled as visible geometry so the spaces can be reviewed from both a cutaway and normal walking height.

## Kitchen and utility interpretation

The kitchen work area includes a double sink, electric stove, dishwasher with countertop microwave, preparation counter with blender and toaster, wall cabinets, refrigerator, wall oven, pantry and cookie-jar counter. The stove includes a lower oven as part of its generic appliance design; the separate wall oven follows the explicit label in the sketch. Exact appliance types and cabinet divisions can be revised from photographs or recollections.

The narrow utility room is arranged with washer, dryer and sewing table along the back side and a cylindrical water heater toward the east. This arrangement preserves the exterior doorway on the west and the kitchen connection toward the east. The equipment grouping comes from the drawing; its exact arrangement is adjusted to fit the existing room and usable circulation. Laundry appliance controls, sewing machine and table, and the water heater’s exterior fittings are included as recognizable visual details.

## Tables and storage interpretation

The oval dining table has six wooden chairs. The kitchen breakfast table has two chairs, and the smaller kids table has a stool. The living room has a low coffee table and front-wall buffet. The child’s room has a low table, chair, drawer chest and shelf. The office has an L-shaped desk, swivel chair and north-wall shelf; the family room has the bookcase drawn along its east side.

Chair counts, wood colors, cabinet fronts and individual furniture designs are assumptions. Book spines are plain and unmarked. The office desk is built from two touching rectangular segments so the empty working space inside the L remains open for walking.

## Coordinates and dimensions

All dimensions use metres and the existing model scale. Positive X points right/east in the plan, positive Z toward the front porch/south, and positive Y upward. The finished interior floor is at Y = 0.46 m. A placement is an item’s center in the plan. Footprint width and depth refer to the item’s local axes before its listed rotation. Rotation is about Y using the Three.js convention.

Heights describe each complete assembly and may include faucets, mirrors, shower fittings, or appliances sitting on a counter. They are not always the height of the base cabinet or primary fixture. “Floor” means the assembly starts on the modeled interior floor; elevated items list their bottom height above that floor.

| Room | Assembly | Width × depth × height, m | Center X, Z, m | Rotation | Bottom above floor |
|---|---|---:|---:|---:|---:|
| Dining | Dining chair | 0.48 × 0.50 × 0.92 | -5.45, -4.77 | -90° | Floor |
| Dining | Dining chair | 0.48 × 0.50 × 0.92 | -5.45, -3.73 | -90° | Floor |
| Dining | Dining chair | 0.48 × 0.50 × 0.92 | -6.25, -5.62 | 0° | Floor |
| Dining | Dining chair | 0.48 × 0.50 × 0.92 | -6.25, -2.88 | 180° | Floor |
| Dining | Dining chair | 0.48 × 0.50 × 0.92 | -7.05, -4.77 | 90° | Floor |
| Dining | Dining chair | 0.48 × 0.50 × 0.92 | -7.05, -3.73 | 90° | Floor |
| Dining | Oval dining table | 1.05 × 2.15 × 0.76 | -6.25, -4.25 | 0° | Floor |
| Living | Front-wall buffet | 1.85 × 0.44 × 0.76 | -1.80, -2.14 | 180° | Floor |
| Living | Living-room coffee table | 1.30 × 0.72 × 0.44 | -1.50, -4.30 | 0° | Floor |
| Kitchen | Kitchen chair | 0.48 × 0.50 × 0.92 | -5.85, -11.32 | 0° | Floor |
| Kitchen | Kitchen chair | 0.48 × 0.50 × 0.92 | -5.85, -9.88 | 180° | Floor |
| Kitchen | Kitchen breakfast table | 1.05 × 0.85 × 0.75 | -5.85, -10.60 | 0° | Floor |
| Kitchen | Kitchen buffet | 1.50 × 0.62 × 0.96 | -6.55, -12.18 | 0° | Floor |
| Kitchen | Small kitchen stool | 0.33 × 0.33 × 0.34 | -5.00, -11.48 | 0° | Floor |
| Kitchen | Counter with cookie jar | 0.43 × 0.72 × 1.24 | -3.84, -9.09 | -90° | Floor |
| Kitchen | Dishwasher and countertop microwave | 0.62 × 0.70 × 1.31 | -7.34, -9.20 | 90° | Floor |
| Kitchen | Top freezer refrigerator | 0.78 × 0.76 × 1.82 | -3.85, -8.47 | -90° | Floor |
| Kitchen | Stove hood and shallow upper cabinet | 0.83 × 0.48 × 0.70 | -7.45, -7.28 | 90° | 1.50 m |
| Kitchen | Small kitchen kids table | 0.80 × 0.48 × 0.52 | -5.00, -12.05 | 0° | Floor |
| Kitchen | Tall kitchen pantry | 0.50 × 0.71 × 2.14 | -3.84, -7.12 | -90° | Floor |
| Kitchen | Kitchen preparation counter with blender and toaster | 0.85 × 0.72 × 1.36 | -7.34, -9.96 | 90° | Floor |
| Kitchen | Double kitchen sink and base cabinet | 1.19 × 0.72 × 1.23 | -7.34, -8.28 | 90° | Floor |
| Kitchen | Electric stove and oven | 0.76 × 0.72 × 1.07 | -7.31, -7.28 | 90° | Floor |
| Kitchen | Upper kitchen wall cabinets | 1.51 × 0.39 × 0.71 | -7.48, -9.86 | 90° | 1.48 m |
| Kitchen | Wall oven in wood cabinet | 0.65 × 0.74 × 2.14 | -3.84, -7.72 | -90° | Floor |
| Utility | Clothes dryer | 0.70 × 0.66 × 1.10 | -6.40, -13.91 | 0° | Floor |
| Utility | Sewing table and sewing machine | 1.06 × 0.56 × 1.18 | -5.25, -13.94 | 0° | Floor |
| Utility | Top loading washing machine | 0.70 × 0.66 × 1.10 | -7.18, -13.91 | 0° | Floor |
| Utility | Cylindrical water heater | 0.64 × 0.68 × 2.22 | -3.94, -13.88 | 0° | Floor |
| Family room | Family-room bookcase | 1.02 × 0.30 × 1.57 | 0.25, -9.25 | -90° | Floor |
| Child’s room | Child’s wooden chair | 0.37 × 0.39 × 0.72 | 4.18, -3.22 | 90° | Floor |
| Child’s room | Child’s drawer chest | 1.40 × 0.46 × 0.82 | 6.70, -4.45 | 0° | Floor |
| Child’s room | Child’s low shelf | 1.35 × 0.30 × 1.08 | 2.65, -2.92 | 90° | Floor |
| Child’s room | Child’s room table | 1.08 × 0.80 × 0.59 | 5.05, -3.22 | 0° | Floor |
| Office | Office swivel chair | 0.59 × 0.59 × 0.98 | 5.15, -6.96 | 0° | Floor |
| Office | Office desk main worktop | 1.90 × 0.60 × 0.75 | 4.75, -5.94 | 180° | Floor |
| Office | Office desk return | 0.55 × 1.18 × 0.75 | 4.08, -6.83 | 0° | Floor |
| Office | Office north-wall shelf | 1.70 × 0.32 × 1.66 | 6.65, -8.57 | 0° | Floor |
| Master bath | Master bathroom tile floor | 2.67 × 2.01 × 0.01 | 6.35, -11.22 | 0° | 0.00 m |
| Master bath | Master bathroom shower | 0.94 × 0.95 × 2.14 | 7.18, -10.73 | 180° | Floor |
| Master bath | Master bathroom toilet | 0.44 × 0.72 × 0.96 | 5.40, -10.72 | 90° | Floor |
| Master bath | Master bathroom sink and vanity | 1.08 × 0.54 × 2.09 | 5.62, -11.96 | 0° | Floor |
| Hall bath | Hall bathroom tile floor | 1.88 × 2.56 × 0.01 | 2.89, -12.60 | 0° | 0.00 m |
| Hall bath | Hall bath tub and shower | 1.80 × 0.85 × 2.16 | 2.88, -13.45 | 0° | Floor |
| Hall bath | Hall bathroom toilet | 0.44 × 0.72 × 0.96 | 2.31, -12.60 | 90° | Floor |
| Hall bath | Hall bathroom sink and vanity | 0.85 × 0.54 × 2.09 | 2.22, -11.84 | 90° | Floor |

## Placement notes recorded in the model

- The sketch specifies bathroom locations but not fixture positions, styles or colours. All bathroom furnishings are a practical first interpretation.
- Hall bath: tub/shower on north wall, toilet and sink on west wall. Master bath: north-west vanity, south-west toilet, south-east shower.
- Doors, partitions, exterior windows and the measured building footprint are unchanged.
- **Oval dining table:** Oval table along the west side follows the drawing; six chairs and wood finish are provisional.
- **Front-wall buffet:** Buffet follows the front-wall position in the drawing.
- **Dishwasher and countertop microwave:** Microwave placed on the short counter above the dishwasher to preserve working space.
- **Electric stove and oven:** Stove on the southwest work run follows the sketch; coil model and almond finish are provisional.
- **Clothes dryer:** Rear-wall alignment at the west end is inferred to keep the utility exterior door and through-route clear.
- **Sewing table and sewing machine:** Sewing machine retained in the utility room; table position shifted along the rear wall for circulation.
- **Top loading washing machine:** Rear-wall alignment at the west end is inferred to keep the utility exterior door and through-route clear.
- **Family-room bookcase:** Bookshelf follows the east-side book storage drawn beside the family room.
- **Child’s drawer chest:** Drawer chest follows the position beneath the paired closets in the drawing.
- **Office desk main worktop:** L-shaped desk follows the southwest office corner of the sketch.
- **Master bathroom shower:** Compact stand-alone shower in the southeast corner, with a glass door facing north.
- **Master bathroom toilet:** Conventional tank toilet, provisional position.
- **Master bathroom sink and vanity:** Wood vanity, recessed ivory basin, mirror and globe lights are provisional finishes.
- **Hall bath tub and shower:** Provisional tub/shower across the north wall, with the bathroom aisle on its south side.
- **Hall bathroom toilet:** Conventional tank toilet, provisional position.
- **Hall bathroom sink and vanity:** Wood vanity, recessed ivory basin, mirror and globe lights are provisional finishes.

## Diagram and regeneration

`dist/previews/furnished-plan.svg` uses the actual room polygons, partition intervals, exterior opening configuration and furnishing metadata. It preserves true door gaps, the family window and the utility exterior door. Blue symbols identify plumbing fixtures, cream symbols appliances and counters, and wood-colored symbols tables and storage. Dashed outlines represent upper cabinets. Furniture symbols are schematic plan views placed on their exact modeled footprints; the diagram is not a separate manually redrawn layout.

Run `node scripts/create_furnishing_plan.mjs` to regenerate the SVG, PNG when the raster dependency is available, and this document. The script imports `dist/js/furnishings.js`, which combines the bathroom, kitchen/utility, and tables/storage modules. The SVG metadata records SHA-256 hashes of the source modules used for that generation.

The plan uses 73 drawing pixels per metre. Interior dimensions and finishes remain reconstruction estimates, not an architectural survey. Walking clearance and collision checks are performed by the project’s geometry validation script rather than inferred from the drawing alone.
