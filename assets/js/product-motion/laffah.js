import { gsap } from './vendor/gsap.min.js';
import { parts, product, travel } from './motion.js';
import { deviceCamera } from './camera.js';
import { macbook } from './macbook.js';
import { smartphone } from './smartphone.js';

// A warm pool of light against the food illustrations from the About page.
const studio = [
  'radial-gradient(ellipse 65% 18% at 51% 84%,#fff5ceba,transparent)',
  'radial-gradient(ellipse 81% 105% at 33% 58%,#ffeac3 0%,#ffcc8e94 50%,transparent 94%)',
  'linear-gradient(125deg,#ec5635,#ffc57e 52%,#ee5b38 100%)'
].join(',');
const move = (x,y) => 'translate('+x+' '+y+')';
const scaleAt = (x,y,k) => move(x,y)+' scale('+k+') '+move(-x,-y);
const left = {x:-813,y:307,k:1.12};
const near = {x:-762,y:216,k:1.217};
const right = {x:0,y:0,k:1};

function storyboard(stage,laptop,phone) {
  const timeline=gsap.timeline({paused:true,defaults:{ease:product}});
  const rig=deviceCamera(stage,timeline,[640,664,3280,0,0],travel);
  const desk=rig.device(laptop,right);
  const hand=rig.device(phone,left);
  const s={heat:0,scroll:0,x:1228,y:754,alpha:0,press:0};
  function go(at,duration,props,ease=product) {
    timeline.to(s,{...props,duration,ease},at);
  }
  function show(key,at,duration,ease=product) {
    s[key]=0;
    go(at,duration,{[key]:1},ease);
  }
  function stagger(key,n,at,step,duration) {
    for(let i=0;i<n;i++) show(key+i,at+i*step,duration);
  }
  function point(at,duration,x,y,alpha=1) {
    go(at,duration,{x,y,alpha},'power2.inOut');
  }

  timeline.addLabel('Laffah',0);
  go(.35,5.4,{heat:1},'sine.inOut');
  rig.frame(.49,2.12,[652,661,3090,-1.7,-.6]);
  desk.frame(2.7,1.73,[976,523,1550,-2.15,.5]);
  timeline.addLabel('Browse the menu',4.43);
  point(4.78,1.1,782,636);
  go(6.04,.12,{press:1},'power2.in');
  go(6.16,.2,{press:0});
  point(6.35,.47,754,589,0);
  desk.frame(5.84,1.08,[960,760,1890,1.1,-.44]);

  timeline.addLabel('Offers',6.92);
  show('menu',6.86,1.04,travel);
  desk.frame(6.96,1.17,[960,650,2380,0,0]);
  show('categories',7.37,.68);
  stagger('dish',3,7.62,.095,.69);
  show('orders',7.91,.58);
  timeline.addLabel('Chicken combos',8.91);
  go(8.64,1.38,{scroll:453},travel);
  desk.frame(8.74,1.38,[1298,642,1220,-2.7,.35]);
  stagger('second',3,9.46,.08,.62);
  go(10.77,1.34,{scroll:926},travel);
  desk.frame(10.74,1.61,[943,676,1280,2.7,-.48]);
  stagger('third',3,11.64,.065,.59);
  go(12.67,1.16,{scroll:1230},travel);
  desk.frame(12.64,1.16,[903,722,1750,1.4,0]);

  timeline.addLabel('Move to phone',13.88);
  rig.frame(13.83,1.14,[88,681,2500,2.5,.6]);
  desk.move(13.93,1.78,{x:121,y:53,k:.94});
  hand.move(13.92,1.88,near);
  hand.frame(14.97,1.14,[223,319,818,1.9,-.6],near);
  show('tapMenu',16.06,.55,'power2.out');
  show('drawer',16.18,.55,travel);
  stagger('link',8,16.34,.05,.43);
  hand.frame(16.37,.86,[222,421,731,-1.25,.23],near);

  timeline.addLabel('Our meals',17.58);
  show('tapMeals',17.56,.5,'power1.out');
  show('browse',17.69,.55,travel);
  stagger('combo',2,17.97,.125,.54);
  hand.frame(17.72,1.13,[219,529,897,-1.82,-.4],near);
  show('sections',18.31,.63,travel);
  timeline.addLabel('Shared menu',19.29);
  desk.move(19.29,1.76,right);
  hand.move(19.31,1.93,left);
  rig.frame(19.3,1.53,[200,728,2220,1.45,-.45]);
  timeline.addLabel('Restaurant',21.23);
  show('mobileAbout',21.23,.89,travel);
  show('story',21.37,.93,travel);
  rig.frame(21.4,1.29,[636,682,3050,1.3,-.5]);
  timeline.addLabel('Return',22.93);
  go(22.74,.78,{heat:0},travel);
  show('resetPhone',22.92,.76,travel);
  show('resetDesk',23.13,.98,travel);
  rig.home(22.93,1.66);
  timeline.set(s,{alpha:0},25);
  return {timeline,rig,s};
}

export async function createScene(root,{signal,markup,textureUrl,fit}) {
  signal.throwIfAborted();
  const image=new Image();
  const abort=()=>image.removeAttribute('src');
  signal.addEventListener('abort',abort,{once:true});
  try {
    image.src=textureUrl;
    await image.decode();
    signal.throwIfAborted();
  } finally {
    signal.removeEventListener('abort',abort);
  }
  const xml=new DOMParser().parseFromString(markup,'image/svg+xml');
  const content=document.importNode(xml.documentElement,true);
  content.querySelector('#laffahTexture').setAttribute('href',textureUrl);
  const display=content.querySelector('#phoneScreen');
  const print=content.querySelector('[data-part="pattern"]');
  const make=tag=>document.createElementNS(content.namespaceURI,tag);
  const cursor=make('g');
  cursor.dataset.part='pointer';
  cursor.innerHTML='<path d="M0 0L11 37L18 24L33 22Z" fill="#211612" stroke="white" stroke-width="2.6" stroke-linejoin="round"/>';
  content.append(cursor);
  const finger=make('g');
  finger.dataset.part='touch';
  finger.innerHTML='<circle r="24" fill="white" fill-opacity=".3" stroke="white" stroke-width="1.8"/>';
  display.append(finger);
  const pose=parts(content);
  const mask=id=>content.querySelector('#'+id+' rect');
  const entrance=mask('entrance');
  // Continue the same wipe across the differently scaled browser chrome.
  const bar=content.querySelector('[data-part="nav"]').parentElement;
  const cover=make('g');
  cover.setAttribute('clip-path','url(#entrance)');
  bar.before(cover);
  cover.append(bar);
  const deskMask=mask('reveal'),phoneMask=mask('phoneReveal'),drawerMask=mask('drawerReveal');
  const phone=smartphone(display);
  const stage=macbook(root,content,false,fit);
  stage.svg.parentElement.style.background=studio;
  const laptop=make('g');
  laptop.append(...stage.world.children);
  stage.world.append(print,laptop,phone);
  const {timeline,rig,s}=storyboard(stage,laptop,phone);
  function attr(node,key,value) {
    if(node.getAttribute(key)!==String(value)) node.setAttribute(key,value);
  }
  function seek(ms) {
    timeline.time(ms>=24600 ? 0 : ms/1000,true);
    rig.paint();
    const back=s.resetDesk;
    pose('pattern',.84,move(-1480,-690)+' scale(2.45)');
    pose('home',Number(s.menu<1 || back>0));
    pose('roast',1,scaleAt(721,510,1+.075*s.heat));
    const exit=s.sections===1 ? 0 : s.menu;
    for (const [i,name] of ['title','copy','actions'].entries()) {
      const t=Math.min(1,exit*(1.45+.25*i));
      pose(name,1-t,move(0,-t*(92+21*i))+(i===2?' '+scaleAt(787,634,1-.06*s.press):''));
    }
    pose('pointer',s.alpha,move(s.x,s.y)+' scale('+(1-.23*s.press)+')');

    // The offers in both Figma frames are 602 × 281. Shift the band
    // from (256,761) to (112,266) on the narrower 1440 px menu grid.
    const band=s.sections===1 ? 0 : s.menu;
    const k=1+.2*band;
    const y=761+(266*1.2-761)*band-1.2*s.scroll*Number(s.sections<1);
    const listing=s.sections===1 ? 0 : s.menu;
    pose('offers',Number(s.scroll<548 || back>0),
      move(864,y)+' scale('+k+') '+move(-864,-761));
    attr(entrance,'y',1106*(1-s.menu));
    pose('menu',Number(listing>0));
    pose('nav',Number(listing>0));
    pose('scroll',1,move(0,-s.scroll+380*(1-s.menu)));
    pose('categories',s.categories,move(0,34*(1-s.categories)));
    pose('orders',s.orders,move(-29*(1-s.orders),0));
    for(let i=0;i<9;i++) {
      const a=s[['dish','second','third'][Math.floor(i/3)]+i%3];
      pose('dish'+i,a,move(0,57*(1-a)));
    }

    // The two home sections move as one page behind the fixed navigation.
    attr(deskMask,'height',1106*(1-back));
    pose('sections',s.sections);
    pose('feed',1,move(0,-871*s.story));
    pose('story',1,move(0,871));
    pose('browse',Number(s.browse>0));
    attr(phoneMask,'height',932*(1-s.resetPhone));
    pose('mobileFeed',1,move(0,-611*s.mobileAbout));
    pose('mobileAbout',1,move(0,611));
    pose('newsTools',s.mobileAbout);
    for(let i=0;i<2;i++){
      const a=s['combo'+i];
      pose('combo'+i,a,move(0,31*(1-a)));
    }
    pose('drawer',s.drawer===0 || s.browse===1 ? 0 : 1);
    attr(drawerMask,'width',430*s.drawer*(1-s.browse));
    for(let i=0;i<8;i++) {
      const a=s['link'+i];
      pose('link'+i,a,move(31*(1-a),0));
    }
    const a=s.tapMenu<1 ? s.tapMenu : s.tapMeals;
    pose('touch',a>0 && a<1 ? Math.sin(Math.PI*a) : 0,
      (s.tapMenu<1 ? move(34,139) : move(377,319))+' scale('+(.4+.86*a)+')');
  }
  seek(0);
  return {duration:25000,seek,destroy(){timeline.kill();stage.destroy();}};
}
