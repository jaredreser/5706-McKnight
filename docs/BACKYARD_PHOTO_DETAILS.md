# Backyard photograph details (v17, with v18 correction)

This page records the original pass. The [later home-movie refinement](BACKYARD_VIDEO_REFINEMENTS.md) supersedes its metal slide, open canopy and lower landing with the blue wood-sided chute, pitched roof and sandbox. The application now uses the corrected 1981 and 1987 year labels.

This pass uses Jared's `IMG_0023.jpeg` and `IMG_0024.jpeg`. Coordinates below are world metres: positive x is east, positive z is south toward the street. The photographs establish colors and visible forms; exact measurements, concealed construction, and some placements remain estimates. No product brand is assigned.

## East fence and playset

`IMG_0023` shows natural timber around the fort, an open platform, a curved black belt swing on chains, and a small wooden swing with a slatted seat, back, and arms. `IMG_0024` shows the east boundary's vertical tan boards, clipped tops, narrow gaps, and supporting rails more clearly.

The east fence stays on its existing aerial-derived boundary and retains its 1.60 m nominal height and collision boundary. `dist/js/east-fence.js` adds clipped board tops, weathered vertical grain, modest color variation, two horizontal rails, posts, and small nail heads. Board width, spacing, and fastening details are estimates. The earlier photographed red woven north fence remains separate. The property fence stays colored; neighboring buildings and trees retain their monochrome treatment.

The fort keeps its existing position, approximately 2 m-square platform, 1.30 m deck height, metal slide, and canopy. Broad natural tan vertical boards, timber grain, knots, nails, inner rails, and an open lower landing refine its visible construction. Existing playset dimensions and climbing behavior are unchanged.

| Item ID | Position x, z (m) | Year(s) | Detail |
| --- | --- | --- | --- |
| `backyard-fort` | 6.000, -20.700 | 1982 and 1986 | Natural vertical board enclosure; yaw 0.55 radians |
| `backyard-fort-swings` | 6.000, -20.700 | 1982 and 1986 | Existing frame and regular seat, now a black flexible U-shaped belt on silver chain links |
| `backyard-toddler-swing` | 3.221887, -18.879426 | 1982 | Wooden slatted seat, arms, back, pale ropes, and front strap; yaw 0.55 radians |
| `backyard-horse-swing` | 3.221887, -18.879426 | 1986 | Flat wooden tandem swing from IMG_9945, in the same swing bay |
| `backyard-child-swing` | 0.000, -20.900 | 1982 and 1986 | Separate existing tree-hung child swing, with refined slats, arms, and ropes |

The regular belt seat spans approximately 0.57 m, with a 0.205 m depth. Its center hangs 0.52 m above ground and its ends rise to 0.76 m. These dimensions interpret the visible sag rather than claim a measured original.

The **1982 wooden toddler seat and 1986 brown horse seat are a provisional age-based interpretation**. The new photographs do not establish installation or removal dates. Switching the second seat by year preserves the two-seat playset and Jared's earlier explicit memory of the brown horse. The seat colliders switch with their corresponding year.

## Orange-and-yellow child's table and bench

`IMG_0024` shows the thick yellow rectangular top and rounded orange-red ends. The outdoor model adds a child-size picnic table with matching yellow bench seats and orange-red supports. The underside, concealed bench structure, and lawn position are inferred because the photograph crops much of the lower assembly.

| Item ID | Position x, z (m) | Estimated dimensions | Year(s) |
| --- | --- | --- | --- |
| `backyard-child-picnic-table` | 5.250, -26.100 | Top 1.20 × 0.62 m; top height about 0.568 m; bench seats 0.30 m high; outer envelope about 1.39 × 1.10 × 0.57 m | 1982 and 1986 |

The table is turned -0.14 radians. Compact colliders follow its visible supports and seats, leaving the surrounding yard accessible.

## Food cup and water cup in the kitchen

At Jared's request, the feeding pieces from `IMG_0024` sit indoors on the existing kitchen kids table. The pale yellow handled mug is to the left of the rounded orange-red dish. The mug has a hollow tapered body, rolled lip, and curved loop handle. The dish has a light base and a low domed top, interpreted as a lid, with a small pale spoon beside it. The photo does not identify a maker or reveal the dish's contents.

| Item ID | Position x, z (m) | Actual model bounds, width × depth × height |
| --- | --- | --- |
| `kitchen-child-water-cup` | -5.190, -12.030 | 0.122 × 0.088 × 0.088 m, including handle |
| `kitchen-child-food-cup` | -4.960, -12.030 | 0.208 × 0.172 × 0.116 m, including spoon; dish diameter 0.172 m |

Both use `kitchen-kids-table` as their support, at 0.520 m above the interior floor, or world y = 0.985 m. They appear in both years, add no independent colliders, and fit inside the existing tabletop. Their dimensions, water level, lid profile, and indoor placement are estimated. No existing table, buffet object, or appliance moves for these additions.

## Television photographs in the original v17 pass

Both supplied photographs join the television slideshow, bringing it to **31 unique photos**. The existing **five-second interval** is unchanged. Full reference photographs appear on the TV; the new fence, playset, furniture, and cups are modeled scene objects.

The later v18 pass adds IMG_0026, IMG_0027 and IMG_9945, for 34 photographs in total, and replaces the rounded horse interpretation with the photographed flat timber tandem swing. See `ROOM_SCALE_REVIEW.md` for the current corrections.

## Verification and review of the original v17 pass

The geometry/navigation suite passes 32 check groups with all 17 rooms reachable in both years and paths around the new outdoor table and swing seats. The nine era checks cover the mutually exclusive swing models and colliders. The app integration suite passes 30 groups with fine-pointer input and 30 with touch-style input; it uses a mocked DOM/renderer, so this does not claim a live WebGL browser test. The property-color suite passes 11 groups and the slideshow suite passes 12.

The five new images in `dist/previews` are offline Blender review renders exported from the actual Three.js scene, including its authored textures. Lighting and tone mapping approximate the browser; per-view source and asset hashes are recorded in `dist/previews/provenance.json`. The two outdoor year views, picnic-table view, east-fence view and kitchen-cup view were visually reviewed. The older 39 preview entries retain their historical provenance.
