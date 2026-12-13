# The Time Machine and 2026

## Requested behavior

Jared asked for the child to enter the driveway Time Machine with Space and visit the present-day house in 2026. This visit reveals a third year button, returns color to the entire neighborhood, grows the original oak at its existing root, adds the low front-yard palm-like plant, and removes the childhood belongings. The future backyard has only overgrown bushes and larger trees beside its permanent architecture. The later childhood landscaping is also larger than the 1981 landscaping.

The two childhood buttons remain **1981 / 1987**, following the established year correction. References to 1986 describe the later childhood scene, and saved `year=1986` links continue to resolve to 1987.

## Playing the visit

1. Choose **1987**, then **Child**.
2. Approach the Time Machine on the driveway. It is the photographed dark inner tube with its clock and hand-lettered sign.
3. Press **Space** or tap **Enter Time Machine**.
4. The first-person camera moves into the ring. A steady warm transition covers the era change, then fades to reveal 2026 from the same driveway location, looking toward the changed front of the house.
5. **2026** becomes available in the year controls. Select 1981 or 1987 to return. Either perspective can use the future button after discovery.

The normal transition lasts approximately 2.8 seconds. Reduced-motion preferences shorten it and remove the long camera movement. There are no flashing colors or repeating strobe effects. A hidden tab pauses the sequence. Leaving the walking view before crossing cancels the trip without an unlock; leaving after arrival retains the earned unlock. Held movement and repeated Space inputs do not interfere with entry. Role and manual era changes wait until the short trip finishes.

Only the later child can initiate discovery. The Time Machine does not exist in 1981 or 2026. A direct future URL is accepted only after the browser has saved the unlock. The stored value is a single flag, `mcknight.future2026.unlocked.v1`. There is no account or server-side progression record. If browser storage is unavailable, the unlock still works for the current session.

The visitors retain their later-childhood perspectives:

| Visitor in 2026 | First-person eye height | Behavior |
| --- | ---: | --- |
| Child | 1.143 m, 45 in | Walks at the later child speed; cannot drive cars |
| Parent | 1.905 m, 6 ft 3 in | Parent walking speed and permissions |

The trip does not automatically age the child into an adult. The future contains no historical cars, cycles or play equipment to operate.

## Photo interpretation

The supplied files `IMG_9923(1).webp`, `IMG_9930(1).webp`, `IMG_9924(1).webp`, `IMG_9931(1).webp`, and `IMG_9925(1).webp` provide front, oblique street and overhead references. One street-view screenshot visibly carries a January 2015 date. These are appearance references for Jared's requested 2026 game setting, not proof that every image was captured in 2026.

The mature oak has the same root anchor in all three eras: **x −5.65 m, y 0.15 m, z 4.75 m**. The existing young forms remain approximately 0.762 m tall in 1981 and 1.9812 m in 1987. The future model is approximately 11.5 m tall with a 16.7 m spreading crown, a forked trunk, large limbs, root flare and irregular foliage. Those dimensions are photo-informed modeling estimates, not surveyed measurements or a biological growth calculation.

The opposite side of the walk gains a low radial plant with arching green leaflets and older brown fronds. The images support a palm-like or cycad-like silhouette; the model does not assert a species. Foundation shrubs grow at their existing roots. Backyard and neighborhood trees and hedges have three reversible scales, with the later childhood stage visibly larger than the baby-era stage. New future shrub crowns stay within the lot and clear the house and garage roofs.

The modern house has a cool gray shingle roof, pale cream porch/gable/entry finishes and dark west driveway shutters. Its established footprint, roof planes, doorway geometry and room plan remain. No unseen interior remodeling is inferred from the exterior photographs.

No raw reference photos were added to the public build or the existing 57-photo TV sequence. Geometry, materials and textures for the new landscape and roof are authored model assets.

## Empty future and restoration

All remembered interior furnishings, garage belongings, loose photo props and family vehicles disappear in 2026. The future backyard's only active item records are `backyard-tire-tree`, `backyard-cable-tree` and `backyard-overgrowth-2026`. Historical names identify stable model records; neither tree retains a swing or cable in the future.

This includes removal of the fort and sandbox, swing frame and all seats, hammock, zip line, pool, patio set, hanging fern, shelf and bug box, garden pots, toys, bicycles, tricycle, hoops and glass fragments. The old shell-embedded patio shelf and its objects are also hidden. Walls, doors, windows, fences, permanent paving and utility equipment remain. Closet doors, exterior doors and garage doors still operate.

Hidden objects have no active collision or interaction targets. The furniture visibility checkbox cannot restore them in 2026. The television slideshow pauses while the TV is absent and resumes its existing power state when returning to childhood. Returning also restores the correct era's possessions, approved tree sizes, roof/trim finishes and neighborhood grayscale. Existing furniture-visibility preferences and parked vehicle positions are retained.

## Implementation and verification

`time-travel.js` owns entry and reveal timing. `era-controls.js` owns the guarded future unlock and available year buttons. `app.js` coordinates the world change and clear arrival position. The furnishing kit accepts explicit 2026 membership while leaving the default item eras at 1981 and 1987. Future vegetation is explicitly tagged; historical belongings cannot appear accidentally through a broader default.

`grounds.js`, `backyard-memories.js` and `neighborhood.js` apply anchored growth without replacing mesh, material or collision identities. Neighbor materials now contain natural colors beneath the historical monochrome treatment. `property-color.js` changes a shared shader uniform in 2026, including objects normally forced gray, and restores the historical filter on return. The color change does not require shader recompilation or rebuilding the scene.

Verification covers the actual app event handlers with keyboard and coarse-pointer fixtures, first-person camera movement, blocked approaches, role restrictions, cancellation, paused tabs, saved unlocks, safe arrival, empty future collision state, full-color CPU/shader state, restoration, original play and driving behavior, and actual model vertices and material assignments. Focused suites are `verify_time_travel.mjs`, `verify_future_controls.mjs`, `verify_future_house.mjs` and `verify_future_landscape.mjs`. The existing application, geometry, era, property-color, driving, cycle and backyard-play suites provide regression coverage.

The application integration checks use real Three.js scene construction with mocked DOM and WebGL renderer. They verify state, geometry and controls, but do not constitute a GPU-rendered visual playthrough or a browser layout screenshot. Photo-derived dimensions, concealed geometry and neutral interior finishes remain estimates.
