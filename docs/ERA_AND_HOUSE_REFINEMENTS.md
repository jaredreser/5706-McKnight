# Remembered year differences and house details

**Historical v28 record.** This page describes the year and detail refinements before the subsequent room-proportion correction. The current v29 divider, furniture placements, areas and verification are documented in [Kitchen and family-room proportions](KITCHEN_FAMILY_PROPORTIONS.md) and [Television-room scale review](ROOM_SCALE_REVIEW.md). The v28 account below is preserved as historical context.

This pass implements Jared's instructions carried into the continuation of the 5706 McKnight conversation. The two years retain the existing house, room sizes, photographs and personal objects, with the following specific changes.

## Outdoor years

| Detail | 1982 | 1986 |
| --- | --- | --- |
| Front oak | Existing 0.762 m sapling with 0.52 m crown | 1.9812 m juvenile tree with 1.30 m crown |
| Red childhood bicycle | Absent | Front lawn east of the walkway, centered at X 2.35 m, Z 5.15 m |
| Mom's green bicycle and yellow carrier | Present in its established place | Existing later-year absence |
| Extra small green garage bicycle | Absent | Present in its established garage place |
| Tree swing | Small wooden chair swing | Rope and tire swing |
| Playset wood | Existing fresh pale timber | Darker weathered natural timber |
| Playset's second seat | Existing toddler swing | Smaller wooden tandem horse |

The oak dimensions represent visible four-year growth, rather than a measured historical growth rate. The horse's woodwork is scaled to 78% about its seat height. Its seat stays 0.61 m above the lawn; the chains reconnect to the existing beam instead of shrinking away from their attachments. The two compact horse collision parts follow the smaller body.

The extra garage bicycle now participates in the same era controls as the rest of the house. Each absent swing or bicycle also disables its collision parts. The meshes, materials and collider objects remain stable across repeated year changes. The playset material colors change in place and remain connected to the rendered property-colored geometry.

## Rear electrical service

The meter, service box and conduits move together to the brick pier **east of the utility-room window**, which appears to the left of the window when facing the north wall from the backyard. The center is X −4.1525 m, halfway between the window's east edge and the wall's east corner. The cabinet clears the window aperture and keeps its existing wall mounting height. The box no longer occupies the narrow area between the window and utility door.

## Kitchen view from the TV room

The kitchen-family opening keeps its north jamb at Z −11.125 m and extends its south jamb from Z −9.375 m to Z −8.875 m. The clear width increases from 1.75 m to 2.25 m. The counter and ceramic jar remain at their established position; the obstructing wall edge moves out of the view. Door casing, paneling and collision geometry all derive from this same opening.

From the TV-room center, X −1.50 m and Z −9.30 m, at the normal 1.50 m walking eye height above the floor, rays first hit the **cookie jar's ceramic surface** and the **navy glazed counter tiles**, respectively. This verifies the actual rendered mesh relationship in both years, including the wall finishes and furniture, rather than relying only on the floor-plan opening.

## Walk-through tables

The three small TV-room tables retain their geometry, positions and supported objects while allowing walking through them:

- `family-end-table`, the rectangular table in front of the sofa.
- `family-corner-hex-table`, the six-sided lamp table.
- `family-telephone-table`, the small telephone table.

Each table has `collide:false`, and no table collider is added. Their decorative objects already have no independent collision. Seating keeps its normal collision behavior.

## Kitchen packages and cup

The Nilla Wafers box keeps its period-inspired diagonal title band, with larger and darker **NILLA Wafers** lettering. It turns 0.55 radians toward the kitchen and family-room approach, presenting the broad printed face more clearly. Goldfish and animal-cracker artwork was compared against the previous source and remains byte-identical.

The handled water cup beside the food bowl has a silver-gray body and handle, with a more polished silver rim. Its shape, position, water and dimensions remain intact. The food bowl is unchanged. The model's finish is adjusted for visibility under the scene's lighting; the exact historical alloy is not inferred.

## Cream telephone and coiled cord

The phone has one continuous rounded cream receiver with broad endpieces, a raised narrower grip, and a matching low cradle. The source photograph does not resolve exposed dialing controls, so none are invented. The cord connects the handset to the base through a visible U-shaped loop over the table's east, room-facing edge. Its 64 evenly spaced turns hang about 33 cm below the table top. Geometry is constructed once and batched with its material, with no new animation-loop work.

## Verification

The integrated geometry, era, neighborhood and application checks pass. The application suite passes with both desktop and touch inputs. The TV-room audit passes 15 groups, covering the three nonblocking tables, unchanged room dimensions and supported details, clear circulation and both kitchen sightlines in both years. Focused model checks verify the outdoor era assignments, real lawn support, electrical-box/window clearance, horse chain attachments, and stable resources through repeated year changes.

Actual scene renders were inspected for the front lawn, rear meter, kitchen view, snack lettering, silver cup and telephone. These use the authored Three.js meshes and materials. The cloud preview browser loads the interface but reports `GL_VENDOR = Disabled` and `GL_RENDERER = Disabled`, so live WebGL and mobile GPU performance could not be checked there. The rendered model views and deterministic movement tests are the verification available for this pass.

The original photo assets and 49-picture television sequence remain unchanged.

## Review views

[TV-room view of the kitchen](../dist/previews/tv-kitchen-view-v28.webp) · [Nilla Wafers and other snacks](../dist/previews/kitchen-snacks-v28.webp) · [Silver cup](../dist/previews/kitchen-cup-v28.webp) · [Cream telephone and cord](../dist/previews/telephone-cord-v28.webp)

[1986 front oak and red bicycle](../dist/previews/front-lawn-v28.webp) · [Rear electrical service](../dist/previews/rear-meter-v28.webp) · [1986 tree swing](../dist/previews/tree-swings-v28.webp) · [Smaller horse and weathered playset](../dist/previews/aged-playset-v28.webp)

The exact source hashes used for each view are retained in [the review provenance](../dist/previews/v28-review-provenance.json). The final silver finish and refined uniform phone cord each have a later dedicated closeup.
