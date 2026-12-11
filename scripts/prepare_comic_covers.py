"""Prepare the two photographed printed covers used as small scene textures.

This preserves the source artwork: deterministic edge crop, then Lanczos resize.
Downloads and intermediate full-size scans stay outside the public asset bundle.
"""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCES = [
    {
        'id': 'the-time-machine', 'title': 'The Time Machine',
        'series': 'Classics Illustrated', 'issue': 133,
        'source_file': 'the-time-machine-original.jpg',
        'source_url': 'https://i.pinimg.com/736x/5d/dd/52/5ddd52c7f9b254052fcb190204541431--time-machine-movie-the-time-machine.jpg',
        'reference_url': 'https://www.comics.org/issue/515312/',
        'crop': [4, 5, 691, 1010],
        'crop_note': 'Remove the narrow pale scan edge and rounded outer paper corners; preserve the printed title banner and illustration.',
    },
    {
        'id': 'off-on-a-comet', 'title': 'Off on a Comet',
        'series': 'Classics Illustrated', 'issue': 149,
        'source_file': 'off-on-a-comet-original.jpg',
        'source_url': 'https://verniana.org/volumes/04/images/Jones/EnlargedImages/jv24.jpg',
        'reference_url': 'https://verniana.org/volumes/04/HTML/WilliamJones.html',
        'crop': [1, 1, 918, 1349],
        'crop_note': 'Source is already full bleed; trim only the one-pixel scan edge, retaining the printed cover and copyright line.',
    },
]

parser = argparse.ArgumentParser()
parser.add_argument('--source-dir', type=Path, required=True)
args = parser.parse_args()
out = ROOT / 'dist/assets/comics'
out.mkdir(parents=True, exist_ok=True)
records = []
for source in SOURCES:
    original = args.source_dir / source['source_file']
    with Image.open(original) as image:
        source_size = list(image.size)
        image = image.convert('RGB').crop(tuple(source['crop']))
        height = round(384 * image.height / image.width)
        image = image.resize((384, height), Image.Resampling.LANCZOS)
        target = out / (source['id'] + '.webp')
        image.save(target, 'WEBP', quality=86, method=6)
    record = {**source, 'source_size': source_size, 'source_sha256': hashlib.sha256(original.read_bytes()).hexdigest(),
              'file': target.name, 'size': [384, height], 'bytes': target.stat().st_size,
              'sha256': hashlib.sha256(target.read_bytes()).hexdigest()}
    records.append(record)
    print(f"{target.name}: 384 x {height}, {record['bytes']} bytes")
(out / 'sources.json').write_text(json.dumps({
    'purpose': 'Low-resolution cover textures on two remembered childhood comic props.',
    'rights': 'Cover artwork and publication branding belong to their respective rights holders. No public-domain claim is made.',
    'edition_note': 'The user named the titles without a specific printing. These are the vintage Classics Illustrated painted covers, not a claim to the exact owned printing.',
    'processing': 'Original scan pixels, edge crop and downsampling only. No generative redraw or added white border.',
    'covers': records,
}, indent=2) + '\n')
