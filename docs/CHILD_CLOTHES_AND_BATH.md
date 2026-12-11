# Childhood closet clothes and photographed bath finishes

This pass uses Jared's family photographs and his accompanying corrections. The source photographs remain reference material; none is published as a clothing or bathroom texture.

## Closet outfits

The three garments hang side by side facing south, toward the existing child's closet doorway. All fit the existing closet polygon, X 3.55 to 5.65 m and Z -5.55 to -4.85 m. Their exact sizes, hanging height and spacing are practical estimates.

| Item | Reference and modeled features | Placement |
| --- | --- | --- |
| Mirrored RESER shirt | `IMG_9956.jpeg`: warm white short-sleeve ringer shirt, blue-gray collar and cuffs, navy serif lettering | X 3.94, Z -5.30 m |
| Red striped bicycle polo | `IMG_9964(1).jpeg`: red and cream horizontal bands, narrow muted dark stripes, pale folded collar, short placket | X 4.58, Z -5.30 m |
| Taekwondo uniform | Jared's instruction: white jacket, trousers and white belt, black/white yin-yang chest patch and red/blue Taegeuk-style sleeve patch | X 5.23, Z -5.30 m |

The photograph's lettering is interpreted as **RESER**, Jared's surname. The canvas drawing applies a horizontal mirror transform to the entire word, including the individual glyphs. It does not simply reverse the string, and the letters appear only on the shirt front.

Both shirts have three-dimensional neck binding or folded collar, separate hangers and wire hooks. The uniform has layered lapels, trousers, a tied white belt, stitched patch rims and sleeve seams. The patches are neutral designs, with no invented school name, rank, belt grade or organization mark. All cloth and markings are authored geometry and procedural canvas textures.

The shared rail is 1.755 m above the room floor, attached to the rear closet wall with short metal brackets. The shirts extend down to approximately 1.03 m above the floor. The uniform extends down to approximately 0.42 m. The thin, soft garments are non-blocking, so they do not turn the shallow closet into an inaccessible collision volume.

The new item identifiers are `child-closet-clothes-rail`, `child-reser-shirt`, `child-red-striped-polo` and `child-taekwondo-uniform`. The earlier generic `child-karate-uniform` is superseded during integration.

## Bathroom photograph

`IMG_9954.jpeg` establishes white square glazed tiles with narrow gray grout and a projecting white ceramic soap holder. The holder has a shallow central recess, thick rounded upper lip, curved side returns and a lower dish with small drainage ridges.

The hall bathtub retains its existing position at **X 2.88, Z -13.45 m** and its existing **1.80 by 0.85 m** footprint. Only its wall finish and soap holder are refined:

- White square tiles cover the long back wall and shower end wall. Their UVs use physical metres with an estimated **108 mm tile module**, keeping the tiles square on differently sized surfaces. Narrow gray grout replaces the former sage band on this tub surround.
- The soap holder is centered along the tub's long northern wall, at world **X 2.88, Z -13.852 m**, with its center **1.12 m above the bathroom floor**. Its approximate overall width is 0.31 m, height 0.27 m, and projection 0.14 m. These dimensions and mounting height are estimates from the photograph.
- The ceramic recess and lips are actual three-dimensional surfaces. The reference image of the child in the bath is not used in the model.

Every bathroom collision box remains identical to the previous version. The room walls, doorway, tub footprint, taps, shower, toilet and vanity retain their existing placements. The other bathroom retains its previous provisional finishes because this photograph does not establish them.

## Checks

The model modules support both normal browser canvas textures and headless geometry construction. All vertex attributes are checked for finite values, the closet garments fit their room bounds, and bathroom collider data is compared directly with the prior committed version. Root performs combined navigation checks and final rendered review.
