"""Rebuild the editable Mosaic display from the pinned Figma exports and portfolio gallery."""
import argparse
import copy
import hashlib
import io
import json
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET
from PIL import Image

root = Path(__file__).resolve().parents[3]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('figma', type=Path)
parser.add_argument('--gallery', type=Path, default=root/'assets/img/projects')
args = parser.parse_args()
out = root/'assets/img/product-motion/mosaic'
out.mkdir(parents=True, exist_ok=True)
pins = json.loads(Path(__file__).with_name('sources.json').read_text())
ns = 'http://www.w3.org/2000/svg'
ET.register_namespace('',ns)

def source(name):
    file = (args.figma if name.endswith('.svg') else args.gallery)/name
    if hashlib.sha256(file.read_bytes()).hexdigest() != pins[name]:
        raise ValueError(f'Check artwork and layer mapping for {name}')
    if name.endswith('.svg'):
        return ET.parse(file).getroot()
    return Image.open(file).convert('RGB')

def node(parent, tag, **attrs):
    return ET.SubElement(parent, '{'+ns+'}'+tag, {k:str(v) for k,v in attrs.items()})

def group(parent, key, *nodes):
    g = node(parent,'g', **{'data-part':key})
    g.extend(copy.deepcopy(nodes))
    return g

def paint(svg, layers, box):
    doc = ET.Element('{'+ns+'}svg',viewBox=' '.join(map(str,box)),fill='none')
    doc.extend([svg[-1],*layers])
    data = subprocess.run(['rsvg-convert','--unlimited','-w',str(box[2])],
                          input=ET.tostring(doc),check=True,stdout=subprocess.PIPE).stdout
    rgba = Image.open(io.BytesIO(data)).convert('RGBA')
    background = Image.new('RGB',rgba.size,'white')
    background.paste(rgba,mask=rgba.getchannel('A'))
    return background

scene = ET.Element('{'+ns+'}svg',viewBox='0 0 1440 921',fill='none')
defs = node(scene,'defs')
pieces = []
def fragment(parent, name, image, box=None):
    x,y,end,bottom = box or (0,0,*image.size)
    g = group(parent,name)
    viewport = node(g,'svg',x=x,y=y,width=end-x,height=bottom-y,overflow='hidden')
    node(viewport,'use',href='#atlas')
    pieces.append((viewport,image.crop((x,y,end,bottom))))
    return g

launcher = source('main.svg')
tiles = launcher[0][76:88]
assert len(tiles)==12 and tiles[0].get('x')=='650'
del launcher[0][76:88]
del launcher[0][2]
home = group(scene,'home')
fragment(home,'workspace',paint(launcher,launcher[0][:],(86,70,1440,921)))
tile = group(home,'tile',*tiles)
tile.set('transform','translate(-86 -70)')

# Reuse the chart geometry before painting the dashboard underneath it.
dash = source('267.svg')
widgets = dash[0][0][48]
dashboard = group(scene,'dashboard')
base = group(dashboard,'base')
art = node(dashboard,'g',transform='translate(-41 -29)')
for i,arc in enumerate(widgets[70:74]):
    group(art,'arc'+str(i),arc)
for index,chart in enumerate([100,124]):
    bars = widgets[chart]
    for i,bar in enumerate(bars[12:16]):
        assert bar.get('fill')=='#E7854D'
        group(art,'bar'+str(index*4+i),bar)
    del bars[12:16]
line = widgets[112]
clip = node(defs,'clipPath',id='trend')
node(clip,'rect',id='trendWindow',x=880,y=744,width=230,height=140)
gradient = next(e for e in dash[-1] if e.get('id')=='paint1_linear_9823_27604')
defs.append(copy.deepcopy(gradient))
trend = group(art,'trend',line[0],line[1][0],*line[2:7])
trend.set('clip-path','url(#trend)')
del line[:7]
del widgets[70:74]
fragment(base,'analytics',paint(dash,dash[0][0][:],(41,29,1440,921)))

# Keep the toolbar, filters, table and individual rows on the original pixel grid.
table = source('mosaic-create-hardware-set-08.png')
schedule = group(scene,'schedule')
node(schedule,'rect',width=1440,height=921,fill='white')
fragment(schedule,'toolbar',table,(0,0,1440,330))
fragment(schedule,'filters',table,(0,330,1440,459))
for i in range(11):
    y = 459+42*i
    fragment(schedule,'row'+str(i),table,(0,y,1440,y+42))

# The 1920-wide management view has its own horizontal camera under the fixed browser strip.
def management(i):
    return source(f'mosaic-sets-management-{i:02}.png')
sets = group(scene,'sets')
scaled = node(sets,'g',transform='scale(0.8994140625)')
empty = management(8)
loaded = management(5)
fragment(scaled,'browser',empty,(0,0,1602,159))
body = group(scaled,'panes')
fragment(body,'setsBase',empty,(0,159,1920,1024))
fragment(body,'focus',management(7),(103,626,995,669))
fragment(body,'selected',loaded,(103,626,995,669))
for i in range(5):
    y=502+i*42
    fragment(body,'part'+str(i),loaded,(1012,y,1920,y+42))
for i in range(3):
    y=502+i*42
    fragment(body,'checked'+str(i),management(4-i),(1012,y,1920,y+42))
products = management(1)
for i in range(3):
    y=837+i*42
    fragment(body,'product'+str(i),products,(103,y,1010,y+42))

# Pack the stationary surfaces and row slices into a single decoded texture.
shelves=[]
placed=[]
width=1924
for viewport,image in sorted(pieces,key=lambda item:-item[1].height):
    shelf=next((s for s in shelves if s[0]+image.width+2<=width),None)
    if shelf is None:
        shelf=[2,sum(s[2] for s in shelves)+2,image.height+4]
        shelves.append(shelf)
    x,y=shelf[:2]
    shelf[0]+=image.width+4
    placed.append((image,x,y))
    viewport.set('viewBox',f'{x} {y} {image.width} {image.height}')
sheet=Image.new('RGB',(width,sum(s[2] for s in shelves)),'white')
for image,x,y in placed:
    sheet.paste(image,(x,y))
sheet.save(out/'workspace.webp',quality=94,method=6)
node(defs,'image',href='workspace.webp',id='atlas',width=width,height=sheet.height)
(out/'display.svg').write_bytes(ET.tostring(scene,encoding='utf-8'))
print(len(placed),'regions',sheet.size)
