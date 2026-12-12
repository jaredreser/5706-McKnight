# Double front entrance from IMG_0046

Jared's new photograph confirms a pair of front doors and **5706 centered above the entrance**. He also corrects the two walkthrough dates to **1981 and 1987**, with dark doors in the early view and light doors in the later view.

## Photographic evidence and modeled details

The original portrait print shows two separate door leaves with a central meeting line. Each leaf has two small upper glazed openings, two tall rectangular middle panels and two shorter bottom panels. The center hardware includes paired long brass pulls; a brass mail slot is visible on the left leaf and a deadbolt on the right. Pale casing surrounds the opening, and warm bronze-colored numerals sit above its center.

The new `dist/js/front-entry.js` constructs those details as regular meshes. The upper lights occupy actual gaps between stiles and rails. Eight recessed fields and beveled molding frames form the lower panels. The house batches the geometry using its existing material and visibility categories.

| Feature | Current model |
| --- | --- |
| Overall doorway | Existing 1.38 m width and 2.12 m height |
| Leaves | Two, with a narrow central join |
| Upper lights | Four total, two per leaf |
| Tall middle panels | Four total, two per leaf |
| Short lower panels | Four total, two per leaf |
| Handles | Two bowed brass pulls with upper and lower plates |
| Mail slot and lock | Left mail slot, right deadbolt |
| Head casing | Pale cream, 0.13 m high, centered on the opening |
| House number | Four mesh numerals spelling 5706, centered at X 1.35 m |

The number is built from three-dimensional strokes. It therefore appears in both browser and headless model builds without needing a canvas font. It belongs to the fixed shell, so opening the door leaves for walking does not hide the address. The previous number positioned left of the entrance is replaced; the separate curb address remains.

The existing aperture, porch, floor levels, wall layout and door collider retain their positions. The head casing reaches Y 2.715 m, beneath the established porch ceiling at Y 2.7325 m. All dimensions, concealed construction and exact paint or hardware finishes remain reconstruction estimates. The new photograph establishes visible relationships and detail, rather than surveyed measurements.

## Colors and dates

| Part | 1981 | 1987 |
| --- | --- | --- |
| Door leaves and moldings | Dark charcoal blue | Warm white |
| Recessed panels | Slightly darker blue-gray | Slightly darker warm ivory |
| Surrounding casing | Pale cream | Pale cream |
| Numerals | Warm bronze | Warm bronze |

The exact colors are visual interpretations under the photograph's lighting. Jared explicitly confirms the dark/early and light/later assignment. Year switching changes the existing paint materials in place and keeps the opening, mesh, material and collider identities stable.

The corrected early/later years apply to the whole walkthrough, including its furniture, trees, swings, bicycles, shutters, captions and floor plans. Prior object assignments remain corresponding early/later states. Actual historical dates such as the 1982 Volvo model, March 1982 photo captions and toy release years are preserved. [Current era contract](ERAS.md).

## Original photograph and television copy

The source is preserved byte for byte at `assets/source/family-photos/IMG_0046.jpeg`. Its SHA-256 is `df60d81531c974814967e1c9c07c30c06008e264fe08047da3641f0a127fa12f`. The prepared 640 × 960 portrait image is the 50th TV photograph. The established manual projective crop removes the surrounding modern display and desk while retaining the photographed adult, baby, doors and number. No exact year is inferred for this new image. [Slideshow preparation and inventory](TV_PHOTO_SLIDESHOW_ASSETS.md).

## Verification and review

The full geometry suite passes 39 groups, including new checks of both leaf bodies, four actual glazing apertures, eight panel fields, both handles, the mail slot and deadbolt, and numeral geometry centered above the opening. It verifies that the fixed frame and numerals remain visible when leaves are hidden, while the door collider follows the opening state. Repeated year changes preserve resource and collider identities and restore the requested colors.

The era suite passes 10 groups. The actual application event/state suite passes 39 checks for each of desktop and touch input, including both new year buttons and the live door-paint changes. These checks do not use a WebGL renderer. The available cloud browser has disabled graphics acceleration, so offline renders of the exported actual scene provide the visual review.

[1981 entrance](../dist/previews/front-entry-1981-v30.webp) · [1987 entrance](../dist/previews/front-entry-1987-v30.webp)

The [review provenance](../dist/previews/v30-review-provenance.json) records each view's source hashes, image-asset hashes, year and camera. Both views use the same camera and lighting setup.
