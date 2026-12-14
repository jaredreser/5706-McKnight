# December 14 childhood-memory corrections

This update follows the runtime performance pass documented in
`PERFORMANCE.md`. The rendering scheduler, demand rendering, shadow reuse,
indexed batches and high-detail rendering settings are retained.

## 1981

- Backyard door leaves use the front entrance's charcoal-blue paint. Fixed
  trim, hardware, glazing and the kitchen door's interior wood finish remain.
- The Astros cap and the entire living-goldfish setup are absent. The empty
  fish table remains, and the later year's cap and fish setup are retained.
- The existing brown bear rests inside the crib on its actual mattress. The
  same mesh batches return to their original floor pose in 1987.
- The SuperCoupe walker moves to the rocking horse's former position. The
  horse moves to the walker's former area, 0.25 m south of its exact center
  so the longer runners clear the north wall without overlapping the TV.
- The complete fort and attached playset move 3.048 m north and 2.4384 m west,
  exactly 10 feet and 8 feet. Colliders, interaction points and shortcut
  camera views follow the move. Its slide dismount is offset 0.20 m east to
  clear the nearby tree-hung child seat; the physical playset follows the
  exact requested translation.
- Goldfish crackers and animal crackers stand on the kitchen countertop
  beneath the paper-towel roll. These are the snack packages, separate from
  the living goldfish removed from the bedroom.

## 1987

- The blue sailboat rests on the red rocking-chair cushion, using the actual
  seat's support anchor. Its existing later-year availability is retained.
- Nilla vanilla wafers stand beneath the kitchen paper-towel roll.

## Both childhood years and shared fixes

- The Holy Bible and Science and Health move together to the dining table.
- The Lincoln secretary desk is uniformly 40 percent larger than the previous
  reduced version. Its placement keeps its back clear of the room divider.
- The highchair silver cup uses neutral metal reflections from a small
  cached texture, preserving its dimensions, shape and location.
- The unsupported envelope and flap seams above the office phone are removed.
- The yellow-and-orange children's picnic table and benches move close to
  the house's northeast corner, at x=7.30 m and z=-17.60 m, with roof and
  later-fort ladder clearance.
- The wooden driveway gate has warm brown wood colors and grain.
- Onyx remains in the neighboring yard and is now visible and available in
  Parent view as well as Child and Baby views. Parent-view filtering caused
  the reported disappearance.

## Verification

Focused checks exercise actual transformed Three.js geometry, support
raycasts, collision clearance, year transitions and resource reuse. They
cover the crib bear, chair sailboat, later-only cap and goldfish, toy swap,
snack placement, door paint, dining-table books, enlarged desk, backyard
activities, gate finish and dog visibility. Existing runtime-performance,
indexed-batch and proximity-door checks also pass.

The actual application passes all eight focused performance integration
checks with DOM and renderer mocks, including idle draw reuse, 144 Hz input
pacing, unchanged walking speed, moving-door shadows, year and quality
switching, TV-only redraws and hidden-tab suspension/resumption.

The managed browser has WebGL disabled, so these checks do not establish
hardware rendering appearance, GPU timing, temperature or fan-speed changes.
Known unrelated historical fixture failures are described in
`PERFORMANCE.md`; this update does not claim that the entire legacy suite
passes.
