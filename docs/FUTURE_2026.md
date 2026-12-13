# The Time Machine and 2026

## Requested behavior

In 1987 Child view, the driveway Time Machine can be driven and steered before choosing the separate trip to 2026. This visit reveals a third year button, returns color to the entire neighborhood, grows the original oak at its existing root, adds the low front-yard palm-like plant, and removes the childhood belongings. The future backyard has only overgrown bushes and larger trees beside its permanent architecture. The later childhood landscaping is also larger than the 1981 landscaping.

The two childhood buttons remain **1981 / 1987**, following the established year correction. References to 1986 describe the later childhood scene, and saved `year=1986` links continue to resolve to 1987.

## Playing the visit

1. Choose **1987**, then **Child**.
2. Approach the Time Machine on the driveway. It is the photographed dark inner tube with its clock, childlike chalk sign and bicycle steering mechanism.
3. Press **Space** or tap **Drive Time Machine** to get in.
4. Use the **arrow keys**, **WASD** or **touch joystick** to drive and steer. The handlebars, fork and front wheel turn together. **Space** or **Get out of Time Machine** leaves the cart.
5. While riding, select the separate **Travel to 2026** button to begin the trip.
6. The first-person camera settles into the ring. A steady warm transition covers the era change, then reveals 2026 near the cart's current location, looking toward the changed house. Both garage doors close automatically on arrival.
7. **2026** becomes available in the year controls. Select 1981 or 1987 to return. Baby, Child and Parent can all use the future button after discovery.

The normal transition lasts approximately 2.8 seconds. Reduced-motion preferences shorten it and remove the long camera movement. There are no flashing colors or repeating strobe effects. A hidden tab pauses the sequence. Leaving the walking view before crossing cancels the trip without an unlock; leaving after arrival retains the earned unlock. Held movement and repeated Space inputs do not interfere with entry. Role and manual era changes wait until the short trip finishes.

Only **Child in 1987** can drive the Time Machine and initiate discovery. The Time Machine does not exist in 1981 or 2026. A direct future URL is accepted only after the browser has saved the unlock. The stored value is a single flag, `mcknight.future2026.unlocked.v1`. There is no account or server-side progression record. If browser storage is unavailable, the unlock still works for the current session.

The Baby, Child and Parent buttons display only their names, together underneath the year buttons. Each role keeps the same first-person eye height and movement speed in **1981, 1987 and 2026**:

| Visitor in 2026 | First-person eye height | Behavior |
| --- | ---: | --- |
| Baby | 0.3048 m, 12 in | Crawls at 0.35 m/s without a boost |
| Child | 1.016 m, 40 in | Walks at 1.25 m/s with an optional 2× forward boost |
| Parent | 1.397 m, 55 in | Walks at 1.75 m/s with an optional 2× forward boost |

All three roles can explore and use the ordinary interactions that remain available. Parent drives cars in the childhood scenes; Child rides cycles, uses the fort and swings, and drives the 1987 Time Machine; Baby rides the tricycle slowly and uses the toddler swing in 1981. The future contains no historical cars, cycles or play equipment to operate. Baby and Child still see Onyx sleeping beside the west neighbor's house in 2026, while Parent hides that memory. The glass fragments and family Jeep are absent in the future for every role.

## Photo interpretation

The supplied files `IMG_9923(1).webp`, `IMG_9930(1).webp`, `IMG_9924(1).webp`, `IMG_9931(1).webp`, and `IMG_9925(1).webp` provide front, oblique street and overhead references. One street-view screenshot visibly carries a January 2015 date. These are appearance references for Jared's requested 2026 game setting, not proof that every image was captured in 2026.

The mature oak has the same root anchor in all three eras: **x −5.65 m, y 0.15 m, z 4.75 m**. The existing young forms remain approximately 0.762 m tall in 1981 and 1.9812 m in 1987. The future model is approximately 11.5 m tall with a 16.7 m spreading crown, a forked trunk, large limbs, root flare and irregular foliage. Those dimensions are photo-informed modeling estimates, not surveyed measurements or a biological growth calculation.

The opposite side of the walk gains a low radial plant with arching green leaflets and older brown fronds. The images support a palm-like or cycad-like silhouette; the model does not assert a species. Foundation shrubs grow at their existing roots. Backyard and neighborhood trees and hedges have three reversible scales, with the later childhood stage visibly larger than the 1981 stage. New future shrub crowns stay within the lot and clear the house and garage roofs.

The modern house has a cool gray shingle roof, pale cream porch/gable/entry finishes and dark west driveway shutters. Its established footprint, roof planes, doorway geometry and room plan remain. No unseen interior remodeling is inferred from the exterior photographs.

The 2026 landscape work adds no raw reference photos to the public build or the existing 57-photo TV sequence. Geometry, materials and textures for the new landscape and roof are authored model assets.

## Empty future and restoration

All remembered interior furnishings, garage belongings, loose photo props and family vehicles disappear in 2026. The future backyard's only active item records are `backyard-tire-tree`, `backyard-cable-tree` and `backyard-overgrowth-2026`. Historical names identify stable model records; neither tree retains a swing or cable in the future.

This includes removal of the fort and sandbox, swing frame and all seats, hammock, zip line, pool, patio set, hanging fern, shelf and bug box, garden pots, toys, bicycles, tricycle, hoops and glass fragments. The old shell-embedded patio shelf and its objects are also hidden. Walls, doors, windows, fences, permanent paving and utility equipment remain. Closet doors, exterior doors and garage doors still operate. Garage doors close immediately when entering 2026 and reopen on return to either childhood year.

Hidden objects have no active collision or interaction targets. The furniture visibility checkbox cannot restore them in 2026. The television slideshow pauses while the TV is absent and resumes its existing power state when returning to childhood. Returning also restores the correct era's possessions, approved tree sizes, roof/trim finishes and neighborhood grayscale. Existing furniture-visibility preferences and parked vehicle positions are retained.

## Implementation and verification

`driveway-time-machine.js` supplies the linked steering model and movable frame. `time-machine-rideable.js` and `cycle-riding.js` provide driving and dismounting. The separate travel button starts `time-travel.js`, which owns entry and reveal timing. `era-controls.js` owns the guarded future unlock and available year buttons. `app.js` coordinates the world change and clear arrival position. The furnishing kit accepts explicit 2026 membership while leaving the default item eras at 1981 and 1987. Future vegetation is explicitly tagged; historical belongings cannot appear accidentally through a broader default.

`grounds.js`, `backyard-memories.js` and `neighborhood.js` apply anchored growth without replacing mesh, material or collision identities. Neighbor materials now contain natural colors beneath the historical monochrome treatment. `property-color.js` changes a shared shader uniform in 2026, including objects normally forced gray, and restores the historical filter on return. The color change does not require shader recompilation or rebuilding the scene.

Verification covers the actual app event handlers with keyboard and coarse-pointer fixtures, first-person camera movement, blocked approaches, role restrictions, cancellation, paused tabs, saved unlocks, safe arrival, empty future collision state, full-color CPU/shader state, restoration, original play and driving behavior, and actual model vertices and material assignments. Focused suites are `verify_time_travel.mjs`, `verify_future_controls.mjs`, `verify_future_house.mjs` and `verify_future_landscape.mjs`. The existing application, geometry, era, property-color, driving, cycle and backyard-play suites provide regression coverage.

The application integration checks use real Three.js scene construction with mocked DOM and WebGL renderer. They verify state, geometry and controls, but do not constitute a GPU-rendered visual playthrough or a browser layout screenshot. Photo-derived dimensions, concealed geometry and neutral interior finishes remain estimates.
