from pathlib import Path
import base64, json, re, io
from PIL import Image, ImageFilter, ImageOps
import numpy as np
root=Path('.')
def extract(path,pattern):
    return json.loads(re.search(pattern,Path(path).read_text(),re.S).group(1))
art=extract('catalog/artwork.js',r'const GARAGE_ARTWORK=(\{.*?\});')
art.update(extract('catalog/artwork-extra.js',r'Object.assign\(GARAGE_ARTWORK,\s*(\{.*?\})\);'))
models=extract('catalog/models.js',r'const INFINITI_CATALOG=(\{.*?\});')['models']
def key(m):
    return 'fx-s50' if m['id'].startswith('fx-s50-') else 'fx-s51' if m['id'].startswith('fx-s51-') else m['id']
keys=sorted(set(map(key,models)))
assert len(models)==38 and len(keys)==36 and 'esq' not in keys
out=Path('art/collection/silver');out.mkdir(parents=True,exist_ok=True)
def open_art(k):
    return Image.open(io.BytesIO(base64.b64decode(art[k].split(',',1)[1]))).convert('RGB')
brand=open_art('garage-brand')
brand.save(out/'garage-brand.webp',quality=95,method=6)
report=[]
for k in keys:
    src=open_art(k);w,h=src.size;assert h%2==0
    h//=2
    im=src.crop((0,0,w,h))
    mask=np.array(src.crop((0,h,w,h*2)).convert('L'),dtype=np.float32)/255
    a=np.asarray(im,dtype=np.float32)/255
    lum=a@np.array([.2126,.7152,.0722],dtype=np.float32)
    pixels=lum[mask>.55]
    # Gentle neutral metallic finish, preserving studio lighting and highlights.
    mid=float(np.percentile(pixels,60)) if pixels.size else .55
    gain=np.clip(.53/max(mid,.12),.96,2.1)
    if k=='fx-s50': gain=max(gain,1.7)
    l=np.clip(lum*gain,0,1)
    # Highlight roll-off; preserve shape shading and specular reflections.
    neutral=np.stack([l*.95,l*.98,np.minimum(1,l*1.04)],axis=-1)
    weight=(mask*.84)[...,None]
    a=np.clip(a*(1-weight)+neutral*weight,0,1)
    result=Image.fromarray(np.round(a*255).astype('uint8'),'RGB')
    # Preserve the original ratio without stretching; enlarge only for display.
    target=960
    if w<target: result=result.resize((target,round(h*target/w)),Image.Resampling.LANCZOS)
    result=result.filter(ImageFilter.UnsharpMask(radius=1.1,percent=65 if w>=400 else 40,threshold=3))
    result.save(out/(k+'.webp'),quality=94,method=6)
    report.append({'id':k,'source':[w,h],'output':list(result.size),'upscaled':w<target,'bytes':(out/(k+'.webp')).stat().st_size})
Path('catalog/artwork-quality.json').write_text(json.dumps({'description':'Fixed silver artistic images; source dimensions disclose actual detail limits. Two FX restyling groups share the corresponding generation artwork.','images':report},indent=2)+'\n')
assert len(list(out.glob('*.webp')))==37
print('Prepared',len(report),'silver vehicle assets; original widths:',min(r['source'][0] for r in report),'to',max(r['source'][0] for r in report))
