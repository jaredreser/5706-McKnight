# 5706 McKnight

A detailed, explorable reconstruction of Jared Reser's childhood home, its backyard, and the views along the block, with the house restored to its early 1980s appearance.

## Current status

Project brief established on December 10, 2026. Reference photographs and video have not yet been received in this project conversation. No house geometry, application, or hosted walkthrough has been built or published.

The implementation approach below is a recommendation for the first reference review. The precise historical year will be settled using Jared's approximately 1985 photographs and recollections.

## Scope and priorities

1. Reconstruct the house and backyard in substantially greater detail than the Sherman Oaks Galleria project.
2. Establish the correct room connections, proportions, roof shape, windows, doors, yard boundaries, and relationship to the street.
3. Recreate recognizable furniture, decorations, surfaces, outdoor objects, and major trees from the supplied references.
4. Capture the feeling of looking left and right along the block from the front yard. Model the nearby houses, setbacks, pavement, and trees needed for those views.
5. Keep the experience accessible through a browser, with GitHub maintaining the project and ChatGPT Sites as the preferred hosting option.

Detail should follow what a visitor can approach and inspect. The house and backyard receive the most attention; surrounding streetscape detail serves the visible context.

## Proposed technical approach

- **Three.js:** browser rendering, navigation, interaction, camera settings, and quality controls.
- **Editable architecture:** real 3D walls, openings, trim, roof, steps, fences, and other structural features.
- **Blender and scripted modeling as appropriate:** create and refine detailed objects; retain editable source assets.
- **glTF / GLB:** transfer suitable models, materials, and textures into the browser.
- **Photographic textures:** recover recognizable patterns and flat details from reference images, with separate prepared copies.
- **Lighting:** establish one convincing daylight setting first, combining suitable precomputed lighting with selected real-time effects.
- **Modular scene organization:** keep architecture, individual room contents, yard, trees, and neighboring context separately editable.
- **Performance:** use appropriate texture resolution, model complexity, compression, and device quality settings, validated with representative assets.

The browser framework and the modeling workflow have different roles. Keeping Three.js still allows a substantial improvement in asset detail and lighting. A smaller setting gives us room to focus effort, but performance must be measured rather than assumed.

## Reference method

| Source | Primary use | Checks needed |
| --- | --- | --- |
| Approximately 1985 photographs | Period colors, surfaces, furnishings, decorations, and landscaping | Perspective, faded colors, and objects outside the frame |
| 2022 photographs and video | Room connections, structural shape, windows, roof, and useful relative measurements | Renovations and other changes since childhood |
| Jared's recollections | Missing details, earlier layouts, important possessions, and the experience of the space | Record remembered or estimated details so they remain easy to revise |
| Rough floor-plan sketch or known measurements | Scale and spatial relationships | A simple sketch is sufficient to start |

For each useful reference, record its approximate date, room or location, viewing direction, and the features it supports. Distinguish photo-confirmed, remembered, and estimated details in project notes.

Preserve original reference files. Texture preparation and perspective correction use separate working copies. Images intended for photogrammetry require their own appropriate preparation workflow.

### Photographs and 3D objects

Use actual image content where it helps preserve identity, such as wallpaper, artwork, book covers, labels, and fabric patterns. Use modeled geometry for an object's shape, depth, edges, and visible sides. Unseen surfaces require additional photographs or a revisable estimate.

Photogrammetry or Gaussian splatting may help with particular areas if the footage has usable overlap and viewpoints. Their suitability must be assessed after viewing the source material. Mixed-era images do not automatically yield a historically correct interactive reconstruction.

## Build sequence

### 1. Reference review and layout

Review the first image batch, identify stable architecture and period changes, and create a simple floor plan and lot layout. Establish known dimensions and label estimates.

### 2. Walkable shell

Build the house, main openings, yard, and immediate street relationship at a consistent scale. Verify room connections, sightlines, walking height, and proportions with Jared.

### 3. One finished reference view

Choose a well-documented view, such as the front porch and a major tree or a main room looking toward the backyard. Develop the geometry, materials, and lighting to the intended quality. Match a reference photograph's camera angle, compare, and also inspect while moving around.

### 4. Detailed house and backyard

Extend the proven approach through the rooms and yard. Prioritize distinctive objects and trees. Add supported interactions such as opening doors and switching lamps when they help the experience.

### 5. Street context and refinement

Build the views along the block from the front yard. Refine sound, navigation, lighting, and device settings. Verify the resulting application before publishing a playable version.

## Useful first reference batch

A small initial batch is enough to begin:

- Front of the house, including the roof and entrance.
- Rear of the house and backyard.
- Views left and right along the block.
- A few historical photographs of the most memorable room or objects.
- A representative segment of the 2022 walkthrough, if convenient.
- An optional rough drawing showing how rooms connect.

Approximate dates and short descriptions are helpful. A complete organized archive is not required before starting.

## Technical references

- [Three.js glTF loader](https://threejs.org/docs/pages/GLTFLoader.html)
- [Three.js physically based materials and light maps](https://threejs.org/docs/pages/MeshStandardMaterial.html)
- [Three.js compressed texture support](https://threejs.org/docs/pages/KTX2Loader.html)
- [COLMAP reconstruction tutorial](https://colmap.github.io/tutorial.html)
- [Original 3D Gaussian Splatting project](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/)
