# Kitchen and family-room proportions, v29

Jared's latest recollection identifies an oversized kitchen and an undersized television room. The shared partition now moves **0.65 m west**, from X **−3.40 m to −4.05 m**. This is a chosen reconstruction adjustment, approximately 2.13 feet, guided by the remembered proportions. It is not presented as a surveyed dimension of the original house.

## Area transfer

The shared depth is **4.548565 m**, so the move transfers approximately **2.956567 m²** from the kitchen zone to the family-room zone.

| Room-zone polygon | V28 area | V29 area | Change |
| --- | --- | --- | --- |
| Family room | 17.694 m² | 20.650 m² | +2.957 m² |
| Kitchen | 24.880 m² | 21.923 m² | −2.957 m² |
| Combined | 42.574 m² | 42.574 m² | None |

The family room grows from **3.89 m to 4.54 m wide** while retaining its depth and height. The kitchen's main portion narrows from approximately **4.311 m to 3.661 m**. Its wider rear extension, containing the utility and courtyard approaches, remains. These are modeled room-zone areas, which use partition boundaries; they are not claims of measured finished floor area or the original home's square footage.

## The existing roof-overhang deduction

The [aerial reference measurements](REFERENCE_MEASUREMENTS.md) identify the traced outline as the **roof eave outline**. The model already places the exterior walls **0.34 m inward** from the applicable side and rear roof edges, then allows **0.20 m for exterior wall thickness** when locating the interior floor edges. For example, the approximately 16.547 m traced roof width becomes approximately 15.467 m between the modeled interior side faces. At the front, the existing 1.60 m porch recess and wall thickness determine the room edge.

These allowances are construction estimates rather than recovered historical measurements. V29 preserves them and the roof, exterior walls and overall house scale. The kitchen/family change reallocates existing interior space.

## Dependent geometry and furnishings

The configuration is centralized in `floorPlan.kitchenFamilyLayout` in [floorplan.js](../dist/js/floorplan.js).

- **Shared passage:** its clear width remains 2.25 m, with jambs at Z −11.125 and −8.875 m. The opening, trim and collision geometry follow the new X coordinate.
- **North return:** a short solid partition joins the moved divider to the existing west-wing junction. Its center is Z −11.358565 m, with its south face at the established family-room north boundary. It spans X −4.05 to −3.499641 m, closing the newly exposed edge into the rear kitchen extension. The original exterior wall and window remain.
- **Dining doorway:** its center moves west from X −4.31 to −4.96 m while retaining its 1.10 m clear width. The kitchen/dining and family/living wall segments meet at the revised divider. The front living and dining room zones retain their existing boundaries.
- **Kitchen appliance bank:** the pantry, wall oven, refrigerator and cookie counter move west by 0.65 m. Their tiles, jar, hardware and colliders move with their supports. Their dimensions remain intact. The west work run, breakfast table and chairs, buffet, counter stools, pottery and snack packages stay at their existing positions.
- **Kids table:** the table, child stool, silver cup, food bowl and spoon move west by 0.25 m. This preserves the turn into the rear kitchen extension without changing their dimensions or relative positions.
- **TV-room furniture:** the west seating group, sofa and snack table move west by 0.65 m, retaining their spacing and supported details. The east chair, bookcase and television retain their positions. The rug and drawings follow the revised arrangement. All three small tables remain walk-through.

## Validation

The [current TV-room audit](ROOM_SCALE_REVIEW.md) passes **15 focused groups** against the [v28 baseline](reference/tv-room-layout-v28.json), including the approved westward translations, expanded walkable floor, unchanged furniture dimensions, support relationships, hall-to-kitchen circulation and views of the blue counter and cookie jar in both years. The complete v29 verification also passes **37 geometry groups**, **10 era groups**, and **39 application groups for each of desktop and touch inputs**.

Focused kitchen checks confirm that the moved items remain inside the kitchen polygon, introduce no new overlaps, and preserve every furniture dimension. The actual **0.44 m visitor** reaches the dining room, utility room, both rear entrances and all eight appliance fronts. The **0.70 m probe** reaches the kitchen, dining room, courtyard kitchen door and utility threshold after the kids-table adjustment.

The 0.70 m probe cannot pass the existing dryer/sewing-table corner to the utility room's exterior door. The baseline has the same limitation; the actual visitor passes both before and after this change. The utility furnishings are therefore retained.

The model's original exterior calibration and uncertain interior measurements remain distinct from the current verification. Collision checks validate navigation through the reconstruction; they cannot establish the historical dimensions of the rooms. Offline scene renders are used for visual review because the available cloud browser previously reported disabled WebGL.
