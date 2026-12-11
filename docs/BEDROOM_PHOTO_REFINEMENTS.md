# Further details from the bedroom photographs

This pass follows Jared's authorization to add the remaining photo suggestions. It refines the bedroom's rocking-chair arms and wall textile, and adds the cream fan-shaped hanging and a small upright toy. The racing layout, closet outfit and bath toys are integrated separately.

## Evidence and limits

| Photograph | Visible evidence used here | Interpretation retained |
| --- | --- | --- |
| `IMG_9962.jpeg`, wide bedroom view | Strong curled ends on the dark rocking-chair arms; a cream pleated fan shape above a dark V backing near the upper photograph-left window; a small tan/cream upright beside the bed with a red rounded top and a yellow curved piece | The fan's identity, hidden attachment and date are unknown. The small toy's function and brand cannot be established. Dimensions and exact placements are estimates. |
| `IMG_9956.jpeg`, south headboard view | Dark textile ground, red and ochre roofs over cream walls, a small blue roof, olive branching forms, flat gold motifs, pale-clothed stitched figures, a dotted dress and horizontal bar-like shapes | The full textile and its meaning are not established. The photographed family member obscures part of the design. |
| `IMG_9955.jpeg`, stuffed-toy view | Additional portions of the textile's village, pale figures, red garments and olive/gold shapes | The toys and person hide other portions. These occluders are excluded from the authored textile. |

The textile's small human silhouettes are its stitched figures. No portraits, source-photo people, stuffed animals, album borders or other photographic occluders are painted into the wall art. Its more detailed composition remains an interpretation, not an exact recovered image.

## Objects and placement

All coordinates use the existing metre-scale model. Heights identified as above the floor exclude the established bedroom floor elevation of 0.465 m. East is positive X; south is positive Z.

| Item ID | Placement and visible dimensions | Era and collision behavior |
| --- | --- | --- |
| `child-window-fan-hanging` | Measured center X 5.78217, Z −1.89033 m. Width 0.27254 m, depth 0.09666 m, height 0.32379 m. Bottom 1.56888 m above the floor. Twelve fold panels, a dark V backing, a short loop and a discreet interpreted rear attachment face north into the room. | Present in 1982 and 1986 because its date is not established. Decorative, no light, emissive material, switch, animation or walking collider. |
| `child-cream-upright-toy` | Carpet beside the bed. Visible center X 6.28, Z −2.54063 m; footprint X 6.20750–6.35250, Z −2.65250–−2.42876 m. Height 0.323 m. Bottom 0.006 m above the floor exactly matches the carpet top. Faces west into the room. | 1986 only, inferred from the later-bedroom photograph. No added walking collider. Hidden in the 1982 crib view. |
| `child-rocking-chair` | Existing center and furniture footprint retained. The two arms now end in actual inward spirals with open centers and rounded tips, inside the previous visible bounds. | Both years. The existing collision volume is unchanged. |
| `child-headboard-wall-textile` | Existing 1.08 × 0.54 m hanging, wall location and frame retained. Its texture is authored at 768 × 384 pixels, with distinct roof shapes, cream buildings, olive branching patches, cream garments, a spotted dress, red trousers, gold motifs and fine warp/weft marks. | Both years. Decorative and non-blocking. |

The small upright toy uses a broad base, a tall cream post, a red top knob, a short cream open recess and a yellow curved piece. Shallow dark face marks reproduce the visible contrast without claiming a mechanism. The toy stays clear of the yellow bed, headboard, play table and rocking chair. The existing table size and every returned bedroom support anchor remain unchanged.

## Implementation

- `dist/js/childhood-bedroom.js` owns the chair refinement, fan geometry and existing textile surface.
- `dist/js/bedroom-folk-textile.js` exports `paintBedroomFolkTextile(context, width, height)` and `bedroomFolkTextileEvidence`. Its deterministic authored drawing includes no source-photo pixels or external assets.
- `dist/js/childhood-keepsakes.js` owns the upright toy and measures its transformed vertices through the existing `fitSupportedItem` helper.

The fan's item dimensions and footprint are also reconciled to its actual geometry bounds after batching. The normal furnishing `setEra` and `setVisible` rules apply to both additions. No additional scene rebuild, photo load or material reload is needed when changing years. Existing collider arrays and objects keep their identities.

## Focused verification

Checks compared the new bedroom builder with the immutable v15 source:

- Original bed, quilt, headboard, table, curtain/window dressing and airplane-frame geometry bounds are identical.
- All support anchors and all four bedroom colliders are identical. The keepsake module still adds zero colliders.
- The chair's visible bounds have not grown beyond the original silhouette.
- The fan and upright toy remain within the child-room polygon; metadata matches their measured visible dimensions.
- The upright toy touches the carpet and has no horizontal overlap with the bedroom's solid furniture.
- Era changes, comparison visibility and stable collider references pass; the fan has no light object or powered behavior.
- Mesh positions, normals and UVs are finite. All three modules pass JavaScript syntax checks.
- The textile painter executed with the real canvas renderer, and its resulting texture was visually inspected.

Final combined scene rendering and navigation checks remain part of the parent integration pass.
