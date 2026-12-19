// Hamdan Awards · V3. The portfolio owns playback. GSAP maps time to pose.
import {gsap} from './vendor/gsap.min.js';
import {parts,product,travel} from './motion.js';
import {macbook} from './macbook.js?v=2';
import {camera} from './camera.js';

const duration=20000;
// Camera tuples are [centre X, centre Y, visible width, yaw, pitch].
// Time is in seconds here. The shared player exposes milliseconds.
export function storyboard(stage,compact) {
  const timeline=gsap.timeline({paused:true,defaults:{ease:product}});
  const shot=(wide,phone)=>compact?phone:wide;
  const home=shot([960,641,2590,0,0],[960,620,2470,0,0]);
  const rig=camera(stage,timeline,home,travel);
  const state={};
  function beat(name,at,duration,ease=product) {
    state[name]=0;
    timeline.to(state,{[name]:1,duration,ease},at);
  }
  function rows(prefix,count,at,gap,duration){
    for(let i=0;i<count;i++)beat(prefix+i,at+i*gap,duration);
  }
  timeline.addLabel('Discovery',0);
  rig.frame(.56,1.15,shot([917,507,1760,-3.6,.9],[938,516,1390,-2.8,1.2]));
  beat('scroll',1.33,1.26,travel);
  rig.frame(1.76,1.12,shot([500,478,1160,3,-1.3],[576,484,832,2.4,-1]));
  rows('award',6,1.87,.055,.51);
  beat('press',3.08,.16,travel);
  beat('release',3.25,.25);
  rig.frame(3.43,.93,shot([940,630,2440,1.5,0],[940,620,2420,1,0]));

  timeline.addLabel('Application',4.25);
  beat('applicant',4.25,.52,travel);
  rig.frame(4.79,1.02,shot([395,768,1020,4,.9],[368,785,768,3.8,.4]));
  beat('lift',5.38,.29);
  beat('land',5.69,.34);
  beat('saved',5.18,.44);
  beat('file',5.69,.4);
  beat('progress',5.96,.81,travel);
  rig.frame(6.76,.94,shot([748,705,1450,-2,0],[743,710,980,-1.3,0]));
  beat('success',6.98,.49,travel);
  beat('seal',7.23,.54);
  beat('tick',7.51,.32,travel);
  beat('message',7.39,.49);
  beat('button',7.55,.45);
  rig.frame(8.42,.84,shot([930,626,2440,-1.4,0],[927,619,2420,-1.6,0]));

  timeline.addLabel('Evaluation',9.15);
  beat('committee',9.15,.52,travel);
  rows('review',6,9.3,.063,.48);
  rig.frame(9.69,.97,shot([431,451,1130,4,-1],[350,454,805,3,-.6]));
  beat('details',10.42,.33);
  beat('hideDetails',11.02,.2);
  beat('drawer',11.08,.72,travel);
  rig.frame(11.04,.84,shot([585,445,1360,1.5,.9],[580,463,1250,1.2,.7]));
  beat('expand',11.98,.69,travel);
  rows('score',4,12.05,.096,.46);
  rig.frame(12.12,.91,shot([584,435,1230,2,-1],[740,448,968,2.6,-1]));
  rig.frame(13.27,.91,shot([960,635,2440,1,0],[942,607,2420,1,0]));

  timeline.addLabel('Administration',14.05);
  beat('admin',14.05,.52,travel);
  beat('tab',14.45,.58);
  beat('filters',14.54,.56);
  rows('adminRow',6,14.59,.065,.51);
  rig.frame(14.55,.96,shot([1461,458,1190,-3.6,.5],[1523,461,894,-3.2,.45]));
  // Traverse the table from the selected tab to the row actions.
  rig.frame(15.85,1.32,shot([387,538,1000,3.7,-.9],[332,544,769,3.5,-1]),'power2.inOut');
  beat('view',16.96,.35);
  beat('hideView',17.94,.27);
  rig.home(17.91,1.08);

  timeline.addLabel('Return',18.75);
  beat('restore',18.86,.58,travel);
  beat('hold',19.44,.56);
  return {timeline,rig,state};
}

const move=(x,y)=>'translate('+x+' '+y+')';
const pivot=(x,y,s)=>move(x,y)+' scale('+s+') '+move(-x,-y);
export function create(root,options) {
  options.signal.throwIfAborted();
  const base=new URL('../../img/product-motion/hamdan-v3/',import.meta.url);
  const markup=fetch(new URL('display.svg',base),{signal:options.signal}).then(response=>{
    if(!response.ok) throw Error('Cannot read the Hamdan display');
    return response.text();
  });
  return createScene(root,{...options,markup,textureUrl:new URL('portals.webp',base).href});
}

export async function createScene(root,{signal,compact=false,fit=false,markup,textureUrl}) {
  signal.throwIfAborted();
  const texture=new Image();
  const abort=()=>texture.removeAttribute('src');
  signal.addEventListener('abort',abort,{once:true});
  texture.src=textureUrl;
  let display;
  try {
    [display]=await Promise.all([markup,texture.decode()]);
    signal.throwIfAborted();
  } finally { signal.removeEventListener('abort',abort); }

  const xml=new DOMParser().parseFromString(display,'image/svg+xml');
  if(xml.documentElement.localName!=='svg') throw Error('Invalid display asset');
  const content=document.importNode(xml.documentElement,true);
  content.querySelector('image[href="portals.webp"]').setAttribute('href',textureUrl);
  const pose=parts(content),tick=content.querySelector('#tick-window');
  const stage=macbook(root,content,compact,fit);
  const {timeline,rig,state:s}=storyboard(stage,compact);
  function seek(ms) {
    const time=Math.max(0,Math.min(ms,duration));
    // Both endpoints use the very same pose, including projection precision.
    timeline.time(time>=19440?0:time/1000,true);
    rig.paint();
    const publicPage=s.applicant<1||s.restore>0;
    pose('website',+publicPage);
    pose('applicant',s.committee===1?0:s.applicant,move(0,(1-s.applicant)*44));
    pose('committee',s.admin===1?0:s.committee,move(0,(1-s.committee)*38));
    pose('admin',s.admin*(1-s.restore),move(0,(1-s.admin)*38));
    if(publicPage){
      const reset=s.restore>0;
      pose('scroll',1,move(0,reset?0:-738*s.scroll));
      for(let i=0;i<6;i++) {
        const a=reset?1:s['award'+i];
        // At rest the first row is just visible under the fold.
        const reveal=reset||i<2?1:a;
        pose('award'+i,reveal,move(0,25*(1-reveal)));
      }
      pose('arrow',1,pivot(284,1179,1-.16*(s.press-s.release)));
    }
    if(s.applicant>0&&s.committee<1) {
      pose('entry',1-s.success,move(0,-24*s.success));
      pose('upload',1,move(0,-13*(s.lift-s.land)));
      pose('saved',s.saved,move(0,14*(1-s.saved)));
      pose('file',s.file,move(0,-20*(1-s.file)));
      pose('progress',1,move(583.866,0)+' scale('+s.progress+' 1) '+move(-583.866,0));
      pose('success',s.success);
      pose('seal',s.seal,pivot(737,560,.8+.2*s.seal));
      pose('tick',s.seal);
      const width=String(85*s.tick);
      if(tick.getAttribute('width')!==width)tick.setAttribute('width',width);
      pose('thanks',s.message,move(0,22*(1-s.message)));
      pose('return',s.button,move(0,14*(1-s.button)));
    }
    if(s.committee>0&&s.admin<1){
      for(let i=0;i<6;i++){
        const a=s['review'+i];
        pose('review-row'+i,a,move(18*(1-a),0));
      }
      const tip=s.details-s.hideDetails;
      pose('details-tip',tip,pivot(89,411,.85+.15*tip));
      pose('veil',s.drawer);
      pose('drawer',+(s.drawer>0),move((s.drawer-1)*1186,0));
      pose('toggle',1,'rotate('+((s.expand-1)*180)+' 94 324.5)');
      for(let i=0;i<4;i++){
        const a=s['score'+i];
        pose('score'+i,a,move(0,-14*(1-a)));
      }
      pose('other-criteria',1,move(0,-202*(1-s.expand)));
    }
    if(s.admin>0&&s.restore<1){
      pose('admin-tab',s.tab,move(28*(1-s.tab),0));
      pose('admin-filters',s.filters,move(0,-10*(1-s.filters)));
      for(let i=0;i<6;i++){
        const a=s['adminRow'+i];
        pose('admin-row'+i,a,move(-24*(1-a),0));
      }
      const tip=s.view-s.hideView;
      pose('view-tip',tip,pivot(284,543,.85+tip*.15));
    }
  }
  seek(0);
  return {duration,seek,destroy(){timeline.kill();stage.destroy()}};
}
