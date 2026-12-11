# Television-room scale and photograph review

## V25: the missing green chair and a more open middle

Jared remembers a large couch, three chairs, two side tables, the television and the bookcase, with open floor for playing. `IMG_0040.jpeg` and `IMG_0041.jpeg` identify the missing green upholstered chair, its chevron afghan, the dark six-sided lamp table and brass lamp, and the smaller stand with a cream corded telephone. In the photographs the green chair is flanked by the two tables. Their relationship is clearer than their exact position within the whole room.

The reconstruction previously contained only the two striped wooden chairs. The new arrangement adds the green chair and both side tables while keeping the small honey-colored snack table already established by `IMG_9960.jpeg`. Thus there are two side tables plus the existing table in front of the couch. The bookcase stays on the east wall and the television stays under the north courtyard window, following the sketch.

## What the current dimensions establish

The family-room polygon measures **3.89 × 4.549 m**, or **17.694 m²**. The thin finished wall skins leave approximately **3.76 × 4.47 m** of interior floor. The ceiling is **2.355 m above the floor**. These are measurements of the model, not recovered dimensions of the original room. The exterior calibration carries an estimated five-percent uncertainty, and interior partition positions remain interpretations of the hand-drawn plan.

The existing **2.08 × 0.86 m sofa**, **0.696 × 0.744 m striped chairs** and **0.70 × 0.55 m snack table** do not provide evidence for shrinking every object. The striped chairs had already been reduced in the earlier scale correction. The new photographs support a broader padded green chair rather than another large striped chair. Its modeled **0.79 × 0.86 × 1.04 m** envelope, the **0.88 × 0.76 × 0.59 m** six-sided table and the small **0.43 × 0.40 m** phone-table footprint are photo-informed estimates.

The important change is how the furniture uses the perimeter. Squaring the east striped chair to its wall replaces its roughly one-metre diagonal collision envelope with its much shallower side-facing footprint. Moving the snack table toward the sofa creates a more useful continuous area in the middle.

## Implemented arrangement

Positions are model X/Z coordinates in metres. North is negative Z.

| Object | Center X, Z | Placement |
| --- | --- | --- |
| Blue sofa | −1.35, −7.32 | Same size, still against the south wall and facing north |
| Six-sided lamp table | −2.87, −7.25 | Southwest corner beside the sofa and green chair |
| Green chair | −2.87, −8.25 | Against the west wall, facing east |
| Small telephone table | −3.05, −8.95 | Immediately north of the green chair |
| East striped chair | 0.00, −9.00 | Squared to the east wall, facing west |
| Honey-colored snack table | −1.50, −8.30 | Closer to the sofa; its size and tabletop details retained |
| Northwest striped chair | −2.78, −10.8686 | Existing position retained |
| Oak book cabinet | 0.20, −10.05 | Existing east-wall position retained |
| Console television | −1.45, −10.92 | Existing position retained |

The sofa's accessories and the snack-table objects move with their supports. Neither room boundaries nor the kitchen opening, hall doorway or courtyard window move.

## Open floor and circulation

The comparison uses the actual assembled furniture collision envelopes before and after v25, in both 1982 and 1986. It measures continuous empty rectangles inside the finished room, rather than treating all unoccupied floor as one useful area.

| Measure | Previous arrangement | Verified v25 arrangement |
| --- | --- | --- |
| Largest empty rectangle with each side at least 1.2 m | 2.742 × 1.582 m, 4.34 m² | 2.463 × 1.852 m, 4.56 m² |
| Largest empty rectangle at least 1.7 m wide and 1.6 m deep | 1.841 × 1.720 m, 3.17 m² | 2.463 × 1.852 m, 4.56 m² |
| Combined solid furnishing collision footprints | 4.75 m² | 5.80 m² |
| Hall-to-kitchen path for the 0.44 m visitor diameter | Clear | Clear |
| Hall-to-kitchen path for a 0.70 m clearance probe | Clear | Clear |

Adding furniture reduces raw empty floor, but the more balanced central rectangle gains approximately **44 percent** in area under the stated 1.7 × 1.6 m criterion. The unrestricted comparison is a smaller gain of about **5 percent**. These are different comparisons of the same layout, not separate additions to its area.

The v25 maximum rectangle spans **X −2.835 to −0.372** and **Z −10.496565 to −8.645**. A conservative inset rectangle of **2.10 × 1.79 m** spans **X −2.55 to −0.45** and **Z −10.45 to −8.66**. The old angled chair and snack table intruded into that inset rectangle; the verified layout leaves it clear.

The sofa leaves approximately **0.74 m** to the east finished wall, and the snack table leaves **0.778 m** to the squared east chair. The **0.275 m** gap between the sofa and snack table is a seating reach space, not a walking route. Visitors approach from the table's sides. The open central floor also carries circulation; it is not an isolated play area with a separate corridor around every edge.

## Why the walls stay in place for this pass

The room boundaries are provisional, so a wall change would be legitimate if the evidence or clearances required it. Here, the remembered furniture can fit at plausible sizes while preserving a broad central floor and a 0.70 m circulation probe. The new pictures do not establish a room boundary or a measured wall distance that calls for enlargement.

Moving the south partition by 0.50 m would add about **1.95 m²** to the family room, taken from the front living room, and introduce a different relationship to the adjacent dining partition. Moving the west partition would take space from the kitchen and affect its fitted furnishings. Neither change is needed to obtain the verified clearances. This decision does not turn the existing room dimensions into historical fact; a future known measurement or wider view can still justify revising them.

## Camera and verification limits

The earlier camera correction remains: walking eye height is **1.50 m**, with a preferred **60-degree vertical field of view**. Narrow screens use a horizontal target with an 82-degree vertical cap. Orbit and vehicle views retain their separate lens. V25 does not use another lens change or a global scale change to make the room appear larger.

The integrated audit passes **13 focused checks**, using actual assembled interior and furniture colliders in both years. Each year has **35 family-room item records and nine solid furnishings**, including exactly three chairs and three tables. The solid furnishing envelopes do not overlap. The real models reproduce the clear rectangles above, retain the room polygon and ceiling height, preserve the established furniture sizes, and move the panda and existing tabletop details with their supports.

The route search uses a **1 cm grid** from the hall at **(0.90, −7.60)** to the kitchen at **(−3.90, −10.25)**. Both the **0.22 m avatar radius** and a **0.35 m clearance radius** reach the destination in each year. This audit establishes model space, support placement and collision clearance. It does not establish measured historical accuracy, live GPU performance or a subjective impression of spaciousness; the application controller and rendered views provide separate checks.

## Reproduce the clearance comparison

Run from the repository root:

```sh
node scripts/verify_tv_room_layout.mjs --baseline docs/reference/tv-room-layout-v24.json --verify
```

The [captured v24 baseline](reference/tv-room-layout-v24.json) is preserved byte-for-byte from the original actual-model audit. The script builds the current model and checks both eras against it. Add `--output /tmp/mcknight-tv-room-layout.json` to save the report, or `--repo PATH` to target another checkout. The comparison does not mutate model sources.
