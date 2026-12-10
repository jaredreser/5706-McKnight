# Backyard memories

This pass interprets the outdoor objects named in Jared's childhood layout drawing. It does not change the aerial-derived house, garage, driveway, street, sidewalk, berm, parcel or front planting. The front oak remains **0.762 m** tall. No palm has been added.

All coordinates below are in metres in the existing model: +X east, +Z toward the street, ground Y = 0.15. Sizes, construction details and exact placements of these memory objects remain provisional until supported by photographs or measurements.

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
| Cable-car tree | 7.35, -25.35 | Second backyard tree on the east side. Crown stays within the lot. |
| Cable car | Between the two backyard trees | Fine suspended cable, trolley wheel, hanging rope, handhold and a small wooden seat. Static interpretation, without transport physics. |
| Corner garden | 7.80, -28.40 | Triangular soil bed in the northeast corner, low timber edging and seven young vegetable plants. |
| Patio table | -0.80, -13.65 | Round 1.22 m table with cream metal legs and slatted top, within the courtyard between the house wings. |
| Four patio chairs | Around the patio table | Matching tubular frames and sage/cream straps. The round table is explicit in the drawing; chair count, style and finishes are inferred. |
| Large basketball hoop | -11.80, -20.25 | Full-size-height 3.05 m rim on a narrow pole at the west apron edge. Pale backboard, painted target, red rim and rope net. |
| Small basketball hoop | -11.80, -17.75 | 1.55 m high rim at the west driveway edge. The two different hoop sizes follow the drawing. |
| Loose basketball | -11.52, -18.65 | Small visual detail between the hoops. |

## Integration

`buildBackyardMemories(THREE, site)` is exported by `dist/js/backyard-memories.js` and returns:

- `group`: batched, original procedural Three.js geometry.
- `items`: 17 documented memory objects. `geometryBounds` and `metadata.bounds` contain their full world-space extents. `footprint` and `metadata.footprint` are the world-axis rectangle enclosing all geometry, including branches, slide and hanging equipment. `nominalFootprint` preserves the initial construction rectangle. These visual footprints are not collision volumes.
- `colliders`: 29 bounding boxes covering solid trunks, pool, furniture and structural parts. They use the existing `minX`, `maxX`, `minZ`, `maxZ`, `minY`, `maxY`, `enabled` contract and include `type: 'backyard'`, an `itemId`, and `roomId: 'backyard'`.
- `notes`: source and uncertainty descriptions suitable for project documentation.

The module uses the existing furnishing kit to batch static geometry by material. It does not import photo textures or redistribute the source image. It is separate from interior room-fit validation because backyard objects do not belong to interior rooms.

## Movement and limitations

Tree crowns, branches, ropes, cable and garden plants do not create large invisible obstacles. Tree collision is restricted to trunks. The pool is represented by overlapping central and edge collision strips so walkers and vehicles stay out of the water without a single large rectangular corner barrier. The fort has post, platform, ladder and slide collision. Swing seats and the end-frame feet have narrow independent collision boxes.

The fort, slide, tire swing, hammock and cable car are visible memory props in this pass. They are not climbable or rideable. Existing ground-height logic does not support elevated play structures. The car-control integration remains separate from these objects.

All geometry stays inside the parcel and avoids the roof footprints of the house and garage. The main west driveway and garage approach remain clear. The utility exterior door and its steps are unchanged and unobstructed. Hoop poles sit outside the paving at its west edge; their high rims project slightly over the apron.

Node construction checks found 17 objects, 29 colliders, 25 material batches and 33,641 triangles, with finite positions throughout. Fixed-building clearance and driveway-route checks were performed before integration. The parent application remains responsible for end-to-end visual and control verification.
