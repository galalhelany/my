// The art uses Figma coordinates throughout. Never read layout inside seek().
import { parts, cue, lerp, travel } from './motion.js';

const assets = new URL('../../img/product-motion/hamdan/', import.meta.url);
const ns = 'http://www.w3.org/2000/svg';
const move = (x,y) => `translate(${x} ${y})`;
const pivot = (x,y,s) => `${move(x,y)} scale(${s}) ${move(-x,-y)}`;
const units = ['days','hours','minutes','seconds'];

async function readScene(signal) {
  const response = await fetch(new URL('competition.svg', assets), { signal });
  if (!response.ok) throw Error('Competition art unavailable');
  // Resolve the generated texture before DOM import. Otherwise the browser
  // can speculatively resolve a relative SVG image against the home page.
  const source = (await response.text()).replace('href="detail.webp"',
    'href="' + new URL('detail.webp', assets).href + '"');
  const xml = new DOMParser().parseFromString(source, 'image/svg+xml');
  if (xml.documentElement.localName !== 'svg' || !xml.querySelector('#texture')) throw Error('Invalid scene');
  return document.importNode(xml.documentElement, true);
}

function svgNode(parent, tag, attrs) {
  const el = document.createElementNS(ns, tag);
  for (const [k,v] of Object.entries(attrs)) el.setAttribute(k, v);
  parent.append(el);
  return el;
}

export async function create(root, { signal, poster, compact }) {
  const texture = new Image();
  texture.src = new URL('detail.webp', assets).href;
  const [svg] = await Promise.all([readScene(signal), texture.decode()]);
  signal.throwIfAborted();
  const [left,top,width,height] = compact ? [540,276,897,840] : [0,81,1487,1108];
  svg.setAttribute('viewBox', `${left} ${top} ${width} ${height}`);
  svg.setAttribute('preserveAspectRatio','none');
  svg.style.cssText = 'display:block;width:100%;height:100%;overflow:hidden';
  const selection = svg.querySelector('[data-part="selection"]');
  const base = svgNode(selection, 'image', {
    href:poster, x:left, y:top, width, height, preserveAspectRatio:'none'
  });
  selection.prepend(base);
  const mask = svgNode(svg.querySelector('defs'), 'clipPath', { id:'reveal' });
  const panels = compact ? [540,989.427,1437] : [0,520.573,989.427,1487];
  // The actual poster is revealed in the original panel boundaries, right first.
  const shutters = panels.slice(1).map((right,i) => svgNode(mask,'rect',{
    x:panels[i]-.5,y:top-1,width:right-panels[i]+1,height:height+2
  }));
  const curtain = svgNode(svg,'g',{'clip-path':'url(#reveal)'});
  curtain.append(base.cloneNode(false));
  const pose = parts(svg);
  const calendar = svg.querySelector('[data-part="calendar"]');
  // Keep the copied Gulf clock independent of the local clock's flight.
  const gulf = svg.querySelector('[data-part="gulf-time"]');
  svg.insertBefore(gulf,calendar);
  // Put the gold lines behind the circular milestones as in the master.
  for (const line of [...calendar.querySelectorAll('[data-part^="line-"]')]) {
    calendar.insertBefore(line, calendar.querySelector('[data-part="date-0"]'));
  }
  const clockAnchors = [1063.2,1170.5,1277.7,1384.4];
  const targets = [235.65,327.5,419.3,511.2];

  function seek(t) {
    const push = compact ? 0 : cue(t,0,1000,travel);
    // Interpolate the matrix, keeping the local panel's outer edge in frame.
    const zoom = width/936.427;
    const z = lerp(1,zoom,push);
    const sx = (left - 520.573*zoom)*push;
    const sy = (top - 302*zoom)*push;
    const pan = `${move(sx,sy)} scale(${z})`;
    const open = cue(t,1665,650,travel);
    const pull = compact ? 0 : cue(t,2280,925,travel);
    const scroll = compact ? cue(t,2940,1010,travel) : 0;
    const scale = width/(compact ? lerp(642,575,scroll) : lerp(642,1024,pull));
    const cx = left - (53+40*scroll)*scale;
    const cy = top - (276+227*scroll)*scale;
    const camera = `${move(cx,cy)} scale(${scale})`;
    const press = cue(t,1450,125) - cue(t,1575,205);
    const roll = cue(t,1080,330);
    const show = cue(t,1660,485,travel);
    pose('selection',show<1 ? 1 : 0,pan);
    pose('gulf-time',cue(t,335,200)-cue(t,1530,135),pan);
    for (const label of ['local','gulf']) {
      const local = label==='local';
      const age = t - (local ? 0 : 120);
      const button = cue(age,440,355);
      const caption = cue(age,180,360);
      pose(label+'-tint',cue(age,0,525));
      pose(label+'-title',1,move(0,(local ? 279.264 : 281.825)*cue(age,25,640,travel)));
      pose(label+'-caption',caption,move(0,20*(1-caption)));
      pose(label+'-button',button,move(0,(1-button)*25) + pivot(local?1223:754,883,1-.075*(local?press:0)));
    }
    // A single set of digits travels between the two native type scales.
    // Hand off to the calendar's own outlines when the baselines coincide.
    const exchange = cue(t,2200,125);
    pose('calendar-time',exchange,camera);
    const size = lerp(z,scale*.7905,open);
    for (const [i,unit] of units.entries()) {
      const enter = cue(t,245+i*52,370);
      const x = lerp(sx+clockAnchors[i]*z,cx+targets[i]*scale,open);
      const y = lerp(sy+465*z,cy+452.75*scale,open);
      const anim = open === 0 ? move(0,(1-enter)*30) :
        `${move(x,y)} scale(${size}) ${move(-clockAnchors[i],-465)}`;
      pose('local-'+unit,enter,anim);
    }
    // The Gulf <use> shares the digit poses before transfer, never the outer zoom.
    pose('transfer',1-exchange,open===0 ? pan : '');
    pose('local-one',1-roll,move(0,-37*roll));
    pose('local-zero',roll,move(0,48*(1-roll)));
    pose('calendar-one',0);
    pose('calendar-zero',1);

    pose('calendar',show,camera);
    const title = cue(t,1910,510);
    const subtitle = cue(t,2000,465);
    pose('calendar-title',title,move(0,22*(1-title)));
    pose('calendar-caption',subtitle,move(0,14*(1-subtitle)));
    for (let i=0;i<3;i++) {
      const at = 2220+i*(compact?545:335);
      const arrival = cue(t,at,445);
      const line = cue(t,at+145,460,travel);
      const tile = cue(t,2550+i*105,440);
      const mid = [634.734,881.463,1115.2][i];
      pose('tile-'+i,tile,move(25*(1-tile),0));
      if (i===2) continue;
      pose('node-'+i,arrival,pivot(382.745,mid,arrival));
      pose('laurel-'+i,arrival,pivot(i===1?213:554,mid,.86+.14*arrival));
      pose('label-'+i,arrival,move((i===1?-20:20)*(1-arrival),0));
      pose('line-'+i,line>0?1:0,`${move(0,mid)} scale(1 ${line}) ${move(0,-mid)}`);
    }
    shutters.forEach((rect,i) => {
      const q = cue(t,4100+(shutters.length-1-i)*83,625,travel);
      const h = String(q*(height+2));
      if (rect.getAttribute('height') !== h) rect.setAttribute('height',h);
    });
  }
  seek(0);
  root.append(svg);
  return { duration:4900, seek, destroy() { svg.remove(); } };
}
