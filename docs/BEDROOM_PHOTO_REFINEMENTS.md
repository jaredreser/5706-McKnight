# Further details from the bedroom photographs

**Current painting:** the v31 `IMG_0055.jpeg` refinement supersedes the earlier procedural textile treatment below. The room now loads the dedicated recreation of the specific 1987 artwork, with its photographed composition, corrected aspect and shelf-relative placement. See [painting evidence and implementation](BEDROOM_PAINTING_1987.md). The older notes below describe the earlier pass, including its original era labels.

The photographed rocking-chair arms, wall textile and small upright toy remain part of the bedroom. Jared's latest simplification removes the cream fan-shaped hanging near the blinds. The racing layout, closet outfits and bath toys are integrated separately.

## Evidence and limits

| Photograph | Visible evidence used here | Interpretation retained |
| --- | --- | --- |
| `IMG_9962.jpeg`, wide bedroom view | Strong curled ends on the dark rocking-chair arms; a cream pleated fan shape above a dark V backing near the upper photograph-left window; a small tan/cream upright beside the bed with a red rounded top and a yellow curved piece | The fan's identity and date are unknown, and it is now omitted at Jared's request. The small toy's function and brand cannot be established. Dimensions and exact placements are estimates. |
| `IMG_9956.jpeg`, south headboard view | Dark textile ground, red and ochre roofs over cream walls, a small blue roof, olive branching forms, flat gold motifs, pale-clothed stitched figures, a dotted dress and horizontal bar-like shapes | The full textile and its meaning are not established. The photographed family member obscures part of the design. |
| `IMG_9955.jpeg`, stuffed-toy view | Additional portions of the textile's village, pale figures, red garments and olive/gold shapes | The toys and person hide other portions. These occluders are excluded from the authored textile. |

The textile's small human silhouettes are its stitched figures. No portraits, source-photo people, stuffed animals, album borders or other photographic occluders are painted into the wall art. Its more detailed composition remains an interpretation, not an exact recovered image.

## Objects and placement

All coordinates use the existing metre-scale model. Heights identified as above the floor exclude the established bedroom floor elevation of 0.465 m. East is positive X; south is positive Z.

| Item ID | Placement and visible dimensions | Era and collision behavior |
| --- | --- | --- |
| `child-cream-upright-toy` | Carpet beside the bed. Visible center X 6.28, Z −2.54063 m; footprint X 6.20750–6.35250, Z −2.65250–−2.42876 m. Height 0.323 m. Bottom 0.006 m above the floor exactly matches the carpet top. Faces west into the room. | 1986 only, inferred from the later-bedroom photograph. No added walking collider. Hidden in the 1982 crib view. |
| `child-rocking-chair` | Existing center and furniture footprint retained. The two arms now end in actual inward spirals with open centers and rounded tips, inside the previous visible bounds. | Both years. The existing collision volume is unchanged. |
| `child-headboard-wall-textile` | Existing 1.08 × 0.54 m hanging, wall location and frame retained. Its texture is authored at 768 × 384 pixels, with distinct roof shapes, cream buildings, olive branching patches, cream garments, a spotted dress, red trousers, gold motifs and fine warp/weft marks. | Both years. Decorative and non-blocking. |

The small upright toy uses a broad base, a tall cream post, a red top knob, a short cream open recess and a yellow curved piece. Shallow dark face marks reproduce the visible contrast without claiming a mechanism. The toy stays clear of the yellow bed, headboard, play table and rocking chair. The existing table size and every returned bedroom support anchor remain unchanged.

## Implementation

- `dist/js/childhood-bedroom.js` owns the chair refinement, window dressing and existing textile surface. The removed fan has no item record, geometry, material or mounting attachment.
- `dist/js/bedroom-folk-textile.js` exports `paintBedroomFolkTextile(context, width, height)` and `bedroomFolkTextileEvidence`. Its deterministic authored drawing includes no source-photo pixels or external assets.
- `dist/js/childhood-keepsakes.js` owns the upright toy and measures its transformed vertices through the existing `fitSupportedItem` helper.

The normal furnishing `setEra` and `setVisible` rules apply to the retained details. The fan is absent in both years. The child window's local aperture, blue wall finish, louvers and curtains read the east front-window configuration from `site.house.exteriorOpenings.frontWindows.east`, with the earlier dimensions as a fallback. The configured narrower window keeps three interior shutter leaves and symmetric curtain gathering; exterior pane divisions are a separate construction. Existing furniture and the unified toy display keep their placements.

## Focused verification

The latest source check confirms:

- The removed hanging and two removed outfits have no item records in either era.
- The three retained outfits fit the existing closet's inner faces, keep their original artwork and sizes, and retain 1986 visibility.
- The unified toy scene and tray, play table, racing circuit, controller and cord match the previous item metadata exactly. Their collision data is unchanged.
- The comic's actual UV bottom edge points toward the room doorway. Its rotated cover remains supported and clears the racing geometry; see [comic placement](COMIC_COVERS.md).
- Mesh positions, normals and UVs are finite, and all three edited JavaScript modules pass syntax checks.

The earlier rocking-chair and upright-toy refinements preserve their established geometry and era behavior. Final combined rendering and navigation checks belong to the integration pass.
