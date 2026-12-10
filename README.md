# 5706 McKnight

A browser walkthrough reconstructing Jared Reser's childhood home in the early 1980s.

## First exterior pass

The house, detached garage, driveway, yards, curved entrance path, sidewalk, grass berm, curbs, and concrete street are modeled from nine supplied aerial and ground-level reference images. Interior rooms and neighboring houses are reserved for later passes.

The historical planting follows Jared's corrections: the front oak is a 0.762 m (2.5 ft) sapling, the palm is absent, and the front shrubs are approximately 0.46 m high.

### Explore

- **Aerial:** orbit the property by dragging; scroll or pinch to zoom.
- **Plan:** a true orthographic overhead view, preserving ground-plane proportions.
- **Front / Backyard:** inspect the exterior from ground-level viewpoints.
- **Walk:** use WASD or arrow keys and drag to look. Touch users have a movement pad.
- **Dimensions:** show approximate metric dimensions and selected imperial equivalents.
- **High detail / Lighter detail:** adjust graphics load.

The interactive walkthrough requires WebGL. Rendered views of the same model are also available in `dist/previews` for visual review.

[Dimensioned site plan](dist/previews/measured-plan.png) · [Front model render](dist/previews/front.webp)

![Aerial model render](dist/previews/aerial.webp)

The rendered previews use the actual scene geometry and original procedural textures. Their offline lighting is an approximation of the interactive renderer.

## Scale and evidence

Both horizontal axes use a single calibration of approximately **22.3 pixels per meter**, derived from the close aerial's 20 ft scale bar and cross-checked against the wider aerial. Roof edges are traced independently of wall lines, porch edges, and visible site boundaries.

These are **image-derived dimensions**, with roughly 5% initial scale uncertainty and larger uncertainty at canopy-obscured edges. They are not surveyed property measurements. A future known distance can refine the shared calibration while preserving the traced proportions.

See [the measurement record](docs/REFERENCE_MEASUREMENTS.md) for source anchors, confidence, and inferred heights. The rear roof wings join the main roof along diagonal valleys; their exact pitch remains an estimate.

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
| `dist/js/grounds.js` | Pavement, yards, fences, low shrubs, and sapling |
| `dist/js/materials.js` | Original procedural surface textures |
| `dist/js/app.js` | Lighting, cameras, navigation, measurements, and interface |
| `docs/REFERENCE_MEASUREMENTS.md` | Source interpretation and uncertainty |
| `scripts/` | Geometry checks and reproducible model preview rendering |

The supplied photographs remain reference material. The scene's geometry and textures are authored for this reconstruction.

## Verification

The geometry checks cover scale invariants, finite coordinates, the separate garage, driveway clearance, and the sapling height. Model renders provide visual checks of the same scene geometry. During the initial build, the cloud preview browser reported disabled WebGL, so interactive browser rendering could not be verified in that environment. No claim of a completed mobile-device performance test is made.

## Next passes

Refine the exterior against Jared's feedback and additional period photographs, then add interior rooms and the surrounding block as directed.
