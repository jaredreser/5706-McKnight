# 5706 McKnight

A browser walkthrough reconstructing Jared Reser's childhood home in the early 1980s.

## Exterior, rooms, and first furnishings

The house, detached garage, driveway, yards, curved entrance path, sidewalk, grass berm, curbs, and concrete street are modeled from nine supplied aerial and ground-level reference images. The first interior pass adds rooms, closets, walls, and real door openings from Jared's hand-drawn plan. Neighboring houses remain outside the current scope.

The measured exterior stays fixed. The sketch supplies the room relationships; interior proportions and door widths are provisional. The front living/dining area is open, the family room is separate, and distinct entrance and private halls serve the right-hand bedroom/office/bathroom wing. The first furnishing pass adds bathroom fixtures, kitchen and utility equipment, tables, chairs, desks, and storage from the drawing. Exact fixture arrangements, furniture designs, and finishes remain working interpretations.

The historical planting follows Jared's corrections: the front oak is a 0.762 m (2.5 ft) sapling, the palm is absent, and the front shrubs are approximately 0.46 m high.

### Family vehicles and corrected rear openings

Three period vehicles are parked at the house: a tan 1977 Mustang II at the front curb, a tan 1982 Volvo 240 in the west driveway beside the house, and an olive-green WWII-style army Jeep at the front curb. The Jeep includes a decorative pedestal-mounted gun. These are original procedural 3D models in the same metre scale as the property, with individual body shapes, wheels, glazing, trim, and cabin details. They remain parked in this pass.

The Mustang coupe and Volvo sedan body styles are working interpretations pending Jared's confirmation. The curb placements leave the front walk and driveway entrance clear, and the Volvo leaves a walking route along the house side of the driveway.

Jared's correction replaces the family room's inferred exterior door with a large window. The utility room now has an exterior door, provisionally placed on its driveway-facing wall. The room diagram and walkthrough share the updated opening configuration.

### Interior furnishings

The hall bathroom has a tub/shower, sink vanity and toilet. The master bathroom has a separate shower, vanity and toilet. Both include recessed basins, chrome fittings, mirrors, and modest tile finishes. Their precise fixture positions are inferred because the sketch locates the rooms without resolving their fittings.

The kitchen follows the drawing's west-side sink and stove, east-side refrigerator/oven/pantry and cookie-jar counter, rear buffet, breakfast table and smaller children's table. The utility room contains a washer, dryer, cylindrical water heater, and sewing table with a sewing machine. Laundry appliances are placed along its rear wall to keep the confirmed west exterior doorway accessible within the approved room dimensions.

The dining table and chairs, living coffee table and front buffet, child's table and storage, office L-shaped desk and shelves, and family bookcase follow the indicated furniture relationships. Wood, ivory, and muted tile colors are provisional. The models are original Three.js geometry with common metric scale and walking collision bounds.

### Explore

- **Aerial:** orbit the property by dragging; scroll or pinch to zoom.
- **Rooms:** an orthographic view of the furnished floor plan. Tap a room and choose **Enter this room** to inspect it at eye level. Entry chooses clear floor space when a table occupies the old room center.
- **Cutaway:** orbit the house with its roof and ceilings removed.
- **Furnishings / Room names:** compare the furnished and empty layout or show room labels from the room panel. Names are initially hidden so they do not cover the furnishings.
- **Front / Backyard:** inspect the exterior from ground-level viewpoints.
- **Walk:** use WASD or arrow keys and drag to look. Touch users have a movement pad.
- **Walk inside:** starts in the entrance hall. The front and utility exterior doors open in walking mode; interior doorways remain open during this room-layout pass.
- **Dimensions:** show approximate metric dimensions and selected imperial equivalents.
- **High detail / Lighter detail:** adjust graphics load.

The interactive walkthrough requires WebGL. Rendered views of the same model are also available in `dist/previews` for visual review.

[Furnished plan](dist/previews/furnished-plan.svg) · [Furnishing notes](docs/INTERIOR_FURNISHINGS.md) · [Room dimensions](dist/previews/interior-plan.svg) · [Interior layout notes](docs/INTERIOR_LAYOUT.md) · [Vehicle references](docs/VEHICLES.md)

![The first furnished interior](dist/previews/interior.webp)

The rendered previews use the actual scene geometry and original procedural textures. Their offline lighting is an approximation of the interactive renderer.

## Scale and evidence

Both horizontal axes use a single calibration of approximately **22.3 pixels per meter**, derived from the close aerial's 20 ft scale bar and cross-checked against the wider aerial. Roof edges are traced independently of wall lines, porch edges, and visible site boundaries.

These are **image-derived dimensions**, with roughly 5% initial scale uncertainty and larger uncertainty at canopy-obscured edges. They are not surveyed property measurements. A future known distance can refine the shared calibration while preserving the traced proportions.

See [the measurement record](docs/REFERENCE_MEASUREMENTS.md) for source anchors, confidence, and inferred heights, and [the interior interpretation](docs/INTERIOR_LAYOUT.md) for room dimensions and uncertain door connections. Interior uncertainty is greater than the exterior scale uncertainty. The rear roof wings join the main roof along diagonal valleys; their exact pitch remains an estimate.

## Run locally

The application is buildless and self-contained. It uses a vendored Three.js r160 module, retaining the upstream MIT license in `dist/vendor/three.LICENSE`.

```sh
python3 -m http.server 8080 --directory dist
```

Then open `http://localhost:8080`. No package installation is needed to run the walkthrough.

Run the geometry checks with:

```sh
node scripts/verify_geometry.mjs
```

## Project organization

| File | Purpose |
| --- | --- |
| `dist/js/site.js` | Uniform calibration, traced plan geometry, dimensions, and ground heights |
| `dist/js/house.js` | House, connected roofs, porch, windows, doors, and garage |
| `dist/js/floorplan.js` | Editable room polygons, shared partitions, openings, and interpretation notes |
| `dist/js/interior.js` | Floors, wall segments, doorway headers, ceilings, labels, and collision geometry |
| `dist/js/furnishings.js` | Assembled furnishings, comparison visibility, and clear room-entry positions |
| `dist/js/furnishing-kit.js` | Shared placement metadata, original wood texture, collision bounds, and material batching |
| `dist/js/bathroom-fixtures.js` | Tub/shower, shower enclosure, hollow sinks and toilets, vanities, and tile |
| `dist/js/kitchen-utility.js` | Kitchen cabinets and appliances, laundry, water heater, and sewing machine |
| `dist/js/tables-storage.js` | Tables, chairs, buffets, desk, drawers, and shelves |
| `dist/js/vehicles.js` | Parked placements and collision bounds in the property coordinate system |
| `dist/js/period-cars.js` | Original Mustang II and Volvo 240 geometry |
| `dist/js/army-jeep.js` | Original WWII-style Jeep and decorative gun geometry |
| `dist/js/grounds.js` | Pavement, yards, fences, low shrubs, and sapling |
| `dist/js/materials.js` | Original procedural surface textures |
| `dist/js/app.js` | Lighting, cameras, navigation, measurements, and interface |
| `docs/REFERENCE_MEASUREMENTS.md` | Source interpretation and uncertainty |
| `docs/INTERIOR_LAYOUT.md` | Sketch interpretation, room dimensions, and review points |
| `docs/INTERIOR_FURNISHINGS.md` | Furnishing placement inventory and inferred details |
| `scripts/` | Geometry checks and reproducible model preview rendering |

The supplied photographs remain reference material. The scene's geometry and textures are authored for this reconstruction.

## Verification

All 19 geometry checks pass. They cover the original exterior invariants, room floors and doorways, the corrected family-window/utility-door arrangement, parked vehicles, furnishing bounds, and visibility/collision agreement. A 5 cm navigation grid using the actual collision boxes and a 22 cm avatar radius reaches clear entry positions in all 17 rooms, closets, and halls, plus an approach to all 44 solid furnishings. Passage widths include the partition thickness.

Model renders provide visual checks of the same scene geometry. The available cloud preview environment has reported `GL_VENDOR = Disabled` and `GL_RENDERER = Disabled`, so live interactive rendering and mobile performance remain unverified there. Geometry checks and offline renders are used for this pass. The furnished room drawing can be viewed without WebGL.

Regenerate the room drawing with `node scripts/create_floorplan.mjs` and the furnished drawing and inventory with `node scripts/create_furnishing_plan.mjs`. To render the actual interior offline, run `node scripts/export_preview_scene.mjs --interior --output /tmp/mcknight-interior-preview/scene.json`, then the Blender script with `--views interior,rooms,kitchen-interior,bathrooms`. These previews use the project's authored mesh data, not generated concept imagery.

## Next passes

Refine fixture positions, furniture designs, colors, and finishes against Jared's recollections and interior photographs. Add the remaining remembered furnishings in later passes. Develop the surrounding block when requested.
