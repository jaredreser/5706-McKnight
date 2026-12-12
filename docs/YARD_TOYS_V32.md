# Yard toys: red bat, white ball and Radio Flyer wagon

Version 32 adds three outdoor objects to the **1987 view**: a large red plastic bat and white plastic ball together on the backyard grass, and a red Radio Flyer wagon on the front grass west of the curved walkway. The objects are reconstructed geometry. Their dimensions, resting positions and assignment to 1987 are estimates associated with Jared's new patio request, not independent dates established from the photographs.

## Sources and what they establish

| Reference | Visible or supplied evidence | Interpretation retained in the model |
| --- | --- | --- |
| `IMG_0056.jpeg` | Family yard photograph with a large red plastic bat, broad rounded barrel, narrow grip and small end knob | Bat profile and red plastic appearance. Its exact length, diameter and resting direction are estimated. |
| Jared's request | A large white plastic softball beside the bat | A smooth white ball with a subtle molded seam. The ball is not falsely attributed to a source photograph. Its diameter and position are estimated. |
| `IMG_0062.jpeg` | Blurred close view of a red wagon with pale wheel discs, dark tires, undercarriage and a tall pull handle | Pressed-metal tray, rolled rim, four wheels, dark chassis and loop handle. The precise model, manufacturing year, hidden steering construction and original decal revision are unresolved. |
| `IMG_0053.jpeg` | Glass patio table, blue umbrella, padded chairs and flowers | Context for the 1987 patio refinement. It does not establish the bat, ball or wagon's exact placement. |

The supplied photographs remain unchanged in the source archive. The television shows their separately prepared photographic copies, including the already closely cropped wagon image in its complete supplied frame. The toy models do not include family-photo pixels or people. See [the television source inventory](TV_PHOTO_SLIDESHOW_ASSETS.md) and [the original archive](../assets/source/family-photos/README.md).

## Size and placement

World coordinates use metres: **X increases east**, **Z increases south toward the street**, and **Y increases upward**. Grass is at **Y = 0.15 m**.

| Object ID | Origin X, Z | Geometry and scale | Walking behavior |
| --- | --- | --- | --- |
| `photo-red-plastic-bat` | `(-1.00, -16.80)` | Approximately 0.882 m long with a 0.156 m maximum barrel diameter. It lies diagonally, with its lower surface 1.5 mm above the grass. | Walk-through; no collider. |
| `photo-large-white-softball` | `(-0.42, -16.94)` | 0.18 m diameter. Its lower surface is 0.5 mm above the grass. | Walk-through; no collider. |
| `photo-radio-flyer-wagon` | `(-2.55, 4.65)` | Tray approximately 0.928 m long and 0.440 m wide; four 0.240 m diameter wheels; upright handle approximately 1.03 m above the grass. Yaw is 1.25 radians. | Two solid collision parts for the body/wheels and upright handle, enabled only in 1987. |

The bat and ball have approximately **0.148 m of separation between their nearest surfaces**. Both stand beyond the rear concrete strip on grass. The bat's baked geometry records its real rotated bounds and ground contact; its metadata does not use an inflated rotated bounding box to determine its height. The ball's small seam is likewise baked before bounds are recorded.

The wagon's declared envelope is **0.58 m wide × 1.50 m deep × 1.04 m high**, large enough to include the axle caps and the handle projecting beyond the tray. Actual world geometry extends approximately from `(-3.274, 0.150, 4.264)` to `(-2.052, 1.178, 5.036)`. Its four tires meet the grass. The open tray has a separate interior floor, thin sloping sides and a continuous rolled lip; it is not a closed box.

The wagon remains west of the walkway and outside the driveway. Its two collision boxes have a minimum clearance of approximately **1.520 m from the walkway edge**, measured against the same curving path used by the ground model. The route remains clear for the application's **0.22 m walking radius**. The low bat and ball do not obstruct a visitor.

## Radio Flyer mark

The side lettering uses the [current official Radio Flyer SVG](https://www.radioflyer.com/cdn/shop/files/radio-flyer-logo-header.svg?v=1759249599&width=300), archived at `assets/source/yard-toys/radio-flyer-official-logo.svg`.

- Archived SVG: **8,445 bytes**, view box **348.9 × 31.67**, **16 path outlines**.
- SHA-256: `b846e6a0f992d1a62a58bdb3493087b0634585e242f9e942c36f0c500004d119`.
- `scripts/prepare_radio_flyer_logo.py` converts the archived path commands into `dist/js/radio-flyer-mark.js` without retracing the letters.
- All 16 outlines appear on **each** long side of the wagon, in white against the red enamel. Each complete mark is approximately **0.56 m wide** and **0.05 m high**.
- Both marks face outward and read upright without mirroring. They follow the sloping metal panels and sit approximately **2 mm outside** those surfaces to avoid becoming embedded in the tray.

This current official vector is a readable replacement for the blurred lettering in the supplied family photograph. It **does not establish the exact historical decal revision**. Its runtime rendering needs no font, downloaded image or network request. The marked tray, wheels, handle and lettering all belong to the same era-specific wagon record.

## Integration and year changes

`dist/js/yard-toys.js` adds the three objects through the existing furnishing helpers. `dist/js/photo-props.js` integrates their records, batches, metadata and collision parts. All three records use `eras: [1987]`.

Switching to 1981 hides their geometry and disables both wagon colliders. Switching back to 1987 restores the existing resources. Hiding the photo-prop group also disables its collisions; changing years while it is hidden does not reactivate them. The bat and ball never create collisions.

## Focused verification

Run:

```bash
node scripts/verify_yard_toys.mjs
```

The focused verifier passes **seven groups** covering:

1. The three intended records, source attribution and 1987-only assignment.
2. Finite geometry attributes, valid triangle indices, real vertex bounds and declared envelopes.
3. Bat and ball proportions, grass contact, separation and walk-through behavior.
4. Four grounded wagon tires, centered pale wheel discs, tray dimensions and an actual downward ray reaching the open tray floor.
5. Complete official vector outlines on both sides, outward orientation, upright reading, panel clearance and agreement with an independent SVG decoder.
6. Front-grass placement, walkway and driveway clearance, and collision coverage of the actual wagon geometry.
7. No invisible obstacles in 1981, visibility-state behavior, and stable object, geometry, material, item and collider identities through **20 complete year-switch cycles**.

The independently decoded SVG and triangulated mark agree at approximately **99.22% silhouette intersection-over-union** in the software raster comparison. This checks the vector conversion and completeness; it does not claim pixel identity or replace the model's visual review at normal viewing distances. The verifier uses actual Three.js builders, collision data and software canvas. It does not claim browser layout or WebGL rendering coverage.
