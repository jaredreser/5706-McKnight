# Front living and dining room curtains

## Photo evidence and room identification

Jared identifies `IMG_0026.jpeg`, the portrait of his parents holding him in front of patterned curtains, as the **large front living/dining room facing McKnight Street**. Its curtain treatment belongs to that open front room. `IMG_0027.jpeg` is a separate view of the television room's cabinet, striped chair and rug.

The visible curtain features in `IMG_0026.jpeg` are:

- Warm taupe, olive and brown side panels.
- A repeating pale pattern of elongated looping oval or medallion outlines.
- Cream sheers with close vertical pleats behind the heavier side curtains.
- A dark brown or aged brass pole, hanging rings and small shaped finials.

The new model follows these features using authored cloth geometry and a small procedural repeating fabric texture. The original family portrait is not pasted onto the fabric or walls. The full photograph is included separately in the television slideshow.

## Placement on the existing windows

`dist/js/front-room-curtains.js` reads the existing house and floor-plan dimensions. It places the treatment on the two street-facing window groups serving the open living/dining room. Neither window's position, width, height or opening is changed.

All coordinates below are metres in the game's established coordinate system. Positive Z points toward the street; negative Z points toward the backyard. These are existing model dimensions, not newly recovered architectural measurements.

| Window group | Center X | Exterior wall Z | Opening width | Opening bottom Y | Opening height |
| --- | ---: | ---: | ---: | ---: | ---: |
| West, dining area | −5.769065 | −1.600 | 2.459398 | 0.960 | 1.480 |
| Middle, living area | −2.278306 | −1.600 | 2.776740 | 0.960 | 1.480 |

The curtain assembly sits just inside the existing front wall at **Z = −1.860**, with a **0.120 m** recorded depth. The floor is at **Y = 0.465**. Curtain hems sit **0.045 m above the floor**, the cloth reaches **2.170 m above the floor**, and the pole is **2.225 m above the floor**. The drapes have shallow modeled folds; the cream sheer material is partly transparent and has its own narrower pleats, header and lower hem.

The middle window crosses the floor plan's dining/living label boundary at **X = −3.400**. That boundary is open space, not a physical wall. The curtain model is recorded in two ownership segments that meet at the same coordinate, keeping each furnishing footprint inside its assigned room while the visible window dressing remains continuous.

| Furnishing ID | Assigned room | Purpose |
| --- | --- | --- |
| `front-dining-curtains` | Dining | Complete western window treatment |
| `front-living-curtains-dining` | Dining | Western portion of the middle window treatment |
| `front-living-curtains-living` | Living | Remaining portion of the middle window treatment |

The front-room buffet, tables, chairs, window frames, wall faces and passageways retain their existing positions. The child's separate red bedroom curtains and the TV-room paneling are unaffected.

## Interpretation and limits

The photograph establishes the room and the visible curtain appearance. Exact dye colors are uncertain because the source is an aged photograph photographed through an album page. The warm taupe/olive palette, looping motif and curtain folds are an authored interpretation of that evidence. Concealed hems, the physical scale of the pattern and hardware, and repeating the treatment across both existing front-room windows are estimates.

The model adds no pattern to any wall and no new door or window opening. It does not infer a fabric manufacturer, curtain brand, or exact design name.

## Eras, visibility and movement

The curtains are shared household furnishings in **1982 and 1986**. They do not rebuild or allocate new textures when the selected year changes. They add **no walking collider** and do not alter room connections.

The treatment follows the furnishings visibility switch. It is also hidden in the room-plan and cutaway views so the tall cloth does not conceal the floor-plan inspection. Returning to an ordinary view restores the curtains only when furnishings are enabled. Geometry, fabric materials and hardware are batched through the existing furnishing kit.

## Source and verification

- Implementation: `dist/js/front-room-curtains.js`.
- Integration and room descriptions: `dist/js/furnishings.js`.
- Source photograph in the TV catalog: `32-front-room-curtains.webp`.

The scene-level checks cover finite geometry, assigned-room footprint containment, interior placement, ceiling clearance, stable era resources, no added colliders, and the interaction between cutaway and furnishings visibility. Offline scene previews use the actual authored geometry and procedural texture. Such checks do not claim browser or GPU rendering verification.
