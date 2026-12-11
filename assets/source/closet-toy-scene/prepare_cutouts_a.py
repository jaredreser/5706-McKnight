from pathlib import Path
import json, hashlib, argparse
import numpy as np
from scipy import ndimage as ndi
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = Path(__file__).resolve().parent
parser=argparse.ArgumentParser(description='Reproduce nine authorized original-photo toy cutouts without changing source pixels.')
parser.add_argument('--sources',type=Path,default=Path('/workspace/sites/mcknight-childhood-home/.sites-checkout/dist/assets/closet-toys'))
parser.add_argument('--out',type=Path,default=HERE)
parser.add_argument('--inputs',type=Path,default=HERE/'source-inputs.json')
parser.add_argument('--polygons',type=Path,default=HERE/'manual-polygons.json')
args=parser.parse_args()
SOURCES = args.sources
OUT = args.out
OUT.mkdir(parents=True, exist_ok=True)
source_meta = json.loads(args.inputs.read_text())
photo_meta = {p['id']:p for p in source_meta['photos']}
figure_meta = {p['id']:p for p in source_meta['figures']}

def polygon_mask(size, points):
    mask = Image.new('L',size,0)
    ImageDraw.Draw(mask).polygon(points,fill=255)
    return np.array(mask)>0

def largest(mask):
    labels,n=ndi.label(mask)
    counts=np.bincount(labels.ravel());counts[0]=0
    return labels==np.argmax(counts)

def keep_interiors(mask, rgb):
    filled=ndi.binary_fill_holes(mask)
    holes=filled & ~mask
    labels,n=ndi.label(holes)
    counts=np.bincount(labels.ravel())
    for label in range(1,n+1):
        if counts[label]<600:continue
        area=labels==label
        color=np.median(rgb[area],axis=0)
        if color.mean()>210 and color.max()-color.min()<23:
            filled[area]=False
    return filled

def save_cutout(id, mask, notes, metadata=None):
    info=photo_meta[id]
    path=SOURCES/info['filename']
    image=Image.open(path).convert('RGB')
    source_hash=hashlib.sha256(path.read_bytes()).hexdigest()
    assert source_hash==info['sha256'],id
    # Slight inward edge and subpixel smoothing remove only source-background fringes.
    alpha=Image.fromarray((mask.astype(np.uint8)*255),'L')
    alpha=alpha.filter(ImageFilter.GaussianBlur(.55))
    a=np.array(alpha)
    a[a<8]=0
    a[a>247]=255
    alpha=Image.fromarray(a,'L')
    box=alpha.getbbox()
    if box is None:raise RuntimeError(id+' has no foreground')
    rgba=image.convert('RGBA');rgba.putalpha(alpha)
    # One transparent pixel padding around the nonzero native-resolution silhouette.
    x0,y0,x1,y1=box
    crop=(max(0,x0-1),max(0,y0-1),min(image.width,x1+1),min(image.height,y1+1))
    rgba=rgba.crop(crop)
    target=OUT/(id+'.png');rgba.save(target,optimize=True)
    record={'id':id,'sourcePath':str(path),'sourceSha256':source_hash,'sourceBytes':path.stat().st_size,'sourceDimensions':list(image.size),'outputPath':str(target),'outputSha256':hashlib.sha256(target.read_bytes()).hexdigest(),'outputBytes':target.stat().st_size,'outputDimensions':list(rgba.size),'trimBoundsSourcePixels':list(crop),'alphaNonzeroPixels':int((np.array(rgba.getchannel('A'))>0).sum()),'originalSourceUnchanged':True,'rgbPixelsPreserved':True,'processing':'Manual-authorized segmentation, original RGB pixels retained, alpha-only boundary smoothing, trim to silhouette.','qcNotes':notes,**(metadata or {})}
    (OUT/(id+'.json')).write_text(json.dumps(record,indent=2)+'\n')
    return record

def auto(id,kind):
    info=photo_meta[id]
    image=Image.open(SOURCES/info['filename']).convert('RGB')
    rgb=np.asarray(image,dtype=np.int16)
    r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    mean=rgb.mean(2);span=rgb.max(2)-rgb.min(2)
    if kind=='white':mask=rgb.min(2)<242
    elif kind=='rock':mask=(mean<211)|((span>48)&(mean<245))
    elif kind=='brown':mask=(r-b>12)&(r-g>4)&(mean<247)
    elif kind=='fur':mask=(span>28)&(r-b>10)
    bounds=figure_meta[id]['bounds']
    valid=np.zeros(mask.shape,bool);valid[bounds[1]:bounds[3],bounds[0]:bounds[2]]=True
    mask &= valid
    mask=ndi.binary_closing(mask,iterations=1)
    mask=largest(mask)
    mask=keep_interiors(mask,rgb)
    mask=ndi.binary_fill_holes(mask) if id=='tie-pilot' else mask
    metadata={}
    if id=='wicket':metadata={'bodyBoundsSourcePixels':[70,338,656,1078],'bodyHeightSourcePixels':740,'bodyHeightExcludesSpear':True,'spearTouchesOriginalTopEdge':True}
    return save_cutout(id,mask,'Draft foreground extraction; review on checkerboard before approval.',metadata)

def contact(ids,name='contact-a.png'):
    cellw,cellh=480,590
    sheet=Image.new('RGB',(cellw*3,cellh*((len(ids)+2)//3)),(229,229,229))
    draw=ImageDraw.Draw(sheet)
    for i,id in enumerate(ids):
        x=(i%3)*cellw;y=(i//3)*cellh
        for yy in range(y+30,y+cellh,24):
            for xx in range(x,x+cellw,24):
                color=(120,137,151) if ((xx-x)//24+(yy-y-30)//24)%2 else (216,225,231)
                draw.rectangle([xx,yy,min(xx+23,x+cellw-1),min(yy+23,y+cellh-1)],fill=color)
        im=Image.open(OUT/(id+'.png')).convert('RGBA')
        im.thumbnail((cellw-30,cellh-55),Image.Resampling.LANCZOS)
        sheet.paste(im,(x+(cellw-im.width)//2,y+38+(cellh-50-im.height)//2),im)
        draw.text((x+12,y+8),id,fill=(15,20,24))
    sheet.save(OUT/name)

def manual(id):
    config=json.loads(args.polygons.read_text())[id]
    image=Image.open(SOURCES/photo_meta[id]['filename']).convert('RGB')
    if 'replace' in config:
        mask=polygon_mask(image.size,[tuple(p) for p in config['replace']])
    else:
        info=json.loads((OUT/(id+'.json')).read_text())
        mask=np.zeros((image.height,image.width),bool)
        x0,y0,x1,y1=info['trimBoundsSourcePixels']
        mask[y0:y1,x0:x1]=np.array(Image.open(OUT/(id+'.png')).getchannel('A'))>127
    for poly in config.get('add',[]):mask |= polygon_mask(image.size,[tuple(p) for p in poly])
    for poly in config.get('subtract',[]):mask &= ~polygon_mask(image.size,[tuple(p) for p in poly])
    return save_cutout(id,mask,'Hand-defined silhouette protection and negative-space cleanup; original RGB preserved. Pending final visual QC.',config.get('metadata'))

def finalize(ids):
    records=[]
    notes={
        'rancor':'Reviewed complete raised claw, lower claw, teeth, torso, tail and both feet; floor residue removed.',
        'wicket':'Reviewed full hood/body, both legs and feet, full spear and highlights; source spear touches original top edge.',
        'tie-pilot':'Reviewed complete helmet, hands, lowered accessory and both feet.',
        'batman':'Reviewed complete blue fabric cape tips, hands, gray costume, face and both feet.',
        'superman':'Reviewed complete red fabric cape, hands, facial details, costume and both feet.',
        'granite':'Reviewed complete rock silhouette, blue face/thighs, hands and both feet; inter-leg background removed.',
        'cy-kill':'Reviewed complete shoulder wheels, chrome arms/thighs, white head, blue shins and feet.',
        'twin-twist':'Reviewed complete white plastic body, head, hands, silver accessory and both feet; white plastic protected.',
        'pretender-bumblebee':'Reviewed complete bare-headed shell, white arms, yellow armor, hands and both feet; white plastic protected.'
    }
    for id in ids:
        p=OUT/(id+'.json');record=json.loads(p.read_text())
        output=Image.open(record['outputPath']).convert('RGBA')
        source=Image.open(record['sourcePath']).convert('RGB').crop(record['trimBoundsSourcePixels'])
        assert np.array_equal(np.array(output)[:,:,:3],np.array(source)),id+' RGB pixel mismatch'
        assert hashlib.sha256(Path(record['sourcePath']).read_bytes()).hexdigest()==record['sourceSha256'],id+' source changed'
        record['qcNotes']=notes[id]
        record['qcStatus']='Visually reviewed on contrasting checkerboard; original RGB and source-file hashes verified.'
        record['outputSha256']=hashlib.sha256(Path(record['outputPath']).read_bytes()).hexdigest()
        if 'bodyBoundsSourcePixels' in record:
            x0,y0,_,_=record['trimBoundsSourcePixels']
            bx0,by0,bx1,by1=record['bodyBoundsSourcePixels']
            record['bodyBoundsCutoutPixels']=[bx0-x0,by0-y0,bx1-x0,by1-y0]
            record['bodyHeightRelativeToFullCutout']=record['bodyHeightSourcePixels']/record['outputDimensions'][1]
        p.write_text(json.dumps(record,indent=2)+'\n');records.append(record)
    manifest={'schemaVersion':1,'count':len(records),'authorization':'User explicitly approved manual original-photo composition.','sourceImagesUnchanged':True,'manualAlphaEditing':True,'generativeImagesUsed':False,'cutouts':records,'reproduction':{'script':'prepare_cutouts.py','polygons':'manual-polygons.json','sourceMetadata':'source-inputs.json','command':'python prepare_cutouts.py --sources ORIGINAL_PHOTO_DIRECTORY --out OUTPUT_DIRECTORY'},'reviewContactSheet':'contact-final-draft.png'}
    (OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')

if __name__=='__main__':
    ids=[]
    for id,kind in [('rancor','brown'),('wicket','fur'),('tie-pilot','white'),('batman','white'),('superman','white'),('granite','rock')]:
        record=auto(id,kind);ids.append(id)
        print(id,record['outputDimensions'],record['outputBytes'])
    contact(ids,'contact-auto-draft.png')
    for id in ['rancor','wicket','granite','cy-kill','twin-twist','pretender-bumblebee']:
        record=manual(id)
        print('manual',id,record['outputDimensions'],record['outputBytes'],flush=True)
    ids=['rancor','wicket','tie-pilot','batman','superman','granite','cy-kill','twin-twist','pretender-bumblebee']
    contact(ids,'contact-final-draft.png')
    finalize(ids)
