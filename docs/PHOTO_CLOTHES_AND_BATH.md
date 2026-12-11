# Additional photographed clothes and bath toys

These details follow Jared's family photographs. Their appearance is based on what is visible; exact sizes and resting or hanging positions remain estimates.

## Closet

Jared's latest simplification keeps three outfits on the existing rail in the 1986 view:

| Item ID | Photographic basis | World X |
| --- | --- | ---: |
| `child-reser-shirt` | Mirrored RESER ringer shirt, `IMG_9956.jpeg` | 4.14 |
| `child-red-striped-polo` | Bicycle polo, `IMG_9964(1).jpeg` | 4.60 |
| `child-taekwondo-uniform` | Jared's remembered uniform and basic patch description | 5.06 |

All garment centers remain at Z = -5.19 m. The hangers retain their 50-degree angle and are now 0.46 m apart, giving each outfit a clear view inside the existing 2.10 by 0.70 m closet. The rail remains at 1.755 m above the floor. The existing garment sizes, RESER contours and lettering scale, bicycle-polo stripe pattern, and uniform patches are preserved.

The blue shirt with suspenders (`child-blue-shirt-suspenders`) and navy tracksuit (`child-navy-tracksuit`) are removed at Jared's request. Their garment geometry, hangers and unused materials are no longer built. The three retained outfits appear only in 1986; the rail remains in both years. Clothing is non-blocking. The separate unified toy photograph, its tray and the low comic shelf retain their existing geometry and placement.

## Hall-bath toys

`IMG_9954.jpeg` shows an orange plastic beaker and a larger pale turquoise pouring container. The photograph does not establish a handle or branding, so neither is added.

| Item ID | Position X, Z in meters | Estimated height |
| --- | --- | ---: |
| `hall-bath-orange-cup` | 2.58, -13.78 | 12.4 cm |
| `hall-bath-turquoise-container` | 3.12, -13.777 | 18.6 cm |

Both vessels have genuine hollow interiors, a solid bottom, tapered sides and rounded lips. The turquoise vessel has the broad, nearly square mouth visible in the print. Both rest on the flat back rim of `hall-bathtub`, 0.51 m above the bathroom floor, beneath and to either side of the existing soap holder. The narrower bases fit on the rim; their upper edges remain clear of the tiled wall. They remain in both years and add no colliders.

## Verification

- Both edited JavaScript modules pass syntax and whitespace checks.
- Actual-builder geometry checks confirm all three outfits remain inside the closet's inner wall faces.
- Repeated 1982/1986 switching preserves the intended clothing visibility.
- Both bath vessels begin exactly at the tub-rim height and remain clear of the tile wall.
- Neither module adds collision obstacles for these new objects.

Useful review cameras in Three.js coordinates:

- Closet: position `[4.60, 1.55, -2.95]`, target `[4.60, 1.52, -5.19]`, 36 mm lens.
- Bath toys: position `[3.30, 1.95, -11.65]`, target `[2.90, 1.24, -13.68]`, 38 mm lens.
