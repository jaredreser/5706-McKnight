#!/usr/bin/env python3
"""Compose the authorized photographic toy scene from preserved RGBA cutouts.

Only the one final RGB image is loaded in the browser. Original references,
alpha extraction scripts and derived cutouts are retained separately so that
the composition can be reproduced without an image-generation service.
"""
import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
    args = parser.parse_args()
    root = args.root.resolve()
    source_dir = root / 'assets/source/closet-toy-scene'
    output_dir = root / 'dist/assets/closet-toys'
    layout = json.loads((source_dir / 'layout.json').read_text())
    source_records = {v['id']: v for v in json.loads((source_dir / 'cutouts.json').read_text())['toys']}
    width, height = layout['width'], layout['height']
    margin, gap, baseline = layout['sideMargin'], layout['gap'], layout['baseline']
    toys = []
    for spec in layout['toys']:
        toy_id = spec['id']
        entry = source_records[toy_id]
        file = source_dir / 'cutouts' / (toy_id + '.png')
        assert digest(file) == entry['cutoutSha256'], f'Changed cutout: {toy_id}'
        image = Image.open(file).convert('RGBA')
        aspect = image.width / image.height
        toys.append(dict(spec=spec, entry=entry, path=file, image=image, aspect=aspect))
    assert len(toys) == 17 and len({v['spec']['id'] for v in toys}) == 17

    # One common scale preserves the selected relative heights. The Rancor's
    # full silhouette includes a raised arm; Wicket's includes his long spear.
    total_units = sum(v['spec']['fullSilhouetteHeightUnits'] * v['aspect'] for v in toys)
    scale = min((width - 2 * margin - (len(toys) - 1) * gap) / total_units,
                (baseline - layout['topMargin']) / max(v['spec']['fullSilhouetteHeightUnits'] for v in toys))
    for toy in toys:
        h = round(toy['spec']['fullSilhouetteHeightUnits'] * scale)
        w = round(h * toy['aspect'])
        toy['size'] = (w, h)
    row_width = sum(t['size'][0] for t in toys) + gap * (len(toys) - 1)
    x = round((width - row_width) / 2)
    shadows = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadows)
    for toy in toys:
        w, h = toy['size']
        y = baseline - h
        toy['position'] = (x, y)
        # Very soft shared-ground contact shadows have no rectangular edge.
        alpha = np.asarray(toy['image'].getchannel('A'))
        xs = np.where(alpha[int(alpha.shape[0] * .94):] > 150)[1]
        if len(xs):
            left = x + xs.min() / alpha.shape[1] * w
            right = x + (xs.max() + 1) / alpha.shape[1] * w
            cx = (left + right) / 2
            shadow_width = max(14, (right - left) * .88)
            shadow_draw.ellipse((cx - shadow_width / 2, baseline - 3,
                                 cx + shadow_width / 2, baseline + 5), fill=(75, 69, 61, 22))
        x += w + gap
    scene = Image.new('RGBA', (width, height), 'white')
    scene = Image.alpha_composite(scene, shadows.filter(ImageFilter.GaussianBlur(5)))
    records = []
    for toy in toys:
        image = toy['image'].resize(toy['size'], Image.Resampling.LANCZOS)
        scene.alpha_composite(image, toy['position'])
        x, y = toy['position']
        w, h = toy['size']
        assert 0 <= x <= width - w and 0 <= y <= height - h
        records.append({
            'id': toy['spec']['id'],
            'source': toy['entry']['source'],
            'cutout': {
                'path': toy['path'].relative_to(root).as_posix(),
                'sha256': digest(toy['path']), 'bytes': toy['path'].stat().st_size,
                'width': toy['image'].width, 'height': toy['image'].height,
            },
            'placement': {'x': x, 'y': y, 'width': w, 'height': h, 'baseline': baseline},
            'fullSilhouetteHeightUnits': toy['spec']['fullSilhouetteHeightUnits'],
            'scaleBasis': toy['spec'].get('scaleBasis', 'Approximate relative toy size, including visible accessories.'),
            'sourceLimitations': toy['entry'].get('sourceLimitations', []),
        })
    output_dir.mkdir(parents=True, exist_ok=True)
    output = output_dir / 'toy-collection-white.png'
    scene.convert('RGB').save(output, optimize=True, compress_level=9)
    manifest = {
        'schemaVersion': 1, 'representation': 'one continuous photographic group scene',
        'manualImageEditingAuthorized': True, 'generatedImagesUsed': False,
        'originalSourceFilesPreserved': True,
        'preparation': 'Manually reviewed alpha masks isolate original photographic subjects. '
                       'Cutouts retain their proportions and share one global size scale, white ground and soft contact shadows. '
                       'No individual card edges, labels or borders are present.',
        'reproduction': 'python3 scripts/compose_closet_toy_scene.py',
        'extractionRecords': 'assets/source/closet-toy-scene',
        'originalSourceManifest': 'dist/assets/closet-toys/sources.json',
        'scene': {'filename': output.name, 'width': width, 'height': height,
                  'sha256': digest(output), 'bytes': output.stat().st_size, 'background': '#ffffff'},
        'runtimeCanvas': {'width': 2184, 'height': 522, 'textures': 1},
        'layout': {'pixelsPerRelativeUnit': scale, 'commonBaseline': baseline, 'gapPixels': gap,
                   'sizeStatus': 'Visual estimates of remembered toy proportions, not exact measurements.'},
        'eras': [1986],
        'eraException': 'The requested 1989 Pretender Bumblebee remains in the remembered 1986 collection.',
        'televisionSlideshowChanged': False,
        'toys': records,
    }
    (output_dir / 'unified-scene.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(json.dumps({'scene': manifest['scene'], 'toys': len(records), 'pixelsPerRelativeUnit': scale,
                      'placementHeights': {v['id']: v['placement']['height'] for v in records}}, indent=2))


if __name__ == '__main__':
    main()
