# Photographed TV-room furniture and rug

`dist/js/tv-room-furniture.js` builds the family-room sofa, two striped wooden armchairs, small snack table, rug and photographed accessories. It exports `buildTVRoomFurniture(THREE, site, plan, assets = {})`, returning the furnishing kit's group, item records, colliders and notes. `dist/js/tv-room-corner.js` supplies the third, green upholstered chair and its two side tables, following `IMG_0040.jpeg` and `IMG_0041.jpeg`. The shared `dist/js/tv-room-layout.js` coordinates the furniture anchors. `dist/js/tables-storage.js` builds the photographed oak book cabinet using the existing `family-bookshelf` ID. The television remains in `remembered-interior.js`.

## Photographic references

| Photograph | Details carried into the model |
| --- | --- |
| `IMG_9947.jpeg` | Dusty teal-blue sofa fabric, fine vertical channels, small woven grain and separate back cushions. |
| `IMG_9946.jpeg` | Piped sofa seat cushions, low fabric skirt, blue upholstery and the dark fish-pattern throw pillow. |
| `IMG_9944.jpeg` | Tall chair back with ivory, muted blue-gray and dusty rose stripes; exposed curved wood arms, frame and legs; visible geometric rug border. |
| `IMG_9960.jpeg` | Curved crest of the striped wooden chair, plain blue throw cushion, small honey-colored rectangular table, glass snack bowl, tiny toy horses and a remote on the sofa arm. |
| `IMG_0027.jpeg` | Large cream/tan rug with a thin brown angular outline and elongated dark arrow/diamond motifs; warm oak cabinet with two lower doors, small brass-colored knobs, shaped apron and books above; the striped chair beside it. |
| `IMG_0040.jpeg` | Dark six-sided wood table with a substantial brass lamp and cream shade; the padded green chair beside it, with a salmon, olive and cream chevron afghan over the back. |
| `IMG_0041.jpeg` | Green chair flanked by the dark table and a much smaller telephone table; cream wired telephone with a curled cord and a small pale glass lamp. |

The photographs establish visible forms and material relationships, not measured dimensions of the original house. Furniture sizes, hidden construction, rug portions obscured by people, and exact placements remain estimates fitted to the existing room shell. Colors are interpreted across photographic lighting and print tones. These room furnishings appear in both 1982 and 1986; the photographs do not establish each object's installation date.

## Dimensions and placement

Dimensions are metres. Position is the furniture footprint center in the application's X/Z coordinates; positive Z points toward the porch. The room floor is at `plan.floorY`.

| Object or existing ID | Width × depth × height | Center X, Z | Facing and placement |
| --- | --- | --- | --- |
| `family-sofa` | 2.08 × 0.86 × 0.98 | −1.35, −7.32 | South wall, yaw π, facing north toward the television; shifted 0.24 m east without resizing. |
| `family-armchair-west` | 0.6956 × 0.744 × 1.071 | −2.78, −10.8686 | North-wall chair, facing south, with the plain blue cushion. |
| `family-armchair-east` | 0.6956 × 0.744 × 1.071 | 0.00, −9.00 | Squared to the east wall, yaw −π/2, facing west into the room. |
| `family-end-table` | 0.70 × 0.55 × 0.51 | −1.50, −8.30 | Same small rectangular snack table, moved closer to the sofa. |
| `family-green-padded-chair` | 0.79 × 0.86 × 1.04 | −2.87, −8.25 | West wall, yaw π/2, facing east; the third chair. |
| `family-corner-hex-table` | 0.88 × 0.76 × 0.59 | −2.87, −7.25 | Southwest corner between the sofa end and green chair. |
| `family-telephone-table` | 0.43 × 0.40 × 0.55 | −3.05, −8.95 | Immediately north of the green chair; dimensions remain estimates. |
| `family-bookshelf` | 1.02 × 0.40 × 1.57 | +0.20, −10.05 | Oak two-door base with books above, facing west; existing bookcase ID and east wall retained. |
| `family-geometric-rug` | 3.12 × 3.50 × 0.009 | −1.46, −9.02 | Large cream-and-brown rug beneath the seating area; nonblocking. |

The sofa, striped chairs and snack table keep their established dimensions. The chairs' estimated seat tops remain about **0.440 m above the floor**. V25 changes their arrangement rather than globally shrinking the furniture. The two new side tables are additional to the photographed small table in front of the couch.

The east chair's former diagonal collision envelope was approximately **1.003 × 0.989 m**. Squaring it to the wall gives a world-aligned **0.744 × 0.696 m** envelope, leaving **0.778 m** between that chair and the snack table. The book cabinet and northwest chair stay where they were. The hall and kitchen openings do not move.

The verified v25 arrangement provides a continuous clear rectangle **2.463 × 1.852 m**, with a conservative **2.10 × 1.79 m** inset. Under a minimum useful rectangle criterion of 1.7 m wide by 1.6 m deep, the clear area increases from **3.17 m² to 4.56 m²**. Both the ordinary **0.44 m visitor diameter** and a **0.70 m clearance probe** pass from the hall to the kitchen in the integrated actual-model collider audit, in both years. The **0.275 m** sofa-to-snack-table gap is for seated reach, with walking access from the sides. See `ROOM_SCALE_REVIEW.md` for the exact coordinates, the less-restrictive rectangle comparison, and the distinction between clear play floor and circulation.

The room polygon remains approximately **3.89 × 4.55 m**, with about **3.76 × 4.47 m** inside the thin finished wall skins. These are reconstruction dimensions. The aerial constrains the exterior scale, while interior partitions remain provisional. The new photographs establish a missing chair and two adjacent tables; they do not provide a measured room width or depth. No wall movement is required to obtain the verified arrangement's clear floor and circulation.

Actual world-space mesh bounds are recorded separately from declared furniture envelopes. The sofa, chairs, table and cabinet have colliders; the rug, bowls, panda and tiny toys are nonblocking details.

## Materials and modeled detail

The sofa uses three separate soft seat cushions and three separate back cushions, continuous sewn piping, rounded arms and a fabric skirt reaching close to the floor. Its procedural upholstery uses a 0.216 m texture tile with twelve subtle channels, corresponding to an estimated 18 mm spacing. Finer crossing threads and a restrained bump map provide weave without turning the upholstery into broad decorative stripes. Physical UV coordinates preserve the fabric scale across the backs, seats, arms and skirt. The skirt has small modeled folds and outward-facing surfaces.

The chairs use a contoured striped back within a curved wooden frame, arched wooden crest, exposed sweeping arms, shaped front legs, rear supports and piped seat cushions. Their approximately 12 cm stripe repeat combines broad muted blue-gray bands, warm ivory spaces and narrow dusty rose accents. The plain blue cushion belongs to the north-wall chair. The material and frame design follow the photographs; no exact furniture maker or model is assigned.

The existing snack table has a softly rounded honey-wood top, aprons and four rounded square legs. Its glass bowl contains modeled popcorn; a second decorated white bowl, three tiny horses and three painted figures follow the visible table details. A small remote rests on the sofa arm, and the plush panda sits opposite the fish pillow. The accessories retain their positions relative to their supports and move with the sofa or snack table. They create no extra walking obstacles. See `TV_KITCHEN_PHOTO_DETAILS.md` for these details.

## Green-chair seating group from the new photographs

The green chair has padded rounded arms and a tall upholstered back, distinct from the exposed wooden frames of the two striped chairs. A chevron afghan crosses its upper back, with repeating muted salmon, olive green and cream zigzags. The dark wood table is six-sided, with a broad top and substantial edge. Its brass urn lamp has a rounded metal body and a pale tapered shade, modeled 0.565 m above the table. The table also carries the visible small lidded vessel, patterned dish, branching ornament, dried bouquet with a blue ribbon and a coaster. The smaller telephone table is a separate, lighter stand with the cream telephone and its curled cord, a small pale glass reading lamp and a stemmed glass. These tabletop and textile details are nonblocking.

These features come from `IMG_0040` and `IMG_0041`. Their exact dimensions, hidden construction, lamp sizes and placement within the room are estimates. The photographs establish the sequence of table, green chair and small phone table, but do not locate an unseen wall corner. The selected west-wall arrangement preserves the sketch's east-wall bookcase and north-window television. The additions are shared by both years unless a later dated reference establishes a change.

`IMG_0027` corrects the earlier blue-gray rug interpretation. The updated rug has a generous **cream/tan field**, **thin dark brown angular border**, sparse small diamonds and **elongated dark arrow/diamond clusters**. Subtle procedural warp and weft suggest woven fabric. Its hidden portions repeat the visible forms conservatively; this is not an exact recovery or a crop of the full photograph.

The same image resolves the bookcase's lower section into **two plain oak doors** with small brass-colored knobs and a shaped foot-level apron. A lower ledge stands approximately **0.93 m above the floor**, with an open bay of varied dark cloth-bound books above it. Its full upper extent and concealed construction are inferred. Reusing the existing bookcase ID avoids adding another large object to the room.

## Original fish-pillow texture

The builder accepts `assets.fishPillowTexture` and `assets.fishPillowAspect`. The supplied crop is **208 × 200 pixels**, aspect **26/25**, stored by the asset workflow as `dist/assets/tv-room/fish-pillow.webp`. Only the original pillow artwork is displayed. No people or photographic portraits are placed on the furniture.

The front texture is mapped onto a soft, slightly bowed cushion face with dark fabric sides and a continuous dark piping seam. Its modeled face is 0.42 m wide and approximately 0.404 m high. It leans into the sofa back. The pillow group's world center is approximately **(−1.94, 1.182, −7.245)**; its front points approximately **(−0.075, +0.159, −0.984)**. The center of the outward bulge is near **(−1.944, 1.190, −7.295)**, useful for a close review camera.

## Implementation and verification

Canvas texture creation is optional and guarded, so the module constructs in headless Node without a DOM. A headless build uses solid fallback fabric colors while retaining the same geometry and dimensions. All geometry is batched by material using the existing furnishing kit. The photographed pillow texture is supplied by the existing asset loader; the furniture module makes no network requests.

The v25 integrated actual-model audit passes **13 focused checks** across both years. It verifies the three chairs and three tables, nonoverlapping solid furnishing envelopes, the central clear rectangle, hall-to-kitchen routes for both the actual 0.22 m visitor radius and a wider 0.35 m clearance probe, retained room and furniture dimensions, approved anchors, and unchanged support-relative positions for the panda, snack bowls and tiny toys. Each year has **35 family-room records and nine solid furnishings**. The application controller and rendered views are separate checks. These results establish model geometry, support placement and collision clearance, not historical measurement accuracy or live GPU performance.
