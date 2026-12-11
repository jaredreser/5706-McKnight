# Source material for the unified closet toy scene

Jared explicitly approved manual composition from the existing toy photographs.
The original reference files remain unchanged in `dist/assets/closet-toys`.
This directory preserves the separate alpha cutouts and the extraction work.
The game downloads only `dist/assets/closet-toys/toy-collection-white.png`.
These source cutouts are outside the deployed `dist` directory.

## Contents

- `cutouts/`: all 17 derived RGBA subjects. Visible RGB comes from the original photographs; the isolation changes alpha and crop bounds.
- `cutouts.json`: source-file and cutout hashes used by the compositor.
- `layout.json`: the common baseline, spacing and relative full-silhouette heights.
- `prepare_cutouts_a.py`, `manual-polygons.json`, `source-inputs.json`, `extraction-a.json`: exact extraction instructions for the nine Star Wars, Super Powers, robot and rock figures.
- `prepare_cutouts_b.py`, `extraction-b.json`: exact extraction instructions for the eight MOTU, G.I. Joe and M.A.S.K. subjects.

The Rancor's raised arm is included in its full-silhouette height. Its approximate head-to-foot body measures 935 of 1406 source-cutout pixels. Wicket's body measures about 740 of 1076 pixels including the spear. Those ratios guide the scene's relative scale. The chosen sizes and arrangement are visual estimates.

Condor and Brad Turner share one cutout. Serpentor and the Air Chariot share another. The source photograph clips the chariot's far-right fin, so that edge remains clipped. No missing part was synthesized.

## Reproduce the final scene

Python, Pillow and NumPy are needed for composition. The stored cutouts are sufficient:

```sh
python3 scripts/compose_closet_toy_scene.py
node scripts/verify_closet_toy_assets.mjs
```

This writes the single 3640 × 870 RGB PNG and its derived provenance manifest, `dist/assets/closet-toys/unified-scene.json`. The browser downsamples it once to a stable 2184 × 522 texture. There is no per-frame image processing.

To reproduce the extraction separately, install Pillow, NumPy and SciPy, then run from the repository root:

```sh
python3 assets/source/closet-toy-scene/prepare_cutouts_a.py --sources dist/assets/closet-toys --out /tmp/mcknight-cutouts-a
python3 assets/source/closet-toy-scene/prepare_cutouts_b.py --sources dist/assets/closet-toys --out /tmp/mcknight-cutouts-b
```

The scripts retain the manual outlines and their internal-background exclusions. Their QA output includes contact sheets; these labels and checkerboards are never part of the final scene or game.

The television's 43 supplied photographs are unchanged. This composite, the derived cutouts and collector reference images are not added to its slideshow.
