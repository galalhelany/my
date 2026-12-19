"""Compile the six pinned Figma exports and the portfolio's Petra hero."""
from pathlib import Path
import argparse, copy, hashlib, io, json, subprocess
import xml.etree.ElementTree as ET
from PIL import Image

root = Path(__file__).resolve().parents[3]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('exports',type=Path)
parser.add_argument('--gallery',type=Path,default=root/'assets/img/case-studies/ato')
args = parser.parse_args()
out = root/'assets/img/product-motion/ato'
out.mkdir(parents=True,exist_ok=True)
pins = json.loads(Path(__file__).with_name('sources.json').read_text())
ns = 'http://www.w3.org/2000/svg'
ET.register_namespace('',ns)
def read(key):
    name,digest = pins[str(key)]
    raw = ((args.gallery if key in ('hero','header') else args.exports)/name).read_bytes()
    if hashlib.sha256(raw).hexdigest()!=digest:
        raise ValueError(f'Review the changed source layers in {name}')
    return raw

def paint(key, box, split=None):
    svg = ET.fromstring(read(key))
    if split:
        split(svg[0])
    svg.set('viewBox',' '.join(map(str,box)))
    svg.set('width',str(box[2]))
    svg.set('height',str(box[3]))
    png = subprocess.run(['rsvg-convert','--unlimited'],input=ET.tostring(svg),
                         stdout=subprocess.PIPE,check=True).stdout
    return Image.open(io.BytesIO(png)).convert('RGB')

def add(parent,tag,**attrs):
    return ET.SubElement(parent,'{'+ns+'}'+tag,{k:str(v) for k,v in attrs.items()})
def group(parent,name):
    return add(parent,'g',**{'data-part':name})
scene = ET.Element('{'+ns+'}svg',viewBox='0 0 1512 967.05',fill='none')
defs = add(scene,'defs')
add(scene,'rect',width=1512,height=968,fill='white')
pieces = []
def surface(parent,name,im,box,scale=1,origin=None):
    x,y,right,bottom = box
    region = im.crop(box)
    if scale!=1:
        region = region.resize((round(region.width*scale),round(region.height*scale)), Image.Resampling.LANCZOS)
    px,py = origin or (x,y)
    g = group(parent,name)
    window = add(g,'svg',x=px,y=py,width=right-x,height=bottom-y,
                 overflow='hidden',preserveAspectRatio='none')
    add(window,'use',href='#atoTexture')
    pieces.append((window,region))
    return g

hero = Image.open(io.BytesIO(read('hero'))).convert('RGB')
surface(scene,'hero',hero,(0,84,1512,964),.86)
menu = group(scene,'menu')
def menuLayers(layer):
    global underline
    underline = copy.deepcopy(layer[29])
    del layer[29]
menuImage = paint(9,(0,0,1512,982),menuLayers)
# Slice along empty gutters. The source map watermark stays with each label.
add(menu,'rect',y=84,width=1512,height=884,fill='white')
surface(menu,'top',menuImage,(0,84,1512,252))
surface(menu,'bottom',menuImage,(0,768,1512,968),.75)
surface(menu,'divider',menuImage,(815,252,844,768))
for i in range(5):
    y1,y2 = [252,368,472,580,690,768][i:i+2]
    surface(menu,'category'+str(i),menuImage,(844,y1,1512,y2))
    y1,y2 = [252,370,470,570,670,768][i:i+2]
    surface(menu,'preview'+str(i),menuImage,(0,y1,815,y2))
group(menu,'rule').append(underline)

catalog = group(scene,'catalog')
collection = paint(66,(0,0,1512,952))
add(catalog,'rect',y=84,width=1512,height=884,fill='white')
surface(catalog,'heading',collection,(0,84,1512,249))
for i,x in enumerate([1092,762,432,102]):
    surface(catalog,'report'+str(i),collection,(x-2,250,x+322,658),1 if i==0 else .84)
surface(catalog,'more',collection,(80,670,1436,952),.59)
surface(catalog,'rail',collection,(1502,249,1512,952))

# The reading panel moves independently from its library cover.
reader = group(scene,'reader')
article = paint(69,(0,0,1512,1770))
surface(reader,'headline',article,(0,84,1512,766),.88)
surface(reader,'paper',article,(0,766,1512,1756),.92)

# Use the actual vertical distances of the long homepage. No duplicated header.
feed = group(scene,'feed')
home = group(feed,'index')
add(home,'rect',width=1512,height=7344,fill='white')
long = paint(8,(0,0,1512,5880))
surface(home,'trainingTitle',long,(60,2540,1450,2775),.85)
for i,x in enumerate([1104,764,424,84]):
    surface(home,'course'+str(i),long,(x-3,2781,x+329,3176))
surface(home,'carousel',long,(64,3220,1470,3950),.6)
surface(home,'newsTitle',long,(536,3970,977,4110))
surface(home,'lead',long,(140,4110,754,4755),.89)
surface(home,'stories',long,(754,4110,1360,4755),.9)
surface(home,'newsLink',long,(610,4760,905,4860))
surface(home,'awardsTitle',long,(122,4910,1392,5162),.88)
for i,x in enumerate([977,560,143]):
    surface(home,'award'+str(i),long,(x-3,5162,x+396,5697),.87)
surface(home,'awardsLink',long,(630,5710,880,5820))

header = Image.open(io.BytesIO(read('header'))).convert('RGB')
surface(feed,'sticky',header,(0,85,1512,197))
# Isolate the exact marker circles and their gradients from the map.
directory = group(scene,'directory')
add(directory,'rect',width=1512,height=1700,fill='white')
markers=[]
def detachMarkers(layer):
    body = layer[9][2]
    for i in range(24,49,5):
        markers.append(copy.deepcopy(body[i:i+5]))
    del body[24:49]
mapImage = paint(38,(0,0,1512,952),detachMarkers)
surface(directory,'map',mapImage,(0,84,1512,951))
sourceDefs = ET.fromstring(read(38))[-1]
for i,nodes in enumerate(markers):
    for item in nodes:
        fill = item.get('fill','')
        if fill.startswith('url(#'):
            defs.append(copy.deepcopy(next(n for n in sourceDefs if n.get('id')==fill[5:-1])))
    marker=group(directory,'marker'+str(i))
    marker.set('data-center',nodes[0].get('cx')+' '+nodes[0].get('cy'))
    marker.extend(nodes)
places=paint(41,(0,1660,1512,580))
surface(directory,'places',places,(32,20,1480,567),.92,(32,953))
surface(scene,'membersHeader',header,(0,85,1512,197))
surface(scene,'chrome',hero,(0,0,1512,85))

# One WebP atlas, with small gutters between the source regions.
width=1536
shelves=[]
placements=[]
for viewport,image in sorted(pieces,key=lambda p:-p[1].height):
    shelf=next((s for s in shelves if s[0]+image.width+2<=width),None)
    if shelf is None:
        shelf=[2,2+sum(s[2] for s in shelves),image.height+4]
        shelves.append(shelf)
    x,y=shelf[:2]
    shelf[0]+=image.width+4
    viewport.set('viewBox',f'{x} {y} {image.width} {image.height}')
    placements.append((image,x,y))
sheet=Image.new('RGB',(width,sum(s[2] for s in shelves)),'white')
for im,x,y in placements:
    sheet.paste(im,(x,y))
sheet.save(out/'resources.webp',quality=84,method=6)
add(defs,'image',href='resources.webp',id='atoTexture',width=sheet.width,height=sheet.height)
(out/'display.svg').write_bytes(ET.tostring(scene,encoding='utf-8'))
print(sheet.size,len(pieces),(out/'resources.webp').stat().st_size)
