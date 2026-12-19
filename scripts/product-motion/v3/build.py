"""Compile trusted Hamdan Figma exports into the live V3 scene. No runtime tooling."""
import argparse, base64, copy, hashlib, io, json, subprocess
from pathlib import Path
import xml.etree.ElementTree as ET
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SVG = 'http://www.w3.org/2000/svg'
ET.register_namespace('',SVG)
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', type=Path)
parser.add_argument('--out',type=Path,default=ROOT/'assets/img/product-motion/hamdan-v3')
args=parser.parse_args()
args.out.mkdir(parents=True,exist_ok=True)
pins=json.loads(Path(__file__).with_name('sources.json').read_text())
def load(key):
    source=pins[key]
    data=(args.source/source['file']).read_bytes()
    if hashlib.sha256(data).hexdigest()!=source['sha256']:
        raise ValueError(f"{source['file']} changed. Check the original layers before remapping.")
    return ET.fromstring(data)

def el(parent,tag,**attrs):
    return ET.SubElement(parent,'{'+SVG+'}'+tag,{k:str(v) for k,v in attrs.items()})
def part(parent,key,*children):
    group=el(parent,'g',**{'data-part':key})
    group.extend(copy.deepcopy(children))
    return group
def box(values):
    return ' '.join(map(str,values))
def render(src,nodes,bounds):
    svg=ET.Element('{'+SVG+'}svg',viewBox=box(bounds),fill='none')
    svg.extend([src[-1],*nodes])
    data=subprocess.run(['rsvg-convert','--unlimited','-w',str(bounds[2])],input=ET.tostring(svg),
                        check=True,stdout=subprocess.PIPE).stdout
    return Image.open(io.BytesIO(data)).convert('RGBA')
def crop(img,x,y,w,h):
    return img.crop((x,y,x+w,y+h))
def vector(parent,name,source,nodes):
    group=part(parent,name,*nodes)
    for node in group.iter():
        for key in ['fill','stroke']:
            value=node.get(key,'')
            if value.startswith('url(#'):
                old=value[5:-1]
                target=next(n for n in source[-1] if n.get('id')==old)
                if defs.find(f"*[@id='{old}']") is None:
                    defs.append(copy.deepcopy(target))
    return group

# Store pieces in a small number of textures. Keep coordinates in Figma units.
scene=ET.Element('{'+SVG+'}svg',viewBox='0 0 1920 1228',fill='none')
defs=el(scene,'defs')
pieces=[]
def patch(parent,name,img,x,y,w=None,h=None):
    group=part(parent,name)
    viewport=el(group,'svg',x=x,y=y,width=w or img.width,height=h or img.height,
                overflow='hidden',preserveAspectRatio='none')
    pieces.append((viewport,img))
    return group
def atlas():
    # Shelf packing with two pixels of transparent gutter on every side.
    width=1924
    rows=[]
    layout=[]
    for node,img in sorted(pieces,key=lambda p:-p[1].height):
        row=next((r for r in rows if r[0]+img.width+2<=width),None)
        if row is None:
            row=[2,2+sum(r[2] for r in rows),img.height+4]
            rows.append(row)
        x,y=row[:2]
        row[0]+=img.width+4
        layout.append((x,y,img))
        node.set('viewBox',box((x,y,img.width,img.height)))
        el(node,'use',href='#texture')
    sheet=Image.new('RGBA',(width,sum(r[2] for r in rows)))
    for x,y,img in layout:
        sheet.paste(img,(x,y))
    sheet.save(args.out/'portals.webp',quality=87,method=6)
    el(defs,'image',href='portals.webp',id='texture',width=sheet.width,height=sheet.height)
    print('Texture',sheet.size,'regions',len(layout))

# Keep the original display grid. Identical toolbar shared across roles.
def texture(parent,name,img,x,y,scale=1):
    w,h=img.size
    if scale!=1:
        img=img.resize((round(w*scale),round(h*scale)),Image.Resampling.LANCZOS)
    return patch(parent,name,img,x,y,w,h)
web=load('website')
page=next(x for x in web.iter() if x.tag.endswith('image') and x.get('width')=='1920')
im=Image.open(io.BytesIO(base64.b64decode(page.get('{http://www.w3.org/1999/xlink}href').split(',')[1]))).convert('RGB')
assert im.size==(1920,2126)
site=part(scene,'website')
el(site,'rect',width=1920,height=1228,fill='white')
clip=el(defs,'clipPath',id='page-viewport')
el(clip,'rect',y=105,width=1920,height=1123)
viewport=el(site,'g',**{'clip-path':'url(#page-viewport)'})
scroll=part(viewport,'scroll')
texture(scroll,'ceremony',crop(im,0,0,1920,698),0,105,.8)
paper='#'+''.join(f'{v:02x}' for v in im.getpixel((20,951)))
el(scroll,'rect',x=0,y=803,width=1920,height=940,fill=paper)
texture(scroll,'categories',crop(im,0,698,1920,273),0,803,.85)
for row in range(3):
    y=971+200*row
    for col,x in enumerate((213,963)):
        card=crop(im,x,y,745,196)
        if row==col==0:
            arrow=crop(card,37,67,68,72)
            card.paste(card.getpixel((34,65)),(37,67,105,139))
        node=texture(scroll,'award'+str(2*row+col),card,x,105+y,1 if not row else .8)
        if row==col==0: patch(node,'arrow',arrow,250,1143)
texture(scroll,'foot',crop(im,0,1630,1920,496),0,1735,.52)

# Detach the upload components before painting the common form.
app=part(scene,'applicant')
upload=load('evidence')
form=copy.deepcopy(upload[16])
attachments=form[77][8]
assert len(attachments)==40 and attachments[32].get('fill')=='#007987'
icons,saved,pending,bar=attachments[13:16],attachments[16:24],attachments[24:32],attachments[32]
del attachments[13:33]
zone=render(upload,attachments[6:13],(143,602,474,214))
del attachments[6:13]
paper=render(upload,[form],(0,81,1920,1147))
# Retain the complete outer frame and rail behind the confirmation state.
frame=paper.copy()
frame.paste(frame.getpixel((21,190)),(45,190,1459,1110))
texture(app,'rail',frame,0,81,.78)
entry=part(app,'entry')
texture(entry,'form',crop(paper,45,190,1414,920),45,271,.85)
patch(entry,'zone',zone,143,602)
part(entry,'upload',*icons)
patch(entry,'saved',render(upload,saved,(145,921,471,78)),145,921)
pending=patch(entry,'file',render(upload,pending,(145,823,471,95)),145,823)
part(pending,'progress',bar)
receipt=load('receipt')
success=part(app,'success')
content=receipt[16]
part(success,'receipt-paper',content[78])
vector(success,'return',receipt,content[79:82])
vector(success,'seal',receipt,[content[82]])
tick=vector(success,'tick',receipt,[content[83]])
clip=el(defs,'clipPath',id='reveal-check')
el(clip,'rect',id='tick-window',x=696,y=525,width=85,height=67)
tick.set('clip-path','url(#reveal-check)')
part(success,'thanks',content[84])

# Preserve the actual row IDs, drop-down and values from the scoring drawer.
review=part(scene,'committee')
committee=load('committee')
controls=committee[0][26][23]
tip=controls[31]
del controls[31]
table=render(committee,[committee[0]],(0,0,1920,1228))
texture(review,'review-tools',crop(table,0,85,1920,317),0,85,.86)
for i in range(6):
    y=402+i*52
    texture(review,f'review-row{i}',crop(table,0,y,1920,52),0,y,.95)
texture(review,'review-tail',crop(table,0,714,1920,514),0,714,.6)
part(review,'details-tip',*tip)
criteria=load('scores')
part(review,'veil',criteria[0][48])
detail=part(review,'drawer')
drawer=render(criteria,criteria[0][49:60],(0,89,1186,1139))
el(detail,'rect',x=0,y=100,width=1186,height=1130,fill='white')
patch(detail,'drawer-head',crop(drawer,0,0,1186,210),0,89)
main=crop(drawer,0,210,1186,50)
toggle=crop(main,78,10,32,31)
main.paste('white',(78,10,110,41))
patch(detail,'criterion',main,0,299)
patch(detail,'toggle',toggle,78,309)
for i,(y,end) in enumerate([(349,400),(400,450),(450,501),(501,551)]):
    patch(detail,f'score{i}',crop(drawer,0,y-89,1186,end-y),0,y)
texture(detail,'other-criteria',crop(drawer,0,462,1186,677),0,551,.86)

admin=load('admin')
tooltip=load('action')[0][26][23][0][390]
dashboard=part(scene,'admin')
tabs=admin[0][26][23][0]
selected=tabs[9:11]
del tabs[9:11]
console=render(admin,[admin[0]],(0,0,1920,1228))
texture(dashboard,'admin-head',crop(console,0,85,1920,375),0,85,.94)
patch(dashboard,'admin-filters',crop(console,0,460,1920,72),0,460)
for i in range(6):
    y=532+i*51
    texture(dashboard,f'admin-row{i}',crop(console,0,y,1920,51),0,y,.96)
texture(dashboard,'admin-tail',crop(console,0,838,1920,390),0,838,.64)
part(dashboard,'admin-tab',*selected)
part(dashboard,'view-tip',*tooltip)
patch(scene,'browser',render(web,web[0][3:],(0,0,1920,85)),0,0)
atlas()
import re
for e in scene.iter():
    if 'd' in e.attrib:
        e.set('d',re.sub(r'-?[0-9]+[.][0-9]+',lambda m:f'{float(m[0]):.1f}'.removesuffix('.0'),e.get('d')))
(args.out/'display.svg').write_bytes(ET.tostring(scene,encoding='utf-8'))
print('SVG', (args.out/'display.svg').stat().st_size)
