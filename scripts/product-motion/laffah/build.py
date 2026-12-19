"""Build a single WebP atlas and editable SVG layer map from Laffah exports."""
from pathlib import Path
import argparse, hashlib, io, json, subprocess
import xml.etree.ElementTree as ET
from PIL import Image

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('exports',type=Path)
args=parser.parse_args()
out=Path(__file__).resolve().parents[3]/'assets/img/product-motion/laffah'
out.mkdir(parents=True,exist_ok=True)
pins=json.loads(Path(__file__).with_name('sources.json').read_text())
ns='http://www.w3.org/2000/svg'
ET.register_namespace('',ns)
def paint(key,keep=None):
    name,digest=pins[key]
    raw=(args.exports/name).read_bytes()
    if hashlib.sha256(raw).hexdigest()!=digest:
        raise ValueError(f'Review layer map for changed export {name}')
    svg=ET.fromstring(raw)
    if keep is not None:
        svg[0][:]=[n for i,n in enumerate(svg[0]) if i in keep]
        raw=ET.tostring(svg)
    data=subprocess.check_output(['rsvg-convert','--unlimited'],input=raw)
    return Image.open(io.BytesIO(data)).convert('RGBA')

def add(parent,tag,**attrs):
    return ET.SubElement(parent,'{'+ns+'}'+tag,{k:str(v) for k,v in attrs.items()})
def group(parent,name):
    return add(parent,'g',**{'data-part':name})
def rect(parent,w,h,color='white'):
    add(parent,'rect',width=w,height=h,fill=color)
pieces=[]
def tile(parent,name,im,x,y,right,bottom,scale=1):
    g=group(parent,name)
    win=add(g,'svg',x=x,y=y,width=right-x,height=bottom-y,overflow='hidden',preserveAspectRatio='none')
    add(win,'use',href='#laffahTexture')
    area=im.crop((x-2,y-2,right+2,bottom+2))
    if scale!=1:
        area=area.resize((round((right-x)*scale)+4,round((bottom-y)*scale)+4),Image.Resampling.LANCZOS)
    pieces.append((win,area))
    return g

scene=ET.Element('{'+ns+'}svg',viewBox='0 0 1728 1105.2',fill='none')
defs=add(scene,'defs')
def mask(name,width,height):
    clip=add(defs,'clipPath',id=name)
    add(clip,'rect',width=width,height=height)
mask('drawerReveal',430,932)
mask('reveal',1728,1106)
mask('entrance',1728,1106)
mask('phoneReveal',430,932)
rect(scene,1728,1106,'#7e3020')

# Separate the food from the original Arabic outlines and calls to action.
home=group(scene,'home')
tile(home,'roast',paint('d38',range(3)),0,0,1728,1106,.72)
art=paint('d38',range(3,41))
tile(home,'top',art,0,0,1728,257)
tile(home,'title',art,510,310,1220,505)
tile(home,'copy',art,440,510,1290,595)
tile(home,'actions',art,695,598,1030,694)
tile(home,'dots',art,803,1064,930,1105)
# Reposition the same promotion band from the hero to the ordering page.
# Menu and homepage use different viewport widths and identical banner sizes.
listing=paint('menu')
pages=group(scene,'pages')
pages.set('clip-path','url(#reveal)')
menu=group(pages,'menu')
menu.set('clip-path','url(#entrance)')
small=add(menu,'g',transform='scale(1.2)')
rect(small,1440,2250)
scroll=group(small,'scroll')
tile(scroll,'categories',listing,0,551,1440,703)
tile(scroll,'orders',listing,0,703,414,1667,.8)
for row in range(3):
    for col,(left,right) in enumerate([(1070,1440),(742,1070),(414,742)]):
        y=703+485*row
        tile(scroll,'dish'+str(row*3+col),listing,left,y,right,y+485,1 if row<2 else .84)

# The same photographed strip stays intact during the size change.
tile(scene,'offers',art,0,735,1728,1063)
navigation=add(scene,'g',transform='scale(1.2)')
tile(navigation,'nav',listing,0,0,1440,243)
# Home sections share a header. Scroll body layers behind it.
sections=group(scene,'sections')
sections.set('clip-path','url(#reveal)')
rect(sections,1728,1106)
food=paint('d57')
about=paint('d41')
feed=group(sections,'feed')
tile(feed,'meals',food,0,235,1728,1106,.74)
story=group(feed,'story')
tile(story,'about',about,0,235,1728,685,.93)
tile(story,'news',about,0,685,1728,1106)
tile(sections,'head',food,0,0,1728,235)
# Use only the original illustrated linework for the studio wall.
tile(scene,'pattern',paint('d41',[1]),0,0,1728,1117,.45)

phone=add(scene,'svg',id='phoneScreen',viewBox='0 0 430 932',width=440,height=956,
          overflow='hidden',preserveAspectRatio='xMidYMid slice')
mobile=paint('p12')
tile(phone,'phoneHome',mobile,0,0,430,932)
browse=group(phone,'browse')
browse.set('clip-path','url(#phoneReveal)')
rect(browse,430,932)
mobileFeed=group(browse,'mobileFeed')
meals=paint('p14')
tile(mobileFeed,'search',meals,0,238,430,447)
tile(mobileFeed,'combo0',meals,215,447,430,849)
tile(mobileFeed,'combo1',meals,0,447,215,849)
info=paint('p15')
tile(mobileFeed,'mobileAbout',info,0,238,430,932)
tile(browse,'phoneBar',meals,0,0,430,238)
tile(browse,'tools',meals,0,849,430,932)
tile(browse,'newsTools',info,0,849,430,932)
drawer=group(phone,'drawer')
drawer.set('clip-path','url(#drawerReveal)')
# Leave the full illustrated red surface intact while individual links slide in.
tile(drawer,'red',paint('p13',set(range(39))-set(range(12,20))),0,0,430,932)
links=paint('p13',range(12,20))
for i in range(8):
    tile(drawer,'link'+str(i),links,265,258+i*41,421,299+i*41)

# At card scale the browser can sample a block of eight source pixels.
# Extend the outermost pixel beyond the bleed to avoid neighboring artwork.
padding=8
width=1732+padding*2
shelves=[]
placements=[]
for win,im in sorted(pieces,key=lambda pair:-pair[1].height):
    shelf=next((s for s in shelves if s[0]+im.width+padding*2<=width),None)
    if shelf is None:
        shelf=[0,sum(s[2] for s in shelves),im.height+padding*2]
        shelves.append(shelf)
    x,y=shelf[:2]
    shelf[0]+=im.width+padding*2
    x+=padding
    y+=padding
    win.set('viewBox',f'{x+2} {y+2} {im.width-4} {im.height-4}')
    placements.append((im,x,y))
sheet=Image.new('RGBA',(width,sum(s[2] for s in shelves)))
for im,x,y in placements:
    sheet.paste(im,(x,y))
    a,b=im.size
    for left,target in [(0,x-padding),(a-1,x+a)]:
        edge=im.crop((left,0,left+1,b))
        sheet.paste(edge.resize((padding,b),Image.Resampling.NEAREST),(target,y))
    for top,target in [(y,y-padding),(y+b-1,y+b)]:
        edge=sheet.crop((x-padding,top,x+a+padding,top+1))
        sheet.paste(edge.resize((a+2*padding,padding),Image.Resampling.NEAREST),(x-padding,target))
sheet.save(out/'menu.webp',quality=83,method=6)
add(defs,'image',href='menu.webp',id='laffahTexture',width=sheet.width,height=sheet.height)
(out/'display.svg').write_bytes(ET.tostring(scene,encoding='utf-8'))
print(sheet.size,len(pieces),(out/'menu.webp').stat().st_size)
