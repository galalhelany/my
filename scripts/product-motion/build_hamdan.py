"""Compile the three verified Figma frames. Run only on trusted local exports."""
import argparse
import collections
import copy
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import xml.etree.ElementTree as ET

from PIL import Image, ImageFilter, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
SVG = 'http://www.w3.org/2000/svg'
XLINK = 'http://www.w3.org/1999/xlink'
ET.register_namespace('', SVG)
ET.register_namespace('xlink', XLINK)
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', type=Path)
parser.add_argument('--out', type=Path, default=ROOT/'assets/img/product-motion/hamdan')
parser.add_argument('--inventory', type=Path, default=ROOT/'docs/product-motion/inventory.json')
args = parser.parse_args()
args.out.mkdir(exist_ok=True, parents=True)


def inspect(path):
    data = path.read_bytes()
    if b'<!DOCTYPE' in data or b'<!ENTITY' in data:
        raise ValueError(f'Unexpected XML declaration in {path.name}')
    root = ET.fromstring(data)
    kinds = collections.Counter(x.tag.split('}')[-1] for x in root.iter())
    ids = [x.get('id') for x in root.iter() if x.get('id')]
    fills = collections.Counter(x.get('fill') for x in root.iter() if x.get('fill'))
    return dict(file=path.name, bytes=len(data), sha256=hashlib.sha256(data).hexdigest(),
                viewBox=root.get('viewBox'), elements=dict(kinds), ids=len(ids),
                samples=ids[:4], colors=fills.most_common(6))


def order(path):
    name, _, number = path.stem.partition('-')
    return name, int(number or 0)


def load(number):
    name = f'منصة التقديم-{number}.svg'
    if name not in inputs or inputs[name] != pins[name]:
        raise ValueError(f'Re-export or remap {name}. The verified source was missing or changed.')
    tree = ET.parse(args.source/name).getroot()
    if tree.get('viewBox') != '0 0 1920 1229' or not tree[16][62].tag.endswith('g'):
        raise ValueError(f'Unexpected layer structure in {name}')
    return tree


def box(values):
    return ' '.join(map(str, values))


def render(frame, children, bounds, width=None):
    """Only paint the chosen original layers, preserving masks and pattern matrices."""
    width = width or bounds[2]
    node = ET.Element(f'{{{SVG}}}svg', viewBox=box(bounds))
    node.append(frame[-1])
    node.extend(children)
    data = subprocess.run(['rsvg-convert', '--unlimited', '-w', str(width)],
                          input=ET.tostring(node), stdout=subprocess.PIPE, check=True).stdout
    return Image.open(io.BytesIO(data)).convert('RGBA')


def write(image, name, quality):
    image.save(args.out/name, format='WEBP', method=6, quality=quality)


def el(parent, tag, **attrs):
    return ET.SubElement(parent, f'{{{SVG}}}'+tag, {k: str(v) for k, v in attrs.items()})


def part(parent, name, *children):
    group = el(parent, 'g', **{'data-part': name})
    group.extend(copy.deepcopy(children))
    return group


def patch(parent, name, image, x, y):
    """Share one decoded texture across separate animated, clipped SVG groups."""
    global shelf_y, shelf_x, row_height
    w, h = image.size
    if w+4+shelf_x > sheet.width:
        shelf_x, shelf_y, row_height = 2, shelf_y+row_height+4, 0
    assert shelf_y+h <= sheet.height
    sheet.paste(image, (shelf_x, shelf_y))
    node = part(parent, name)
    viewport = el(node, 'svg', x=x, y=y, width=w, height=h, overflow='hidden',
                  viewBox=box((shelf_x, shelf_y, w, h)))
    el(viewport, 'use', href='#texture')
    shelf_x += w+4
    row_height = max(h, row_height)


def add_clock(parent, name, face, prefix):
    """Keep number outlines sharp. Separate the last glyph for a clipped 51 to 50 roll."""
    clock = part(parent, name)
    for i, unit in enumerate(['days', 'hours', 'minutes', 'seconds']):
        cell = part(clock, f'{prefix}-{unit}')
        path = copy.deepcopy(face[5+i])
        if i < 3:
            cell.append(path)
        else:
            five, one = path.get('d')[1:].split('M')
            path.set('d', 'M'+five)
            cell.append(path)
            clip_id = 'slot-'+prefix
            clip = el(defs, 'clipPath', id=clip_id)
            x, y = (1382, 437) if prefix == 'local' else (510, 431)
            el(clip, 'rect', x=x, y=y, width=38 if prefix=='local' else 29, height=52 if prefix == 'local' else 42)
            slot = el(cell, 'g', **{'clip-path': f'url(#{clip_id})'})
            one_path = part(slot, f'{prefix}-one')
            el(one_path, 'path', d='M'+one, fill=path.get('fill'))
            zero = 'M'+'M'.join(face[5].get('d')[1:].split('M')[:2])
            zero_path = part(slot, f'{prefix}-zero')
            el(zero_path, 'path', d=zero, fill=path.get('fill'),
               transform=f'translate({354 if prefix == "local" else 301} 0)')
        cell.append(copy.deepcopy(face[10+i]))


def select_scene():
    resting, active = first[16][62], second[16][62]
    if [len(resting[i]) for i in [0,1,3]] != [3,3,3] or len(active[3]) != 18:
        raise ValueError('Missing competition panel layers')
    # The poster is also the base photograph. Only restore the two strips under
    # moving titles instead of downloading a second copy of the full photograph.
    clean = copy.deepcopy(resting)
    for i in [0,3]:
        clean[i].remove(clean[i][-1])

    for i, label, left, width in [(0, 'gulf', 520, 470), (3, 'local', 989, 468)]:
        src = active[i]
        bg = copy.deepcopy(src)
        del bg[5:]
        grade = render(second, [bg], (left, 276, width, 840))
        glass = src[15]
        x, y = float(glass.get('x'))-left, float(glass.get('y'))-276
        mask = Image.new('L', grade.size)
        ImageDraw.Draw(mask).rounded_rectangle((x, y, x+float(glass.get('width')),
                                               y+float(glass.get('height'))),
                                              radius=float(glass.get('rx')), fill=255)
        grade.paste(grade.filter(ImageFilter.GaussianBlur(3.97)), (0,0), mask)
        patch(selection, label+'-tint', grade, left, 276)
        part(selection, label+'-title', resting[i][2])
        # These labels are identical outlines, with a different origin.
        if i == 0:
            arrival = part(selection, label+'-caption')
            el(arrival, 'use', href='#caption', transform='translate(-468.858 -5.124)')
        else:
            part(selection, label+'-caption', src[9]).set('id','caption')
        # Preserve the original stroke gradient, button and label. Bake the
        # small clipped backdrop-filter into the tint instead of a foreignObject.
        rect = copy.deepcopy(src[15])
        target = rect.get('stroke')[5:-1]
        grad = next(x for x in second[-1] if x.get('id') == target)
        defs.append(copy.deepcopy(grad))
        button = part(selection, label+'-button',rect)
        if i == 0:
            el(button, 'use', href='#read-more', transform='translate(-468.853 5.124)')
        else:
            text = copy.deepcopy(src[16])
            text.set('id', 'read-more')
            button.append(text)
    patch(selection, 'clean', render(first, [clean], (523, 488, 931, 86)), 523, 488)
    selection.insert(0,selection[-1])
    del selection[-1]
    clock = part(scene, 'transfer')
    add_clock(clock, 'local-time', active[3], 'local')
    gulf_clock = part(selection, 'gulf-time')
    el(gulf_clock, 'use', href='#local-time', transform='translate(-468.858 -5.124)')
    clock.find("./*[@data-part='local-time']").set('id', 'local-time')


def calendar_scene():
    src = third[16][62]
    if len(src) != 135:
        raise ValueError('Expected all date and laurel layers')
    el(calendar, 'rect', x=-100, y=0, width=1500, height=1400, fill=third[16][0].get('fill'))
    background = copy.deepcopy(src)
    del background[2:133]
    patch(calendar, 'paper', render(third, [background], (53,276,642,880)), 53,276)
    part(calendar, 'calendar-title', src[123])
    part(calendar, 'calendar-caption', src[128])
    # Each entry has a date, an ornament, a node and its own line.
    for i,(start,end,y,point) in enumerate([(2,43,537,121), (43,84,782,117)]):
        group = part(calendar, f'date-{i}')
        patch(group, f'laurel-{i}', render(third, src[start:end], (53,y,642,217)), 53,y)
        part(group, f'label-{i}', src[111+i])
        for item in (src[114+i],src[point]):
            ref = (item.get('stroke') or item.get('fill'))[5:-1]
            defs.append(copy.deepcopy(next(x for x in third[-1] if x.get('id')==ref)))
        part(calendar, f'line-{i}', src[114+i])
        part(group, f'node-{i}', *src[point:point+2])
    for i in range(3):
        y = [276,455,635][i]
        tile = third[16][63+i*2]
        patch(calendar, f'tile-{i}', render(third,[tile],(711,y,367,166)),711,y)
    # Calendar digits and unit labels have distinct spacing from the picker.
    cells = [None]*5+list(src[124:133])
    add_clock(scene, 'calendar-time', cells, 'calendar')


inventory = [dict(index=i, **inspect(f)) for i,f in enumerate(sorted(args.source.glob('*.svg'),key=order))]
inputs = {x['file']:x['sha256'] for x in inventory}
pins = json.loads(Path(__file__).with_name('hamdan-sources.json').read_text())
first,second,third = [load(n) for n in (1,5,7)]
args.inventory.parent.mkdir(parents=True,exist_ok=True)
args.inventory.write_text(json.dumps(inventory, ensure_ascii=False, indent=2)+'\n')

# Poster crops are exact subsets of the original competition group.
for name,bounds,size in [('wide',(0,81,1487,1108),1191), ('compact',(540,276,897,840),768)]:
    poster = render(first,[first[16]],bounds,size)
    write(poster.convert('RGB'),name+'.webp',87)

sheet = Image.new('RGBA',(1616,3200))
shelf_x,shelf_y,row_height = 2,2,0
scene = ET.Element(f'{{{SVG}}}svg', viewBox='0 81 1487 1108', overflow='hidden')
defs = el(scene,'defs')
selection = part(scene,'selection')
calendar = part(scene,'calendar')
select_scene()
calendar_scene()
sheet = sheet.crop((0,0,sheet.width,shelf_y+row_height+2))
write(sheet,'detail.webp',88)
el(defs,'image',id='texture',href='detail.webp',width=sheet.width,height=sheet.height)
for item in scene.iter():
    if 'd' in item.attrib:
        def shorten(match):
            return f'{float(match[0]):.1f}'.removesuffix('.0')
        item.set('d',re.sub(r'-?[0-9]+[.][0-9]+',shorten,item.get('d')))
    for key in list(item.attrib):
        if key.startswith('data-figma-'):
            del item.attrib[key]
(args.out/'competition.svg').write_bytes(ET.tostring(scene, encoding='utf-8'))
for f in sorted(args.out.iterdir()):
    print(f.name, f.stat().st_size)
