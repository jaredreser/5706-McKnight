# Childhood comic covers

Jared requested **The Time Machine** on the desk and **Off on a Comet** on top of a comic stack in the closet. In this bedroom pass, “desk” is interpreted as the existing low wooden play table in the child's room. No specific cover printing was supplied, so the model uses the vintage painted **Classics Illustrated** covers, issues 133 and 149.

## Placement

| Object | Position X, Z (m) | Support height above floor | Placement |
|---|---|---|---|
| The Time Machine | 5.05, -3.015 | 0.36 m | Front-center of the low wooden table; cover faces the room doorway |
| Off on a Comet stack | 4.14, -5.17 | 0.28 m | Six thin comics inside the child closet |
| Low closet shelf | 4.00, -5.17 | Top at 0.28 m | Below the short shirts, west of the clear closet entry |

Each visible top cover is 0.218 m wide. Its depth follows the image aspect ratio, approximately 0.32 m. Actual artwork occupies a single upward-facing plane above the paper pages; it is not repeated on the book edges or stretched around a box. The small supporting shelf is inferred for the requested placement, not established by the photograph.

The Time Machine cover now faces the actual `child-entry` doorway at X 2.95, Z -4.85 m. Its yaw is derived from that opening's center, currently -131.1473 degrees. The printed bottom edge points northwest toward the approaching reader; the title edge points away from that reader. This uses the existing cover UVs and preserves the artwork, paper dimensions, support height and 1986 visibility. A 0.14 m westward and 0.04 m northward shift keeps the diagonal comic on the table. Its closest visible corner remains approximately 8 mm inside the table edge, and its projected outline clears the actual racing-surface triangles by approximately 62 mm. The track and controller do not move. These are model clearances, not measurements recovered from the photograph.

## Image sources

- **The Time Machine:** [issue identification and vintage printing information](https://www.comics.org/issue/515312/); [cover scan](https://i.pinimg.com/736x/5d/dd/52/5ddd52c7f9b254052fcb190204541431--time-machine-movie-the-time-machine.jpg). This scan shows a 25-cent cover. The choice is not a claim about Jared's exact copy.
- **Off on a Comet:** [William B. Jones, Jr., Verniana, figure 24](https://verniana.org/volumes/04/HTML/WilliamJones.html); [cover scan](https://verniana.org/volumes/04/images/Jones/EnlargedImages/jv24.jpg).

The publication artwork and branding belong to their respective rights holders. No public-domain status is asserted. Only two low-resolution cover images are included as details on the remembered books; no comic interiors are included.

## Reproducible processing

`scripts/prepare_comic_covers.py` crops narrow scan edges and resizes each source to 384 pixels wide using Lanczos downsampling. The Time Machine becomes 384 by 562 pixels; Off on a Comet becomes 384 by 564. Both use WebP quality 86, totaling approximately 141 KB. The Comet source was already full bleed, so only its one-pixel scan edge is removed. Its printed copyright line is retained.

The source and output hashes, crop rectangles, exact image URLs, dimensions and byte counts are stored in `dist/assets/comics/sources.json`. The source images and intermediate files stay outside the deployment. There is no generated replacement artwork or padded white border.

Runtime textures load from local site assets in `bedroom-photo-assets.js`. The offline geometry exporter loads those same files and records their hashes for visual review.
