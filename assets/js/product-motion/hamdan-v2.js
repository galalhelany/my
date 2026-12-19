// Hamdan Awards · The four original windows share one coordinate system and clock.
import { cue, lerp, travel, parts } from './motion.js';

const assets = new URL('../../img/product-motion/hamdan-v2/',import.meta.url);
const ns = 'http://www.w3.org/2000/svg';
function attr(el,key,value) {
  const next=String(value);
  if(el.getAttribute(key)!==next)el.setAttribute(key,next);
}
const move = (x,y) => `translate(${x} ${y})`;
const pivot = (x,y,s) => `${move(x,y)} scale(${s}) ${move(-x,-y)}`;
const blend = (a,b,t) => a.map((v,i)=>lerp(v,b[i],t));
const duration = 11600;
const names = {
  en:['Public website','Applicant portal','Committee evaluation','Central administration','Hamdan Awards'],
  ar:['الموقع الإلكتروني','منصة التقديم','تقييم اللجان','الإدارة المركزية','جوائز حمدان']
};
const cuts = [0,2080,4880,7720,10000,duration];
function make(parent,tag,attributes={}) {
  const node=document.createElementNS(ns,tag);
  for(const [name,value] of Object.entries(attributes)) node.setAttribute(name,value);
  parent.append(node);
  return node;
}

async function material(signal) {
  const texture=new Image();
  texture.src=new URL('portals.webp',assets).href;
  const [response]=await Promise.all([fetch(new URL('ecosystem.svg',assets),{signal}),texture.decode()]);
  if(!response.ok) throw Error('Cannot read the Hamdan scene');
  return (await response.text()).replace('href="portals.webp"', 'href="'+texture.src+'"');
}

// Box = stage x, y, width, height. Lens = Figma x, y, visible source width.
function createWindow(stage,defs,name,paper) {
  const frame=make(stage,'g',{'data-window':name});
  const clip=make(defs,'clipPath',{id:'crop-'+name});
  const rect=make(clip,'rect',{rx:30});
  const masked=make(frame,'g',{'clip-path':'url(#crop-'+name+')'});
  const backing=make(masked,'rect',{width:1600,height:1300,fill:paper});
  const content=make(masked,'g');
  return {
    frame,masked,content,
    position([x,y,w,h],alpha=1,r=30) {
      attr(frame,'opacity',alpha);
      if(!alpha)return;
      attr(frame,'transform',move(x,y));
      attr(rect,'width',Math.max(w,0));attr(rect,'height',Math.max(h,0));
      attr(rect,'rx',Math.min(r,w/2,h/2));
    },
    camera([x,y,w],box) {
      attr(content,'transform',`scale(${box[2]/w}) ${move(-x,-y)}`);
    },
    tint(fill) { attr(backing,'fill',fill); }
  };
}

export async function create(root,{signal,compact,language=document.documentElement.lang}) {
  const markup=await material(signal);
  signal.throwIfAborted();
  const xml=new DOMParser().parseFromString(markup,'image/svg+xml');
  if(xml.documentElement.localName!=='svg'||!xml.querySelector('#texture'))throw Error('Missing Hamdan layers');
  const svg=document.importNode(xml.documentElement,true);
  const defs=svg.querySelector('defs');
  const W=compact?1281:1487,H=compact?1200:1108;
  const m=compact?35:38,g=20;
  const crossX=compact?548:596,crossY=compact?545:468;
  const activeBox=[m,m,W-2*m,H-m-146];
  const rtl=language==='ar';
  const labels=rtl?names.ar:names.en;
  const node=id=>svg.querySelector(`[data-part="${id}"]`);
  const pose=parts(svg);
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio','none');
  svg.style.cssText='display:block;width:100%;height:100%;background:#003e47';
  const bg=make(defs,'linearGradient',{id:'field',x1:'0%',y1:'0%',x2:'88%',y2:'100%'});
  make(bg,'stop',{offset:'0%', 'stop-color':'#1d818a'});
  make(bg,'stop',{offset:'62%', 'stop-color':'#004654'});
  make(bg,'stop',{offset:'100%', 'stop-color':'#001b26'});
  make(svg,'rect',{width:W,height:H,fill:'url(#field)'});
  const windows=make(svg,'g');
  const web=createWindow(windows,defs,'public',node('website').dataset.paper);
  const apply=createWindow(windows,defs,'application','#fffcf7');
  const judge=createWindow(windows,defs,'judging','white');
  const admin=createWindow(windows,defs,'administration','white');
  web.content.append(node('website'));
  apply.content.append(node('applicant'));
  judge.content.append(node('committee'));
  admin.content.append(node('admin'));
  const backing=judge.masked.firstElementChild;
  const veil=make(judge.masked,'rect',{width:W,height:H,fill:'black'});
  const drawer=make(judge.masked,'g');
  const sheet=node('drawer');
  drawer.append(sheet);
  const tickWindow=svg.querySelector("#tick-window");
  const shadow=make(svg,'rect',{x:crossX-98,y:crossY-92,width:196,height:196,rx:50,fill:'#001b26'});
  svg.append(node('mark'));

  const nw=[m,m,crossX-m-g/2,crossY-m-g/2];
  const ne=[crossX+g/2,m,W-crossX-m-g/2,crossY-m-g/2];
  const sw=[m,crossY+g/2,crossX-m-g/2,H-crossY-m-g/2];
  const se=[crossX+g/2,crossY+g/2,W-crossX-m-g/2,H-crossY-m-g/2];
  const publicLens=compact?[503,0,1350]:[443,0,1390];
  const adminLens=compact?[1260,90,658]:[1215,90,703];
  const judgeLens=compact?[5,264,670]:[4,259,786];
  const webLens=compact?[510,0,1340]:[382,0,1488];
  const awardLens=compact?[203,727,761]:[192,856,772];
  const formLens=compact?[28,262,1032]:[28,263,1436];
  const dropLens=compact?[96,540,564]:[27,596,626];
  const successLens=compact?[309,333,865]:[270,378,940];
  const tableLens=compact?[6,252,569]:[3,253,690];
  const detailLens=compact?[33,240,526]:[30,239,548];
  const toolsLens=compact?[3,264,554]:[4,248,675];
  const trophyLens=compact?[566,276,843]:[521,300,936];

  // Host typography, outside all product crops. The host owns the pause button.
  const rail=document.createElement('div');
  rail.dir=rtl?'rtl':'ltr';
  rail.style.cssText='position:absolute;inset:auto 0 0;height:'+146/H*100+'%;display:flex;align-items:center;gap:6%;padding:0 3.5%;color:white;font-size:clamp(11px,3.55cqw,17px);font-weight:550;letter-spacing:normal;line-height:1.2;white-space:nowrap;pointer-events:none';
  const title=document.createElement('span');
  // Give every localized caption the same footprint. The timeline never reflows.
  title.style.cssText='flex:0 0 49%;min-width:0';
  const progress=document.createElement('span');
  progress.style.cssText='display:flex;flex:1;gap:4px;min-width:12%;align-items:center';
  const bars=labels.slice(0,4).map(()=>{
    const track=document.createElement('span'), fill=document.createElement('span');
    track.style.cssText='display:block;flex:1;height:3px;background:#ffffff42;border-radius:4px;overflow:hidden';
    fill.style.cssText='display:block;width:100%;height:100%;background:#e8c78b;transform-origin:'+(rtl?'right':'left');
    track.append(fill);progress.append(track);return fill;
  });
  rail.append(title,progress);
  const space=document.createElement('span');
  space.style.cssText='width:34px;flex:none';
  if(root.host.hasAttribute('data-autoplay'))rail.append(space);
  root.host.style.containerType='inline-size';
  root.append(svg,rail);
  let order='',lastLabel=-1;
  function stack(sequence) {
    if(sequence===order)return;
    order=sequence;
    const elements={w:web,a:apply,c:judge,d:admin};
    for(const key of sequence)windows.append(elements[key].frame);
  }
  function seek(t) {
    // Restore precisely the first matrices and paint order for the final hold.
    if (t>=11110) t=0;
    const ease=(at,ms)=>cue(t,at,ms,travel);
    const arrive=(at,ms)=>cue(t,at,ms);
    const start=ease(0,790), finish=ease(9860,1070);
    const mark=(1-arrive(0,310))+arrive(10520,585);
    const logo=pivot(crossX,crossY,.56+.27*mark);
    pose('mark',mark,move(crossX,crossY)+' scale('+(.56+.27*mark)+')');
    attr(shadow,'opacity',.18*mark);attr(shadow,'transform',logo);
    const chapter=cuts.slice(1).findIndex(limit=>t<limit);
    const index=chapter<0?4:chapter;
    if(lastLabel!==index){title.textContent=labels[index];lastLabel=index;}
    rail.style.opacity=String(start*(1-ease(9770,255)));
    title.style.transform='translateY('+((1-arrive(cuts[index],360))*5)+'px)';
    bars.forEach((bar,i)=>{
      const p=Math.max(0,Math.min(1,(t-cuts[i])/(cuts[i+1]-cuts[i])));
      const value='scaleX('+p+')';
      if(bar.style.transform!==value)bar.style.transform=value;
    });
    // The topmost window changes only while the previously hidden crop is opaque.
    stack(t<1850?'dcaw':t<4530?'dcwa':t<5500?'wdca':t<8380?'wadc':'wacd');
    const returning=t>=9500;
    const still=(win,box,lens,delay)=>{
      const p=returning?arrive(9850+delay,740):1-arrive(50,560);
      win.position([box[0],box[1]+(returning?68:-35)*(1-p),box[2],box[3]],p);
      win.camera(lens,box);
    };

    // The public category and its arrow are separate crops from the original page.
    if(t<2460){
      const box=blend(ne,activeBox,start);
      web.position(box);
      const scroll=ease(635,990);
      web.camera(blend(blend(publicLens,webLens,start),awardLens,scroll),box);
      const hit=arrive(1690,115)-arrive(1805,175);
      for(let j=0;j<2;j++){
        const p=arrive(1050+95*j,435);
        pose('award'+j,p,move(0,25*(1-p)));
      }
      const p=arrive(1050,435);
      pose('award-arrow',p,move(0,25*(1-p))+pivot(284,1076,1-.13*hit)+move(-4*hit,0));
    } else {
      still(web,ne,publicLens,125);
    }

    // Expand the actual arrow bounds into the evidence window.
    const transition=ease(1850,550);
    const shrink=ease(4640,685);
    if(t<1850 || t>=5500){
      still(apply,nw,trophyLens,20);
      apply.tint('#001b26');
      pose('trophies',1);
      pose('entry',0);pose('success',0);
    }else{
      const k=activeBox[2]/awardLens[2];
      const origin=[m+(255-awardLens[0])*k,m+(1048-awardLens[1])*k,56*k,56*k];
      const anchor=[m+215*activeBox[2]/tableLens[2],m+(415-tableLens[1])*activeBox[2]/tableLens[2],75,38];
      const box=blend(blend(origin,activeBox,transition),anchor,shrink);
      const reveal=arrive(2000,310);
      const close=ease(2470,695);
      const done=ease(3510,496);
      apply.position(box,arrive(1850,100)*(1-ease(5110,220)),32);
      apply.tint(t<2330?'#2a8089':'#fffcf7');
      pose('trophies',0);
      // The form is held at its natural size behind the growing aperture.
      const lens=blend(formLens,dropLens,close);
      const s=activeBox[2]/lens[2];
      attr(apply.content,'transform','');
      pose('entry',reveal*(1-done),move(m-box[0],m-box[1])+ ' scale('+s+') '+move(-lens[0],-lens[1]+32*(1-reveal)));
      const lift=arrive(2580,330)-arrive(2910,340);
      pose('upload-icon',1,move(0,-17*lift));
      const saved=arrive(2510,400), file=arrive(2790,365);
      pose('saved',saved,move(0,17*(1-saved)));
      pose('file',file,move(0,-22*(1-file)));
      const progress=arrive(2920,595);
      pose('progress',1,move(583.866,0)+' scale('+progress+' 1) '+move(-583.866,0));
      const zoom=box[2]/successLens[2];
      pose('success',done,'scale('+zoom+') '+move(-successLens[0],-successLens[1]));
      const stamp=arrive(3630,475);
      pose('seal',stamp,pivot(736,560,.68+.32*stamp));
      pose('tick',1,pivot(736,560,.68+.32*stamp));
      attr(tickWindow,'width',85*arrive(3830,335));
      const thanks=arrive(3800,465),back=arrive(3960,390);
      pose('thanks',thanks,move(0,(1-thanks)*32));
      pose('return',back,move(0,(1-back)*23));
    }

    // A row in the review queue opens its real criterion drawer.
    if(t>=4530 && t<8380){
      const p=ease(4590,545);
      judge.position(activeBox);
      // The drawer covers the entire crop at handoff. Replace only its backing.
      attr(backing,'opacity',t<7550?1:0);
      attr(judge.content,'opacity',t<7550?1:0);
      judge.camera(tableLens,activeBox);
      pose('review-tools',arrive(4650,395),move(0,16*(1-p)));
      for(let i=0;i<7;i++){
        const a=arrive(4700+51*i,431);
        pose('review-row'+i,a,move((1-a)*33,0));
      }
      const hint=arrive(5220,290)-arrive(5740,190);
      pose('details-tip',hint,pivot(89,411,.9+hint*.1)+move(0,(1-hint)*10));
      const enter=ease(5650,638),exit=ease(7590,662);
      const shown=enter-exit;
      attr(veil,'opacity',.20*shown);
      const focus=ease(6150,1060);
      const lens=blend([0,compact?178:95,compact?908:1280],detailLens,focus);
      const scale=activeBox[2]/lens[2];
      attr(drawer,'transform',move((shown-1)*1186*scale,0)+' scale('+scale+') '+move(-lens[0],-lens[1]));
      attr(drawer,'opacity',shown>0?1:0);
      const expand=ease(6260,645);
      pose('other-criteria',1,move(0,-202*(1-expand)));
      pose('toggle',1,'rotate('+(1-expand)*180+' 94 324.5)');
      for(let i=0;i<4;i++){
        const row=arrive(6310+100*i,328);
        pose('score'+i,row,move(0,-(1-row)*20));
      }
      pose('criterion',1,pivot(94,324,1-.018*(arrive(6150,145)-arrive(6300,100))));
    }else{
      attr(backing,'opacity',1);
      attr(judge.content,'opacity',1);
      still(judge,se,judgeLens,240);
      attr(veil,'opacity',0);attr(drawer,'opacity',0);
      pose('review-tools');pose('details-tip',1);
      for(let i=0;i<7;i++)pose('review-row'+i);
    }

    // The shared toolbar is the handoff to central administration.
    if(t>=7550){
      const pan=ease(8370,1020);
      const box=blend(activeBox,sw,finish);
      admin.position(box);
      // A slight pull-back preserves the table axis during the long lateral move.
      const sweep=Math.sin(Math.PI*pan);
      const adminFocus=blend(adminLens,toolsLens,pan);
      const span=(compact?230:390)*sweep;
      adminFocus[0]-=span*.5;
      adminFocus[1]-=42*sweep;
      adminFocus[2]+=span;
      const lens=blend(adminFocus,adminLens,finish);
      const widen=4*finish*(1-finish);
      const extra=(compact?135:190)*widen;
      lens[0]-=extra*.5;
      lens[2]+=extra;
      admin.camera(lens,box);
      const tab=arrive(7770,475);
      pose('admin-tab',tab,move((1-tab)*28,0));
      for(let i=0;i<6;i++){
        const row=arrive(7660+57*i,385);
        pose('admin-row'+i,row,move((1-row)*-20,0));
      }
      const tip=arrive(9210,320)-arrive(9890,245);
      pose('view-tip',tip,pivot(284,544,.85+tip*.15)+move(0,(1-tip)*11));
    }else{
      still(admin,sw,adminLens,0);
      pose('admin-tab');pose('view-tip',0);
      for(let i=0;i<6;i++)pose('admin-row'+i);
    }
  }
  seek(0);
  return {duration,seek,destroy(){svg.remove();rail.remove()}};
}
