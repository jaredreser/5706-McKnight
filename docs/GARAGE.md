# Open garage and remembered belongings

Jared confirmed that both garage doors should be open and that the labeled belongings from his drawing should be added. The Mustang, Volvo and army Jeep keep their existing exterior parking positions.

## Building

The aerial-calibrated garage footprint and hip roof retain their existing proportions. The former solid box has been replaced by separate west, east and rear walls, three front piers, and two headers. Both front bays are actual openings, each approximately 3.05 m wide after the trim clearance and 2.15 m high. Four-section doors sit raised on overhead tracks inside the garage. The lowest overhead door fitting is approximately 2.23 m above its 0.22 m floor elevation.

The interior now has a concrete floor, pale wall finishes, a ceiling, visible joists, door tracks and a modest fluorescent fitting. These construction details are practical interpretations of the photographed garage, rather than measured historical interior details.

Ordinary house Cutaway mode continues to leave the garage roof visible. `house.garage.roofGroup` exposes its roof and ceiling separately for a dedicated garage inspection render.

## Drawing inventory

| Label in the drawing | Modeled object and position |
| --- | --- |
| Tricycle | Small blue-and-cream tricycle in the rear-west corner, facing the open doors. Blue follows Jared's specific correction. |
| Saw | Compact table saw at the rear, beside the workbench |
| Workbench | Wooden bench with a lower shelf and pegboard along the rear/east area |
| Bikes | Blue adult-sized bicycle and smaller green bicycle stored lengthwise against the east wall |
| Broom | Straw broom on the east-wall tool rack near the front |
| Rake | Long-handled garden rake with metal teeth on the same rack |
| Mop | Cotton-strand mop alongside the broom and rake |

The bench also contains a closed toolbox, a vise, a hammer, hanging tools, and a small stack of wood. The tricycle's frame, forks and rear standing plate now use a separate blue enamel material; the toolbox and table saw retain their red paint. The tricycle's cream fittings and wheel proportions, furniture construction, bicycle designs and colors, saw type, and accessory assortment are authored interpretations. No extra vehicles have been placed in the garage.

![Garage contents with the roof and ceiling hidden for inspection](../dist/previews/garage-cutaway.webp)

This inspection preview records the open-garage pass before the historical exterior-finish update and the blue tricycle correction. Its interior arrangement remains current; later passes refine the cream siding, roof color, trim and tricycle paint. The roof and ceiling are hidden only for this inspection view, and offline lighting approximates the interactive scene.

## Access and implementation

`dist/js/garage-contents.js` builds six grouped assemblies: workbench, saw, two bicycles, tricycle, and the three yard tools. They share the furnishing kit's material batching and metre-scale bounds. `buildHouse` adds the groups and their collision boxes automatically. The main aisle and both bays remain open.

`house.garage` exposes the items, collision boxes, interior bounds, doorway dimensions and roof group. Each bay has an independently checked clear walking path from the driveway into the garage. A navigation grid with a 0.22 m avatar radius reaches an approach to every contents group. Actual vehicle-controller checks drive the Volvo through each opening and stop before the stored objects. These are geometry and controller checks, not live browser performance measurements.
