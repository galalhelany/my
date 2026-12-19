"""Compile the original ABH Figma exports into one texture and two SVG displays."""
from pathlib import Path
import argparse, hashlib, io, json, subprocess
import xml.etree.ElementTree as ET
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('exports',type=Path)
args = parser.parse_args()
out = Path(__file__).resolve().parents[3]/'assets/img/product-motion/abh'
out.mkdir(parents=True,exist_ok=True)
pins = json.loads(Path(__file__).with_name('sources.json').read_text())
ns = 'http://www.w3.org/2000/svg'
ET.register_namespace('',ns)

def paint(key):
    name,digest = pins[key]
    raw = (args.exports/name).read_bytes()
    if hashlib.sha256(raw).hexdigest()!=digest:
        raise ValueError(f'Review the changed source layers in {name}')
    svg = ET.fromstring(raw)
    assert svg.get('viewBox') and svg.findall('.//{'+ns+'}path')
    png = subprocess.check_output(['rsvg-convert','--unlimited'],input=raw)
    return Image.open(io.BytesIO(png)).convert('RGB')

def add(parent,tag,**attrs):
    return ET.SubElement(parent,'{'+ns+'}'+tag,{k:str(v) for k,v in attrs.items()})
def group(parent,name):
    return add(parent,'g',**{'data-part':name})
def panel(parent,x,y,w,h,color):
    add(parent,'rect',x=x,y=y,width=w,height=h,fill=color)
pieces=[]
def tile(parent,name,im,x,y,right,bottom):
    g = group(parent,name)
    window = add(g,'svg',x=x,y=y,width=right-x,height=bottom-y,overflow='hidden')
    add(window,'use',href='#abhTexture')
    # Retain a two-pixel bleed at the seams when the camera is between pixels.
    pieces.append((window,im.crop((x-2,y-2,right+2,bottom+2))))
    return g

scene = ET.Element('{'+ns+'}svg',viewBox='0 0 1920 1228',fill='none')
defs = add(scene,'defs')
panel(scene,0,0,1920,1228,'#0d0d0d')
home = add(scene,'g',transform='scale(1.3333333333)')
tile(home,'flat',paint('Desktop-17'),0,0,1440,921)
nav=paint('Desktop-19')
tile(home,'active',nav,330,135,447,196)
menu=group(home,'menu')
panel(menu,37,195,1366,446,'#1b1b1c')
for i,(a,b) in enumerate([(37,419),(419,646),(646,920),(920,1403)]):
    tile(menu,'column'+str(i),nav,a,195,b,641)

# Desktop listing and detail use a wider canvas. Both have the same browser bar.
listing=paint('Desktop-1')
catalog=group(scene,'catalog')
panel(catalog,0,0,1920,1656,'#e9e9e9')
tile(catalog,'filters',listing,0,113,1920,501)
tile(catalog,'rail',listing,0,501,506,1439)
for i,x in enumerate([518,860,1202,1544]):
    for j,y in enumerate([502,944]):
        tile(catalog,'item'+str(i+4*j),listing,x,y,x+342,y+442)
tile(catalog,'pagination',listing,980,1390,1280,1450)
detail=group(scene,'detail')
product=paint('Desktop-4')
panel(detail,0,0,1920,1460,'#fff')
tile(detail,'crumbs',product,0,113,1920,370)
gallery=tile(detail,'gallery',product,0,370,1007,1460)
gallery[0].set('id','fullGallery')
tile(detail,'model',product,1007,370,1920,553)
tile(detail,'specs',product,1007,553,1920,1460)
# Reuse the large gallery photo for the flight from the selected tile.
flight=group(scene,'photo')
frame=add(flight,'svg',width=718,height=616,viewBox='145 396 718 616',overflow='hidden')
add(frame,'use',href='#fullGallery')
tile(scene,'browser',listing,0,0,1920,113)

# The exported Safari controls already include the sensor island and home line.
phone=add(scene,'svg',id='phoneScreen',viewBox='0 0 440 956',width=440,height=956)
mobile=paint('Mobile-2')
nav=paint('Mobile-9')
cats=paint('Mobile-8')
expanded=paint('Mobile-7')
panel(phone,0,0,440,956,'#0d0d0d')
tile(phone,'mobilePage',mobile,0,195,440,1288)
tile(phone,'mobileHead',mobile,0,0,440,195)
drawer=group(phone,'drawer')
panel(drawer,0,195,440,678,'#151516')
tile(drawer,'close',nav,368,109,440,195)
for i,(a,b) in enumerate([(195,270),(270,319),(319,368),(368,417),(417,465),(465,622),(622,738),(738,873)]):
    tile(drawer,'link'+str(i),nav,0,a,440,b)
category=group(drawer,'category')
panel(category,0,195,440,678,'#151516')
tile(category,'back',cats,0,195,440,317)
tile(category,'other',cats,0,317,440,873)
tile(category,'highlight',expanded,0,269,440,317)
tile(category,'pulls',expanded,0,317,440,873)
tile(phone,'toolbar',nav,0,873,440,956)

width=1924
shelves=[]
placements=[]
for viewport,image in sorted(pieces,key=lambda p:-p[1].height):
    shelf=next((s for s in shelves if s[0]+image.width<=width),None)
    if shelf is None:
        shelf=[0,sum(s[2] for s in shelves),image.height]
        shelves.append(shelf)
    x,y=shelf[:2]
    shelf[0]+=image.width
    viewport.set('viewBox',f'{x+2} {y+2} {image.width-4} {image.height-4}')
    placements.append((image,x,y))
sheet=Image.new('RGB',(width,sum(s[2] for s in shelves)),'#151516')
for im,x,y in placements:
    sheet.paste(im,(x,y))
sheet.save(out/'hardware.webp',quality=88,method=6)
add(defs,'image',href='hardware.webp',id='abhTexture',width=sheet.width,height=sheet.height)
(out/'display.svg').write_bytes(ET.tostring(scene,encoding='utf-8'))
print(sheet.size,len(pieces),(out/'hardware.webp').stat().st_size)
