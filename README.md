# 5706 McKnight

A browser walkthrough reconstructing Jared Reser's childhood home in the early 1980s.

## Exterior and first interior layout

The house, detached garage, driveway, yards, curved entrance path, sidewalk, grass berm, curbs, and concrete street are modeled from nine supplied aerial and ground-level reference images. The first interior pass adds rooms, closets, walls, and real door openings from Jared's hand-drawn plan. Neighboring houses remain outside the current scope.

The measured exterior stays fixed. The sketch supplies the room relationships; interior proportions and door widths are provisional. The front living/dining area is open, the family room is separate, and distinct entrance and private halls serve the right-hand bedroom/office/bathroom wing. Finishes are deliberately plain for layout review, with no furniture or fixtures yet.

The historical planting follows Jared's corrections: the front oak is a 0.762 m (2.5 ft) sapling, the palm is absent, and the front shrubs are approximately 0.46 m high.

### Family vehicles and corrected rear openings

Three period vehicles are parked at the house: a tan 1977 Mustang II at the front curb, a tan 1982 Volvo 240 in the west driveway beside the house, and an olive-green WWII-style army Jeep at the front curb. The Jeep includes a decorative pedestal-mounted gun. These are original procedural 3D models in the same metre scale as the property, with individual body shapes, wheels, glazing, trim, and cabin details. They remain parked in this pass.

The Mustang coupe and Volvo sedan body styles are working interpretations pending Jared's confirmation. The curb placements leave the front walk and driveway entrance clear, and the Volvo leaves a walking route along the house side of the driveway.

Jared's correction replaces the family room's inferred exterior door with a large window. The utility room now has an exterior door, provisionally placed on its driveway-facing wall. The room diagram and walkthrough share the updated opening configuration.

### Explore

- **Aerial:** orbit the property by dragging; scroll or pinch to zoom.
- **Rooms:** a labeled, orthographic floor plan. Tap a room and choose **Enter this room** to inspect it at eye level.
- **Cutaway:** orbit the house with its roof and ceilings removed.
- **Front / Backyard:** inspect the exterior from ground-level viewpoints.
- **Walk:** use WASD or arrow keys and drag to look. Touch users have a movement pad.
- **Walk inside:** starts in the entrance hall. The front and utility exterior doors open in walking mode; interior doorways remain open during this room-layout pass.
- **Dimensions:** show approximate metric dimensions and selected imperial equivalents.
- **High detail / Lighter detail:** adjust graphics load.

The interactive walkthrough requires WebGL. Rendered views of the same model are also available in `dist/previews` for visual review.

[Interior room drawing](dist/previews/interior-plan.svg) · [Interior layout notes](docs/INTERIOR_LAYOUT.md) · [Vehicle references](docs/VEHICLES.md) · [Dimensioned site plan](dist/previews/measured-plan.png)

![The house and family vehicles](dist/previews/arrival.webp)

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
| `dist/js/vehicles.js` | Parked placements and collision bounds in the property coordinate system |
| `dist/js/period-cars.js` | Original Mustang II and Volvo 240 geometry |
| `dist/js/army-jeep.js` | Original WWII-style Jeep and decorative gun geometry |
| `dist/js/grounds.js` | Pavement, yards, fences, low shrubs, and sapling |
| `dist/js/materials.js` | Original procedural surface textures |
| `dist/js/app.js` | Lighting, cameras, navigation, measurements, and interface |
| `docs/REFERENCE_MEASUREMENTS.md` | Source interpretation and uncertainty |
| `docs/INTERIOR_LAYOUT.md` | Sketch interpretation, room dimensions, and review points |
| `scripts/` | Geometry checks and reproducible model preview rendering |

The supplied photographs remain reference material. The scene's geometry and textures are authored for this reconstruction.

## Verification

All 17 geometry checks pass. These cover the original exterior invariants, complete interior floor coverage, real doorway apertures, floor height agreement, visibility groups for roof-off review, the corrected family-window/utility-door arrangement, vehicle scale/ground contact, and walking clearance around the parked cars. A 5 cm navigation grid using the actual collision boxes and a 22 cm avatar radius reaches all 17 room, closet, and hall review points while staying inside the house. Passage widths include the partition thickness.

Model renders provide visual checks of the same scene geometry. The cloud preview browser again reported `GL_VENDOR = Disabled` and `GL_RENDERER = Disabled`, so live interactive rendering and mobile performance remain unverified in that environment. The room drawing can be viewed without WebGL.

Regenerate the drawing and documentation with `node scripts/create_floorplan.mjs`. To render the actual interior offline, run `node scripts/export_preview_scene.mjs --interior --output /tmp/mcknight-interior-preview/scene.json`, then the Blender script with `--views interior,rooms`. These previews use the project's authored mesh data, not generated concept imagery.

## Next passes

Refine room proportions and door connections against Jared's recollections, interior photos, and known measurements. Add period finishes and furnishings after the layout is approved. Develop the surrounding block when requested.
