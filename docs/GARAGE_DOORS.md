# Garage door controls

The two existing bays in the detached northwest garage now have operating cream sectional doors. Both start open, preserving access to the garage belongings. Walk to the small wall button on the center pier and use **Interact** or **Space** to close both doors. Use the same button again to reopen them. A matching control is on the inside face of the pier.

Each door has four dark glass panes in the second section below the top. This follows the door visible at the left edge of Jared's original `IMG_0045.jpeg`. The photograph resolves one door leaf from an oblique driveway view. Using that design on the second existing leaf, and the exact hinges, rollers and button design, are interpretations. The garage remains detached and its footprint is unchanged.

Four rigid sections per leaf rise and follow a curved track to their overhead position. The live collision bounds rise with the doors. If a person or vehicle occupies either opening while they are closing, the doors reverse and reopen.

## Integration

`buildGarageDoors(THREE, site, garageInfo)` is installed after house static batching. Its `group` contains the moving leaves and two physical buttons. `colliders` contains stable objects whose `enabled` and height fields change in place. Its `interactives` use the walkthrough's standard proximity and sightline interaction contract.

`update(dt, { occupied })` uses elapsed seconds. `occupied` may be a boolean or a predicate called separately for each `openingZones` record. Each record has `minX`, `maxX`, `minZ`, `maxZ`, `minY` and `maxY`. The caller checks the player and vehicle bounds. An obstruction reverses closing immediately and the returned state has `obstructed: true` for that frame.

`setOpen(open, { immediate: true })` sets an endpoint for reference previews and geometry checks. Without `immediate`, `setOpen` and `toggle` animate to the target state. `getState` returns current progress, target, motion phase and obstruction count. `isOpen` reports fully raised doors. The house's ordinary entry-door and cutaway handling does not change the garage's chosen state.

## Verification

Run `node scripts/verify_garage_doors.mjs`. The checks build the assembled house and verify both initial open routes, closed collision, eight actual glass apertures, continuous section articulation, operation from both physical buttons, reversal from either opening, live collider identity and independence from house cutaway state. These are actual Three.js geometry and interaction checks without a WebGL context.
