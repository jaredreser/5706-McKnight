# Property color boundary

The remembered lot stays in color. Other surfaces become grayscale outside the lot, except surfaces explicitly kept in color. The rule uses the existing metre-scale bounds from `site.lot`: X −12.38 through 9.24 and Z −29.78 through 9.24, inclusive. Height does not affect the boundary.

## Application API

```js
import {applyPropertyColor} from './property-color.js';

const propertyColor=applyPropertyColor(THREE,scene,site.lot,{
  keepColorObjects:[house.group,interior.group,furnishings.group],
  keepColorMaterials:[],
  keepColorObjectNames:[],
  keepColorMaterialNames:[],
});
```

`userData.keepColor=true` on an object, an ancestor within the supplied root, or a material exempts that surface. The option lists provide the same exemptions without editing model builders. In this scene, all grass and road surfaces, including the junction and road slab joints, receive explicit exemptions. The family vehicle group's inherited exemption preserves the Mustang, Volvo and Jeep's original colors wherever they are parked or driven. The cable car's dedicated yellow material is also exempt, keeping its triangle, two grips and yellow trolley parts yellow across the property line. Sidewalks, curbs and private driveways still use the property boundary and become grayscale off the lot. Owned boundary fences may also be kept in color.

`userData.monochrome=true` on an object, ancestor, or material forces the whole affected surface to grayscale. This is used for neighboring trees, so their overhanging branches remain part of the grayscale surroundings. An explicit keep-color exemption has priority over this tag.

Untagged, nonexempt objects use their world position. The street bicycle still follows this rule, and an unexempt moving object straddling the boundary is treated per visible fragment. The family's three cars are explicit exceptions, so crossing the parcel boundary never changes their colors. There is no frame-by-frame material swapping, texture rewrite, or additional update hook.

The cable assembly's `cable-to-east-neighbor` scope carries a forced-monochrome batch tag because it reaches beyond the fence. Its dedicated yellow material's higher-priority `keepColor` tag survives geometry batching and exempts only the yellow pieces. The supporting neighbor tree remains in separate `always-gray` batches, including branches that overhang the property. Neither exemption changes the authored paint or texture colors.

The returned controller provides:

- `metadata`: the serializable bounds, weights, stage, and schema.
- `getState()`: counts of affected objects, kept objects, and patched materials, plus unsupported material and skipped object descriptors.
- `sampleMask(worldPosition, {mode, keepColor})`: a deterministic 0/1 CPU equivalent for offline previews.
- `sampleColor(finalRGB, worldPosition, {mode, keepColor})`: the final RGB equivalent, preserving a fourth alpha component when supplied.
- `dispose()`: restores installed material slots that still belong to the effect and disposes only its cloned materials. Texture assets are never disposed by this controller.

## Shader and material behavior

The implementation reads the transformation conventions in the bundled Three.js revision 160 `project_vertex` and `worldpos_vertex` shader chunks. It starts with `transformed`, applies `batchingMatrix` when enabled, then `instanceMatrix` when enabled, and finally `modelMatrix`. Thus batched meshes and instanced foliage use their actual world positions.

The grayscale operation is the last statement in the fragment shader's `main()`, after lighting, tone mapping, output color conversion, fog, premultiplied alpha, and dithering. It computes `0.2126 R + 0.7152 G + 0.0722 B` from the final output channels and writes that value to all three channels. Warm lights or colored fog therefore cannot tint an affected fragment after desaturation.

Existing transparency is preserved. A transparent grayscale fragment can still reveal the colored grass behind it through ordinary alpha blending. This preserves the original vehicle glass and decal behavior.

Supported material families are MeshStandard, MeshPhysical, MeshBasic, MeshLambert, MeshPhong, MeshToon, MeshMatcap, LineBasic, LineDashed, and Points. Custom shader materials are reported rather than silently rewritten. The separately authored sky shader should be made neutral by its owner. The effect does not touch HTML controls or other screen UI.

Each affected source material is cloned once per treatment mode, with texture references retained. This avoids changing a material shared with exempt geometry or with objects outside the supplied root. Existing `onBeforeCompile` and `customProgramCacheKey` hooks are chained. The final insertion locates the actual `main()` block and also works when an earlier hook adds a helper function after it.

Live interactive groups whose controllers hold material references, especially the television furnishings, should be exempted as shown above. Their power controls continue updating their original screen materials.

## Offline preview metadata

Every patched material has serializable `material.userData.propertyColor`:

```json
{
  "schema": "mcknight-property-color-v1",
  "lot": {"x0": -12.38, "x1": 9.24, "z0": -29.78, "z1": 9.24},
  "weights": [0.2126, 0.7152, 0.0722],
  "stage": "final-output-after-fog",
  "boundary": "inclusive",
  "alpha": "preserve",
  "mode": "outside-lot"
}
```

The other patched mode is `always-gray`. An exempt material has no added metadata. Coordinates in this record remain in the original Three.js Y-up world system, even if an exporter converts the geometry into another coordinate system.

An offline renderer can produce a mask from these modes and world positions, then apply grayscale to the finished lit output. Applying grayscale only to a material's base color would allow colored lights, reflection, or fog to tint the result and would not match the browser shader. `samplePropertyMask(worldPosition, lot, options)` and `samplePropertyColor(rgb, worldPosition, lot, options)` are also exported as standalone helpers.

## Validation

Run `node scripts/verify_property_color.mjs`. The 12 deterministic checks use the actual bundled Three.js material classes, shader sources, and transforms. They cover the real lot and parked vehicle positions, unexempt boundary crossings, forced neighbor ownership, grass/paving exemptions, source/texture isolation, supported shader construction, hook chaining, instanced transforms, metadata/CPU parity, and cleanup. A real-model regression additionally builds all three family cars and the backyard, verifies that vehicle materials and colors stay unchanged while driving outside the lot, checks the yellow handhold exemption after batching, and confirms that the east-neighbor tree remains forced gray.

These checks do not claim a browser or WebGL render. Their scope is shader construction, material state, transforms, and the exact CPU reference rule. Three.js upgrades require reviewing the injection points; the test deliberately checks revision 160.
