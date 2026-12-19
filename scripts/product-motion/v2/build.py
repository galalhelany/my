"""Compile trusted Hamdan Figma exports into the live V2 scene. No runtime tooling."""
import argparse, base64, copy, hashlib, io, json, subprocess
from pathlib import Path
import xml.etree.ElementTree as ET
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SVG = 'http://www.w3.org/2000/svg'
ET.register_namespace('',SVG)
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', type=Path)
parser.add_argument('--out',type=Path,default=ROOT/'assets/img/product-motion/hamdan-v2')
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
scene=ET.Element('{'+SVG+'}svg',viewBox='0 0 1487 1108',fill='none')
defs=el(scene,'defs')
pieces=[]
def patch(parent,name,img,x,y,w=None,h=None):
    if name.startswith('admin-row') or name in ('admin-tail','other-criteria','review-tail'):
        w,h=w or img.width,h or img.height
        img=img.resize((round(img.width*.8),round(img.height*.8)),Image.Resampling.LANCZOS)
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
    sheet.save(args.out/'portals.webp',quality=79,method=6)
    el(defs,'image',href='portals.webp',id='texture',width=sheet.width,height=sheet.height)
    print('Texture',sheet.size,'regions',len(layout))

# Web exports share one complete page bitmap behind the two Figma scroll positions.
web=load('website')
page=next(x for x in web.iter() if x.tag.endswith('image') and x.get('width')=='1920')
im=Image.open(io.BytesIO(base64.b64decode(page.get('{http://www.w3.org/1999/xlink}href').split(',')[1]))).convert('RGB')
assert im.size==(1920,2126)
website=part(scene,'website')
patch(website,'banner',crop(im,0,0,1920,697).resize((1250,454),Image.Resampling.LANCZOS),0,0,1920,697)
patch(website,'tabs',crop(im,0,697,1920,245).resize((1200,153),Image.Resampling.LANCZOS),0,697,1920,245)
# Original cards have opaque, uniform gutters. Split only in those gutters.
for n,y in enumerate([971,1171]):
    image=crop(im,213,y,745,196)
    if n==0:
        arrow=crop(image,37,67,68,72)
        image.paste(image.getpixel((34,65)),(37,67,105,139))
    patch(website,'award'+str(n),image,213,y)
patch(website,'award-arrow',arrow,250,1038)
patch(website,'nearby',crop(im,963,971,745,396).resize((374,199),Image.Resampling.LANCZOS),963,971,745,396)
website.set('data-paper','#'+''.join(f'{v:02x}' for v in im.getpixel((20,951))))

# Resting selector, evidence step, then the original successful submission state.
app=part(scene,'applicant')
selector=load('selector')
photo=render(selector,[selector[16][62]],(521,276,936,840))
patch(app,'trophies',photo.resize((580,520),Image.Resampling.LANCZOS),521,276,936,840)
upload=load('evidence')
form=copy.deepcopy(upload[16])
attachments=form[77][8]
assert len(attachments)==40 and attachments[32].get('fill')=='#007987'
entry=part(app,'entry')
base=part(entry,'form')
icons=attachments[13:16]
saved=attachments[16:24]
file=attachments[24:32]
bar=attachments[32]
del attachments[13:33]
zone=render(upload,attachments[6:13],(143,602,474,214))
del attachments[6:13]
patch(base,'instructions',render(upload,[form],(26,262,1440,932)).resize((912,590),Image.Resampling.LANCZOS),26,262,1440,932)
patch(entry,'drop-zone',zone,143,602)
part(entry,'upload-icon',*icons)
patch(entry,'saved',render(upload,saved,(145,921,471,78)),145,921)
pending=patch(entry,'file',render(upload,file,(145,823,471,95)),145,823)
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
logo=render(receipt,[content[48]],(1640,122,126,133))

# The committee table is one set of stationary controls plus individually animated rows.
review=part(scene,'committee')
committee=load('committee')
controls=committee[0][26][23]
tip=controls[31]
del controls[31]
table=render(committee,[committee[0]],(0,245,798,615))
patch(review,'review-tools',crop(table,0,0,798,157),0,245)
for i in range(7):
    patch(review,f'review-row{i}',crop(table,0,157+i*52,798,52),0,402+i*52)
patch(review,'review-tail',crop(table,0,521,798,94),0,766)
part(review,'details-tip',*tip)
# Keep the drawer's first parent row and four subcriteria independently addressable.
criteria=load('scores')
detail=part(scene,'drawer')
drawer=render(criteria,criteria[0][49:60],(0,89,1186,1068))
patch(detail,'drawer-head',crop(drawer,0,0,1186,210),0,89)
main=crop(drawer,0,210,1186,50)
toggle=crop(main,78,10,32,31)
main.paste('white',(78,10,110,41))
patch(detail,'criterion',main,0,299)
patch(detail,'toggle',toggle,78,309)
for i,(y,end) in enumerate([(349,400),(400,450),(450,501),(501,551)]):
    patch(detail,f'score{i}',crop(drawer,0,y-89,1186,end-y),0,y)
patch(detail,'other-criteria',crop(drawer,0,462,1186,606),0,551)

# Central administration uses the original gold tab and row actions.
admin=load('admin')
actions=load('action')[0][26][23][0]
tooltip=actions[390]
assert len(tooltip)==3
dashboard=part(scene,'admin')
tabs=admin[0][26][23][0]
selected=tabs[9:11]
del tabs[9:11]
console=render(admin,[admin[0]],(0,89,1920,845))
# Keep the account strip out of the texture. Only its opposite logo corner is used.
patch(dashboard,'admin-head',crop(console,1570,0,350,77),1570,89)
patch(dashboard,'admin-tools',crop(console,0,77,1920,294),0,166)
for i in range(6):
    patch(dashboard,f'admin-row{i}',crop(console,0,443+i*51,1920,51),0,532+i*51)
patch(dashboard,'admin-filters',crop(console,0,371,1920,72),0,460)
patch(dashboard,'admin-tail',crop(console,0,749,1920,96),0,838)
part(dashboard,'admin-tab',*selected)
part(dashboard,'view-tip',*tooltip)
mark=part(scene,'mark')
el(mark,'rect',x=-96,y=-96,width=192,height=192,rx=48,fill='white')
patch(mark,'foundation',logo,-67,-71,134,142)
atlas()
for e in scene.iter():
    if 'd' in e.attrib:
        import re
        e.set('d',re.sub(r'-?[0-9]+[.][0-9]+',lambda m:f'{float(m[0]):.1f}'.removesuffix('.0'),e.get('d')))
(args.out/'ecosystem.svg').write_bytes(ET.tostring(scene,encoding='utf-8'))
print('SVG', (args.out/'ecosystem.svg').stat().st_size)
