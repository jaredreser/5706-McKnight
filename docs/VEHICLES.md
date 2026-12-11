# Family vehicles: detailed exterior models

The three vehicles follow Jared's requested years, colors, and parking locations. Their vehicle bodies are procedural geometry in metres, not imported photographs or downloaded car models. The Mustang pony emblem uses Ford's original vector contours, attributed below. Exact family-car body style, trim, paint shade, and registration are not yet confirmed.

## Placement and interpretation

| Vehicle | Working interpretation | Position |
| --- | --- | --- |
| Tan 1977 Mustang | Mustang II two-door hardtop coupe | Parallel to the near curb in front of the house, west of the front path |
| Tan 1982 Volvo | U.S.-style Volvo 240 four-door sedan | West driveway, alongside the house, facing the street |
| Green WWII army Jeep | Open Willys MB-style Jeep in olive drab | Parallel to the near curb, east of the front path |

The curbside vehicles face west. Their wheels sit on the roadway and their bodies clear the curb, front walk opening, and driveway entrance. The Volvo leaves a walking route between the parked car and the west side of the house. Parking positions and vehicle scale are independent configuration, so later refinements do not stretch the property.

`dist/js/vehicles.js` owns placement and collision bounds. `period-cars.js` retains the application's public imports, while `mustang-ii.js` and `volvo-240.js` own their distinct bodywork. `vehicle-kit.js` supplies shared materials, wheels, lettering, and geometry batching. A Mustang hatchback or Volvo wagon remains available as an alternate body style when a recollection or photograph confirms one. These are working interpretations, not assertions about which exact trim Jared's family owned.

## Period references and scale

### 1977 Mustang II

The original [Ford 1977 Mustang II brochure](https://ponynsnake.com/wp-content/uploads/2023/07/access-1977_Ford_Mustang_II_brochure_AR_96_212010_5031.pdf), reproduced by an archive, supplies the hardtop proportions and styling references. Its rear-cover specification table gives 175.0 in length, 70.2 in body width, 96.2 in wheelbase, and 50.3 in hardtop height. These convert to approximately 4.445 m, 1.783 m, 2.443 m, and 1.278 m respectively. Mirror and trim geometry can extend beyond the brochure body width.

The model has a gently crowned hardtop roof, a small rear-quarter window surrounded by a broad painted sail panel, long coupe doors, sculpted hood and fender shoulders, and a separate short trunk. Its tapered grille is recessed between round sealed-beam headlights with shaped bezels, dark wells, convex lenses, and fine lens fluting. A running-pony silhouette, Ford nose letters, Mustang II scripts, narrow bright trim, wrapped bumpers, individual rear lenses and reverse lights make the car legible from both ends. Door handles and locks, mirror glazing, cowl vents, a thin radio aerial, whitewall rings and wheel-center emblems add close-up detail. It retains plain tan paint without an assumed Ghia vinyl roof, Cobra stripes, or spoiler.

The running-pony badges use Ford's actual vector artwork from **Ford Performance, 2025 Mustang Cup Brand Guidelines, Issue 1.0, December 3, 2024, page 6, Figure 2, “Pony,” Flat POS**, preserved in this [original Ford-issued PDF](https://icclienthub.com/wp-content/uploads/2024/12/2025-Mustang-Cup-Brand-Guidelines-Issue-1.0.pdf). The 124 source path segments and both internal leg cutouts were extracted directly, with uniform scaling that preserves the full head, mane, torso, tail, galloping legs and original negative spaces. The earlier approximate silhouette and invented facial markings have been removed. The shared helper builds a shallow chrome extrusion from those contours, including a narrow polished bevel. The grille badge remains 0.214 m wide; the rear-cap and wheel-center instances retain their existing sizes and mounting locations. All faces point outward, and the grille horse runs left when viewed from the front.

**Emblem provenance:** the artwork belongs to Ford Motor Company. The locally embedded path data is a reproduction of Ford's mark, not original illustration or a claim that the exact 1977 casting has been recovered. It is used to identify the modeled family car. The source PDF SHA-256 is `c2339dad6c9b58f2527ba6e96473557f3a86b384273167a53f9f1dde8f86a461`. `mustang-emblem.js` records the title, edition, page, figure, source URL, hash and extraction method, and the assembled Mustang carries that metadata. No reference photograph, PDF or runtime network request is needed to render the emblem.

### 1982 Volvo

The original [Volvo of America 1982 press kit](https://www.240.se/litteratur/pressrelease1982.pdf), preserved in a Volvo literature archive, supplies the dimensional reference. Its Dimensions page lists 192.5 in length, 67.3 in width, 104.3 in wheelbase, and 56.2 in sedan height. These convert to approximately 4.890 m, 1.709 m, 2.649 m, and 1.427 m respectively.

The original [1982 U.S. Volvo 240 brochure](https://www.auto-brochures.com/makes/Volvo/240/Volvo_US%20240_1982.pdf) supplies the close-up styling reference for the paired rectangular headlamps, diagonal grille badge, black mirrors, bumper treatment, window outlines, and period wheel covers. The sedan has four distinct doors, a separate trunk, raised hood contours, fixed rear-door quarter glazing, six-panel rear lamp clusters, and readable Volvo and 240 lettering. The body corners and roof are gently rounded while retaining the 240's square silhouette. Exact engine and trim are left unassigned. The sedan body style can be changed to a wagon without moving the parking position.

### WWII-style Jeep

The [Jeep manufacturer's 1940s history](https://www.jeep.com/history/1940s.html) establishes the Willys MB reference. The [Estrella Warbirds Museum vehicle record](https://ewarbirds.org/exhibits/vehicles/1941-willys-mb-jeep/) supplies an approximately 132.25 in overall length and 80 in wheelbase. The model uses a 2.032 m wheelbase and roughly 3.35 m nominal body length. Published museum widths differ, so its approximately 1.575 m body width is a working estimate rather than an exact reconstruction of one museum vehicle.

Visible details include the open body, flat hood and thin fenders, a perforated nine-slot grille with a recessed radiator, round lamps, split windshield with hinges and wipers, shaped canvas seat cushions and seams, dashboard instruments, and military tire tread. The spare, stamped jerry can and straps, side-mounted shovel and axe, tow fittings, hood latches, and painted army markings add detail around the entire vehicle. Original close-up photographs linked from [WarWheels' Willys MB / Ford GPW index](https://warwheels.net/JeepINDEX.html) guide these fittings. The overall rendered bounds, including the mirror, spare and display gun, remain approximately 3.429 × 1.755 × 2.112 m.

Jared requested the mounted gun as a playful detail. It is a fixed decorative mesh behind the front seats, with no firing behavior. Its silhouette and decorative serial are authored interpretations. Registration plates and army markings are illustrative, not claims about the family's actual markings.

## Verification

The geometry checks construct the actual models, inspect finite coordinates and ground contact, compare vehicle scale to the source dimensions, check curb and front-path clearance, and preserve an accessible driveway route. The models share the application's normal walking collision system. Exterior ray checks verify the orientation of newly authored body panels and headlamp surfaces, because the browser normally draws only their outward-facing sides.

Rendered previews use the same meshes and authored materials, with offline lighting that approximates the browser renderer. The close-up views use a neutral review floor; the cars retain their normal placement and scale. They are model renders, not screenshots of live browser performance.

| Vehicle | Front and side | Rear and side |
| --- | --- | --- |
| Mustang II | [Front detail](../dist/previews/mustang-detail.webp) | [Rear detail](../dist/previews/mustang-rear.webp) |
| Volvo 240 | [Front detail](../dist/previews/volvo-detail.webp) | [Rear detail](../dist/previews/volvo-rear.webp) |
| Army Jeep | [Front detail](../dist/previews/jeep-detail.webp) | [Rear detail](../dist/previews/jeep-rear.webp) |

## Driving controls

All three cars can now be driven. In Walk mode, approach a car and press Space or tap the contextual action button. Up/W accelerates, Down/S brakes and then reverses, and Left/Right or A/D steers. Quickly tap forward and then hold it on a second press to enable the 2× speed cap; touch users make the same quick forward tap, release and second hold on the movement pad. Space exits to a clear nearby position and leaves the car at its new location. If every exit path is obstructed, move the car into an open spot first.

The controller uses metre-scale positions, bounded movement substeps and oriented vehicle collision against the shared scene obstacles. It preserves live collider objects when a car moves, so walking collision follows the car. Entering through a wall is rejected, and exits clear the walking avatar's expanded vehicle bounds even when the car is diagonal. Cars stay within the modeled site. Both garage bays are now open; its walls and stored belongings remain solid obstacles.

Normal forward speed is capped at 6 m/s, boost at 12 m/s and reverse at 3 m/s. These are common arcade handling values for the small model, not historical performance specifications. Changing views pauses driving; explicitly entering a room parks the car before moving the visitor inside. Browser focus loss clears controls and stops motion.

The 17 deterministic driving checks in `scripts/verify_driving.mjs` include the Volvo leaving the actual driveway, entering both open garage bays, and the Jeep stopping at the backyard pool. Live browser rendering and mobile performance are not established by these headless checks. The Jeep's mounted gun remains decorative.
