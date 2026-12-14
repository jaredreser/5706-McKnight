# Runtime performance

This pass follows the prolonged-play stutter and GPU-fan report on the version
whose GitHub source is `5ac5aa0b004ddf59229205d7b719e464d5ff1567`.
The house, remembered objects, artwork, high-detail pixel ratio, 2048-square
shadow map and lighting are retained.

## Rendering policy

`frame-budget.js` limits accepted active ticks to 60 per second, independently
of a display's 120/144 Hz or higher refresh rate. Elapsed time between accepted
ticks drives the existing movement controllers. Still scenes are checked at
30 ticks per second, but an unchanged scene is not submitted to the GPU again.
Input wakes the active cadence without bypassing the 60 Hz interval. Hidden
documents skip rendering and simulation; the first resumed tick starts with
zero elapsed time to avoid a catch-up jump.

`render-state.js` observes the actual scene after its world matrices are
updated. Camera movement requires a color render but does not require the
fixed sun's shadow map to be rebuilt. Caster movement, visibility, applicable
geometry/instance changes, alpha/displacement changes and shadow-light changes
invalidate that map. Color-only changes and opaque TV slide changes redraw
the view while reusing its shadows. Doors, vehicles, toys, the wardrobe,
year changes and newly loaded textures remain visible through state tracking.

The renderer's automatic scene-matrix pass and automatic shadow pass are
disabled. The app updates world matrices once, samples render state, and
requests the necessary passes explicitly. View, year and quality changes also
invalidate the render cache directly.

When adding future animations, use ordinary Three.js transforms, attributes
with `needsUpdate`, and the common material/texture fields observed by the
tracker. Mark uncommon material pipeline changes with `material.needsUpdate`.
Values captured inside a private `onBeforeCompile` closure are not observable
automatically; call the app's `invalidateScene()` after changing them. Skinned
meshes fall back to continuous rendering rather than being cached incorrectly.

## Exact geometry preservation

The furnishing batcher retains each primitive's existing vertex indices and
offsets them when joining a batch. It does not weld unrelated vertices, remove
triangles, simplify curves or merge normal/UV seams. Reflected geometry keeps
its original front-facing triangle order. Static local batch matrices are
frozen; moving parents and motion-tagged batches still update normally.

Measured using the actual scene factories without DOM-generated artwork
textures:

| Measurement | Before | After |
| --- | ---: | ---: |
| Full-scene geometry-buffer storage | 225.49 MiB | 116.10 MiB |
| Furnishing vertex records | 6,268,680 | 2,292,346 |
| Furnishing buffers, including indices | 191.30 MiB | 81.91 MiB |
| Local matrix compositions per scene update | 1,901 | 683 |

The complete expanded position, normal and UV streams, material assignments,
shadow flags, era metadata and item records matched before and after for
1,783 meshes and 2,460,114 triangles. Sampled world transforms for 47 moving
meshes also matched. The geometry-buffer reduction is about 48.5%, not a claim
that total GPU memory or frame time falls by that percentage.

The 1987 fixed-light frustum audit estimated 1,316 shadow-caster draws and
2.062 million triangles per shadow refresh. These are scene/frustum counts,
not measured GPU timings. Reusing a stable shadow map avoids this repeated
pass without lowering its resolution.

## Smaller CPU changes

- A zero-distance walking update does not scan collision bounds.
- Interaction line-of-sight checks reuse their ray, box and vector objects.
- The location HUD updates on a time cadence and avoids unchanged text writes.
- Stationary vehicle and cycle poses skip descendant matrix and collider
  rewrites, while refreshing ancestor matrices before deciding to skip.
- The computer-game HUD reads a small status snapshot without cloning all
  aliens and projectiles. The complete public game-state API is retained.

`window.mcknight.performance` exposes cumulative rendered/reused ticks,
shadow refresh/reuse counts and frame-budget counters for inspection.

## Release review and follow-up

The focused checks use actual Three.js geometry and controller behavior.
Application integration uses a mocked renderer and real software canvases,
so it does not measure hardware GPU temperatures, browser GPU timing or fan
speed. Hardware comparison should use the same route, window size, year and
High detail setting, followed by a still view with the game visible.

The release checks cover the frame scheduler and scene invalidation, exact
indexed batch geometry, the actual app in desktop and touch configurations,
walking/input, the Time Machine, the 57-photo TV slideshow, proximity and
garage doors, the racing set, and backyard activities. The app-level checks
verify idle reuse, high-refresh input pacing, unchanged walking speed, moving
door shadows, repeated era and quality switches, TV-only redraws, and clean
hidden-tab suspension/resumption. The managed preview served successfully,
but its browser reported `GL_VENDOR = Disabled` and `GL_RENDERER = Disabled`.
Hardware WebGL visuals and GPU timing therefore remain unverified here.

Several older fixtures also fail on the unchanged published baseline:
the app interaction count expects seven rather than eight; the arcade fixture
expects the now-default-on computer to start off; the tricycle fixture assumes
its former position inside the garage; and a driving fixture assumes an open
route through the west garage bay. These are not included in a claim that the
entire historical suite passes. Their baseline failures were reproduced with
the original application modules, separately from this optimization pass.
The general geometry command also reaches the same pre-existing conservative
oak bounding-box assertion on both versions (2.7929185 m versus an expected
2.7432 m with 0.04 m tolerance), after its first six checks pass. The dedicated
indexed-geometry preservation checks pass independently of that fixture.

If moving views remain expensive, prioritize spatially bounded neighborhood
batches. Smaller bounds let the existing camera-frustum checks exclude more
offscreen geometry, although excessive splitting would add draw calls. A later
room/zone visibility pass must preserve views through windows and doors,
offscreen objects that cast visible shadows, and all aerial/cutaway modes.
Distant-detail levels and a lower resolution/30 FPS option can follow if
measurements justify their visual or motion tradeoffs. Broad removal of
close-up household details is not needed for this pass.
