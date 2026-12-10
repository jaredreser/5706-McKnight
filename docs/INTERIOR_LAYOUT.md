# 5706 McKnight: first interior layout

This pass divides the existing measured exterior into rooms, closets, halls, and usable openings. It interprets Jared’s hand-drawn plan, `IMG_3787.jpeg`, while keeping the exterior footprint, front porch, yard, and detached garage in their existing positions. Bathroom fixtures, kitchen/utility equipment, tables and storage are now modeled in separate furnishing modules. Their inventory and the furnished drawing are documented in `docs/INTERIOR_FURNISHINGS.md`; exact styles and finishes remain provisional.

## Shared source and regeneration

The room polygons, partition lines, and clear doorway intervals live in `dist/js/floorplan.js`. Both the interactive interior and `dist/previews/interior-plan.svg` use this source. The drawing also imports `dist/js/site.js` for the measured exterior. Run `node scripts/create_floorplan.mjs` to regenerate the diagram and this document after editing the layout.

The front entrance and utility exterior door use shared dimensions from `site.house.exteriorOpenings`: 1.38 m and 0.90 m wide respectively. The family room has a 2.60 m wide by 1.40 m high window in the former inferred courtyard-door position. Jared confirmed the family window and utility outside access; the utility door is provisionally placed on its driveway-facing west wall.

## Confidence and dimensional approach

The original aerial calibration establishes a common exterior scale. Its working uncertainty is approximately 5%, and canopy-obscured exterior edges remain approximate. The interior sketch provides room relationships and doorway evidence, not measured dimensions. Interior dimensions therefore have additional uncertainty that is not captured by the exterior’s 5% estimate.

Interior partitions are 0.12 m (4.7 in) thick and exterior walls are 0.20 m (7.9 in) thick. These are modeling assumptions. The model’s room polygons generally meet on partition centerlines. The dimensions below describe those room zones; finished clear widths can be up to 0.12 m smaller where two partitions bound a zone. Irregular-room values are bounding extents rather than a claim that the room is rectangular.

The front porch is at the bottom of the drawing, the backyard at the top. Coordinates use meters: east/right is positive X, front/south is positive Z, and Y is height.

## Room dimensions

| Room or zone | Approximate width × depth, m | Approximate width × depth, ft | Interpretation |
|---|---:|---:|---|
| Dining | 4.31 × 4.95 | 14.1 × 16.2 | Open to living |
| Living | 3.89 × 4.95 | 12.8 × 16.2 | Open to dining |
| Kitchen | 4.31 × 5.80 | 14.1 × 19.0 | Bounding extents of an irregular zone |
| Utility | 4.21 × 1.71 | 13.8 × 5.6 |  |
| Family room | 3.89 × 4.55 | 12.8 × 14.9 |  |
| Entrance hall | 1.86 × 5.30 | 6.1 × 17.4 | Separate from private corridor |
| Private hall | 4.46 × 7.45 | 14.6 × 24.4 | Bounding extents of an irregular zone |
| Child’s room | 5.41 × 3.05 | 17.7 × 10.0 |  |
| Child closet | 2.10 × 0.70 | 6.9 × 2.3 | Storage zone |
| Office closet | 2.11 × 0.70 | 6.9 × 2.3 | Storage zone |
| Office | 4.21 × 3.30 | 13.8 × 10.8 |  |
| Closet | 2.81 × 1.30 | 9.2 × 4.3 | Storage zone |
| Master bath | 2.81 × 2.15 | 9.2 × 7.1 |  |
| Master bedroom | 3.86 × 3.57 | 12.7 × 11.7 |  |
| Master closet | 2.01 × 1.92 | 6.6 × 6.3 | Storage zone |
| Hall bath | 2.01 × 2.70 | 6.6 × 8.9 |  |
| Linen closet | 2.01 × 0.70 | 6.6 × 2.3 | Storage zone |

## Openings

These widths are the actual clear intervals cut out of the modeled partition walls. Door casings sit outside the clear openings. Door swing directions are intentionally left unassigned because the sketch does not establish them consistently.

| Connection | Clear width | Treatment |
|---|---:|---|
| Kitchen ↔ Utility | 0.90 m / 3.0 ft | Doorway, swing not assigned |
| Kitchen ↔ Family room | 1.75 m / 5.7 ft | Open passage |
| Dining ↔ Kitchen | 1.10 m / 3.6 ft | Doorway, swing not assigned |
| Entrance hall ↔ Living | 1.50 m / 4.9 ft | Open passage |
| Family room ↔ Private hall | 1.02 m / 3.3 ft | Doorway, swing not assigned |
| Private hall ↔ Office | 0.90 m / 3.0 ft | Doorway, swing not assigned |
| Private hall ↔ Child’s room | 0.90 m / 3.0 ft | Doorway, swing not assigned |
| Child’s room ↔ Child closet | 1.20 m / 3.9 ft | Doorway, swing not assigned |
| Office ↔ Office closet | 1.20 m / 3.9 ft | Doorway, swing not assigned |
| Private hall ↔ Closet | 0.80 m / 2.6 ft | Doorway, swing not assigned |
| Private hall ↔ Master bedroom | 0.86 m / 2.8 ft | Doorway, swing not assigned |
| Master bedroom ↔ Master bath | 0.82 m / 2.7 ft | Doorway, swing not assigned |
| Master bedroom ↔ Master closet | 0.82 m / 2.7 ft | Doorway, swing not assigned |
| Private hall ↔ Hall bath | 0.80 m / 2.6 ft | Doorway, swing not assigned |
| Private hall ↔ Linen closet | 0.90 m / 3.0 ft | Doorway, swing not assigned |
| Outside ↔ Entrance hall | 1.38 m / 4.5 ft | Paired front entrance |
| Outside ↔ Utility | 0.90 m / 3.0 ft | Exterior door confirmed; driveway-facing placement provisional |
| Living ↔ Dining | Broad open zone | No full dividing wall |
| Entrance hall ↔ Private hall | Open junction | No door leaf |

## Confirmed exterior correction

Jared clarified that the family room had no outside door. Its courtyard wall now contains a large window instead. Outside access is through the utility room; the model places that door toward the driveway with a small landing and step. The exact utility wall and window/door sizes remain adjustable pending a photograph or a more specific recollection.

## Interpretation of the sketch

- Room positions and connections follow the sketch; wall lines have been squared inside the existing exterior.
- The front living and dining spaces are open to each other; the family room has a dividing wall and a separate hall entry.
- Jared confirmed a solid wall beside the television and linen closet, north of the family-room bookcase. The family/hall partition now meets the courtyard wall, closing the extra 1.40 m northern bypass while retaining the 1.02 m hall doorway and the kitchen opening.
- The entry hall and private corridor remain distinct. A wider junction accommodates the fixed rear wing.
- The west rear bathroom is interpreted as the hall bath; the east bathroom is entered from the master bedroom.
- The two closets between office and child’s room are interpreted as opening into opposite rooms.
- The doorway into the closet above the office is inferred from circulation needs.
- Jared confirmed a large family-room window facing the courtyard, with no outside door there.
- The utility room has an exterior door. Its driveway-facing wall and precise position are provisional.
- The first furnishings follow IMG_9940.jpeg. Exact fixture sizes, bathroom arrangements, and finishes are provisional.

The entrance hall and private hall are adjacent spaces separated by a wall near the front rooms. The narrower private corridor reaches the child’s room through a doorway at its south end, the office through a west-facing door, and the rear rooms through a wider junction. The rear corridor shifts east to fit between the two bathroom zones inside the fixed rear wing. That shift regularizes the sketch’s proportions and is a first-pass assumption.

The front living and dining rooms share an open area. Kitchen and dining have a conventional doorway. Kitchen and family connect through a 1.75 m opening. The family/living dividing wall is retained because the sketch depicts a continuous line behind the family-room sofa, while both rooms also have hall access.

The west rear bathroom is read as the shared hall bathroom. The eastern bathroom below the master is read as the en suite because the sketch shows an apparent opening in its north wall into the master. The master’s northwest closet opens into the master. The small closet south of the hall bath opens into the circulation junction.

The two closets between office and child’s room face opposite directions. The western one opens into the child’s room; the eastern one opens into the office. The larger closet between the office and master bath receives a west-facing hall door because the sketch does not make an access point legible.

## Best details to correct after review

1. Whether the west bathroom was reached from the hall and the east bathroom from the master.
2. Whether the larger closet above the office opened from the hall, the office, or another room.
3. Whether the wall between family and living was continuous.
4. Whether the child’s room was this wide and shallow, or whether the hall/office boundary should move.
5. Door widths, hinge directions, window placement from inside, and any remembered measurements.

These are targeted review points for the completed first layout, not prerequisites for building it.
