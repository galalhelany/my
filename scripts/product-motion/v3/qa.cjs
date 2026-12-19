const {setup,launch,center,measure,sel,origin}=require('./benchmark.cjs');
const assert=require('node:assert/strict');
const fs=require('fs');
fs.mkdirSync('work/v3',{recursive:true});
const out=[], errors=new Set();
function report(test,extra) {console.log(test,JSON.stringify(extra));out.push({test,extra});fs.writeFileSync('work/v3/checks.json',JSON.stringify({out,errors:[...errors]},null,2))}
const state=m=>m.getAttribute('data-motion-state');
const controller=(m,action)=>m.evaluate(async(el,action)=>{
 const p=(await import('/assets/js/product-motion/player.js?v=2')).getController(el);
 if(action)p[action]();
 return [p.state,p.time]
},action);
async function wait(m,s){await m.page().waitForFunction(([e,state])=>e.dataset.motionState===state,[await m.elementHandle(),s],{timeout:4000})}
function log(p){
 p.on('response',r=>{if(r.status()>=400){errors.add(r.status()+' '+r.url());console.log('Error',r.status(),r.url())}});
 p.on('pageerror',err=>{errors.add(err.message);console.error(err.message)})
}
async function stage(b,m,ar,theme,motion='no-preference',size,intercept,init){
 const obj=await setup(b,m,ar,theme,motion,size,intercept,init);
 log(obj.page);
 if(!m)await center(obj.page,obj.media);
 await obj.page.waitForTimeout(300);
 return obj;
}
(async()=>{
 const b=await launch();
 try{
 for(const m of [false,true])for(const ar of [false,true])for(const theme of ['dark','light']){
  const {page,context,media}=await stage(b,m,ar,theme);
  if(!m){
   assert.equal(await state(media),'poster');
   assert(!(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('display.svg')))));
   await media.hover({position:{x:14,y:55}});
  }
  await wait(media,'playing');
  const get=await page.evaluate(()=>[document.documentElement.lang,document.body.className,document.querySelector('.project-card__cursor span').textContent.trim(),document.querySelector('.project-card__action--live').href,document.querySelectorAll('[data-product-motion]').length]);
  assert.equal(get[0],ar?'ar':'en');assert(get[1].includes(theme==='dark'?'theme--00':'theme--16'));
  if(!m)assert.equal(get[2],ar?'عرض الحالة':'View case');
  assert.equal(get[3],'https://www.ha.ae/ar');assert.equal(get[4],2);
  if(ar&&theme==='dark'){await page.waitForTimeout(830);await page.screenshot({path:'work/v3/qa-ar-'+(m?'m':'d')+'.png',scale:'css'})}
  if(theme==='dark'){
   if(m)await media.tap();else await media.click();
   await page.waitForURL('**/hamdan-awards-case-study'+(ar?'-ar':'')+'.html',{timeout:5000});
   await page.goBack();await page.waitForTimeout(320);
   assert(page.url().endsWith(ar?'index-ar.html':'index.html'));
   assert(await media.isVisible());
  }
  report([m?'mobile':'desktop',get[0],theme].join(' '),get);
  await context.close();
 }
 {
  const {page,context,media}=await stage(b,false,false,'light');
  await media.hover();await wait(media,'playing');await page.waitForTimeout(380);
  const a=await controller(media),bb=await media.boundingBox();
  for(let i=0;i<8;i++){await page.mouse.move(2,2);await page.waitForTimeout(20);await page.mouse.move(bb.x+bb.width*.7,bb.y+50)}
  await page.waitForTimeout(90);
  const b1=await controller(media);assert(b1[1]>a[1]);
  await page.mouse.move(2,2);await page.waitForTimeout(180);assert.equal(await state(media),'returning');
  await media.hover();await page.waitForTimeout(100);
  const c=await controller(media);assert(c[1]>=b1[1]);
  await page.mouse.move(2,2);await page.waitForTimeout(580);assert.equal(await state(media),'poster');
  report('8 rapid pointer exits, interrupted return, settled reset',[a,b1,c,await controller(media)]);
  await page.keyboard.press('Tab');await media.focus();await wait(media,'playing');
  await page.keyboard.press('Enter');await page.waitForURL('**/hamdan-awards-case-study.html',{timeout:5000});
  report('keyboard focus and activation',page.url());await context.close()
 }
 for(const m of [true,false]){
  const {page,context,media}=await stage(b,m,false,'dark','reduce');
  if(!m)await media.hover();
  await page.waitForTimeout(420);
  assert.equal(await state(media),'poster');
  const r=(await measure(page,media)).hamdan;
  assert(!r.some(([f])=>/display|portals.webp|hamdan-v3.js/.test(f)));
  report('reduced '+m,r);
  await page.emulateMedia({reducedMotion:'no-preference'});
  if(!m)await media.hover();
  await wait(media,'playing');
  await page.emulateMedia({reducedMotion:'reduce'});await wait(media,'poster');
  assert.equal(await media.locator('.pm-window > span').count(),0);
  report('live preference cleanup '+m,true);await context.close()
 }
 {
  const {page,context,media}=await stage(b,true,true,'light');
  await wait(media,'playing');await page.waitForTimeout(600);
  const next=page.locator(sel(true)).nth(1);
  await next.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(250);
  const t=await controller(media);await page.waitForTimeout(430);assert.deepEqual(await controller(media),t);assert.equal(t[0],'paused');
  for(let i=0;i<4;i++){await media.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(58);await next.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(58)}
  await center(page,media);const u=await controller(media);assert(u[1]>t[1]);report('scroll pause and resume',[t,u]);
  await page.waitForTimeout(20300);assert.equal(await state(media),'complete');
  await page.waitForTimeout(500);assert.equal(await state(media),'complete'); report('finite playback',await controller(media));
  await context.close()
 }
 {
  const {page,context,media}=await stage(b,false,false,'light','no-preference',null,async (r,path)=>{
    if(!path.endsWith('display.svg'))return false;
    await new Promise(ok=>setTimeout(ok,1100));await r.continue();return true
  });
  await media.hover();await wait(media,'loading');await page.waitForTimeout(500);
  assert(await media.evaluate(e=>e.querySelector('img').naturalWidth>0&&!e.querySelector('.pm-window>span')));
  await page.mouse.move(5,5);await page.waitForTimeout(1000);
  assert.notEqual(await state(media),'playing');await media.hover();await wait(media,'playing');
  report('slow scene, exit before load, re-enter',await controller(media));
  await page.setViewportSize({width:1150,height:800});await page.waitForTimeout(500);await media.hover();await wait(media,'playing');
  const compact=await media.evaluate(el=>[el.querySelector('img').currentSrc,el.querySelector('.pm-window>span').shadowRoot.querySelector('svg').getAttribute('data-layout')]);
  assert(compact[0].endsWith('compact.webp'));assert(compact[1].includes('compact'));
  report('compact desktop after resize',compact);
  await context.close();
 }
 {
  const {page,context,media}=await stage(b,true,false,'light','no-preference',null,async (r,path)=>{
    if(!path.endsWith('portals.webp'))return false;
    await r.abort();return true;
  });
  await wait(media,'fallback');
  const ok=await media.evaluate(e=>e.querySelector('img').naturalWidth>0&&!e.querySelector('.pm-window>span'));
  assert(ok);report('failed texture keeps link and poster',ok);
  await context.close();
 }
 {
  const {page,context,media}=await stage(b,true,false,'light');
  await wait(media,'playing');await page.waitForTimeout(300);
  const a=await controller(media,'pause');await page.waitForTimeout(220);assert.deepEqual(await controller(media),a);
  await controller(media,'play');await page.waitForTimeout(220);const c=await controller(media);assert(c[1]>a[1]);
  const d=await controller(media,'reset');assert.equal(d[1],0);
  const e=await controller(media,'destroy');assert.equal(e[0],'destroyed');
  assert.equal(await media.locator('.pm-window > span').count(),0);
  report('play pause reset destroy',[a,c,d,e]);await context.close();
 }
 console.log('Finished',errors);
 }finally{await b.close()}
})()
