# Garage and home-movie belongings

[Enter the garage](https://mcknight-childhood-home.scalykiwi8.chatgpt.site/?view=garage&year=1987). Jared's compass directions establish the arrangement. The home-movie stills refine the recognizable objects, with normal material colors used instead of the filmed screen's strong yellow-green cast. The Mustang, Volvo and army Jeep keep their exterior parking positions.

## Arrangement around the walls

| Object | Position and modeled details | Reference |
| --- | --- | --- |
| Broom, rake and mop | Southeast part of the east wall, immediately north of the pedestrian door. The shared wooden mounting rail and established tool models remain. | Jared's compass directions and IMG_0231.jpeg |
| Two hanging chairs | North of the tool rack on the east wall, above the bicycles. Folded dark timber frames, muted blue fabric panels, long downward rails and lower crossbars. | IMG_0232.jpeg |
| Workbench | Northeast corner along the north wall. Thick wooden worktop, sturdy legs, pegboard, hanging hand tools, vertical level and two small-parts organizers. | IMG_0233.jpeg and IMG_0234.jpeg |
| Paint and bench storage | A row of six paint containers on the bottom shelf, with pale labels, blue bands, fitted lids and wire handles. A dark toolbox, bin and canister occupy the open middle shelf. | IMG_0235.jpeg and IMG_0237.jpeg |
| Bicycles | Existing blue bicycle and smaller green bicycle along the east wall. The green bicycle sits slightly farther into the room to clear the garden tools and remains absent in 1981. | Established model and IMG_0233.jpeg |
| Saw | Existing compact table saw beside the bench on the north side. Its precise make and model remain an interpretation. | Established drawing and IMG_0238.jpeg |
| Ceiling storage | Broad unfinished timber platform with a thick framed edge, deck boards and vertical timber hangers. The underside is open, without floor posts. | IMG_0239.jpeg and IMG_0240.jpeg |
| Eagle rug | In front of the workbench, long edge parallel to it. Cream spread-wing eagle, feather details and stars, with navy and dark red fields and borders. | Jared's colors and IMG_0236.jpeg through IMG_0237.jpeg |
| Aluminum ladder | Horizontal on hooks against the west wall, with twin silver rails, rungs and end fittings. Its centerline is 1.524 m, or five feet, above the floor. | Jared's description; not pictured |
| Blue tricycle | Established rear-west position, with its blue frame and cream fittings. | Earlier drawing and Jared's color correction |

The ladder's west-wall placement is provisional because no wall was specified or pictured. Exact dimensions, the chairs' concealed folding joints, the shelf's joinery, small tool assortment and the rug's fine ornament are reconstruction choices. The blurred rug reference establishes the eagle and stars, but not an exact star count or any lettering.

The photo-informed additions appear in both **1981 and 1987**. The existing smaller green bicycle remains exclusive to 1987. The new reference photographs are not added to the public photo collection.

## Building and clearances

The aerial-calibrated garage footprint and hip roof retain their proportions. Separate west, east and rear walls, three front piers and two headers form the two open front bays. Each bay is approximately 3.05 m wide after trim clearance and 2.15 m high. Four-section doors run on overhead tracks and can still be operated from the existing buttons.

The concrete floor is at world Y = 0.22 m. The new timber storage platform is approximately **4.50 by 1.20 m**, with its underside **2.05 m above that floor**. It occupies the rear half of the garage, north of the moving door panels, and its timber hangers meet the ceiling structure. The chairs hang above the bicycles. The ladder and chairs project only a short distance from their walls. Neither the suspended storage nor the rug creates an invisible obstacle across the floor.

Both front bays, the central walking aisle and the southeast side doorway remain available. The ceiling, joists, door tracks and fluorescent fitting are retained. Ordinary house Cutaway mode continues to leave the garage roof visible; `house.garage.roofGroup` exposes its roof and ceiling for dedicated inspection.

## Views

- [Garage overview](https://mcknight-childhood-home.scalykiwi8.chatgpt.site/?view=garage&year=1987)
- [Workbench and paint cans](https://mcknight-childhood-home.scalykiwi8.chatgpt.site/?view=garage-bench&year=1987)
- [Eagle rug](https://mcknight-childhood-home.scalykiwi8.chatgpt.site/?view=garage-rug&year=1987)
- [Ceiling storage](https://mcknight-childhood-home.scalykiwi8.chatgpt.site/?view=garage-storage&year=1987)
- [Horizontal aluminum ladder](https://mcknight-childhood-home.scalykiwi8.chatgpt.site/?view=garage-ladder&year=1987)

Replace `year=1987` with `year=1981` to inspect the earlier setting.

## Implementation and verification

`dist/js/garage-contents.js` assembles the bench, saw, bicycles, tricycle and garden tools. `garage-storage-details.js` adds the hanging chairs, overhead timber platform and aluminum ladder. `garage-eagle-rug.js` authors the rug motif directly as thin geometry, without downloading an external image or depending on canvas rendering. All parts use the existing furnishing kit, which records their bounds and batches matching materials.

The storage and rug modules return source and placement metadata in `group.userData.photoGarage`. The items and era-aware collision records remain exposed through `house.garage`. Geometry checks cover finite meshes, containment, walking access and both open bay routes. The garage-door checks exercise the actual sectional animation, buttons and obstruction reversal. These are geometry and controller checks; they do not establish browser GPU performance or a rendered visual inspection.

The old `dist/previews/garage-cutaway.webp` records an earlier garage pass and does not depict these new home-movie details.
