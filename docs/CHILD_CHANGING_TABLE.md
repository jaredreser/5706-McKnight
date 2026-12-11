# 1982 changing dresser and mobile

`IMG_0043.jpeg` shows a dark wood dresser against a pale bedroom wall, a thin light-colored cloth covering its top, a broad white contoured changing pad, a white powder tub with a pink lid, and suspended rainbow arcs with little figures. A small pale cabinet and the blue soldier lamp appear at the photograph's right edge. Jared identifies this arrangement as belonging to the bedroom's west wall in 1982.

The reconstruction adds only the furniture and objects. It does not model the baby or adult in the photograph.

## Placement and supports

Coordinates are metres in the existing house model. Positive X is east; negative Z is north. Both cabinets face east from the west wall.

| Item | Center X, Z | Width × depth × height | Model interpretation |
| --- | --- | --- | --- |
| `child-changing-dresser-1982` | 2.75, −2.96 | 1.40 × 0.56 × 0.86 m | Dark dresser with shallow recessed fronts and small metal pulls |
| `child-nursery-lamp-stand-1982` | 2.68, −3.91 | 0.44 × 0.42 × 0.82 m | Small pale cabinet supporting the existing blue soldier lamp |

Width is along the wall, so the dresser's nominal world bounds are X 2.47–3.03 and Z −3.66–−2.26. The lamp cabinet bounds are X 2.47–2.89 and Z −4.13–−3.69. The cabinet's north edge leaves 0.72 m to the bedroom's north wall. These are model dimensions and placements, not recovered measurements of the original furniture.

`buildChildhoodChangingTable(THREE, site, plan, {layout})` accepts `dresser` and `lampStand` overrides with `x`, `z`, `yaw`, `width`, `depth` and `height`. Its `anchors.dresser` and `anchors.lampStand` expose the support IDs, placement and `topY`/`topAboveFloor`. `anchors.blueLampSupport` also points to the pale cabinet. This module contains no lamp geometry. The keepsakes builder uses the support to place the existing blue soldier lamp in 1982; its later version remains on the west shelf in 1986.

## Dresser details

`child-changing-top-cloth-1982` drapes a few centimetres over the top edges. Its visible front hem is softly uneven. The cloth's upper support is 0.864 m above the floor at the default dresser height.

`child-changing-pad-1982` is approximately 0.91 × 0.475 m, with a shallow center and soft raised sides and ends. Its maximum thickness is approximately 0.11 m. It rests on the cloth toward the dresser's south end.

`child-baby-powder-1982` is approximately 0.11 m in diameter and 0.192 m tall, near the north end beside the lamp cabinet. Its white body, broad pink lid and faded plum label structure follow the photograph. The small label text and manufacturer are not legible, so no brand name or invented wording is added.

The dark wood finish, top edge and metal pulls are visible. The lower dresser is cropped and partly obscured. Six recessed drawers, feet, exact hardware shapes and the hidden cabinet construction are practical interpretations. The small pale stand's drawer and lower panel are similarly inferred from its partial view.

## Hanging mobile

`child-rainbow-mobile-1982` contains three rainbow arcs and four small painted toy silhouettes on fine threads. The ornament identities and their small details cannot be resolved reliably. The model therefore preserves their general forms and muted colors without assigning character names.

The rainbow arcs are 0.16–0.20 m wide, and the figures are 0.145–0.160 m tall. They are deliberately somewhat larger for visibility, as requested. The mobile's default envelope begins 1.50 m above the floor; the highest suspension point is 2.325 m above the floor, below the model's 2.355 m ceiling height. The lowest ornaments stay well above the changing pad. The mostly unseen upper wire support is inferred.

## Era and collision behavior

All six records are 1982-only. The dresser and pale cabinet provide the only two collision volumes. The cloth, pad, powder and hanging mobile add no separate obstacles. The common furnishing kit records actual geometry bounds before batching, and the runtime geometry is also used for previews.

The original west shelf is replaced by this arrangement only in 1982 through the main furnishing integration. The blue lamp remains a single visible object in each era. The 1982 yellow drummer lamp is supported separately on the existing drawer chest by the keepsakes integration.
