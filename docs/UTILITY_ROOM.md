# Utility room

The utility room follows Jared's explicit placement directions and the supplied family-video stills IMG_0219 through IMG_0227. The arrangement is shared by the application's **1981 and 1987** states. The photographs establish recognizable forms, but do not supply measured furniture dimensions or reliable paint and enamel colors. Dimensions, exact shades, hidden construction and small controls are fitted reconstructions.

## Layout

| Location | Reconstruction |
| --- | --- |
| West wall, facing east | Side-by-side cream Maytag washer and dryer with raised black control panels, pale dials and silver trim. The washer has a rectangular top-loading lid. A cream open storage cabinet hangs above both machines. |
| Northeast corner | Dark brown wooden sewing cabinet facing south, with a brown modeled sewing machine, knee opening, right-side cupboard and small drawer. A white wire shelf with triangular brackets holds a brown football with white end stripes and a few storage boxes above the machine. |
| Southeast corner | Cream insulated cylindrical water heater with two horizontal retaining bands, a jacket seam, a metal flue and service pipes. Its access cover faces west into the room. |
| South partition | The existing framed *Big City Four* poster remains separate from the west-wall laundry cabinet. |

The internal doorway between the kitchen and utility room keeps its recently corrected center at `utilityDoorX = -5.82`. The separate north-facing utility exit to the yard is also preserved. Model north is negative Z and east is positive X. The furniture changes do not redefine the house footprint or move either doorway.

## Photo evidence and interpretation

| Reference stills | Visible evidence and modeling decision |
| --- | --- |
| IMG_0219, IMG_0220 | Laundry appliances with light enamel bodies and raised dark control consoles. The washer has a large circular selector on the right and smaller pale controls near the center. Cream enamel and restrained silver details represent the appliances without copying the strong green cast across the filmed screen. Maytag identification comes from Jared. |
| IMG_0221 | A pale painted cabinet with a substantial frame and open shelves, containing folded dark items and household containers. The modeled cabinet preserves that open appearance above the laundry pair. |
| IMG_0222, IMG_0223 | Water-heater plumbing and a padded light-colored cylindrical jacket with horizontal bands. These guide the cream insulation, flue and service-pipe details. |
| IMG_0224, IMG_0225 | Brown sewing cabinet or worktable, its knee recess and cupboard, papers on the top and a brown football with white end stripes. The machine is obscured, so the brown modeled machine follows Jared's description without claiming an exact make or model. |
| IMG_0226, IMG_0227 | White wire shelving, wall brackets and stored household objects above the sewing area. The football is placed on the shelf above the machine as Jared explicitly requested. Its shelf placement comes from that direction; it appears lower in the supplied stills. |

The later footage guides the shared room reconstruction. Applying the arrangement to both supported years does not establish that every small stored object remained identical throughout the intervening years. Indistinct object labels and machine details are represented simply.

## Viewing the room

- [Utility room and west-wall laundry](https://mcknight-childhood-home.scalykiwi8.chatgpt.site/?view=utility&year=1987)
- [Northeast sewing cabinet and football shelf](https://mcknight-childhood-home.scalykiwi8.chatgpt.site/?view=utility-sewing&year=1987)
- [Southeast water heater](https://mcknight-childhood-home.scalykiwi8.chatgpt.site/?view=utility-heater&year=1987)

Change `year=1987` to `year=1981` to inspect the same layout in the earlier state. The room models are built in `dist/js/kitchen-utility.js`. The utility narrative in `scripts/create_furnishing_plan.mjs` follows this arrangement so regenerated furnishing documentation remains consistent with the room.

## Verification

All 50 existing geometry checks pass. The application event and movement checks also pass with their simulated DOM and renderer. A separate 25 mm navigation-grid review confirms that the 0.22 m-radius walking avatar can pass through the kitchen doorway and north yard exit and approach both Maytags, the sewing cabinet's knee recess and the heater's west-facing access cover in both years. The three room-view starting positions are clear of collisions.

The preview browser in this editing session could not initialize WebGL. These checks establish geometry, placement and navigation behavior; they do not establish final browser appearance or graphics performance.

The original family-video stills are reference material and are not added to the public repository by this update.
