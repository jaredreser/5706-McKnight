# Exterior reference measurements

These notes record the first exterior reconstruction of 5706 McKnight from the nine images supplied by Jared. The source screenshots remain separate from the application. No source images are reproduced in this repository.

## Source register

| File | Evidence used |
| --- | --- |
| `IMG_9930.webp` | Close aerial, 707 × 1536 pixels; principal roof, yard, garage, driveway, and scale reference. |
| `IMG_9929.webp` | Wide aerial, 1536 × 707 pixels; independent view of roof proportions, block orientation, and street width. |
| `IMG_9931.webp` | Front portrait street view, marked January 2015; entry, front path, porch, and modern landscaping. |
| `IMG_9923.webp` | Front elevation from a slightly western position. |
| `IMG_9924.webp` | Nearly frontal elevation; main roof, porch, door placement, windows, and front path. |
| `IMG_9925.webp` | Oblique west/front elevation; main west gable, side brickwork, driveway. |
| `IMG_9926.webp` | Driveway and west elevation; detached garage, two garage doors, pale gable infill, and side window. |
| `IMG_9927.webp` | View east along McKnight; concrete road, joints, curb, sidewalk, and verge. |
| `IMG_9928.webp` | View west along McKnight; street section and front-yard context. |

The aerial acquisition dates and most ground-view dates are not established. The photographs therefore establish visible geometry and appearance, while Jared's explicit recollections determine period landscaping changes. Neighboring buildings visible in the sources are outside this pass.

## Calibration and coordinate system

The close aerial's upper scale bar is interpreted as **20 feet over approximately 136 pixels**. Twenty feet equals 6.096 meters, giving approximately 22.31 pixels per meter. The model uses the rounded **22.3 pixels per meter on both ground axes**.

The bar is small, partly near interface controls, and shown on a screenshot. Use an initial **approximately ±5% absolute scale uncertainty**, not survey precision. Roof edges hidden by trees and front ground boundaries may have greater local uncertainty. A reliable known physical dimension can later refine the scale without independently stretching the two axes.

Approximate fixed-feature correspondence between the two aerial screenshots is:

```text
wide_u = 0.508 * close_u + 861
wide_v = 0.510 * close_v - 59
```

The factors are nearly equal and imply approximately 11.35 pixels per meter in the wider view. Its roughly 113-pixel 10-meter scale is consistent with the close-aerial interpretation. These correspondences are a cross-check, not a camera calibration or photogrammetric survey.

The model's origin is close-aerial pixel **(369, 964)**, near the midpoint of the house's front eave. `x` points east/right, `z` south/toward the street, and `y` upward. All model coordinates are meters.

```text
x = (u - 369) / 22.3
z = (v - 964) / 22.3
```

## Traced plan anchors

The principal aerial outline is the **roof eave outline**, not the wall or foundation outline:

```text
(185,964), (554,964), (554,598), (399,598),
(399,700), (303,700), (303,634), (185,634)
```

This gives the broad front body, a shorter northwest rear arm, a longer northeast rear arm, and the open recess between the arms.

| Feature | Close-aerial pixel anchors | Derived interpretation |
| --- | --- | --- |
| Main rectangular roof | u185–554, v700–964 | 16.55 m wide × 11.84 m deep |
| West rear projection | u185–303, v634–700 | 5.29 m wide; its rear eave is 14.80 m behind the front eave |
| East rear projection | u399–554, v598–700 | 6.95 m wide; its rear eave is 16.41 m behind the front eave |
| Main east–west ridge | approximately v810 | Slightly north of the main roof rectangle's midpoint |
| Detached garage roof | approximately u110–278, v331–490 | 7.53 × 7.13 m; northwest of the house |
| Rear fence | approximately v300 | z approximately −29.78 m |
| Side boundaries | approximately u93 and u575 | x approximately −12.38 and +9.24 m |
| Front lawn/sidewalk | approximately v1170–1194 | z approximately 9.24–10.31 m |
| Near curb | approximately v1246 | z approximately 12.65 m |

The garage roof's north and west edges have tree cover. Parts of the house's west outline and much of the front sidewalk area are also obscured. Their anchors should remain editable.

## Dimension register and uncertainty

Values below are rounded for communication. The implementation retains the pixel-derived values for the house and garage.

| Dimension | Working value | Qualification |
| --- | --- | --- |
| Side-boundary separation | 21.62 m / 70.9 ft | Visible fence/boundary interpretation; approximately ±5% absolute scale |
| Rear fence to near edge of sidewalk | 39.02 m / 128.0 ft | Physical site extent; not a verified legal lot depth |
| Rear fence to near curb | 42.43 m / 139.2 ft | Includes sidewalk and grass verge |
| House roof width | 16.55 m / 54.3 ft | Relatively clear east and west roof anchors, with some canopy interference |
| Maximum roof depth | 16.41 m / 53.8 ft | Front eave to northeast wing's rear eave |
| Garage roof | 7.53 × 7.13 m / 24.7 × 23.4 ft | Partially obscured; dimensions should remain provisional |
| Front eave to sidewalk | 9.24 m / 30.3 ft | Ground boundary partly obscured |
| Driveway lane | 3.17 m / 10.4 ft | Within the approximate 2.8–3.4 m interpretation of aerial and ground views |
| Sidewalk | 1.07 m / 3.5 ft | Local uncertainty approximately ±0.3 m |
| Grass berm/verge | 2.34 m / 7.7 ft | Local uncertainty approximately ±0.3–0.5 m |
| Street between curbs | 7.60 m / 24.9 ft | Wider aerial and ground views; local uncertainty approximately ±0.5 m |
| Front path | 1.02 m / 3.3 ft | Approximate constant physical width; photographed gentle curve |

Key ratios to preserve when refining the global scale:

```text
roof width / side-boundary separation ≈ 0.766
main roof rectangle depth / roof width ≈ 0.715
maximum roof depth / roof width ≈ 0.992
garage roof width / house roof width ≈ 0.455
front eave-to-sidewalk distance / roof width ≈ 0.558
```

### Eaves, walls, porch, and legal boundaries

These are different geometric objects. Ordinary walls are inset approximately 0.34 m from roof eaves. The front wall is further recessed, approximately 1.60 m behind the front eave, to form the photographed porch. The garage uses its own approximately 0.25 m eave inset.

The physical fence lines, lawn edges, sidewalk, and curb are traceable to varying confidence. **The legal parcel boundaries are not established by these images.** The `lot` configuration describes the working site enclosure; it is not a boundary-survey claim.

## Roof topology

The main roof is a gable with an east–west ridge. The west triangular gable is clearly visible in the oblique ground photographs. The main ridge is placed near close-aerial v810.

Each rear arm has a north hip and a **north–south ridge that continues into the main north slope**. The visible connections form diagonal valleys. The rear roofs must not be modeled as isolated small hip roofs ending at the main rear eave, because that would turn their ridges east–west and create an unsupported low seam.

The current implementation preserves the wall footprints while extending the rear roof side planes over the main north slope. Main rear fascia is restricted to the exposed central recess. The detached garage retains a separate hip roof.

For the first pass, the rear-wing roof pitch is inferred from the main north slope. With eave y2.98 m, main ridge y4.86 m, and main ridge at v810, the north pitch is approximately 0.381. This yields:

| Wing | Ridge x | North hip apex z | Main-roof intersection z | Ridge y |
| --- | ---: | ---: | ---: | ---: |
| West | −5.61 | −12.15 | −9.19 | 3.99 |
| East | +4.82 | −12.94 | −8.36 | 4.31 |

The joined topology is supported by the aerial. The exact pitches and heights are inferred, not measured. The roof's ground outline is more firmly supported than its elevation.

## Elevation and surface interpretation

The original recent-photo pass used reddish brick, pale cream trim and gable siding, gray shingles, a shallow porch with slender posts, a paired entry assembly, and the observed broad front windows. The early family photographs subsequently refined the period finish to warmer brick, brown shingles, creamy siding and gutters, and narrow metal rear-window frames; see [the historical exterior photo notes](EXTERIOR_PHOTOS.md). Front door placement is approximately 56–58% of the facade width from the west edge. Rear opening positions and dimensions remain the existing restrained estimates; the new photographs chiefly resolve their appearance.

Vertical dimensions remain provisional: main eave y2.98 m and ridge y4.86 m above the road datum; lawn y0.15 m; house porch/base around y0.43 m. These proportions should be checked against future reference material. The subsequent room-layout pass adds provisional interior dimensions in `docs/INTERIOR_LAYOUT.md`; the exterior imagery alone does not establish those divisions.

The road is pale concrete with joints, a rounded curb and gutter, and no invented painted center stripe. The front path continues through the sidewalk/verge to the curb. The driveway follows the west side of the house and opens into an apron south of the detached garage.

## Period landscaping overrides

Jared's recollections override the modern planting visible in the screenshots:

- The modern mature front oak is reconstructed as a **1.3716 m / 4.5 ft young oak**, located approximately x−5.65 m, z+4.75 m. This incorporates Jared’s later request for two extra feet of height. Actual transformed stem and leaf vertices set the visible height and 0.90 m maximum crown width.
- The palm/cycad is omitted.
- Foundation shrubs now have irregular crowns, smaller leaves and visible stems, reaching approximately 0.92 m above the lawn, under a 0.98 m cap. This follows Jared’s later request for taller, more naturally shaped bushes; exact dimensions remain inferred.
- Neighboring houses and full-block reconstruction are deferred. Interior rooms are now modeled in a separate sketch-based pass.

## Interior integration

The room pass retains the exterior footprint and adds hollow 0.20 m perimeter walls, photographed front/side window apertures, and openable front/utility door passages. Interior partitions are 0.12 m thick and the finished walking floor is y0.465 m. These thicknesses and exact interior heights remain assumptions.

Jared subsequently confirmed that the family room had a large window in the position initially modeled as a courtyard door, and that the utility room had the exterior door. The family window is provisionally 2.60 × 1.40 m. The 0.90 m utility door is placed on the west wall facing the driveway, with its center at z−13.35 m. Its exact wall position and the window size are estimates; the room-level correction is directly from Jared. Shared `site.house.exteriorOpenings` metadata drives the shell and the generated floor-plan drawing.

The concealed rear bedroom window is an inferred opening. Its center is now x5.83 m so that it sits wholly inside the master bedroom rather than intersecting the master/closet partition. This does not change a photograph-matched front or west facade feature. The exterior door and window treatment remains subject to future interior/rear photographs.

## Verification limits

`scripts/verify_geometry.mjs` constructs the actual Three.js house and grounds without a browser. It checks finite mesh data, the uniform ground scale, image-derived roof boundaries, the detached northwest garage, the joined rear roofs, the sapling's true bounds, low foliage, an unobstructed driveway route, and curb openings for the path and driveway. These checks do not establish survey accuracy or replace browser visual/performance testing.
