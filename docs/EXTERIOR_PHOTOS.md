# Exterior refinement from family photographs

## Current v30 front entrance and year labels

`IMG_0046.jpeg` resolves two paneled front doors with four upper lights, brass pull handles and **5706 centered above both leaves** on pale cream casing. The doors are dark charcoal blue in **1981** and warm white in **1987**. The dated views are now 1981/1987; earlier version descriptions below preserve their old period labels and are historical implementation notes. [Current entrance geometry and photographic evidence](FRONT_ENTRY_PHOTO.md) records the new details. The existing front opening, corrected window widths, porch, curb number and v29 room proportions remain.

## Earlier v27 refinement from IMG_0045

The original street photograph shows a narrow west opening, a broader middle opening and a moderate right bedroom opening. It also shows brick separating adjacent shutter pairs, the painted curb number and a partly visible pale garage door. The previous western shutter envelopes overlapped by approximately 7 mm. The corrected front aperture widths are **1.40 / 1.90 / 1.70 m** west to east, with the existing centers, sill height and 1.48 m window height retained. These dimensions are photo-informed estimates. The right grid remains exactly two columns by three rows. The front living/dining curtains now read the same configuration as the wall openings; the child's interior dressing already does so.

The .38 / .38 / .42 m paired exterior shutters retain a .06 m gap beside their openings. Approximately .96 m of brick now separates the west and middle shutter envelopes. Jared identifies the baby-era shutters as a very dark greenish blue and the later shutters as white. `house.setEra` changes the original live paint materials to dark blue-green in 1982 and warm white in 1986. The interior bedroom louvers remain white. Room bounds, roof planes, porch posts and doors do not move.

Black **5706** is painted on a shallow white patch following the rolled curb immediately east of the driveway. The .72 m patch faces the street and adds no collision volume. It is shared by both years.

The northwest detached garage retains both existing bays and contents. Each moving cream door has four small dark glazed apertures in an upper section. Outside and inside center-pier buttons operate the paired doors. They start open, animate into their overhead tracks, and preserve their state across year/view changes. The partly visible photo resolves one door; matching the second leaf and its operating hardware is an interpretation. [Garage geometry and interaction](GARAGE_DOORS.md).

[1982 front](../dist/previews/front-1982-v27.webp) · [1986 front](../dist/previews/front-1986-v27.webp) · [Closed garage doors](../dist/previews/garage-closed-v27.webp) · [Open garage](../dist/previews/garage-open-v27.webp) · [Painted curb](../dist/previews/curb-address-v27.webp)

The sections below document earlier modeling passes and their original evidence. Their saved previews retain their own source hashes.

Jared's historical backyard and street-facing photographs provide evidence for the original finishes and small details. `IMG_0031.jpeg` and `IMG_0033.jpeg` show the front entrance, porch and west gable more clearly. `IMG_0032.jpeg` adds the rear roof fittings, electrical service and two rear doors, whose room assignments Jared confirmed. The already calibrated aerial footprint remains the geometric reference.

## Building evidence

| Photograph | Visible evidence used in the model |
| --- | --- |
| `IMG_9958.jpeg` | Warm brick and pale mortar, brown shingle roof, cream fascia and gutter, narrow metal window bars, and a small exposed globe light beneath the eave |
| `IMG_9959.jpeg` | Brick course texture, deep cream eaves, dark narrow rear window frames, and the projecting rear roof edge |
| `IMG_9949.jpeg` | Broad divided rear glazing, subdued gray/bronze frame color, a shallow sill, and the brick wall beside the patio |
| `IMG_9952.jpeg` | Broad overlapping cream garage siding, corner trim, and the garage wall beside the hammock and carriage |
| `IMG_9951.jpeg` | Fine vertical grain in the cream siding and distinct lower lap shadows |
| `IMG_9964(1).jpeg` | The warm reddish-brown appearance of period roofs in the front setting, together with cream trim; this view was not used to change the house footprint |
| `IMG_0031.jpeg` | White paired front entrance leaves with four small dark upper lights, slim plain porch posts, cream fascia, muted reddish brick and divided front windows |
| `IMG_0033.jpeg` | Long low reddish-brown shingle roof, pale west gable, cream rake and eaves, and the relationship between the side brick wall and front porch |
| `IMG_0032.jpeg` | Silver ribbed roof turbine, small weathered capped vent, short dark roof pipe, round electrical meter above a gray cabinet, cream gutters, a narrow white glazed kitchen door and a separate white-framed utility screen door |

The photographs are aged color prints, with differing light and noticeable warm color casts. The reconstruction follows the relationships between brick, roof, metal, and cream paint without applying the print's yellow cast to the entire scene. Exact paint colors and the original roofing material are not established by these images.

## Modeled building changes

- The house brick has a muted reddish-brown palette, lightly varied faces, pale warm-gray mortar and small surface marks. The new front photographs refine the earlier orange-tan interpretation, and the surface relief is more restrained. The procedural repeat covers 0.92 by 0.90 m, representing four 230 mm brick modules and twelve 75 mm courses. These are practical scale estimates. The courses use a shared world origin across piers, window heads and lower wall sections.
- House and garage roofs use dark reddish-brown shingles with staggered joints, subtle grain, and darker irregular lower edges. Jared's follow-up correction darkens the earlier tan-brown palette; `IMG_0031.jpeg` and `IMG_0033.jpeg` guide the subdued red-brown cast. The estimated exposure is 130 mm. Roof surfaces, valleys, ridges and eave outlines have not moved.
- Garage siding uses broad 250 mm cream courses with fine vertical grain. Small modeled lower edges give the laps a shadow, and corner boards finish the wall ends.
- The recessed courtyard has a low three-section window and a high two-pane sash with pale frames and brick sills. See [the courtyard and garage notes](REAR_COURTYARD_PHOTO.md).
- The projecting wings’ rear windows use thin pale aged-metal frames, recessed sash tracks, overlapping meeting rails, small sash latches, a light lower insect-screen layer, and shallow concrete-colored sills. Jared confirmed that the master bedroom has two separate windows on the north wall facing the backyard. Both have real openings through that same wall. The side-yard photographs also locate a separate east-facing master window near the corner. The photo-based spacing and the inferred closet corner are described below.
- Cream gutters and soffits follow the rear eaves and garage perimeter. Curved downspout offsets connect to the rear walls, and a small globe fitting sits beside the family-room window. The exact downspout and lamp positions are inferred from the photographed relationships.
- The two concave courtyard wall joints are finished in warm-white plaster. Previously, the perpendicular wall strips stopped at the outer corner and exposed a 200 mm brick end inside the entrance-hall sightline. The corrected joints meet the existing finished interior wall planes while preserving the exterior brick faces and measured outline.

## Front porch and entrance refinement

The two new front photographs support a simpler painted frontage. The porch ceiling and posts use cream-white paint; a continuous plain header meets the posts under the eave. The six existing post centers and their 90 mm square stems are retained, while the previously inferred decorative capitals and feet are removed. The header's 130 mm height and depth are modeling estimates, not measurements from the photograph.

The main gable keeps its existing triangular surface and rake outlines. Its finish is now pale painted material without the strong garage-style lap strips. `IMG_0033.jpeg` does not resolve individual gable board joints, so a specific siding pattern is not claimed. The cream overlapping siding and its visible lap edges remain on the garage, where the close-up photographs support them.

The front entrance retains its existing **1.38 m by 2.12 m** opening at **X 1.35 m, Z −1.60 m**. The paired leaves are soft white with four small dark upper lights and narrow white glazing beads. The generic raised lower-panel mouldings are removed because the photograph shows a much plainer face. Existing hardware, mail slot, casing, threshold, door operation and collision bounds remain in place. The v19 front-photo pass preserved the window openings; the later v24 window correction below supersedes its sash interpretation and narrows only the east/front opening.

These refinements apply to **both 1982 and 1986**. The exact paint and roofing products, door construction and porch connections are uncertain, and faded prints do not establish precise colors. The original v19 front-only pass changed no roof plane, wall boundary, window aperture or door position and retained all **74 house/garage collider records** then present. The later rear-door correction deliberately changes three wall runs and the rear entrances; v24 changes the east/front window width as described below. `house.group.userData.frontPhotoDetails` records the earlier front references, modeled dimensions and uncertainties.

## V24 front windows and restored shrubs

Jared's latest correction gives the front windows a dedicated grid with **two columns and three rows**, making **six panes per opening**. This replaces the earlier front-bank construction with broad central lights and upper-only divisions. Paired **white painted louvered shutters** sit beside each front opening.

The right/east opening, which serves the child bedroom, is now **2.20 m wide by 1.48 m high**. Its center and sill remain at their established positions. The 2.20 m width is an estimate from the photographs and Jared's correction, not a surveyed historical measurement. The western and middle front openings retain their existing widths and centers. Interior wall finish, white louvers and red curtains in the child's room read the same opening configuration, keeping the inside and outside aligned.

The front shrubs return to the exact rounded leafy crown construction used before v19, with `site.shrubs` configured to **0.98 m height**, **0.98 m width** and **0.86 m depth**. The pointed-spray hedge and its later 1.25 m height estimate are superseded. The original front path stays open, and the young oak keeps its deterministic seed, shape and era scaling.

These corrections preserve the building footprint, room dimensions, roof surfaces, porch posts and front-door opening. They apply in both years. The front width and shrub dimensions remain modeling estimates.

[Restored front](../dist/previews/front-restored-v24.webp) · [Six-pane grid and white shutters](../dist/previews/front-six-pane-v24.webp).

## Driveway and northwest entrance

`IMG_0082.webp` looks north along the driveway. The small, high opening fits between the range hood and the upper kitchen cabinets, centered above the sink. The larger opening lies beyond the cabinets toward the buffet. The photo shows the two dark screens, louvered shutters, and aligned heads. The fitted dimensions and room positions are estimates. The driveway is open in both years as Jared remembers it.

| West opening | Center Z | Width × height | Sill above floor |
| --- | --- | --- | --- |
| Kitchen sink | −8.28 m | 0.86 × 1.10 m | 1.04 m |
| Buffet end of kitchen | −11.52 m | 1.60 × 1.43 m | 0.71 m |

The cream gables show vertical seams and small notches above the brick in the driveway and east passage views. The model uses individual boards about 18 cm wide with beveled edges, clipped to each roof slope. The exact wood profile and spacing are inferred.

`IMG_0080.webp` places the center of the north-facing utility door about two door widths west of the patio corner. The meter and cabinet occupy the brick pier between the corner and the door. The wall farther west is partly hidden by the garage in this view. The model places the earlier utility window and sewing table in that bay. This is the least certain part of the placement.

[Driveway](../dist/previews/west-driveway.webp) · [North entrance](../dist/previews/north-utility-entry.webp)

## East side yard

IMG_0074 and IMG_0075 look toward the backyard with the family house on the left. IMG_0078 looks back toward the street from the northeast corner. The large window at the right edge of IMG_0078 is on the previously modeled north face. The neighboring house and second condenser visible across the boundary in IMG_0075 are separate from the family parcel.

| Opening from street to backyard | Inferred interior | Width × height | Evidence |
| --- | --- | --- | --- |
| Frontmost | Child’s bedroom | 1.13 × 1.32 m | The edge of an opening appears at the left of IMG_0074. Its width is the least certain. |
| Broad, divided opening | Office | 1.82 × 1.37 m | Two dark panels, a narrow central metal bar and a projecting sill are clear in IMG_0075. |
| Smaller opening beyond the condenser | Master bath | 0.82 × 0.77 m | A higher sill and shorter opening correspond to the bathroom zone between the office and rear bedroom. |
| Near the rear corner | Master bedroom | 1.10 × 1.36 m | IMG_0078 shows the side opening before the corner turns onto the north face. |

Both years share the openings. Room assignments follow the existing partitions. The outdoor unit is between the office and bath windows, alongside the brick wall on the house side of the fence. The low rectangular cabinet, louvered coil faces, propeller fan and concentric wire guard are an unbranded 1980s interpretation. The photos locate the equipment but do not establish the earlier make, model or finish.

## Master-window correction

Viewed from the backyard in `IMG_0079.webp`, the fence is at the left (east) and the courtyard is at the right (west). After allowing for perspective, the two centers sit about 18% and 69% of the way across the brick wall from its east corner. The framed widths are about 16% of the wall span. The heads sit just below the soffit, and a broad brick pier separates the windows. Both years use the same geometry.

On the model’s 6.27 m brick face, the centers are X = 6.83 m and 3.65 m respectively. Each brick opening measures 0.93 × 1.36 m, and each casing is about 1.00 × 1.47 m. The bottom of the opening is 0.865 m above the bedroom floor. These dimensions come from the scaled photograph. The older photos continue to guide the sash details.

The estimated closet partition previously met the brick wall inside the courtyard-side opening. Its last 0.38 m now turns around the window, leaving the full width visible from the bedroom and retaining the original closet doorway. The small recess is a modeling inference. The photograph shows only the exterior.

The open garage bays, stored garage belongings, front entrance, interior room connections, calibrated site dimensions, and car placements are preserved. The later rear-door correction is described below. Roof and ceiling details remain in their existing visibility groups for cutaway views.

These exterior finishes and details use original procedural textures and geometry. The television slideshow contains the family photos used for the historical reconstruction. IMG_0079 serves as a separate architectural reference.

## Window and roof-corner refinement

The follow-up attachments are `IMG_9949(1).jpeg` (the pool and broad backyard window), `IMG_9950.jpeg` (the adult bicycle with yellow child carrier and house behind it), and `IMG_9959(1).jpeg` (the spring horse and projecting roof corner). These file names describe the actual supplied copies, including their suffixes.

The broad family-room opening is still **2.60 m wide by 1.40 m high**, at the same north-facing courtyard wall position. Its frame now has a **1.348 m fixed center** between two **0.626 m side units**. Pale metal perimeter rails sit in cream casing, with narrow dark tracks and glazing seals. The center is visibly wider than the side units, matching the relationship seen behind the pool. Thin upper divisions sit above broad lower lights; double-hung side units have separate offset upper/lower glazing, an overlapping meeting rail, a small latch and a light lower screen. The heavy uniform full-height grid and strongly green glass have been replaced.

The earlier window pass applied this layered frame construction to the front banks, west-side opening and rear windows while preserving their then-current aperture bounds. Its front middle and east banks had wider central lights. The v24 front grid and east/front width correction supersede that treatment only on the front facade. Each north master opening remains a separate window on the same wall. The photographs do not expose every rear sash corner or pane clearly, so concealed rear divisions and hardware positions remain interpretations. Glazing uses a restrained neutral blue-gray tint.

Gutters now have an **open folded channel and rolled cream front lip** instead of solid circular pipe geometry. Rear downspouts have a slightly flattened rectangular cross-section, smooth offset elbows, wall straps and open lower shoes. The newly emphasized downspout is on the **north face just east of the projecting east/master wing's northwest corner**. Its upper offset connects the roof-edge gutter to the brick wall, following the relationship in the horse photograph.

That same north eave carries a **two-head directional fitting**. A round aged-cream wall plate supports short articulated arms, dark sockets, flared pale reflector bulbs and white circular faces. One head aims northwest/down and the other northeast/down. The mount is at approximately **(X 2.415, Y 2.660, Z −16.109) m**. This placement and the precise aim angles are inferred from the photograph. The distinct single bare-globe courtyard light visible in the other historical image remains in place.

These architectural details appear in **both 1982 and 1986**. No photo establishes a change between the two years. The gutter and lamp refinement added no collision boxes and retained all **74 house/garage collider records** then present. The house still batches details by material and visibility category. Roof gutter sections follow roof visibility; wall-mounted pipes and fittings remain with the shell.

`house.group.userData.windowDetails` records each unit's frame layout and world position. `house.group.userData.roofPhotoDetails` records the downspout paths and paired-light mount/directions for review and reproducible camera placement.

## Rear roof, service assembly and confirmed exits

`IMG_0032.jpeg` clearly shows three different roof fittings. Their shapes and relative scale guide the models; exact positions and dimensions are estimates. Every flashing plate and collar follows the actual existing roof plane. Roof surfaces, valleys and ridges are unchanged.

| Detail | Model X, Z | Roof-contact Y | Estimated size above the roof |
| --- | --- | --- | --- |
| Silver turbine with curved ribs | +0.30, −8.40 | 4.291 m | 0.576 m head diameter, 0.646 m overall height |
| Small weathered capped vent | −2.55, −7.95 | 4.462 m | 0.210 m cap diameter, 0.383 m height |
| Short dark pipe on the west wing | −4.25, −12.60 | 3.472 m | 0.088 m pipe diameter, 0.324 m height |

The turbine has a rounded silver head, curved folded seams and a short throat. The small capped vent has a weathered hood and stem; the short pipe has an open rim and recessed dark bore. The photo does not establish the precise functions of the two smaller fittings. Their geometry is merged with the existing roof visibility category, so all three disappear in roof-off views. Existing cream gutters, eaves, downspouts and lights already represent the photographed construction and are retained without duplicate channels.

The round meter and tall gray service cabinet are placed on the **west wing's north wall**, at **X −3.92 m, Z −14.458 m**, between the patio corner and the utility door. The cabinet is modeled **0.30 m wide, 0.62 m high and 0.14 m deep**, centered at **Y 1.22 m**; its top lip is 0.318 m wide. The meter is **0.218 m in diameter**, centered at **Y 1.93 m**, with a pale face, metal housing and rounded glass cover. Small seams, vertical weathering, conduit saddles, an offset conduit and a short dark drip loop capture the visible character. The narrow cabinet aspect ratio and exact placement are interpretations constrained by the existing wall openings. No brand, meter reading, wiring arrangement or concealed equipment is claimed. This wall-mounted assembly remains visible with the shell and adds no independent collision box.

Jared confirmed that the **narrow white glazed door belongs to the kitchen** and the **far-right screen door belongs to the utility room**. The model now follows those room assignments:

| Exit | Model center X, Z | Clear opening | Outward direction |
| --- | --- | --- | --- |
| Kitchen multi-light door | −3.300, −12.000 m | 0.82 × 2.04 m | East, into the courtyard |
| Utility screen door | −5.200, −14.458 m | 0.90 × 2.04 m | North, behind the utility wing |

The exact dimensions, pane count and positions within the confirmed rooms remain estimates. The kitchen door has a white lower panel and upper divided glazing; the utility door has a white frame, two dark screen panels and a solid lower panel. Both have a 0.50 m landing and a further 0.32 m lower step. Their finished threshold is at **Y 0.465 m** and the lower step top at **Y 0.3165 m**. The former provisional utility opening on the west driveway-facing wall is filled with continuous exterior brick and interior finish. The family room retains its broad window and has no exterior door. That rear-door pass preserved the interior partitions and all eight then-current window units; the later east/front width correction is described above.

The original door-opening control operates all three exterior leaves and their matching closed-door colliders. In the rear-door pass, the house/garage collider count changed from **74 to 78** only through the deliberate rear-door and wall replacements; all **59 collider records outside the three affected wall runs and rear-door records** were unchanged. At that stage, a focused geometry check confirmed unchanged front-entry, porch, gable and roof-surface vertex data, unchanged window metadata, finite geometry, and actual roof-ray contact at each vent base. These are historical results from that pass, not validation claims for the subsequent v24 front-window change. All rear additions apply in both eras. `house.group.userData.rearPhotoDetails`, `kitchenDoor`, `utilityDoor` and `rearDoorCorrection` record the references, placements, opening states and uncertainty.

## Yard and boundary details

The rear boundary uses red-brown horizontal boards woven around upright supports, based on the fence behind the hammock in `IMG_9952.jpeg`. The newer `IMG_0023.jpeg` and `IMG_0024.jpeg` establish the east side's natural vertical timber, clipped board tops, narrow gaps and supporting rails. These changes preserve the existing fence lines and collision boundaries. The west boundary retains its earlier vertical-board interpretation. See [new backyard-photo details](BACKYARD_PHOTO_DETAILS.md).

The pool is approximately 1.80 m across and 0.20 m high, with a soft white inflated rim, shallow water, and small original blue aquatic drawings. The rope hammock has genuine openings in its diamond net, wooden spreaders, a wall-mounted eye on the garage, and a binding around the existing tree. The separate garden post is removed. A small slatted child swing, blue/cream chair webbing, raised green planter and terracotta flower pot are also supported by the photographs. See [backyard notes](BACKYARD_MEMORIES.md) for placements and remaining uncertainty.

The red street bicycle, white spring horse and navy/cream baby carriage are detailed in [photo-prop notes](PHOTO_PROPS.md). Their sizes are practical estimates from the photographed proportions: the horse and frame are approximately 1.08 m high, and the carriage approximately 1.20 m high and 1.29 m long. Their precise resting positions are inferred; the original building, street and yard calibration remains authoritative. In v24 the child's bicycle receives a color exemption on its finished mesh batches, preserving its original red enamel on the street. Mom's green bicycle and yellow child carrier retain their 1982 appearance. The tall patio plant introduced from `IMG_0032.jpeg` is removed, including its soil circle and stalk collider; the green woven chair, established planters and confirmed rear entrances remain.

## Review views

[Version 24 front](../dist/previews/front-restored-v24.webp) · [Six-pane front windows](../dist/previews/front-six-pane-v24.webp) · [Restored red bicycle](../dist/previews/red-bicycle-restored-v24.webp)

The following earlier views retain their original provenance; the v24 front and bicycle corrections above supersede the corresponding historical appearances.

[Refined backyard window](../dist/previews/family-window.webp) · [Two north-facing master windows](../dist/previews/master-north-windows.webp) · [Roof-corner gutter and downspout](../dist/previews/roof-corner-detail.webp) · [Paired directional light](../dist/previews/roof-paired-light.webp) · [Earlier front view](../dist/previews/front.webp)

[Backyard overview](../dist/previews/backyard-photo.webp) · [Garage-side hammock and carriage](../dist/previews/hammock-photo.webp) · [Inflatable pool](../dist/previews/pool-photo.webp) · [Spring horse](../dist/previews/spring-horse.webp) · [Earlier red bicycle model](../dist/previews/red-bicycle.webp)

These views are rendered from the actual scene meshes, material colors and procedural texture maps. Texture transformations preserve the browser's physical brick and shingle scale. Offline lighting and tone mapping approximate the interactive renderer.
