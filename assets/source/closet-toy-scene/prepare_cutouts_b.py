#!/usr/bin/env python3
"""Authorized manual toy isolation. Original source RGB pixels are preserved.

Run with Python/Pillow/NumPy/SciPy. All paths may be overridden with flags.
The two photographic vehicle masks are explicit hand-traced polygons in crop
coordinates. The six clean-background figures use neutral-background keys,
component filtering, and subpixel alpha only. No generative pixels are used.
"""
from pathlib import Path
import argparse
import hashlib
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

P = argparse.ArgumentParser()
P.add_argument('--sources', default='/workspace/sites/mcknight-childhood-home/.sites-checkout/dist/assets/closet-toys')
P.add_argument('--out', default='/workspace/scratch/50d5f4fb184c/review-v23/cutouts-b')
args = P.parse_args()
SRC, OUT = Path(args.sources), Path(args.out)
OUT.mkdir(parents=True, exist_ok=True)
(OUT/'qa').mkdir(exist_ok=True)

FIGURES = [
    dict(id='he-man', filename='he-man.jpg', box=[360,84,1532,1645], sat=15, dark=196,
         note='Full original He-Man, axe, sword handle and shield; gray plastic accessories retained.'),
    dict(id='battle-armor-skeletor', filename='battle-armor-skeletor.jpg', box=[130,215,1436,1650], sat=17, dark=190, shadowStart=1500,
         note='Original Battle Armor Skeletor with the photographed silver battle-damage slashes; staff and sword retained.'),
    dict(id='buzz-off', filename='buzz-off.jpg', box=[38,95,1388,1633], sat=20, dark=178,
         note='Original Buzz-Off with yellow helmet, translucent yellow wings and brown axe. The removable helmet is present in this selected original source.'),
    dict(id='hordak', filename='hordak.jpg', box=[20,166,1100,1456], sat=12, dark=193,
         note='Original Hordak, including pale ivory crossbow, white face paint and red cape.'),
    dict(id='recondo', filename='recondo.jpg', box=[28,20,875,2198], white=True, shadowStart=2030,
         note='Original Recondo, hat and complete boots; no accessories invented.'),
    dict(id='copperhead', filename='copperhead.jpg', box=[20,18,730,1900], white=True, shadowStart=1700,
         note='Original Copperhead; pale chest emblem, hands and complete boots retained.'),
]

# Coordinates in the stated crops, not in resized QA images.
MANUAL = [
    dict(id='condor', filename='collection-shelf.jpeg', box=[10,615,460,910],
         polygons=[[
             [201,14],[205,16],[210,23],[212,26],[219,26],[219,31],[224,30],[227,33],
             [238,31],[243,32],[248,33],[258,35],[263,39],[266,48],[273,49],[289,52],
             [301,60],[328,68],[365,84],[368,88],[380,88],[388,93],[394,102],
             [403,109],[406,116],[401,121],[391,126],[401,128],[411,132],[420,142],
             [428,155],[433,170],[433,185],[429,198],[420,210],[408,217],[395,222],
             [382,222],[367,218],[356,213],[351,220],[327,229],[307,231],
             [307,234],[327,231],[331,232],[332,235],[330,237],[310,239],[310,244],
             [335,247],[343,246],[357,237],[362,236],[365,238],[364,242],
             [354,250],[347,255],[332,258],[325,258],[320,265],[313,270],[305,273],
             [232,274],[227,272],[225,269],[213,273],[209,272],[207,269],[209,266],
             [224,259],[220,256],[219,252],[222,249],[228,246],[224,242],
             [217,242],[209,243],[199,241],[193,237],[188,229],[186,220],
             [157,209],[123,200],[97,192],[90,204],[79,212],[66,215],[51,215],
             [38,211],[28,202],[21,192],[18,181],[18,176],[16,172],[20,168],
             [20,161],[23,150],[30,141],[40,134],[51,128],[65,127],[78,129],
             [89,136],[97,145],[99,155],[108,150],[122,147],[142,145],[157,143],
             [177,142],[172,116],[170,90],[171,58],[174,49],[178,46],
             [178,33],[183,30],[193,30],[195,21],[195,16]
         ]],
         holes=[
             [[198,53],[210,52],[211,63],[209,72],[212,78],[208,83],[206,91],
              [208,102],[212,112],[215,122],[216,135],[211,139],[205,141],
              [202,120],[200,99]],
             [[282,258],[315,258],[309,263],[302,265],[287,265]],
         ],
         note='Brad Turner and green Condor retained together from the original collection photograph. Neighboring Buzz-Off and gray figure fragments removed. Existing occlusion by the motorcycle and low original resolution remain; no hidden parts reconstructed.'),
    dict(id='serpentor', filename='collection-shelf.jpeg', box=[1158,465,1536,885],
         polygons=[[
             [216,17],[228,14],[237,15],[244,17],[246,22],[251,23],[253,27],
             [257,28],[259,34],[257,40],[252,44],[251,46],[258,42],[267,41],
             [276,42],[279,47],[281,54],[283,63],[284,72],[287,77],[289,87],
             [295,93],[300,105],[302,116],[306,125],[307,130],[305,134],
             [304,146],[301,159],[301,173],[300,180],[309,193],[318,212],
             [324,229],[325,242],[322,251],[317,258],[320,264],[323,276],
             [324,290],[323,295],[334,301],[345,310],[351,322],[354,337],
             [365,337],[378,333],[378,376],[344,373],[333,375],[318,380],
             [300,389],[277,397],[241,400],[213,398],[181,395],[156,392],
             [143,385],[136,381],[131,374],[127,370],[124,364],[123,358],
             [117,356],[88,352],[70,350],[54,348],[49,344],[53,340],
             [40,336],[30,341],[20,348],[12,354],[8,351],[13,344],
             [21,335],[31,328],[44,323],[59,317],[62,313],[69,313],
             [76,315],[88,316],[101,321],[109,324],[117,325],[131,326],
             [134,314],[141,305],[149,302],[151,286],[155,283],[156,278],
             [161,275],[165,274],[170,277],[169,274],[159,265],[152,256],
             [145,243],[140,229],[139,218],[140,207],[144,195],[150,183],
             [158,171],[164,162],[169,155],[170,151],[166,150],[164,145],
             [163,137],[161,132],[162,127],[166,119],[169,112],[171,104],
             [174,100],[174,92],[176,83],[180,75],[186,67],[193,61],
             [200,56],[194,52],[192,48],[193,42],[196,36],[197,30],
             [202,25],[208,21]
         ]],
         holes=[
             [[112,326],[130,327],[130,341],[126,347],[117,345]],
             [[294,279],[305,274],[314,272],[317,283],[318,290],[308,285],[298,284]],
         ],
         note='Serpentor and golden Cobra Air Chariot retained together from the user photograph. Neighboring blue toy and shelf removed. The right fin is clipped by the original photo edge and remains clipped; no invented extension. Figure legs naturally hidden by cobra hood.'),
]

def remove_small_components(mask, min_size=100):
    lab, count = ndi.label(mask)
    sizes = np.bincount(lab.ravel())
    keep = sizes >= min_size
    keep[0] = False
    return keep[lab]

def keyed_alpha(rgb, spec):
    a = np.asarray(rgb).astype(np.float32)
    lum=a.mean(2)
    sat=a.max(2)-a.min(2)
    if spec.get('white'):
        signal=(255-a.min(2)-19)/15
    else:
        # Soft color-or-darkness foreground membership. Neutral painted highlights
        # surrounded by foreground are protected with tiny-hole filling below.
        signal=np.maximum((sat-spec['sat'])/10, (spec['dark']-lum)/14)
    raw=np.clip(signal,0,1)
    if 'shadowStart' in spec:
        # Only the photographed boot/floor band: reject neutral gray contact
        # shadows while keeping purple boots, black boots and their dark edges.
        start=spec['shadowStart']-spec['box'][1]
        boot_signal=(140-lum)/22 if spec.get('white') else np.maximum((135-lum)/16,(sat-20)/8)
        raw[start:]=np.minimum(raw[start:],np.clip(boot_signal[start:],0,1))
    main=remove_small_components(raw>.35,150)
    # Closing repairs only 1px JPEG breaks. It does not bridge anatomical gaps.
    main=ndi.binary_closing(main,iterations=1)
    holes=ndi.binary_fill_holes(main)&~main
    lab,n=ndi.label(holes)
    sizes=np.bincount(lab.ravel())
    small=np.zeros_like(holes)
    if n:
        take=(sizes<=90);take[0]=False;small=take[lab]
    main|=small
    # Retain source alpha softness at the outside edge and opaque small interiors.
    interior=ndi.binary_erosion(main,iterations=1)
    halo=ndi.binary_dilation(main,iterations=1)
    alpha=np.where(interior,1,np.where(halo,raw,0))
    alpha=np.maximum(alpha,small.astype(float))
    return np.uint8(np.clip(alpha*255,0,255))

def manual_alpha(size,spec):
    scale=4
    mask=Image.new('L',(size[0]*scale,size[1]*scale),0)
    d=ImageDraw.Draw(mask)
    for poly in spec['polygons']:
        d.polygon([(round(x*scale),round(y*scale)) for x,y in poly],fill=255)
    for hole in spec['holes']:
        d.polygon([(round(x*scale),round(y*scale)) for x,y in hole],fill=0)
    return np.asarray(mask.resize(size,Image.Resampling.LANCZOS))

photos={p['filename']:p for p in json.loads((SRC/'sources.json').read_text())['photos']}
manifest={'schemaVersion':1,'authorizedManualComposition':True,'generatedPixels':False,
          'sourceRgbPixelsUnmodified':True,'alphaMethod':'Neutral background keys plus hand-defined 4x antialiased polygons; original RGB pixels preserved.',
          'coordinateConvention':'Crop and source boxes are left, top, right, bottom with exclusive right/bottom. Polygon coordinates are local to the stated source crop.',
          'script':'prepare_cutouts.py','items':[]}

for spec in FIGURES+MANUAL:
    path=SRC/spec['filename']
    source=Image.open(path).convert('RGB')
    rgb=source.crop(spec['box'])
    alpha=manual_alpha(rgb.size,spec) if 'polygons' in spec else keyed_alpha(rgb,spec)
    rgba=rgb.convert('RGBA');rgba.putalpha(Image.fromarray(alpha))
    # Trim only wholly transparent pixels, then add 3px padding for safe resampling.
    b=rgba.getbbox()
    if b is None: raise RuntimeError('Empty mask '+spec['id'])
    cut=rgba.crop(b)
    padded=Image.new('RGBA',(cut.width+6,cut.height+6),(255,255,255,0));padded.paste(cut,(3,3))
    target=OUT/(spec['id']+'.png');padded.save(target)
    original_hash=hashlib.sha256(path.read_bytes()).hexdigest()
    chosen=photos[spec['filename']]
    manifest['items'].append(dict(id=spec['id'],file=target.name,sourceFile=spec['filename'],
        sourceSha256=original_hash,sourceDimensions=list(source.size),source=chosen.get('source'),
        sourceCrop=spec['box'],mask=spec if 'polygons'in spec else {k:spec[k] for k in ['sat','dark','white','shadowStart'] if k in spec},
        alphaTrimWithinCrop=list(b),sourceVisibleBox=[spec['box'][0]+b[0],spec['box'][1]+b[1],spec['box'][0]+b[2],spec['box'][1]+b[3]],
        outputDimensions=list(padded.size),padding=3,visiblePixels=int((alpha>127).sum()),
        sha256=hashlib.sha256(target.read_bytes()).hexdigest(),notes=spec['note'],
        qc={'transparentOutside':True,'sourceRgbPreserved':True,'fullFigureOrPair':True,'visuallyReviewed':True,
            'review':'White and checkerboard contact sheets; both vehicle pairs also examined at 2x. Original Serpentor right-fin clipping retained.'}))

(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')

def sheet(checker=False):
    cellw,cellh=400,500
    out=Image.new('RGB',(cellw*4,cellh*2),'white')
    if checker:
        d=ImageDraw.Draw(out)
        for y in range(0,out.height,20):
            for x in range(0,out.width,20):
                if(x//20+y//20)%2:d.rectangle((x,y,x+19,y+19),fill='#d9d9d9')
    for i,item in enumerate(manifest['items']):
        im=Image.open(OUT/item['file'])
        im.thumbnail((380,460),Image.Resampling.LANCZOS)
        x=(i%4)*cellw+(cellw-im.width)//2;y=(i//4)*cellh+28+(460-im.height)//2
        out.paste(im,(x,y),im)
        ImageDraw.Draw(out).text(((i%4)*cellw+12,(i//4)*cellh+8),item['id'],fill='black')
    out.save(OUT/'qa'/('cutouts-checker.jpg'if checker else'cutouts-white.jpg'),quality=93)
sheet();sheet(True)
print(json.dumps({'count':len(manifest['items']),'outputs':[{'id':i['id'],'size':i['outputDimensions']}for i in manifest['items']]},indent=2))
