# 5706 McKnight interior layout

The entrance follows the views through the front door panes in IMG_0081 and IMG_0097 through IMG_0099. It interprets Jared’s hand-drawn plan, `IMG_3787.jpeg`, while keeping the exterior footprint, front porch, yard, and detached garage in their existing positions. Bathroom fixtures, kitchen/utility equipment, tables and storage are now modeled in separate furnishing modules. Their inventory and the furnished drawing are documented in `docs/INTERIOR_FURNISHINGS.md`; exact styles and finishes remain provisional.

## Shared source and regeneration

The room polygons, partition lines, and clear doorway intervals live in `dist/js/floorplan.js`. Both the interactive interior and `dist/previews/interior-plan.svg` use this source. The drawing also imports `dist/js/site.js` for the measured exterior. Run `node scripts/create_floorplan.mjs` to regenerate the diagram and this document after editing the layout.

The front, kitchen and utility entrances use the same coordinates, orientations and widths as the modeled house. Their clear widths from `site.house.exteriorOpenings` are **1.52 m**, **0.82 m** and **0.90 m**, respectively. The kitchen door faces east into the courtyard; the utility door faces north into the backyard. The family room has a low-sill **2.70 × 1.88 m** courtyard-facing window with three equal sections. The smaller sash to its east now faces the relocated hall closet, within the retained exterior opening. The former inferred utility opening on the west driveway wall is closed.

## Confidence and dimensional approach

The original aerial calibration establishes a common exterior scale. Its working uncertainty is approximately 5%, and canopy-obscured exterior edges remain approximate. The interior sketch provides room relationships and doorway evidence, not measured dimensions. Interior dimensions therefore have additional uncertainty that is not captured by the exterior’s 5% estimate.

Interior partitions are 0.12 m (4.7 in) thick and exterior walls are 0.20 m (7.9 in) thick. These are modeling assumptions. The model’s room polygons generally meet on partition centerlines. The dimensions below describe those room zones; finished clear widths can be up to 0.12 m smaller where two partitions bound a zone. Irregular-room values are bounding extents rather than a claim that the room is rectangular.

The front porch is at the bottom of the drawing, the backyard at the top. Coordinates use meters: east/right is positive X, front/south is positive Z, and Y is height.

## Room dimensions

| Room or zone | Approximate width × depth, m | Approximate width × depth, ft | Interpretation |
|---|---:|---:|---|
| Dining | 3.66 × 4.95 | 12.0 × 16.2 | Matches main kitchen width; short divider |
| Living | 4.54 × 4.95 | 14.9 × 16.2 | Matches family-room width; open passage |
| Kitchen | 4.21 × 5.80 | 13.8 × 19.0 | Bounding extents; main body 3.66 m wide |
| Utility | 4.21 × 1.71 | 13.8 × 5.6 |  |
| Family room | 4.54 × 4.55 | 14.9 × 14.9 |  |
| Entrance hall | 1.86 × 6.45 | 6.1 × 21.2 | Separate from private corridor |
| Private hall | 2.60 × 6.40 | 8.5 × 21.0 | Bounding extents of an irregular zone |
| Child’s room | 5.41 × 3.05 | 17.7 × 10.0 |  |
| Child closet | 2.10 × 0.70 | 6.9 × 2.3 | Storage zone |
| Office closet | 2.11 × 0.70 | 6.9 × 2.3 | Storage zone |
| Office | 4.21 × 3.30 | 13.8 × 10.8 |  |
| Closet | 1.86 × 2.11 | 6.1 × 6.9 | Bounding extents of an irregular zone |
| Master bath | 4.21 × 3.45 | 13.8 × 11.3 | Bounding extents of an irregular zone |
| Master bedroom | 4.72 × 4.62 | 15.5 × 15.2 | Bounding extents of an irregular zone |
| Master closet | 2.01 × 1.92 | 6.6 × 6.3 | Bounding extents of an irregular zone |
| Hall bath | 2.01 × 2.70 | 6.6 × 8.9 |  |
| Hall closet | 1.86 × 0.94 | 6.1 × 3.1 | Storage zone |

## Openings

These widths are the actual clear intervals cut out of the modeled partition walls. Door casings sit outside the clear openings. The double front doors swing inward from a threshold set 0.62 m back from the brick. The hall closet opens inward on left hinges. The child closet starts open, the office and relocated upper closet retain working doors, and the other interior passages are cased openings.

| Connection | Clear width | Treatment |
|---|---:|---|
| Kitchen ↔ Utility | 0.90 m / 3.0 ft | Doorway, swing not assigned |
| Kitchen ↔ Family room | 2.25 m / 7.4 ft | Open passage |
| Dining ↔ Kitchen | 1.10 m / 3.6 ft | Doorway, swing not assigned |
| Entrance hall ↔ Living | 1.94 m / 6.4 ft | Open passage |
| Entrance hall ↔ Family room | 1.16 m / 3.8 ft | Cased passage |
| Entrance hall ↔ Private hall | 1.02 m / 3.3 ft | Cased passage |
| Entrance hall ↔ Hall closet | 0.61 m / 2.0 ft | Left-hinged six-panel door |
| Private hall ↔ Closet | 0.80 m / 2.6 ft | Doorway, swing not assigned |
| Private hall ↔ Office | 0.90 m / 3.0 ft | Doorway, swing not assigned |
| Private hall ↔ Child’s room | 0.90 m / 3.0 ft | Doorway, swing not assigned |
| Child’s room ↔ Child closet | 1.20 m / 3.9 ft | Doorway, swing not assigned |
| Office ↔ Office closet | 1.20 m / 3.9 ft | Doorway, swing not assigned |
| Master bedroom ↔ Master bath | 0.82 m / 2.7 ft | Doorway, swing not assigned |
| Private hall ↔ Master bedroom | 0.86 m / 2.8 ft | Doorway, swing not assigned |
| Master bedroom ↔ Master closet | 0.82 m / 2.7 ft | Doorway, swing not assigned |
| Private hall ↔ Hall bath | 0.82 m / 2.7 ft | Doorway, swing not assigned |
| Outside ↔ Entrance hall | 1.52 m / 5.0 ft | Recessed double doors, opening inward |
| Outside ↔ Kitchen | 0.82 m / 2.7 ft | East-facing glazed door into the courtyard |
| Outside ↔ Utility | 0.90 m / 3.0 ft | North-facing screen door into the backyard |
| Living ↔ Dining | Broad passage around the short wall | Divider aligned with kitchen/family wall |

## Confirmed exterior correction

Jared identified the glass-paneled opening in `IMG_0032.jpeg` as the kitchen door and the screened opening as the utility door. The kitchen exits east through the courtyard return, and the utility exits north through the projecting west wing. Their landings and lower steps follow the same positions and outward normals used by the 3D house. The family room has a large courtyard-facing window rather than an exterior door. Door and window dimensions remain reconstruction estimates; the room assignments follow Jared’s corrections.

## Interpretation of the sketch

- The breakfast-nook photographs and both north-up sketches place the child table in the northeast corner, east of the utility doorway. That internal opening is fitted farther west along the same wall; exterior doors and the room outlines remain fixed. The northwest china hutch and breakfast table use photo-based furniture, with the main table sharing one footprint in both years.
- Room positions and connections follow the sketch; wall lines have been squared inside the existing exterior.
- The living room matches the family-room width, and the dining room matches the main kitchen width. Their shared dividing axis continues south as a short wall, with a broad passage around its tip. The kitchen doorway opens from the dining room. The return length is an estimate pending the new wall photograph.
- Jared confirmed a solid wall beside the television, north of the family-room bookcase. The family/hall partition now meets the courtyard wall, closing the extra 1.40 m northern bypass while retaining the hall doorway and the kitchen opening.
- The entrance ends at the six-panel closet door. A broad cased opening leads left to the living room. The far openings lead left to the family room and right to the bedrooms. The hidden closet depth and interior wall lengths are inferred.
- The parents’ closet door opens from the west side of the bedroom just south of the needlepoint chair. Its exact hinge position and swing into the closet are estimates.
- The west rear bathroom is interpreted as the hall bath; the east bathroom is entered from the master bedroom.
- The two closets between office and child’s room are interpreted as opening into opposite rooms.
- Jared identified the broad empty rear junction as wasted space. The master bedroom now has a southwest entrance bay, the en-suite bathroom extends south and west through the former upper closet, and that closet moves into the western hall pocket. A compact L-shaped hallway still reaches the child room, office, hall bath, master bedroom and relocated closet. The hall bath now opens through its south wall. Exterior windows and the original hall-closet location are preserved.
- Jared confirmed a large family-room window facing the courtyard, with no outside door there.
- Jared identified the left glass-paneled door in IMG_0032 as the kitchen door and the right screened door as the utility door. The kitchen now opens through the west courtyard return and the utility through the projecting wing north wall. The former inferred west driveway opening is closed. Exact positions and dimensions remain estimates.
- The first furnishings follow IMG_9940.jpeg. Exact fixture sizes, bathroom arrangements, and finishes are provisional.
- Jared remembers seeing the blue kitchen counter and cookie jar from the middle of the TV room. The 2.25 m kitchen-family opening retains its north and south jamb positions along the wall while the wall and its cookie counter move west together.
- Jared identifies the kitchen as too large and the family room as too small. Moving their shared wall 0.65 m west transfers about 2.96 square metres to the family room without changing the calibrated exterior or other rooms. The east kitchen appliance bank and west family seating follow that wall. A short north return closes the corner under the west wing, and the 1.10 m dining doorway shifts west by the same amount.

A cased doorway in the right wall of the entrance hall leads to the private hall. The closet is now directly across from the double doors, with the family-room opening close to the left corner. The private corridor reaches the child’s room through a doorway at its south end and the office through a west-facing door. At the north end it turns east through a compact junction to the new master-bedroom entrance bay. The hall bath opens south onto this corridor, and the relocated hall closet opens east into it. These partitions reclaim the former empty junction while preserving continuous access to every room.

The front living and dining rooms have a short dividing wall and a broad opening around its south tip. Their widths match the family room and main kitchen respectively. Kitchen and dining have a conventional doorway; the living room has no direct opening to the kitchen. Kitchen and family connect through a 2.25 m opening. The family/living dividing wall is retained because the sketch depicts a continuous line behind the family-room sofa, while both rooms also have hall access.

The west rear bathroom is read as the shared hall bathroom. The eastern bathroom below the master is read as the en suite because the sketch shows an apparent opening in its north wall into the master. The master’s northwest closet opens into the master. The original closet at the end of the entrance hall stays in place. The separate upper closet now occupies the western pocket beyond its back wall.

The two closets between office and child’s room face opposite directions. The western one opens into the child’s room; the eastern one opens into the office. The former closet between the office and master bath now belongs to the enlarged bath. Its replacement west of the private corridor has an inward-opening door that stays clear of the hall.

## Best details to correct after review

1. Whether the west bathroom was reached from the hall and the east bathroom from the master.
2. Whether the enlarged suite and compact hall match Jared’s intended use of the former empty junction.
3. Whether the wall between family and living was continuous.
4. Whether the child’s room was this wide and shallow, or whether the hall/office boundary should move.
5. Door widths, hinge directions, window placement from inside, and any remembered measurements.

These are targeted review points for the completed first layout, not prerequisites for building it.
