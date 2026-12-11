# Childhood closet clothes and photographed bath finishes

This pass uses Jared's family photographs and his accompanying corrections. The source photographs remain reference material; none is published as a clothing or bathroom texture.

## Closet outfits

The three retained garments hang at a 50-degree angle on the existing rail, with their fronts visible from the child's closet doorway. Jared's later simplification removes the extra blue shirt with suspenders and navy tracksuit and spaces the remaining hangers 0.46 m apart. All fit the existing closet polygon, X 3.55 to 5.65 m and Z -5.55 to -4.85 m. Their exact sizes, hanging height and spacing are practical estimates.

| Item | Reference and modeled features | Placement |
| --- | --- | --- |
| Mirrored RESER shirt | `IMG_9956.jpeg`: warm white short-sleeve ringer shirt, blue-gray collar and cuffs, small rounded heavy navy lettering | X 4.14, Z -5.19 m |
| Red striped bicycle polo | `IMG_9964(1).jpeg`: rust-red, cream, muted slate-blue and cream bands, compact pale folded collar, short placket | X 4.60, Z -5.19 m |
| Taekwondo uniform | Jared's instruction: white jacket, trousers and white belt, black/white yin-yang chest patch and red/blue Taegeuk-style sleeve patch | X 5.06, Z -5.19 m |

The photograph's lettering is interpreted as **RESER**, Jared's surname. The canvas drawing applies a horizontal mirror transform to the entire word, including the individual glyphs. It does not simply reverse the string, and the letters appear only on the shirt front.

### Shirt photograph refinement, v10

The ringer shirt now uses custom rounded heavy **R, E and S vector outlines** derived from the visible printed letters. This replaces the earlier generic Georgia text. The individual outlines are leveled to a common cap height so that the slant caused by the worn fabric and photographed perspective does not become part of the hanging shirt. Rounded quadratic curves preserve the heavy lobes, softened serifs and small counters. The shapes are drawn directly into the canvas, so browser fonts cannot silently change the lettering.

In the 1536 by 1152 source photograph, the whole word occupies approximately **165 pixels**, against roughly **305 pixels** of visible torso width at the lettering. The five ink silhouettes are about 28 to 32 pixels wide and 27 to 30 pixels high. The modeled word is consequently **0.184 m wide**, about **54% of the 0.34 m torso**, and approximately **0.0325 m high**. Its center remains 0.425 m above the garment's lower edge. The navy ink is `#292535`, with the existing warm-white cloth and blue-gray neckline and sleeve bands retained. The canvas still mirrors the complete word and its individual letter shapes.

The bicycle polo's band widths were reread on the unobscured right side of the chest, around source X 1083 and Y 490 to 598. Several repeated bands support the following approximate sequence. Soft photographic edges and fabric folds limit the measurement to about a pixel, so these ratios describe the visible evidence rather than an exact manufacturing specification.

| Repeating band, from top to bottom | Relative width | Modeled color |
| --- | ---: | --- |
| Rust red | 14 | `#b24736` |
| Cream separator | 5 | `#ece2cc` |
| Muted slate blue | 7 | `#48545b` |
| Cream separator | 5 | `#ece2cc` |

The repeat is **0.098 m** tall on the existing shirt, giving about **6.3 repeats** over its full height. Its dark stripe now occupies approximately 23% of each repeat, matching the substantial dark bands in the photograph. The earlier version gave that stripe only 8% of a repeat and left unequal, overly broad cream spaces. Colors are interpreted from the faded, warm-tinted print rather than sampled as calibrated fabric colors. The collar's outer width is reduced from 0.234 to **0.172 m**, with shorter folded tips and a fine rust edge. Thin cream sleeve bindings replace the heavy solid-red cuff rods. That artwork refinement preserves the blue-gray ringer trim and complete taekwondo outfit. The latest simplification changes hanger centers only; garment dimensions, cloth patterns, lettering, patches, hanging height and rail geometry stay intact.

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
