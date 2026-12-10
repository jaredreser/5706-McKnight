# Backyard memories

This pass interprets the outdoor objects named in Jared's childhood layout drawing. It does not change the aerial-derived house, garage, driveway, street, sidewalk, berm, parcel or front planting. The front oak remains **0.762 m** tall. No palm has been added.

All coordinates below are in metres in the existing model: +X east, +Z toward the street, ground Y = 0.15. Jared's later corrections confirm the hoops' orientation and mounting, the cable car's yellow triangular handle and lack of a seat, the east tree's position beyond the fence, and the red glass behind the garage. Their exact sizes, construction details and offsets remain provisional until supported by photographs or measurements.

## Objects and placement

| Object | Position / construction anchor X, Z | Interpretation |
| --- | --- | --- |
| Round pool | 1.55, -26.35 | 3.0 m nominal diameter, 0.44 m sidewall, blue liner, shallow water, pale rim and vertical wall seams. The drawing establishes a pool, not its size or type. |
| Tire-swing tree | -0.80, -19.65 | Backyard tree with a spreading crown and a horizontal support branch. This is separate from the small front oak. |
| Tire swing | 0.76, -19.53 | Vertical rubber tire with tread, sidewalls, rope and a binding at the support branch. |
| Hammock | -2.13, -18.62 | Sage-striped canvas with a sagging fabric surface, wooden spreaders and suspension cords, between the tree and an inferred timber post. |
| Wooden fort | 6.00, -20.70 | Approximately 2.0 m square platform at 1.30 m height. Timber posts, plank deck, open railing, light slatted canopy and wooden ladder. Rotated 0.55 radians to match the diagonal relationship in the drawing. |
| Fort slide | Attached to fort's north opening | Galvanized slide with raised sides, top handles and low support. Extends northwest without entering the pool area. |
| Fort swings | Attached to the west side of the fort | Two wooden seats suspended by ropes, timber crossbeam and an A-frame end support extending southwest. |
| Cable-car tree | 10.55, -25.35 | Trunk stands in the east neighbor's yard, 1.31 m beyond the fence at X = 9.24. Its crown partly overhangs the fence. Only the trunk blocks movement. |
| Cable car | Between the tire-swing tree and the neighbor's tree | Fine suspended cable, flanged trolley wheel, yellow hanging triangle and two yellow hand grips. There is no seat. The trolley position is sampled directly from the cable curve, and the line terminates at the relocated tree. Static interpretation, without transport physics. |
| Corner garden | 7.80, -28.40 | Triangular soil bed in the northeast corner, low timber edging and seven young vegetable plants. |
| Patio table | -0.80, -13.65 | Round 1.22 m table with cream metal legs and slatted top, within the courtyard between the house wings. |
| Four patio chairs | Around the patio table | Matching tubular frames and sage/cream straps. The round table is explicit in the drawing; chair count, style and finishes are inferred. |
| Large basketball hoop | -7.8475, -21.0356 | Backboard fixed to the front-center garage pier/header with brackets. Its target and red rim face south toward the street. Provisional rim height is 3.05 m above yard ground; the board and brackets clear the raised doors and both open bays. There is no freestanding pole. |
| Small basketball hoop | -11.80, -17.75 | Little toy hoop with a low blue plastic base, red plastic upright and rim, pale 0.48 m backboard, and a 0.92 m rim height above ground. Faces south toward the street. Colors and dimensions are provisional. |
| Loose basketball | -11.52, -18.65 | Small visual detail between the hoops. |
| Broken red glass | -7.8475, -29.0828 | Thirty-four small angular translucent red shards scattered in the narrow strip north of the garage. Geometry stays between the garage and rear fence. The pieces are decorative and do not obstruct movement. |

## Integration

`buildBackyardMemories(THREE, site)` is exported by `dist/js/backyard-memories.js` and returns:

- `group`: batched, original procedural Three.js geometry.
- `items`: 18 documented memory objects. `geometryBounds` and `metadata.bounds` contain their full world-space extents. `footprint` and `metadata.footprint` are the world-axis rectangle enclosing all geometry, including branches, slide and hanging equipment. `nominalFootprint` preserves the initial construction rectangle. These visual footprints are not collision volumes. Confirmed corrections carry `confirmedPlacement` and an explicit `spatialScope`, also copied to metadata.
- `colliders`: 30 bounding boxes covering solid trunks, pool, furniture and structural parts. They use the existing `minX`, `maxX`, `minZ`, `maxZ`, `minY`, `maxY`, `enabled` contract and include `type: 'backyard'`, an `itemId`, and `roomId: 'backyard'`. The toy has a narrow base and post; the garage-mounted backboard only blocks its actual elevated board volume.
- `notes`: source and uncertainty descriptions suitable for project documentation.

The module uses the existing furnishing kit to batch static geometry by material. It does not import photo textures or redistribute the source image. It is separate from interior room-fit validation because backyard objects do not belong to interior rooms.

## Movement and limitations

Tree crowns, branches, ropes, cable and garden plants do not create large invisible obstacles. Tree collision is restricted to trunks. The pool is represented by overlapping central and edge collision strips so walkers and vehicles stay out of the water without a single large rectangular corner barrier. The fort has post, platform, ladder and slide collision. Swing seats and the end-frame feet have narrow independent collision boxes.

The fort, slide, tire swing, hammock and cable car are visible memory props in this pass. They are not climbable or rideable. Existing ground-height logic does not support elevated play structures. The car-control integration remains separate from these objects.

The east cable-support tree and cable endpoint deliberately extend outside the parcel, following Jared's correction. The tree's trunk collider is wholly beyond the fence. Its visible bounds are approximately X = 9.18 to 12.19, and the cable/anchor bounds reach X = 10.69. These are explicit exceptions to the earlier all-within-lot rule. The large hoop deliberately meets the garage's front-center structure through its mounting plates and brackets. Its lowest mounting geometry is at Y = 2.45 m, above the open door portals. The other objects remain inside the lot and clear of the buildings.

The main west driveway and garage approach remain clear. The utility exterior door and its steps are unchanged and unobstructed. The small toy's base remains at the west driveway edge. Both backboard fronts and rims face +Z toward McKnight Street. Glass fragments and the hanging cable car have no collision boxes.

Node construction checks found 18 objects, 30 colliders, 31 material batches and 37,561 triangles, with finite positions throughout. Actual Three.js ray probes hit both backboard faces from the street side and both rims above their southward projections. The red-glass bounds stay north of the garage and south of the rear fence, and the east support trunk stands entirely beyond the east fence. The parent application remains responsible for end-to-end navigation, visual and control verification.
