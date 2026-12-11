# Backyard memories

This pass interprets the outdoor objects named in Jared's childhood layout drawing, then refines them against his supplied family photographs and later corrections. The aerial-derived house, garage, driveway, street, sidewalk, berm and parcel remain unchanged. The separate grounds module now gives the young front oak its requested additional two feet of height and fuller front bushes. No palm has been added.

All coordinates below are in metres in the existing model: +X east, +Z toward the street, ground Y = 0.15. Jared's later corrections confirm the hoops' orientation and mounting, the cable car's yellow triangular handle and lack of a seat, the east tree's position beyond the fence, and the red glass behind the garage. His family photos additionally establish the small white inflatable pool, the rope-net hammock tied to the garage, a small child swing, a board-built tandem horse swing, blue web lawn-chair finish, and two rear patio planters. Exact sizes and concealed offsets remain provisional.

The outdoor props use modeled geometry and original materials. Complete reference photographs appear only in the television slideshow, as requested; no people are modeled in the yard. Warm aged print casts are not treated as exact color calibrations. The latest east-fence, playset, picnic-table and kitchen-cup evidence is documented in [new backyard-photo details](BACKYARD_PHOTO_DETAILS.md).

## Objects and placement

| Object | Position / construction anchor X, Z | Interpretation |
| --- | --- | --- |
| Small white inflatable pool | 1.55, -26.35 | Approximately 1.80 m outside diameter and 0.20 m rim height. A soft bulging white vinyl ring encloses a pale liner and approximately 0.10 m of water. Original small blue fish and sailboat marks evoke the visible aquatic print. No rigid tall wall, vertical supports or coping rails. |
| Tire-swing tree | -0.80, -19.65 | Backyard tree with a spreading crown and a horizontal support branch. This is separate from the small front oak. |
| Tire swing | 0.76, -19.53 | Vertical rubber tire with tread, sidewalls, rope and a binding at the support branch. |
| Garage-attached hammock | Center -2.6057, -21.0173 | A 2.28 by 1.04 m sagging cotton rope bed with real open diamond holes, wooden spreaders, and suspension cords. One end reaches an eye bolt at the garage east wall; the other reaches rope wrapped around the established tree. Its whole bed now permits walking through, as requested; the real wall and tree anchors remain solid. |
| Small child swing | 0.00, -20.90 | A small slatted wood seat with back, side rails and a front safety bar, suspended by four cords from a fork of the nearby tree. The March 1982 image establishes its construction; this nearby placement and the 0.40 m seat width are inferred. |
| Wooden fort | 6.00, -20.70 | Approximately 2.0 m square platform at 1.30 m height. Substantial timber posts, broad natural vertical side boards, plank deck, open lower landing, light slatted canopy and wooden ladder. Rotated 0.55 radians to match the diagonal relationship in the drawing. |
| Fort slide | Attached to fort's north opening | Galvanized slide with raised sides, top handles and low support. Extends northwest without entering the pool area. |
| Fort swings | Attached to the west side of the fort | A curved black belt on silver chains occupies the first position. The other position has a slatted wooden toddler seat in 1982 and the brown wooden tandem horse swing from IMG_9945 in 1986. The age-based split is provisional, preserving the two-seat crossbeam. The tandem swing has a flat sawn upright/horse-head profile, long shared plank seat, broad rear cross seat and low back, horizontal wooden grip with circular end discs, plain footbar and four silver chains. There is no rounded animal body or sculpted anatomy. Its anchor is approximately (3.2219, -18.8794), rotated 180 degrees in place from its former facing, now yaw 3.69159 radians (0.55 + π), as Jared corrected. Its solid-part collisions turn with the timberwork; the 1982 toddler seat keeps its original facing. Timberwork is about 0.94 m wide by 1.15 m long, seat height 0.61 m and upright height 1.17 m; these dimensions remain visual estimates. |
| Orange/yellow child picnic table | 5.25, -26.10 | Rounded yellow top and low benches with orange-red molded supports, following IMG_0024. Approximately 0.568 m tabletop height above grass. Unseen structure and placement are inferred. Present in both years. |
| Cable-car tree | 10.55, -25.35 | Trunk stands in the east neighbor's yard, 1.31 m beyond the fence at X = 9.24. Its crown partly overhangs the fence. Only the trunk blocks movement. |
| Cable car | Between the tire-swing tree and the neighbor's tree | Fine suspended cable, flanged trolley wheel, yellow hanging triangle and two yellow hand grips. There is no seat. The trolley position is sampled directly from the cable curve, and the line terminates at the relocated tree. The dedicated yellow material retains its color across the boundary while the neighbor tree remains monochrome. Static interpretation, without transport physics. |
| Corner garden | 7.80, -28.40 | Triangular soil bed in the northeast corner, low timber edging and seven young vegetable plants. |
| Patio table | -0.80, -13.65 | Round 1.22 m table with cream metal legs and slatted top, within the courtyard between the house wings. |
| Four patio chairs | Around the patio table | Tubular frames with pale turquoise-blue and cream interwoven straps, informed by the lawn chair visible in IMG_9958. The round table is explicit in the drawing; the four-chair arrangement remains inferred. |
| Green rectangular planter | -2.53, -11.95 | A 1.10 m sage-green trough with sloping sides, rolled rim, visible soil, small leafy plants and thin folding metal legs. IMG_9949 shows its type; its placement beside the rear window avoids the west wing and table approaches. |
| Terracotta flower pot | 0.55, -12.05 | Approximately 0.30 m wide, with soil, green stems and small red flowers, following the pot beside the rear window in IMG_9949. The precise plant species is not assumed. |
| Large basketball hoop | -7.8475, -21.0356 | Backboard fixed to the front-center garage pier/header with brackets. Its target and red rim face south toward the street. Provisional rim height is 3.05 m above yard ground; the board and brackets clear the raised doors and both open bays. There is no freestanding pole. |
| Small basketball hoop | -11.80, -17.75 | Little toy hoop with a low blue plastic base, red plastic upright and rim, pale 0.48 m backboard, and a 0.92 m rim height above ground. Faces south toward the street. Colors and dimensions are provisional. |
| Loose basketball | -11.52, -18.65 | A 0.24 m ball with a smoother spherical body and black surface channels defining eight panels. The channels intersect the orange surface slightly, preventing the detached black rings caused by the earlier coarse sphere. |
| Broken red glass | -7.8475, -29.0828 | Thirty-four small angular translucent red shards scattered in the narrow strip north of the garage. Geometry stays between the garage and rear fence. The pieces are decorative and do not obstruct movement. |

## Integration

`buildBackyardMemories(THREE, site)` is exported by `dist/js/backyard-memories.js` and returns:

- `group`: batched, original procedural Three.js geometry.
- `items`: 24 documented memory objects, of which 23 are active in each year. `geometryBounds` and `metadata.bounds` contain their full world-space extents. `footprint` and `metadata.footprint` are the world-axis rectangle enclosing all geometry, including branches, slide and hanging equipment. `nominalFootprint` preserves the initial construction rectangle. These visual footprints are not collision volumes. Confirmed corrections carry `confirmedPlacement` and an explicit `spatialScope`, also copied to metadata. Photo-informed objects also carry `sourcePhotos` and a status that keeps their dimensions provisional.
- `colliders`: bounding boxes covering solid trunks, pool, furniture and structural parts. They use the existing `minX`, `maxX`, `minZ`, `maxZ`, `minY`, `maxY`, `enabled` contract and include `type: 'backyard'`, an `itemId`, and `roomId: 'backyard'`. The toy has a narrow base and post; the garage-mounted backboard only blocks its actual elevated board volume. The hammock contributes no collision boxes.
- `setEra`, `getEra`, `setVisible`: the shared furnishing behavior plus era-aware updates of the outdoor solid-part collision boxes. Hidden toddler/horse alternatives do not block movement.
- `notes`: source and uncertainty descriptions suitable for project documentation.

The module uses the existing furnishing kit to batch static geometry by material. It does not import photo textures or redistribute source images. The pool's little illustrations are original flat geometry bent onto the inflatable tube. It is separate from interior room-fit validation because backyard objects do not belong to interior rooms.

## Photo anchors and provisional measurements

| Photo | Visible evidence used |
| --- | --- |
| `IMG_9949.jpeg` | Small white inflated pool rim, shallow water, blue aquatic print, low sage-green planter with thin legs, and a terracotta pot with red flowers |
| `IMG_9952.jpeg` | Garage-attached hammock, natural rope diamond net, wooden spreaders, trunk attachment and small slatted child swing |
| `IMG_9951.jpeg` | Closer view of the hammock's thick edge rope, open net and wood spreader |
| `IMG_9958.jpeg` | Pale blue/turquoise and light web lawn chair in the backyard |
| `IMG_9945.jpeg` | Two children on the brown board-built tandem swing: flat front upright, long shared seat, wooden cross-grip with round discs, rear timberwork and four silver suspension chains |
| `IMG_9959.jpeg` | The separate white spring horse beside the house. Its molded animal anatomy is not used for the wooden suspended tandem swing. |
| `IMG_0023.jpeg` | Natural vertical-board fort, curved black belt seat on chains and small wooden slatted toddler swing, against the east fence |
| `IMG_0024.jpeg` | Natural clipped-top east fence, yellow child tabletop with rounded orange ends, pale handled cup and red food dish with a light base |
| `IMG_9964(1).jpeg` | Historical front planting has uneven, loose leafy masses rather than uniformly tiny bushes. Perspective prevents exact height measurement. |
| `IMG_0031.jpeg`, `IMG_0033.jpeg` | A continuous front hedge with layered, spreading and upswept pointed evergreen foliage. The visible pine trees do not establish that they stood on this parcel. |

The friend photograph is now identified as `IMG_9945.jpeg`. It directly supports the swing's board-built construction and four-chain suspension. The earlier sculpted animal interpretation has been removed. The hidden cuts, exact timber dimensions and established map placement remain inferred; the provisional 1986 assignment still alternates with the 1982 toddler seat on the same beam. The small wooden child swing beside the hammock and the separate white spring horse remain different objects.

The pool's actual visible bounds are X = **0.6495 to 2.4505**, Z = **-27.2505 to -25.4495**, and Y = **0.1600 to 0.3476**. This is about **1.80 m** across and **0.20 m** above the yard, substantially smaller and lower than the earlier 3 m interpretation. Its location retains the hand-drawn plan's pool circle; the family photo does not independently establish that map coordinate.

The hammock eye is at approximately **(-4.2997, 2.00, -22.30)** on the garage east wall. Its tree binding surrounds the existing trunk at **(-0.80, 1.97, -19.65)**. The visible hammock bounds are X = **-4.3297 to -0.5960**, Z = **-22.3500 to -19.4461**, and Y = **0.7066 to 2.0850**. Wall-mount hardware, rather than the net, sets its outermost height and west extent. It carries `spatialScope: 'garage-wall-mounted'`, since its anchor intentionally meets the garage wall under the eave.

Both new patio planters carry `spatialScope: 'rear-wall-planter'`. Their placement beside actual rear wall faces may fall under the roof's projection, which is appropriate for photographed patio furniture and does not imply wall penetration.

## Movement and limitations

Tree crowns, branches, ropes, cable and garden plants do not create large invisible obstacles. Tree collision is restricted to trunks. Nine narrow pool collision strips follow the corrected small circle, replacing the earlier pool's large collision footprint. All four former hammock-bed boxes have been removed, so a person can walk through the visible hammock in either direction. This change does not remove the garage-wall or tree-trunk collision. The fort has post, platform, ladder and slide collision. The belt seat, era-specific toddler seat or wooden tandem swing's seat/upright, picnic table, benches and end-frame feet have separate collision boxes. Only the currently visible swing alternative can collide.

The fort, slide, tire swing, child swing, hammock and cable car are visible memory props in this pass. They are not climbable or rideable. Existing ground-height logic does not support elevated play structures. The car-control integration remains separate from these objects.

The east cable-support tree and cable endpoint deliberately extend outside the parcel, following Jared's correction. The tree's trunk collider is wholly beyond the fence. Its visible bounds are approximately X = 9.18 to 12.19, and the cable/anchor bounds reach X = 10.69. The neighbor tree retains its forced-monochrome ownership tag. A higher-priority `keepColor` tag on the dedicated yellow cable-handhold material survives batching, so only the triangle, grips and yellow trolley pieces are exempt from that treatment; their source color remains unchanged. These are explicit exceptions to the earlier all-within-lot rule. The large hoop deliberately meets the garage's front-center structure through its mounting plates and brackets. Its lowest mounting geometry is at Y = 2.45 m, above the open door portals. The hammock deliberately attaches to the garage wall, and the patio planters can sit under the house eaves. The remaining objects stay inside the lot and clear of wall volumes.

The main west driveway and garage approach remain clear. The utility exterior door and its steps are unchanged and unobstructed. The small toy's base remains at the west driveway edge. Both backboard fronts and rims face +Z toward McKnight Street. Glass fragments and the hanging cable car have no collision boxes.

## Front planting refinement

`site.sapling.height` is now **1.3716 m / 4.5 ft**, exactly two feet above the previous 0.762 m height. Its existing position is unchanged. The sparse oak now has 12 side branches and 72 lobed leaves, and its maximum horizontal crown extent is **0.90 m**. The final bounds are normalized independently in height and width: the total visible tree, including its leaves, is exactly the configured height and touches the lawn at Y = 0.15 m. It remains a young tree.

The closer front photographs, `IMG_0031.jpeg` and `IMG_0033.jpeg`, support a continuous spreading evergreen hedge with overlapping horizontal layers and pointed, upward-sweeping sprays. The former rounded crown clusters have been replaced with **440 irregular sprays of small tapered foliage tufts**, **440 matching detailed needle-like sprays**, and **484 slender woody stems**. Each volumetric spray contains 15 narrow, unevenly overlapping tufts rather than one smooth spear-shaped mass. Independently staggered shoot heights, bearings, lengths and roll angles break up the repeated horizontal tiers seen in the first preview. Shaded inner foliage and muted green tips provide depth without separate ball-shaped plants. These shapes describe the visible foliage; no exact botanical species is asserted.

The existing foundation beds, front walk, grass and **1.60 m doorway approach** remain unchanged. Every shrub vertex stays within those beds, with lower growth near the entrance. The configured **1.25 m maximum height** is a photo-informed estimate that brings the hedge into the lower window area, tapering to approximately **0.95–1.05 m** beside the entrance. It is not a historical measurement. Actual foliage reaches **1.24497 m above the lawn**, and within 1.10 m of the door center it stays below **0.99056 m**. The visible planting bounds are approximately X **−7.6761 to 7.7210**, Z **−0.1000 to 0.6848**, with ground Y = 0.15. Nominal branch-spread parameters still come from `site.shrubs.width = 0.98` and `depth = 0.86`; the overlapping sprays form a connected hedge within the existing beds. The foliage and stems remain instanced in **three draw calls**, with no new shrub collisions.

The oak's existing geometry, instance colors, anchor and era scaling are preserved exactly. Its deterministic generation seed is isolated from the new hedge detail so modifying the hedge cannot silently change the oak silhouette. No large pine trees were added to the family property. The neighborhood module separately interprets the photographed tall pines as part of the eastern neighbor’s yard and keeps them monochrome; exact ownership, heights and positions remain uncertain. See `NEIGHBORHOOD.md`.

The latest geometry and navigation checks cover both eras, including the new child table and alternate playset seats. The unchanged hoop, cable-car, neighbor-tree and red-glass placement corrections are retained. Exact test results and offline rendering limits are reported with the current update.
