import { gsap } from './vendor/gsap.min.js';
import { camera } from './camera.js';
import { macbook } from './macbook.js';
import { parts, product, travel } from './motion.js';

const duration = 20000;
const studio = [
  'radial-gradient(ellipse 75% 21% at 50% 103%, #e9f4ff99, transparent)',
  'linear-gradient(180deg,#131e4d22,transparent 58%,#dde6ff66 79%,#bccce455)',
  'linear-gradient(126deg,#506795 0%,#8dadd1 20%,#cbdcf1 43%,#dde7fa 62%,#8fc5c3 100%)'
].join(',');
// Shots use the original 1440-wide browser viewport. The laptop uses a 1920-wide aperture.
const shot = (x,y,width,yaw=0,pitch=0) => [x*4/3,y*4/3,width*4/3,yaw,pitch];
const translate = (x,y) => 'translate('+x+' '+y+')';
const scaleAt = (x,y,scale) => translate(x,y)+' scale('+scale+') '+translate(-x,-y);

function storyboard(stage) {
  const timeline = gsap.timeline({ paused:true, defaults:{ ease:product } });
  const rig = camera(stage,timeline,[960,641,2590,0,0],travel);
  const state = { x:880, y:720, pointer:0, press:0 };
  function reveal(name, at, length, ease=product) {
    state[name] = 0;
    timeline.to(state,{[name]:1,duration:length,ease},at);
  }
  function pointer(at, length, x, y, visible=1) {
    timeline.to(state,{x,y,pointer:visible,duration:length,ease:'power2.inOut'},at);
  }
  function click(at) {
    timeline.to(state,{press:1,duration:.10,ease:'power2.in'},at);
    timeline.to(state,{press:0,duration:.18},at+.1);
  }

  timeline.addLabel('ARC launcher',0);
  rig.frame(.48,1.35,shot(630,642,789,-3.6,.8));
  pointer(1.05,1.04,653,567);
  click(2.24);
  pointer(2.52,.36,658,578,0);
  rig.frame(2.49,.89,shot(720,475,1860,-.8,0));

  timeline.addLabel('Project overview',3.08);
  reveal('dashboard',3.08,.54,travel);
  rig.frame(3.42,1.05,shot(730,330,848,2.4,-1));
  for (let i=0;i<4;i++) reveal('arc'+i,3.54+i*.145,.64);
  rig.frame(4.99,1.16,shot(799,679,686,-2.8,.7));
  for (let i=0;i<8;i++) reveal('bar'+i,5.25+i*.075,.58);
  reveal('line',5.64,.95,'power2.inOut');
  rig.frame(6.76,.94,shot(720,475,1850,0,0));

  timeline.addLabel('Project hardware',7.46);
  reveal('schedule',7.46,.53,travel);
  reveal('filters',7.72,.5);
  for (let i=0;i<11;i++) reveal('row'+i,7.79+i*.068,.52);
  rig.frame(7.98,1.18,shot(328,392,814,3.7,-.8));
  pointer(9.26,1,349,298);
  click(10.47);
  pointer(10.75,.34,363,309,0);
  rig.frame(10.62,.92,shot(720,475,1860,.8,0));

  timeline.addLabel('Sets management',11.16);
  reveal('sets',11.16,.54,travel);
  rig.frame(11.57,1.04,shot(296,530,731,3.2,.5));
  reveal('focus',11.92,.47);
  pointer(11.69,.99,209,584);
  click(12.88);
  reveal('selected',12.97,.28);
  for (let i=0;i<5;i++) reveal('part'+i,13.07+i*.066,.43);
  // Follow the operator across the wide table, keeping the browser chrome still.
  reveal('pan',13.23,1.21,'power2.inOut');
  rig.frame(13.23,1.21,shot(843,485,765,-2.6,-.6),'power2.inOut');
  pointer(13.26,1.12,733,470);
  for(let i=0;i<3;i++) {
    const at = 14.49+i*.44;
    if (i) pointer(at-.27,.24,733,470+i*37.8);
    click(at);
    reveal('checked'+i,at+.08,.22);
  }
  rig.frame(15.53,.84,shot(1064,394,898,-3,.5));
  pointer(15.67,.7,1246,306);
  click(16.46);
  pointer(16.7,.3,1250,311,0);
  reveal('back',16.65,1.26,'power2.inOut');
  rig.frame(16.65,1.26,shot(339,732,830,3.6,-1.2),'power2.inOut');
  for(let i=0;i<3;i++) reveal('product'+i,17.35+i*.14,.55);
  timeline.addLabel('Return',18.46);
  rig.home(18.46,1.11);
  reveal('restore',18.98,.61,travel);
  timeline.set(state,{pointer:0},20);
  return {timeline,rig,state};
}

export async function createScene(root,{signal,markup,textureUrl,fit}) {
  signal.throwIfAborted();
  const texture = new Image();
  const cancel = () => texture.removeAttribute('src');
  signal.addEventListener('abort',cancel,{once:true});
  try {
    texture.src = textureUrl;
    await texture.decode();
    signal.throwIfAborted();
  } finally {
    signal.removeEventListener('abort',cancel);
  }
  const doc = new DOMParser().parseFromString(markup,'image/svg+xml');
  const content = document.importNode(doc.documentElement,true);
  content.querySelector('#atlas').setAttribute('href',textureUrl);
  const pointer = document.createElementNS(content.namespaceURI,'g');
  pointer.innerHTML = '<path d="M1 1L12 36L18 24L32 22Z" stroke="white" stroke-width="2.6" stroke-linejoin="round" fill="#162453"/>';
  content.append(pointer);
  const pose = parts(content);
  const windowRect = content.querySelector('#trendWindow');
  const stage = macbook(root,content,false,fit);
  stage.svg.parentElement.style.background = studio;
  const {timeline,rig,state:s} = storyboard(stage);
  function seek(ms) {
    timeline.time(ms>=19590 ? 0 : ms/1000,true);
    rig.paint();
    pose('home',Number(s.dashboard<1 || s.restore>0));
    pose('dashboard',s.schedule===1 ? 0 : s.dashboard,translate(0,28*(1-s.dashboard)));
    pose('schedule',s.sets===1 ? 0 : s.schedule,translate(36*(1-s.schedule),0));
    pose('sets',s.sets*(1-s.restore),translate(0,26*(1-s.sets)));
    if(s.dashboard<1) {
      pose('tile',1,scaleAt(630,565,1-.08*s.press)+' translate(-86 -70)');
    }
    if(s.dashboard>0 && s.schedule<1) {
      for(let i=0;i<4;i++) {
        const a=s['arc'+i];
        pose('arc'+i,a,scaleAt(684,373,.78+.22*a));
      }
      for(let i=0;i<8;i++) {
        const a=s['bar'+i];
        pose('bar'+i,1,'translate(0 '+(843.48*(1-a))+') scale(1 '+a+')');
      }
      const width=String(230*s.line);
      if(windowRect.getAttribute('width')!==width) windowRect.setAttribute('width',width);
    }
    if(s.schedule>0 && s.sets<1) {
      pose('filters',s.filters,translate(0,12*(s.filters-1)));
      for(let i=0;i<11;i++) {
        const a=s['row'+i];
        pose('row'+i,a,translate(0,13*(1-a)));
      }
    }
    if(s.sets>0) {
      pose('panes',1,translate(-222*(s.pan-s.back),0));
      pose('focus',s.focus);
      pose('selected',s.selected);
      for(let i=0;i<5;i++) {
        const a=s['part'+i];
        pose('part'+i,a,translate(14*(1-a),0));
      }
      for(let i=0;i<3;i++) {
        pose('checked'+i,s['checked'+i]);
        const a=s['product'+i];
        pose('product'+i,a,translate(19*(1-a),0));
      }
    }
    const opacity=String(s.pointer);
    if(pointer.getAttribute('opacity')!==opacity) pointer.setAttribute('opacity',opacity);
    if(s.pointer) pointer.setAttribute('transform',translate(s.x,s.y)+' scale('+(1-.2*s.press)+')');
  }
  seek(0);
  return {duration,seek,destroy(){ timeline.kill();stage.destroy(); }};
}
