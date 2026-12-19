import { gsap } from './vendor/gsap.min.js';
import { parts, product, travel } from './motion.js';
import { deviceCamera } from './camera.js';
import { macbook } from './macbook.js';
import { smartphone } from './smartphone.js';

const studio = [
  'radial-gradient(ellipse 66% 28% at 56% 91%,#fdf9f6aa,transparent)',
  'linear-gradient(180deg,#20273426,transparent 48%,#fffdf82e 76%,#949ca44d)',
  'linear-gradient(125deg,#77828d 0%,#c3c9ce 28%,#f3efea 57%,#d4ccc6 77%,#9ea6af)'
].join(',');
const move = (x,y) => 'translate('+x+' '+y+')';
const still = {x:0,y:0,k:1};
const rest = {x:2220,y:320,k:1.1};
const forward = {x:2110,y:251,k:1.18};

function storyboard(stage,laptop,phone) {
  const timeline = gsap.timeline({paused:true,defaults:{ease:product}});
  const rig = deviceCamera(stage,timeline,[1252,665,3230,0,0],travel);
  const desk = rig.device(laptop,still);
  const hand = rig.device(phone,rest);
  const s = {x:980,y:825,pointer:0,press:0,scroll:0,read:0,pan:0};
  const go = (at,duration,values,ease=product) =>
    timeline.to(s,{...values,duration,ease},at);
  function show(key,at,duration,ease=product) {
    s[key]=0;
    go(at,duration,{[key]:1},ease);
  }
  function stagger(key,count,at,step,length) {
    for(let i=0;i<count;i++) show(key+i,at+step*i,length);
  }
  function point(at,duration,x,y,pointer=1) {
    go(at,duration,{x,y,pointer},'power2.inOut');
  }
  function click(at) {
    go(at,.1,{press:1},'power2.in');
    go(at+.1,.18,{press:0});
  }

  timeline.addLabel('Flat Goods',0);
  rig.frame(.36,1.8,[1055,655,2410,2.4,-.65]);
  desk.frame(2.28,1.26,[663,466,1480,2.8,.55]);
  point(2.26,1.15,554,215);
  click(3.5);

  timeline.addLabel('Products',3.6);
  show('menu',3.6,.46,travel);
  stagger('column',4,3.69,.085,.53);
  point(3.78,.5,437,327);
  desk.frame(4.11,1.15,[1368,558,1410,-2.75,.4]);
  point(4.28,1.03,1800,696);
  click(5.38);
  rig.frame(5.42,.91,[962,615,2160,0,0]);

  timeline.addLabel('Catalog',5.56);
  show('catalog',5.56,.5,travel);
  stagger('item',8,5.86,.064,.49);
  point(5.74,.8,1436,779);
  desk.frame(6.43,1.24,[1383,770,1320,-2.25,-.65]);
  go(6.48,1.01,{scroll:338},travel);
  point(6.97,.68,1712,797);
  click(7.74);
  point(7.9,.32,1703,806,0);

  timeline.addLabel('A575HD',7.91);
  desk.frame(7.89,.89,[1007,669,1970,.6,.25]);
  show('detail',7.91,.46,travel);
  show('photo',7.86,.82,travel);
  show('gallery',8.36,.32);
  show('model',8.28,.49);
  show('specs',8.42,.52);
  desk.frame(8.94,1.22,[1310,580,1370,-2.1,.35]);
  go(9.07,1.03,{read:258},travel);

  timeline.addLabel('Phone',10.48);
  rig.frame(10.48,1.15,[1715,676,2480,-1.2,0]);
  hand.move(10.6,1.8,forward);
  desk.move(10.66,1.8,{x:-106,y:28,k:.965});
  hand.frame(11.64,1.24,[220,529,823,-3.2,-.48],forward);
  go(13.01,.8,{pan:207},travel);
  go(14.01,.73,{pan:0},travel);
  hand.frame(13.94,1.01,[219,278,741,-1.4,.52],forward);

  timeline.addLabel('Mobile menu',14.79);
  show('tap0',14.65,.57,'power1.out');
  show('drawer',14.79,.43,travel);
  stagger('link',8,14.88,.051,.4);
  hand.frame(15.02,.85,[220,367,762,.8,.15],forward);
  show('tap1',16,.51,'power1.out');
  show('category',16.13,.48,travel);
  show('tap2',17.22,.52,'power1.out');
  show('pulls',17.34,.58,travel);
  hand.frame(17.43,.96,[218,454,762,1.5,-.6],forward);

  timeline.addLabel('Architectural Pulls',18.62);
  show('return',18.44,.67,travel);
  desk.move(18.62,1.97,still);
  hand.move(18.62,2.26,rest);
  rig.frame(18.65,2.11,[1252,645,3010,-1.7,.45]);
  timeline.addLabel('Pair',21.66);
  show('dismiss',21.66,.6,travel);
  show('close',22.02,.68,travel);
  rig.home(21.83,2.67);
  timeline.set(s,{pointer:0},25);
  return {timeline,rig,s};
}

export async function createScene(root,{signal,markup,textureUrl,fit}) {
  signal.throwIfAborted();
  const image = new Image();
  const abort = () => image.removeAttribute('src');
  signal.addEventListener('abort',abort,{once:true});
  try {
    image.src = textureUrl;
    await image.decode();
    signal.throwIfAborted();
  } finally {
    signal.removeEventListener('abort',abort);
  }
  const xml = new DOMParser().parseFromString(markup,'image/svg+xml');
  const content = document.importNode(xml.documentElement,true);
  content.querySelector('#abhTexture').setAttribute('href',textureUrl);
  const display = content.querySelector('#phoneScreen');
  const make = tag => document.createElementNS(content.namespaceURI,tag);
  const cursor = make('g');
  cursor.innerHTML = '<path d="M0 0L11 38L18 25L33 22Z" fill="#111216" stroke="white" stroke-width="2.8" stroke-linejoin="round"/>';
  content.append(cursor);
  const finger = make('g');
  finger.innerHTML = '<circle r="23" fill="white" fill-opacity=".21" stroke="white" stroke-width="1.4"/>';
  display.append(finger);
  cursor.dataset.part='pointer';
  finger.dataset.part='touch';
  const pose = parts(content);
  const phone = smartphone(display);
  const stage = macbook(root,content,false,fit);
  stage.svg.parentElement.style.background = studio;
  const laptop = make('g');
  laptop.append(...stage.world.children);
  stage.world.append(laptop,phone);
  const {timeline,rig,s} = storyboard(stage,laptop,phone);

  function lift(key,count,distance) {
    for(let i=0;i<count;i++) {
      const name=key+i;
      const a=s[name];
      pose(name,a,move(0,distance*(1-a)));
    }
  }
  function seek(ms) {
    timeline.time(ms>=24500 ? 0 : ms/1000,true);
    rig.paint();
    const menu=s.menu*(1-s.close);
    const catalog=s.detail===1 ? 0 : s.catalog;
    const detail=s.detail*(1-s.return);
    pose('flat',Number(s.catalog<1 || s.return>0));
    pose('active',menu);
    pose('menu',s.catalog===1 && !s.return ? 0 : menu,move(0,-32*(1-menu)));
    lift('column',4,29);
    pose('catalog',catalog,move(0,-s.scroll+40*(1-s.catalog)));
    lift('item',8,49);
    pose('detail',detail,move(0,-s.read));
    for(const key of ['gallery','model','specs']) pose(key,s[key],move(0,32*(1-s[key])));
    // Match the selected product photo to its gallery position. The edge
    // controls fade in with the gallery during the final part of the flight.
    const t=s.photo;
    const mix=Math.min(1,t*18,(1-t)*16);
    pose('photo',mix,move(1552-1407*t,619-223*t)+' scale('+(.454+.546*t)+')');
    pose('browser',s.catalog*(1-s.return));
    pose('pointer',s.pointer,move(s.x,s.y)+' scale('+(1-.22*s.press)+')');

    const drawer=s.drawer*(1-s.dismiss);
    pose('mobilePage',1,move(0,-s.pan));
    pose('drawer',drawer,move(0,-16*(1-drawer)));
    lift('link',8,19);
    pose('category',s.category,move(57*(1-s.category),0));
    pose('highlight',s.pulls);
    pose('other',1-s.pulls,move(0,512*s.pulls));
    pose('pulls',s.pulls,move(0,-18*(1-s.pulls)));
    const a=[s.tap0,s.tap1,s.tap2].find(t=>t>0 && t<1);
    pose('touch',a ? Math.sin(Math.PI*a) : 0,
      a ? (a===s.tap0 ? move(406,151) : move(409,293))+' scale('+(.54+.77*a)+')' : '');
  }
  seek(0);
  return {duration:25000,seek,destroy(){timeline.kill();stage.destroy();}};
}
