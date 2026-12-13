# Parent and Child exploration

Use **Parent** or **Child** beside the remembered-year buttons to change the first-person perspective. Selecting either returns to **Walk**. Changing the year keeps the selected role and updates its height and movement speed. The default is **1987 Parent**.

## Heights and movement

The specified heights are the camera's exact distance above the current floor, ground or fort platform. The house and belongings keep their existing scale.

| Year | Role | Camera height | Normal movement | Forward boost |
| --- | --- | --- | --- | --- |
| 1981 | Parent, mother | 5 ft 6 in / 1.6764 m | 1.75 m/s | 2× |
| 1981 | Child, crawling baby | 12 in / 0.3048 m | 0.35 m/s | None |
| 1987 | Parent, father | 6 ft 3 in / 1.905 m | 1.75 m/s | 2× |
| 1987 | Child | 45 in / 1.143 m | 1.25 m/s | 2× |

Movement speeds are interaction tuning, not historical measurements. Riding and swinging use seated viewpoints. Climbing follows the ladder, and the child can stand and move around on the fort platform at the selected year's height.

## Details visible only to the child

The red glass fragments behind the garage and the Jeep's complete decorative machine-gun turret appear only in **Child** view. The Parent still sees and can drive the Jeep, with its turret assembly hidden. These childhood belongings remain absent in 2026.

A black Labrador sleeps on the front lawn of the neighbor immediately **west** of 5706. It has a resting head, closed eyes, floppy ears, folded legs and a relaxed tail. Only the Child can see it. The dog appears in all three years, since no year restriction was requested; it is outside the future home's empty backyard. Its exact size and resting position are interpreted from the description.

Role visibility changes immediately with the Parent and Child buttons, including at initial load and after switching years. The dog and glass are visual details without collision or interaction targets.

## Controls and activities

**W / Up** and **S / Down** move forward and backward. **A / Left** and **D / Right** turn. Drag the scene to look around. On a phone, use the movement pad and drag the scene to look. Tap forward, release, then hold forward again for a boost; Shift is an optional keyboard shortcut. The crawling baby does not receive a speed boost.

**Space** or the touch **Interact** button performs the displayed action. One press starts one action, so holding Space does not repeatedly mount or dismount.

| Activity | Parent | Child |
| --- | --- | --- |
| Explore the home and use ordinary household interactions | Yes | Yes |
| Drive the family cars | Yes | No |
| Ride the photographed bicycle or tricycle | No | Yes |
| Climb the fort ladder and move on its platform | No | Yes |
| Go down the blue slide | No | Yes |
| Ride the available swings and wooden glider | No | Yes |

Approach the bicycle or tricycle, press **Space**, and use the same movement controls to pedal and steer. Press **Space** again to get off at a clear position beside it. The bike and tricycle keep their modeled wheels, frame, and photographic details as they move; the bicycle has a carrying pouch by its handlebars.

Approach the ladder **behind the fort** and press **Space** to climb. At the top, the child remains on the platform until choosing an action. Move toward the blue slide entrance and press **Space** to slide down, or move toward the ladder opening and press **Space** to climb back down. Approach an available swing and press **Space** to start swinging; another press gets off. Equipment availability continues to follow the selected year.

## Safe transitions

Switching role first leaves any car, cycle, or play activity at a clear ground position. The taller Parent view must also have room to stand. If a safe role transition cannot be completed, the current role remains selected and a message explains what to move away from. Cars remain unavailable to the Child, and cycles and play equipment remain unavailable to the Parent even if an old interaction prompt was displayed.

Changing year first leaves a cycle or play activity, and declines the change if no safe exit is available. A driven car pauses and keeps its occupant. Newly appearing objects are checked for overlap, and the selected role's camera height and labels update for the new year.

Changing to an overview or hiding the page pauses active movement. Returning to Walk resumes the current activity without retaining held keys or a delayed burst of motion. Room-entry actions leave the activity before placing the visitor inside.

## Verification and implementation

Profiles live in [`walk-view.js`](../dist/js/walk-view.js), the two-button control in [`perspective-controls.js`](../dist/js/perspective-controls.js), cycle motion in [`cycle-riding.js`](../dist/js/cycle-riding.js), and fort/swing motion in [`backyard-play.js`](../dist/js/backyard-play.js). The application owns transitions between activities and roles.

Run `node scripts/verify_perspectives.mjs` for exact heights, speeds, permissions, accessible button state, current-year labels, and declined role changes. Cycle, play, and application checks validate movement, geometry, collision, permissions, and transitions without requiring WebGL. Automated checks do not establish the final GPU-rendered appearance.
