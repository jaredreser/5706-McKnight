# Photographed TV-room seating and small table

`dist/js/tv-room-furniture.js` builds the family-room sofa, both armchairs, the small table and a few visible accessories. It exports `buildTVRoomFurniture(THREE, site, plan, assets = {})`, returning the furnishing kit's `group`, `items` and `colliders`, plus source notes. The four existing furniture IDs are retained. Only their previous creation calls were removed from `remembered-interior.js`; the television, other rooms, electronics and comics are unchanged.

## Photographic references

| Photograph | Details carried into the model |
| --- | --- |
| `IMG_9947.jpeg` | Dusty teal-blue sofa fabric, fine vertical channels, small woven grain and separate back cushions. |
| `IMG_9946.jpeg` | Piped sofa seat cushions, low fabric skirt, blue upholstery and the dark fish-pattern throw pillow. |
| `IMG_9944.jpeg` | Tall chair back with ivory, muted blue-gray and dusty rose stripes; exposed curved wood arms, frame and legs; visible geometric rug border. |
| `IMG_9960.jpeg` | Curved crest of the striped wooden chair, plain blue throw cushion, small honey-colored rectangular table, glass snack bowl, tiny toy horses and a remote on the sofa arm. |

The photographs establish shape and material relationships, not measured dimensions. Furniture sizes, the unseen backs of pieces, and the rug's complete pattern are estimates fitted to the current room shell. Colors are interpreted across the different photographic lighting and print tones.

## Dimensions and placement

Dimensions are metres. Position is the furniture footprint center in the application's X/Z coordinates; positive Z points toward the porch. The room floor is at `plan.floorY`.

| Existing ID | Width × depth × height | Center X, Z | Facing and placement |
| --- | --- | --- | --- |
| `family-sofa` | 2.08 × 0.86 × 0.98 | −1.59, −7.32 | Existing south-wall location, yaw π, facing north toward the television. |
| `family-armchair-west` | 0.74 × 0.80 × 1.19 | −2.78, `familyNorth + 0.43` | North-wall chair, facing south, with the plain blue cushion. |
| `family-armchair-east` | 0.74 × 0.80 × 1.19 | −0.46, −8.93 | To the sofa's right and farther north, yaw −2.75, angled toward the TV. |
| `family-end-table` | 0.70 × 0.55 × 0.51 | −1.68, −8.64 | Photographed small rectangular table in front of the sofa. |

The sofa retains its previous footprint. The table leaves approximately **0.615 m** between its southern edge and the sofa's front footprint. The west side of the table remains open for circulation. The right chair's rotated footprint has its southernmost point at approximately **Z = −8.419**, north of the hall doorway's **−8.11 to −7.09** opening. Its easternmost footprint point is approximately **X = +0.035**, west of the bookcase's **X = +0.10** edge. The room walls and openings have not moved.

The builder records actual world-space geometry bounds separately from each stated footprint. The four furniture pieces have colliders. The low rug, bowl and toys are nonblocking detail items.

## Materials and modeled detail

The sofa uses three separate soft seat cushions and three separate back cushions, continuous sewn piping, rounded arms and a fabric skirt reaching close to the floor. Its procedural upholstery uses a 0.216 m texture tile with twelve subtle channels, corresponding to an estimated 18 mm spacing. Finer crossing threads and a restrained bump map provide weave without turning the upholstery into broad decorative stripes. Physical UV coordinates preserve the fabric scale across the backs, seats, arms and skirt. The skirt has small modeled folds and outward-facing surfaces.

The chairs use a high contoured upholstered back within a curved wooden frame, an arched wooden crest, exposed sweeping arms, shaped front legs, rear supports and piped seat cushions. The striped fabric repeats every approximately 0.128 m, with broad muted blue-gray bands, warm ivory spaces and narrow dusty rose and pale accent lines. The plain blue cushion belongs to the north-wall chair. The material and wood-frame design are based on the photographs; an exact furniture maker or model is not assigned.

The table has a softly rounded honey-wood top, an apron on all four sides and four rounded square wooden legs. Its grain follows the tabletop and structural parts. The glass bowl has a thin modeled shell and lip, with a few small pale snack pieces. Two tiny original toy-horse forms recall the miniatures visible in the photograph. A small remote with a warm surround and dark keys rests on the sofa arm. These accessories remain modest in size and do not create extra walking obstacles.

The geometric rug uses muted blue-gray, ivory and dark accents. Its diamonds and triangular border interpret the partially visible motif; they are not presented as an exact recovery of the entire rug.

## Original fish-pillow texture

The builder accepts `assets.fishPillowTexture` and `assets.fishPillowAspect`. The supplied crop is **208 × 200 pixels**, aspect **26/25**, stored by the asset workflow as `dist/assets/tv-room/fish-pillow.webp`. Only the original pillow artwork is displayed. No people or photographic portraits are placed on the furniture.

The front texture is mapped onto a soft, slightly bowed cushion face with dark fabric sides and a continuous dark piping seam. Its modeled face is 0.42 m wide and approximately 0.404 m high. It leans into the sofa back. The pillow group's world center is approximately **(−2.18, 1.182, −7.245)**; its front points approximately **(−0.075, +0.159, −0.984)**. The center of the outward bulge is near **(−2.184, 1.190, −7.295)**, useful for a close review camera.

## Implementation and verification

Canvas texture creation is optional and guarded, so the module constructs in headless Node without a DOM. A headless build uses solid fallback fabric colors while retaining the same geometry and dimensions. All geometry is batched by material using the existing furnishing kit. The photographed pillow texture is supplied by the existing asset loader; the furniture module makes no network requests.

Local checks cover JavaScript syntax, complete model construction, finite vertex attributes, actual geometry bounds and the proposed furniture footprints. The current module creates **8 items**, **4 solid furniture colliders**, **20 material batches** and **48,766 triangles** in the DOM-free check. Integrated room-entry, furnishing-approach and whole-house navigation checks are performed by the parent build workflow before publication.
