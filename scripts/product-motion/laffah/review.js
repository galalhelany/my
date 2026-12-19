import { createScene } from '../../../assets/js/product-motion/laffah.js';
import markup from '../../../assets/img/product-motion/laffah/display.svg';
import textureUrl from '../../../assets/img/product-motion/laffah/menu.webp';

async function initialize() {
  const byId = id => document.getElementById(id);
  const stage = byId('stage');
  const scope = new AbortController();
  const scene = await createScene(stage.attachShadow({mode:'open'}),{
    signal:scope.signal,markup,textureUrl,fit:true
  });
  const toggle=byId('toggle');
  const slider=byId('time');
  const loop=byId('loop');
  const chapters=[...document.querySelectorAll('[data-at]')];
  let time=0;
  let start=0;
  let frame=0;
  let current;
  let repeat=true;

  function paint(ms) {
    time=Math.max(0,Math.min(ms,scene.duration));
    scene.seek(time);
    slider.value=String(Math.round(time));
    slider.style.setProperty('--p',time/scene.duration*100+'%');
    const elapsed=(time/1000).toFixed(2);
    byId('stamp').textContent=elapsed+' / 25.00';
    slider.setAttribute('aria-valuetext',elapsed+' seconds');
    const active=time>=24600 ? chapters[0] : chapters.filter(el=>Number(el.dataset.at)<=time).pop();
    if(current!==active) {
      current?.removeAttribute('aria-current');
      current=active;
      current.setAttribute('aria-current','true');
    }
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame=0;
    toggle.textContent=time===scene.duration ? 'Replay' : 'Play';
  }
  function tick(now) {
    const elapsed=Math.max(0,now-start);
    paint(repeat ? elapsed%scene.duration : elapsed);
    if(time===scene.duration) pause();
    else frame=requestAnimationFrame(tick);
  }
  function play() {
    if(frame) return;
    if(time===scene.duration) paint(0);
    start=performance.now()-time;
    toggle.textContent='Pause';
    frame=requestAnimationFrame(tick);
  }
  function scrub(ms) {
    paint(ms);
    pause();
  }
  toggle.onclick=()=>frame ? pause() : play();
  byId('replay').onclick=()=>{scrub(0);play()};
  loop.onclick=()=>{
    repeat=!repeat;
    loop.setAttribute('aria-pressed',String(repeat));
    if(frame) start=performance.now()-time;
  };
  for(const chapter of chapters) chapter.onclick=()=>scrub(Number(chapter.dataset.at));
  slider.oninput=()=>scrub(Number(slider.value));
  slider.onkeydown=event=>{
    if(!['ArrowRight','ArrowLeft'].includes(event.key))return;
    event.preventDefault();
    scrub(time+(event.key==='ArrowRight'?1:-1)*(event.shiftKey?1000:250));
  };
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape')pause();
    if(event.code==='Space' && event.target===document.body) {
      event.preventDefault();
      toggle.click();
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',event=>{
    pause();
    if(!event.persisted){scope.abort();scene.destroy()}
  });
  paint(0);
  toggle.disabled=false;
}
initialize();
