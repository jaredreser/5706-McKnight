# Photographed TV-room furniture and rug

`dist/js/tv-room-furniture.js` builds the family-room sofa, both armchairs, small table, rug and photographed accessories. It exports `buildTVRoomFurniture(THREE, site, plan, assets = {})`, returning the furnishing kit's group, item records, colliders and notes. `dist/js/tables-storage.js` builds the photographed oak book cabinet using the existing `family-bookshelf` ID. No duplicate cabinet is added. The television remains in `remembered-interior.js`.

## Photographic references

| Photograph | Details carried into the model |
| --- | --- |
| `IMG_9947.jpeg` | Dusty teal-blue sofa fabric, fine vertical channels, small woven grain and separate back cushions. |
| `IMG_9946.jpeg` | Piped sofa seat cushions, low fabric skirt, blue upholstery and the dark fish-pattern throw pillow. |
| `IMG_9944.jpeg` | Tall chair back with ivory, muted blue-gray and dusty rose stripes; exposed curved wood arms, frame and legs; visible geometric rug border. |
| `IMG_9960.jpeg` | Curved crest of the striped wooden chair, plain blue throw cushion, small honey-colored rectangular table, glass snack bowl, tiny toy horses and a remote on the sofa arm. |
| `IMG_0027.jpeg` | Large cream/tan rug with a thin brown angular outline and elongated dark arrow/diamond motifs; warm oak cabinet with two lower doors, small brass-colored knobs, shaped apron and books above; the striped chair beside it. |

The photographs establish visible forms and material relationships, not measured dimensions of the original house. Furniture sizes, hidden construction, rug portions obscured by people, and exact placements remain estimates fitted to the existing room shell. Colors are interpreted across photographic lighting and print tones. These room furnishings appear in both 1982 and 1986; the photographs do not establish each object's installation date.

## Dimensions and placement

Dimensions are metres. Position is the furniture footprint center in the application's X/Z coordinates; positive Z points toward the porch. The room floor is at `plan.floorY`.

| Existing ID | Width × depth × height | Center X, Z | Facing and placement |
| --- | --- | --- | --- |
| `family-sofa` | 2.08 × 0.86 × 0.98 | −1.59, −7.32 | Existing south-wall location, yaw π, facing north toward the television. |
| `family-armchair-west` | 0.6956 × 0.744 × 1.071 | −2.78, −10.8686 | North-wall chair, facing south, with the plain blue cushion. |
| `family-armchair-east` | 0.6956 × 0.744 × 1.071 | −0.09, −8.95 | Tucked toward the east wall, yaw −2.15, angled toward the room and TV. |
| `family-end-table` | 0.70 × 0.55 × 0.51 | −1.68, −8.64 | Photographed small rectangular table in front of the sofa. |
| `family-bookshelf` | 1.02 × 0.40 × 1.57 | +0.20, −10.05 | Oak two-door base with books above, facing west; existing bookcase ID and east wall retained. |
| `family-geometric-rug` | 3.12 × 3.50 × 0.009 | −1.46, −9.02 | Large cream-and-brown rug beneath the seating area; nonblocking. |

The sofa and table retain their previous sizes and positions. Their front-to-front footprint gap remains approximately **0.615 m**. Only the chairs receive a modest size correction, from the former **0.74 × 0.80 × 1.19 m** envelopes to the dimensions above. Their modeled seat tops are about **0.440 m above the floor**.

Moving and rotating the east chair widens the clear gap beside the table from **0.375 m to 0.738 m**. The former gap was narrower than the avatar's **0.44 m diameter**. The chair's new collision envelope spans x **−0.5917 to +0.4117** and z **−9.4447 to −8.4553**. Its southern edge stays **0.345 m north** of the hall opening at z **−8.11 to −7.09**. The existing bookcase shifts north from **(+0.25, −9.25)** to **(+0.20, −10.05)** to accommodate the chair without overlapping it.

The model's room polygon is approximately **3.89 × 4.55 m**, with about **3.77 × 4.48 m** between finished wall faces. These are measurements of the current reconstruction, whose interior partitions remain provisional. No room wall, door, sofa, table, or global world scale changes for this furniture adjustment. Camera changes and the broader diagnosis are documented in `ROOM_SCALE_REVIEW.md`.

Actual world-space mesh bounds are recorded separately from declared furniture envelopes. The sofa, chairs, table and cabinet have colliders; the rug, bowls, panda and tiny toys are nonblocking details.

## Materials and modeled detail

The sofa uses three separate soft seat cushions and three separate back cushions, continuous sewn piping, rounded arms and a fabric skirt reaching close to the floor. Its procedural upholstery uses a 0.216 m texture tile with twelve subtle channels, corresponding to an estimated 18 mm spacing. Finer crossing threads and a restrained bump map provide weave without turning the upholstery into broad decorative stripes. Physical UV coordinates preserve the fabric scale across the backs, seats, arms and skirt. The skirt has small modeled folds and outward-facing surfaces.

The chairs use a contoured striped back within a curved wooden frame, arched wooden crest, exposed sweeping arms, shaped front legs, rear supports and piped seat cushions. Their approximately 12 cm stripe repeat combines broad muted blue-gray bands, warm ivory spaces and narrow dusty rose accents. The plain blue cushion belongs to the north-wall chair. The material and frame design follow the photographs; no exact furniture maker or model is assigned.

The table has a softly rounded honey-wood top, aprons and four rounded square legs. Its glass bowl contains modeled popcorn; a second decorated white bowl, three tiny horses and three painted figures follow the visible table details. A small remote rests on the sofa arm, and the plush panda sits opposite the fish pillow. The accessories retain their established support positions and create no extra walking obstacles. See `TV_KITCHEN_PHOTO_DETAILS.md` for these details.

`IMG_0027` corrects the earlier blue-gray rug interpretation. The updated rug has a generous **cream/tan field**, **thin dark brown angular border**, sparse small diamonds and **elongated dark arrow/diamond clusters**. Subtle procedural warp and weft suggest woven fabric. Its hidden portions repeat the visible forms conservatively; this is not an exact recovery or a crop of the full photograph.

The same image resolves the bookcase's lower section into **two plain oak doors** with small brass-colored knobs and a shaped foot-level apron. A lower ledge stands approximately **0.93 m above the floor**, with an open bay of varied dark cloth-bound books above it. Its full upper extent and concealed construction are inferred. Reusing the existing bookcase ID avoids adding another large object to the room.

## Original fish-pillow texture

The builder accepts `assets.fishPillowTexture` and `assets.fishPillowAspect`. The supplied crop is **208 × 200 pixels**, aspect **26/25**, stored by the asset workflow as `dist/assets/tv-room/fish-pillow.webp`. Only the original pillow artwork is displayed. No people or photographic portraits are placed on the furniture.

The front texture is mapped onto a soft, slightly bowed cushion face with dark fabric sides and a continuous dark piping seam. Its modeled face is 0.42 m wide and approximately 0.404 m high. It leans into the sofa back. The pillow group's world center is approximately **(−2.18, 1.182, −7.245)**; its front points approximately **(−0.075, +0.159, −0.984)**. The center of the outward bulge is near **(−2.184, 1.190, −7.295)**, useful for a close review camera.

## Implementation and verification

Canvas texture creation is optional and guarded, so the module constructs in headless Node without a DOM. A headless build uses solid fallback fabric colors while retaining the same geometry and dimensions. All geometry is batched by material using the existing furnishing kit. The photographed pillow texture is supplied by the existing asset loader; the furniture module makes no network requests.

JavaScript syntax and all **32 geometry verification groups** pass. All **17 rooms** and active furnishings remain reachable in both years. The application regression also walks the actual controller through the formerly blocked table/chair gap in **1982 and 1986**, retaining the 0.22 m avatar radius. The fine-pointer and touch integration checks each pass **32 groups**. These checks establish geometry, clearance and application behavior, not historical measurement accuracy or live GPU performance.
