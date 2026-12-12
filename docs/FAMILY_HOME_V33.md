# v33: the family home in 1981 and 1987

## Requested changes

The normal startup view is **Walk** at the existing front approach. The default year remains **1987**. Both year buttons and every year-change announcement contain only the numeric year. The page description refers to family memories. Explicit view links still work, including `?view=aerial`, and legacy year aliases remain supported.

The visible sky dome, scene background, distant fog and upper reflection gradient now share a blue palette. The unlit dome uses blue vertex colors over the entire sphere, including below its horizon, and carries the existing color-preservation flags. The neighborhood keeps its approved treatment. Sky color is independent of the chosen year and of the visitor's position inside or outside the lot.

In the **1981 family room**, the light natural wooden crib follows IMG_0049. It has open slats, a lower room-facing rail, blue fabric, low casters and a curved pale mobile stand carrying a yellow star and patterned white cloud. It is separate from the existing bedroom crib. Exact dimensions and hidden construction are reconstruction estimates.

The green padded chair, its cushion and afghan, the phone table and all its supported objects, and the three child drawings appear only in **1987**. The separate hexagonal table and large brass urn lamp remain in both years. The 1981 dresser's yellow drummer lamp now faces south into the room, with unchanged position and scale.

Each **1987 patio backrest** has exactly four modeled tuft buttons in one square. The cloth has real depressions around the button stems. The old printed dot grid and single central button are gone. Back padding is 120 mm thick and seat padding 112 mm thick, retaining the original chair bounds and floor collisions. The blue frames, table, umbrella and planter stay in place.

IMG_0049 is appended to the television as slide 57. IMG_0053(1) is byte-identical to the existing patio photograph and is recorded as an alias without another slide. The prior 56 prepared images, manifest records and catalog records remain unchanged. The 57-photo sequence uses five seconds per image, a nominal 4:45 loop.

## Verification

| Check | Result and scope |
| --- | --- |
| Actual geometry and navigation | 39 groups passed; all 17 rooms remain reachable in both years. |
| Era visibility and stable resources | 10 groups passed, including the newly dated family-room objects. |
| Actual application integration | 40 checks passed for default desktop, default touch and an explicit aerial startup link. Uses the real app and geometry with mocked DOM/WebGL and fixture slideshow I/O. |
| Family-room crib | 7 focused groups passed for slats, rails, casters, mobile support, bedding, inventory, collision containment and resource stability. |
| Patio cushions | 8 focused groups passed, including raycasts against the actual depressed cloth and four button crowns/stems per backrest. |
| Dresser lamp | Actual face vertices point south. The other three lamp variants retain their pre-change metadata and geometry hashes. |
| Family-room layout | 15 groups passed, with no active furniture overlap and both 44 cm and 70 cm routes between hall and kitchen. The blue counter and cookie jar remain visible from the room center. |
| Slideshow | 12 groups passed; append reproduction and unchanged prior records verified. |

The 1981 conservative clear floor inset is **2.71 × 2.13 m**, immediately south of the rocking horse. The 1987 inset remains **2.75 × 1.79 m**. These refer to clear walking-collider rectangles and can include intentionally walk-through table geometry. The old v29 audit's early three-chair/three-table assumption was updated to the requested two-chair/two-table-plus-crib inventory.

## Visual review

The saved previews use actual scene meshes, transforms, materials and textures. The family-room view shows the new crib and mobile, the preserved lamp table and the plain 1981 paneling. The dresser close-up confirms the lamp's face is directed into the room. The patio close-up and set view isolate the actual patio furniture at its unchanged world coordinates; house, ground and sky are omitted so the cushion shape can be inspected clearly.

Offline CPU lighting and color management approximate the browser's appearance. These are model renders, not live browser screenshots. The existing preview browser's disabled WebGL prevents a native GPU playthrough. The application-state and geometry checks remain distinct from that unperformed GPU check.

See [render provenance](../dist/previews/v33-review-provenance.json), [crib evidence and measurements](FAMILY_ROOM_CRIB.md), [patio geometry](PATIO_PHOTO_SET.md), [year assignments](ERAS.md), and [slideshow handling](TV_PHOTO_SLIDESHOW.md).
