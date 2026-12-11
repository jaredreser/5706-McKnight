# Baby carrier and walker from the new photographs

`dist/js/baby-photo-props.js` reconstructs two empty household objects from Jared's photographs. Both appear **only in 1982**. They are stationary modeled objects, without a baby figure or new interaction controls. The later bed, crib, play table and existing room layout are unchanged.

## Photographic evidence

| Photograph | Visible details | Uncertain details |
| --- | --- | --- |
| `IMG_0042.jpeg` | White woven oval carrier, tall curved half-hood, thick bound rim, colorful blue/red/green/yellow patch lining, white scalloped lace and pale yellow cloth. | The lower support is cropped out. Overall dimensions, the hidden underside and the bedroom resting place are not established by the image. |
| `IMG_0044.jpeg` | Broad cream wraparound walker tray, red padded seat/back, dark folding rods with bright metal details, wide pale lower frame, small tray toys and a partly legible front label. | Exact base depth, caster count, concealed seat construction, parked location and manufacturer are not established. |

The bassinet is interpreted as a **portable floor-resting carrier** with a small flat oval base. A tall stand or wheeled carriage is not invented for it. Its woven hood is an open lattice, with crossing reeds and a thicker curved front arch. The body is hollow, with woven courses around a pale inner wall. A low padded liner has broad colored fabric patches; the scalloped white edging and folded pale yellow cloth follow the photographed color relationships. The patchwork motifs are authored approximations, not exact recovered fabric artwork.

The walker has a genuine opening in the cream tray, an empty red fabric bucket below it and two small leg openings. Its padded rear back curves above the tray. Crossed dark and chrome supports join the tray to an open rounded lower frame. Four small casters contact the floor, and their modeled geometry remains inside the declared footprint. The tray carries a small pale animal-shaped toy and a white/amber rattle. The approximate **SuperCoupe** lettering follows the visible front label without assigning a confirmed manufacturer or exact model. The label is a small authored canvas texture when canvas is available, with a plain ochre fallback for headless construction.

## Placement and dimensions

All dimensions are metres. Positive X is east, negative Z is north. Heights are above the room floor, which is at world Y = **0.465 m**. Positions and hidden construction are reconstruction estimates.

| Item ID | Room | Center X, Z | Local width × depth × height | Facing |
| --- | --- | --- | --- | --- |
| `baby-woven-bassinet-1982` | Child's bedroom | 5.78, −2.20 | 0.53 × 0.96 × 0.65 | Yaw π/2; hood opens east toward the crib side |
| `baby-walker-1982` | Family/TV room | −0.43, −10.90 | 0.78 × 0.70 × 0.68 | Yaw 0; tray front faces south into the room |

The carrier rests below the front bedroom window, near the crib but outside the drawer chest, play table and main closet/entrance area. The carrier's visible mesh spans **X 5.312 to 6.248**, **Z −2.462 to −1.938**, and **Y 0.465 to 1.111**. Its conservative collision footprint spans **X 5.30 to 6.26** and **Z −2.465 to −1.935**.

The parked walker occupies the north-side space between the television and book cabinet. Its visible mesh spans **X −0.812 to −0.048**, **Z −11.241 to −10.559**, and **Y 0.465 to 1.139**. Its collision footprint spans **X −0.82 to −0.04** and **Z −11.25 to −10.55**. The tray top is approximately **0.550 m** above the floor, and the empty red seat bottom is approximately **0.326 m** above it.

This perimeter placement keeps the walker out of the recently established central play rectangle. The small spaces behind and beside it are parking clearances, not new walking passages. The original room dimensions and established furniture positions are retained. The integrated navigation audit confirms the final routes around the carrier, as described below.

## Builder and era contract

```js
import {buildBabyPhotoProps} from './baby-photo-props.js';

const babyProps = buildBabyPhotoProps(THREE, site, floorPlan, {
  layout: {
    bassinet: {roomId: 'child', x: 5.78, z: -2.20, yaw: Math.PI / 2},
    walker: {roomId: 'family', x: -0.43, z: -10.90, yaw: 0},
  },
});
```

The `bassinet` and `walker` layout keys accept `roomId`, `x`, `z`, `yaw`, `width`, `depth` and `height`. Defaults are exported as `babyPhotoPropDefaults`. Changing dimensions scales each object's complete modeled components within the declared local envelope. Each object contributes one item record and one conservative collider. Liner, cloth, toys, frame rods and casters create no extra collision records.

The return value contains the standard furnishing-kit `group`, `items`, `colliders`, `setEra`, `getEra` and `setVisible` API, plus the resolved `placements` and reconstruction `notes`. Both records, all material batches and both colliders use `eras: [1982]`. In the default 1986 view their meshes are hidden and collisions disabled. Repeated year changes preserve mesh, geometry, material and collider references. `group.userData.photoDetails` records the source photos, inferred carrier base, tray and seat heights, caster estimate and approximate label.

## Focused verification

The headless builder contains **two item records, two colliders, 18 material batches and 48,619 triangles**. It constructs without a DOM, WebGL or image loading. Direct checks verify finite positions, normals and UVs; visible mesh bounds within each declared footprint and height; floor contact; and stable visibility/collision behavior across repeated 1982/1986 switches.

Vertical ray checks distinguish real openings from painted shapes. A ray through the walker's seat opening reaches the red seat below the tray, a ray through a leg opening passes through, the front tray has a solid surface at its declared height, and the lower frame remains open. A ray into the carrier's open foot end reaches the cloth and liner rather than an enclosing top surface. These checks establish modeled construction and era behavior, not measured historical dimensions or live rendering performance.

## Integrated clearance and preservation audit

The actual 1982 colliders were checked with the application’s 0.22 m avatar radius and body-height filters. From the bedroom doorway at (2.95, −4.60), a 1 cm grid and independent paths sampled at 5 mm reach the closet, west side of the crib, northern part of the changing dresser’s east face, existing drawer chest and north side of the carrier. The eastward route at Z = −3.92 uses the 0.600 m gap between the drawer chest and play table. Recorded paths retain at least 0.045 m spare clearance beyond the avatar.

The carrier’s gaps to the play table (0.355 m) and crib (0.430 m) are not walking passages for the 0.440 m-wide avatar. Approach the carrier from its north side. The rocking chair restricts the southern part of the changing dresser’s front, while its northern approach remains clear. The walker preserves the family room’s central play rectangle and hall-to-kitchen route, including the existing 0.70 m clearance probe.

All 137 active furnishing records and 60 active colliders in 1986 match the published v25 baseline exactly for positions, dimensions, orientation, bottom heights, support IDs, mesh bounds and collider bounds. The new nursery furnishings alter only the 1982 layout.
