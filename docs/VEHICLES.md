# Family vehicles: first exterior pass

The three vehicles follow Jared's requested years, colors, and parking locations. Their meshes are original procedural geometry in metres, not imported photographs or downloaded car models. Exact family-car body style, trim, paint shade, and registration are not yet confirmed.

## Placement and interpretation

| Vehicle | Working interpretation | Position |
| --- | --- | --- |
| Tan 1977 Mustang | Mustang II two-door hardtop coupe | Parallel to the near curb in front of the house, west of the front path |
| Tan 1982 Volvo | U.S.-style Volvo 240 four-door sedan | West driveway, alongside the house, facing the street |
| Green WWII army Jeep | Open Willys MB-style Jeep in olive drab | Parallel to the near curb, east of the front path |

The curbside vehicles face west. Their wheels sit on the roadway and their bodies clear the curb, front walk opening, and driveway entrance. The Volvo leaves a walking route between the parked car and the west side of the house. Parking positions and vehicle scale are independent configuration, so later refinements do not stretch the property.

`dist/js/vehicles.js` owns placement and collision bounds. `period-cars.js` supports a Mustang hatchback or Volvo wagon as an alternate body style when a recollection or photograph confirms one. These are working interpretations, not assertions about which exact trim Jared's family owned.

## Period references and scale

### 1977 Mustang II

The original [Ford 1977 Mustang II brochure](https://ponynsnake.com/wp-content/uploads/2023/07/access-1977_Ford_Mustang_II_brochure_AR_96_212010_5031.pdf), reproduced by an archive, supplies the hardtop proportions and styling references. Its rear-cover specification table gives 175.0 in length, 70.2 in body width, 96.2 in wheelbase, and 50.3 in hardtop height. These convert to approximately 4.445 m, 1.783 m, 2.443 m, and 1.278 m respectively. Mirror and trim geometry can extend beyond the brochure body width.

The model has the Mustang II's compact coupe proportions, separate trunk, round headlamps, chrome/rubber bumpers, grille badge, long doors, wheel arches, and visible cabin. It uses plain tan paint, without unconfirmed Cobra stripes or spoilers.

### 1982 Volvo

The original [Volvo of America 1982 press kit](https://www.240.se/litteratur/pressrelease1982.pdf), preserved in a Volvo literature archive, supplies the dimensional reference. Its Dimensions page lists 192.5 in length, 67.3 in width, 104.3 in wheelbase, and 56.2 in sedan height. These convert to approximately 4.890 m, 1.709 m, 2.649 m, and 1.427 m respectively.

The current model is a boxy tan 240 sedan with a separate trunk, four headlamps, diagonal grille slash, bumpers, door handles, mirrors, and cabin details. Exact engine and trim are left unassigned. The sedan body style can be changed to a wagon without moving the parking position.

### WWII-style Jeep

The [Jeep manufacturer's 1940s history](https://www.jeep.com/history/1940s.html) establishes the Willys MB reference. The [Estrella Warbirds Museum vehicle record](https://ewarbirds.org/exhibits/vehicles/1941-willys-mb-jeep/) supplies an approximately 132.25 in overall length and 80 in wheelbase. The model uses a 2.032 m wheelbase and roughly 3.35 m nominal body length. Published museum widths differ, so its approximately 1.575 m body width is a working estimate rather than an exact reconstruction of one museum vehicle.

Visible details include the open body, flat hood/fenders, nine-slot grille, round lamps, split windshield, canvas seats, dashboard and steering, rear spare, jerry can, army stars, and military tire tread. The overall rendered bounds, including the mirror, spare and display gun, are approximately 3.429 × 1.755 × 2.112 m.

Jared requested the mounted gun as a playful detail. It is a fixed decorative mesh behind the front seats, with no firing behavior. Its silhouette and decorative serial are authored interpretations. Registration plates and army markings are illustrative, not claims about the family's actual markings.

## Verification

The geometry checks construct the actual models, inspect finite coordinates and ground contact, compare vehicle scale to the source dimensions, check curb and front-path clearance, and preserve an accessible driveway route. The models share the application's normal walking collision system. Rendered previews use the same meshes and authored materials, with offline lighting that approximates the browser renderer.

Browser performance and driving behavior are outside this pass. The cars are parked scene objects.
