import { gsap } from './vendor/gsap.min.js';
import { parts, product, travel } from './motion.js';
import { camera } from './camera.js';
import { macbook } from './macbook.js';

const seconds = 21;
const unit = 1920 / 1512;
const studio = [
  'radial-gradient(ellipse 65% 17% at 48% 101%,#fff9dd9c,transparent)',
  'linear-gradient(180deg,#16392838,transparent 43%,#f1e5c451 74%,#d9dccf85)',
  'linear-gradient(123deg,#255546 0%,#709383 21%,#bcc9b4 46%,#eee1bc 72%,#b1bda8 100%)'
].join(',');
const move = (x,y) => 'translate('+x+' '+y+')';
const scaleAt = (x,y,k) => move(x,y)+' scale('+k+') '+move(-x,-y);

// Camera and pointer positions use the original 1512-pixel page grid.
function storyboard(stage) {
  const timeline = gsap.timeline({paused:true,defaults:{ease:product}});
  const rig = camera(stage,timeline,[960,641,2590,0,0],travel);
  const s = {x:680,y:460,alpha:0,press:0,scroll:2380};
  function frame(at,length,x,y,span,yaw=0,pitch=0) {
    rig.frame(at,length,[x*unit,y*unit,span*unit,yaw,pitch]);
  }
  function reveal(key,at,length,ease=product) {
    s[key] = 0;
    timeline.to(s,{[key]:1,duration:length,ease},at);
  }
  function stagger(key,count,at,gap,length) {
    for(let i=0;i<count;i++) reveal(key+i,at+gap*i,length);
  }
  function point(at,length,x,y,alpha=1) {
    timeline.to(s,{x,y,alpha,duration:length,ease:'power2.inOut'},at);
  }
  function click(at) {
    timeline.to(s,{press:1,duration:.1,ease:'power2.in'},at);
    timeline.to(s,{press:0,duration:.19},at+.1);
  }
  function scroll(at,length,offset) {
    timeline.to(s,{scroll:offset,duration:length,ease:'power2.inOut'},at);
  }

  timeline.addLabel('Petra',0);
  frame(.52,1.33,602,400,1390,3.1,-.8);
  point(.71,1.09,56,143);
  click(1.89);
  timeline.addLabel('Navigation',2);
  reveal('menu',2,.52,travel);
  stagger('category',5,2.18,.066,.48);
  frame(2.1,1.01,1100,505,1060,-2.9,.7);
  point(2.11,1.02,1136,533);
  reveal('underline',3,.39,travel);
  stagger('preview',5,3.03,.07,.5);
  frame(3.51,.97,435,476,1040,2.6,.4);
  point(3.57,.85,617,335);
  point(4.54,.28,626,342,0);

  timeline.addLabel('Research',4.78);
  frame(4.64,.8,756,479,1890,0,0);
  reveal('catalog',4.85,.56,travel);
  stagger('report',4,5.03,.07,.48);
  reveal('more',5.2,.48);
  frame(5.45,1.02,1200,467,721,-3,.8);
  point(5.81,.91,1218,564);
  click(6.83);
  point(7.04,.28,1224,579,0);

  timeline.addLabel('Publication',7.24);
  reveal('reader',7.18,.55,travel);
  frame(7.02,.95,757,544,1090,1.1,0);
  reveal('read',8.44,1.41,'power2.inOut');
  frame(8.52,1.2,868,501,1170,-2.1,-.6);
  frame(10.03,1.02,756,488,1900);
  timeline.addLabel('Training',10.8);
  reveal('feed',10.73,.54,travel);
  stagger('course',4,10.94,.105,.59);
  frame(11.24,1.05,756,519,1440,-2.4,.7);
  timeline.addLabel('News',13);
  scroll(12.4,1.48,3788);
  frame(12.53,1.49,750,605,1400,1.7,0);
  stagger('story',2,13.07,.14,.56);
  timeline.addLabel('Awards',15);
  scroll(14.85,.98,4728);
  stagger('award',3,15.29,.084,.52);
  frame(14.92,1.04,756,570,1360,-2.4,-.8);

  timeline.addLabel('Member countries',16.95);
  frame(16.61,.85,756,497,1850);
  reveal('directory',16.96,.51,travel);
  stagger('marker',5,17.22,.107,.44);
  frame(17.45,.87,865,533,1338,-1.7,.4);
  reveal('places',18.17,.88,travel);
  frame(18.21,.89,1210,575,606,-3,-.8);
  timeline.addLabel('Return',19.69);
  rig.home(19.61,1.06);
  reveal('restore',20.04,.57,travel);
  timeline.set(s,{alpha:0},seconds);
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
  content.querySelector('#atoTexture').setAttribute('href',textureUrl);
  const centers = Array.from(content.querySelectorAll('[data-center]'),
    node => node.dataset.center.split(' ').map(Number));
  const cursor = document.createElementNS(content.namespaceURI,'g');
  cursor.innerHTML = '<path d="M1 1L12 36L18 24L32 22Z" fill="#101b15" stroke="white" stroke-width="2.5" stroke-linejoin="round"/>';
  content.append(cursor);
  const stage = macbook(root,content,false,fit);
  stage.svg.parentElement.style.background = studio;
  const pose = parts(content);
  const {timeline,rig,s} = storyboard(stage);

  function lift(key,count,distance) {
    for(let i=0;i<count;i++) {
      const name = key+i;
      const a = s[name];
      pose(name,a,move(0,distance*(1-a)));
    }
  }
  function seek(ms) {
    timeline.time(ms>=20610 ? 0 : ms/1000,true);
    rig.paint();
    // Keep only the two surfaces involved in each handoff visible.
    pose('hero',Number(s.menu<1 || s.restore>0));
    pose('menu',s.catalog===1 ? 0 : s.menu,move(0,-52*(1-s.menu)));
    pose('catalog',s.reader===1 ? 0 : s.catalog,move(0,32*(1-s.catalog)));
    pose('reader',s.feed===1 ? 0 : s.reader,move(0,-657*s.read));
    pose('feed',s.directory===1 ? 0 : s.feed);
    pose('directory',s.directory*(1-s.restore),move(0,-474*s.places));
    pose('membersHeader',s.places*(1-s.restore));
    if(s.menu>0 && s.catalog<1) {
      for(let i=0;i<5;i++) {
        const a = s['category'+i];
        pose('category'+i,a,move(34*(1-a),0));
      }
      lift('preview',5,20);
      pose('rule',s.underline,'translate(1453 0) scale('+s.underline+' 1) translate(-1453 0)');
    }
    if(s.catalog>0 && s.reader<1) {
      lift('report',4,35);
      pose('report0',s.report0,move(0,35*(1-s.report0))+' '+scaleAt(1251,452,1-.04*s.press));
      pose('more',s.more,move(0,28*(1-s.more)));
    }
    if(s.feed>0 && s.directory<1) {
      pose('index',1,move(0,-s.scroll));
      lift('course',4,42);
      pose('lead',s.story0,move(0,28*(1-s.story0)));
      pose('stories',s.story1,move(0,28*(1-s.story1)));
      lift('award',3,28);
    }
    if(s.directory>0) {
      centers.forEach(([x,y],i)=>{
        const a=s['marker'+i];
        pose('marker'+i,a,scaleAt(x,y,.3+.7*a));
      });
    }
    const opacity = String(s.alpha);
    if(cursor.getAttribute('opacity')!==opacity) cursor.setAttribute('opacity',opacity);
    if(s.alpha) cursor.setAttribute('transform',move(s.x,s.y)+' scale('+(1-.2*s.press)+')');
  }
  seek(0);
  return {duration:seconds*1000,seek,destroy(){timeline.kill();stage.destroy();}};
}
