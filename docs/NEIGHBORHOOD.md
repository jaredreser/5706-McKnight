# McKnight Street neighborhood context

The original house, detached garage, parcel, driveway, front path and street width retain their existing dimensions and positions. This pass gives front-yard views a surrounding block: neighboring ranch houses, mature spreading trees, the opposite sidewalk and grass verge, and an approximate eastern Landsdowne junction.

## What the photographs establish

`IMG_9925.webp` and `IMG_9926.webp` show the immediate western neighbor's low brick body, pale projecting front gable, paired windows and rear garage relationship. `IMG_9923.webp` and `IMG_9924.webp` establish similar nearby low rooflines and front planting. The long western view in `IMG_9928.webp` shows a repeated rhythm of one-story ranch roofs, mature trees, broad green lawns, narrow sidewalks, grass verges, rolled curbs and slim curved street lamps. `IMG_9927.webp` establishes that the eastern intersection is nearby. `IMG_9929.webp` provides the relative lot rhythm and the eastern street relationship.

These photographs support the street's character. They do not establish every neighboring floor plan, historic finish, tree species, tree position or intersection dimension. The neighbors are deliberately generic, without fabricated address labels. The approximate context is documented separately from the calibrated childhood property.

## Layout

`site.neighborhood.lots` contains **19 generic ranch houses**: seven west of the original property, one immediate eastern corner neighbor, nine across the street, and two farther silhouettes beyond the junction. Six have separate rear garages; selected others have attached garage doors. This produces **25 main building/garage assemblies**, plus projecting front bays.

The nearer western neighbor includes the recognizable pale front-gable projection and paired window. Other houses vary in width, setback, low gable/hip roofs, shallow porches, shutters and attached or detached garage treatment. Closed neighboring shells have solid collision, while their porch roofs and eaves do not create broad invisible barriers.

McKnight retains its **7.6 m** curb-to-curb width. The opposite verge mirrors the established **2.34 m** grass strip and **1.07 m** sidewalk. Context extends westward along roughly 200 m of front-yard views, with road and lawn continuing beyond the modeled homes. Walking/driving bounds are now X = **−180 to 78 m**, Z = **−49 to 72 m**.

The approximate Landsdowne crossing is centered at **X = 39.3 m**, with a provisional **7.6 m** width and **3.2 m** corner radii. Its north/south road extension, corner curbs, sidewalks and distant trees create an open visual continuation. This is an interpretation of the supplied aerial, not a surveyed intersection.

Every added driveway has a true curb interruption and a sloped apron between the road and sidewalk. The rest of each driveway is level. Neighboring curb flares remain inside their generic lot widths so neighboring turf cutouts do not overlap. Long grass verges are triangulated as independent panels around the openings and then merged into one material batch; this preserves the original driveway and front-path curb openings as well.

## Trees and street details

There are **29 context trees: 26 mature deciduous/oak-style trees and three tall pine-style evergreens**. Curved tapered oak trunks divide into sweeping boughs and forked limbs. Irregular crown clusters and separate small leaf sprays create varied, partly open canopies. Front trees, a few rear trees and farther silhouettes establish the canopy rhythm in both directions.

The three pines replace the eastern neighbor's formerly generic front oak. `IMG_0031.jpeg` and `IMG_0033.jpeg` show long exposed trunks and sparse, layered needle crowns beside the childhood home's eastern porch end. The reconstruction uses tapered trunks, uneven horizontal boughs, small elongated foliage tufts and fine needle sprays. The approximate positions are **(12.20, 5.20), (14.80, 4.65) and (17.10, 5.75)**, with estimated heights of **12.80, 12.10 and 10.65 m**. The photographs establish the broad tree form and relationship to the house, not surveyed trunk positions or exact species. Placing these trees on the eastern neighboring lot is an interpretation of the visible porch and lot relationship. They remain wholly monochrome, including any overhang; the family's era-specific young oak is unchanged.

Only the narrow trunks block movement. Crowns, roots, limbs, leaves and low foundation hedges do not create large collision volumes. Three slim curved street lamps follow the visible street-light character. A small neutral octagonal junction sign marks the approximate crossing without an invented street label or historical sign claim.

The existing cable-support tree at approximately **(10.55, −25.35)** remains separate and unobstructed. No new building, garage or trunk overlaps it, and no new neighboring collider enters the original parcel.

## Selective monochrome

All neighboring buildings, trees, hedges, porch slabs and street furniture use authored neutral materials. Their group and meshes carry `userData.monochrome = true`, including overhanging branches.

Within the neighborhood builder, **grass and street pavement**, including the junction and roadway slab joints, carry `userData.keepColor = true`. Sidewalks, neighboring driveways, front walks and curbs are not exempted; the parent application's world/parcel shader makes those off-property surfaces grayscale. The original property's own surfaces retain their color through that existing parcel boundary rule.

Two exceptions for family belongings are supplied by their own builders: the Mustang, Volvo and Jeep inherit a color exemption from their common vehicle group, and the cable car's dedicated yellow material preserves its triangle, two grips and yellow trolley parts. The cars retain their original paint and decals on the street and when driven beyond the lot. The yellow grip remains yellow even where the cable reaches across the fence. These exemptions do not affect neighboring houses or trees; the east cable-support tree, including its overhanging branches, remains forced monochrome.

The neighborhood builder downloads no models or textures. Brick, shingle and bark detail are original procedural textures; simple neutral material fallbacks work without a canvas. No map or street-view screenshot pixels are redistributed in these geometry assets.

## Front-oak year distinction

`buildGrounds` now returns `setEra(year)` and `getEra()`. The configured `site.sapling.height` remains the corrected **1986 reference of 1.3716 m**, with a **0.90 m** maximum crown width. The inferred younger **1982** version is **0.762 m** tall with a **0.52 m** crown.

Both versions use the same normalized geometry and exact lawn anchor. Scaling is applied from the preserved base transform, not repeatedly accumulated. The actual transformed leaf/stem vertices keep the requested total height and width, and the lowest point remains at Y = **0.15 m**. Other front planting and all lot dimensions remain unchanged.

## API and performance

```js
buildNeighborhood(THREE, site, mats = {})
// returns { group, colliders, metadata }
```

`metadata.buildings` records generic building bounds and types. `metadata.trees` records trunk positions and crown estimates. Metadata also exposes overall bounds, the protected original parcel, the approximate junction and suggested east/west/block-aerial camera positions. No adjoining house receives an invented historical address.

The completed neighborhood uses **14 draw meshes and 222,976 triangles**. Building details, roof faces and curved tree limbs are batched by material. Tree crowns, leaf sprays, foundation hedges, pine tufts and needle sprays use five shared instanced meshes. The **62 collision boxes** cover building bodies, projecting bays, trunks and narrow lamp/sign posts, not grass, road surfaces or broad canopies.

`node scripts/verify_neighborhood.mjs` checks finite geometry, the original parcel and street width, performance bounds, all 19 driveway ramp heights, both original curb openings, open road samples, protected cable-tree clearance, selective-color tags and exact oak vertex dimensions in both years. The existing parent geometry/navigation suite remains responsible for the full home's room and furnishing routes.
