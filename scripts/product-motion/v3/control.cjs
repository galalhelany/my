const {setup,launch,center,measure,sel,origin}=require('./benchmark.cjs');
const assert=require('node:assert/strict');
const fs=require('fs');
fs.mkdirSync('work/v3',{recursive:true});
const out=[];
async function read(m) {
 return m.evaluate(async el=>{const p=(await import('/assets/js/product-motion/player.js?v=2')).getController(el);
 const root=el.querySelector('.pm-window>span')?.shadowRoot;
 return [el.dataset.motionState,p.time,root?.querySelector('svg')?.dataset.layout]})
}
(async()=>{let b=await launch();try{
 for(let [m,ar] of [[true,false],[true,true],[false,false]]){
  const {page,context,media}=await setup(b,m,ar,ar?'dark':'light');
  if(!m){await center(page,media);await media.hover({position:{x:32,y:57}})}
  const auto=media.locator('xpath=following-sibling::button[1]');
  await page.waitForTimeout(1150);
  await page.screenshot({path:'work/v3/'+'integrated'+(m?'m':'d')+(ar?'ar':'')+'.png',scale:'css'});
  const info={m,ar,label:await auto.getAttribute('aria-label'),box:await auto.boundingBox(),samples:[]};
  if(m){
   assert(await auto.isVisible());
   await auto.tap();let a=await read(media);await page.waitForTimeout(400);let c=await read(media);assert.equal(c[0],'paused');assert.deepEqual(a,c);
   info.paused=a;info.resume=await auto.getAttribute('aria-label');
   await auto.tap();await page.waitForTimeout(180);assert((await read(media))[1]>a[1]);
  }else assert(!(await auto.isVisible()));
  for(let t of [2950,4300,6300,7900,10700,12800,15000,17500,19800]){
   let a=await read(media);
   if(a[0]!=='playing')break;
   await page.waitForTimeout(Math.max(0,t-a[1]));
   a=await read(media);info.samples.push(a);
   if(m&&!ar&&[2950,6300,10700,12800].includes(t))await page.screenshot({path:'work/v3/active'+t+'.png',scale:'css'});
  }
  await page.waitForTimeout(520);info.end=await read(media);
  console.log(info);out.push(info);fs.writeFileSync('work/v3/controls.json',JSON.stringify(out,null,2));
  assert.equal(info.end[0],'complete');assert(!(await auto.isVisible()));await context.close()
 }
}finally{await b.close()}})()
