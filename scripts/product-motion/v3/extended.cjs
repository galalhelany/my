const {setup,launch,center,origin,sel}=require('./benchmark.cjs');
const assert=require('node:assert/strict');
const fs=require('fs');
fs.mkdirSync('work/v3',{recursive:true});
const out=[];
function note(label,result){out.push({label,result});console.log(label,result);fs.writeFileSync('work/v3/extended.json',JSON.stringify(out,null,2))}
(async()=>{let b=await launch();try{
 for(let [width,height] of [[320,568],[430,932],[844,390],[768,1024],[1020,768],[1021,768],[1220,860],[1221,860],[1920,1080]]){
  const mobile=width<=1020;
  let {page,context,media}=await setup(b,mobile,true,'dark','no-preference',{width,height});
  await center(page,media);
  if(!mobile)await media.hover();
  await page.waitForTimeout(600);
  let result=await media.evaluate(e=>{
    const a=e.getBoundingClientRect(),w=e.querySelector('.pm-window').getBoundingClientRect();
    const seen=document.elementFromPoint(w.x+w.width/2,w.y+w.height/2);
    return [document.documentElement.scrollWidth<=innerWidth+1, e.dataset.motionState,
      w.left>=a.left-1&&w.right<=a.right+1&&w.top>=a.top-1&&w.bottom<=a.bottom+1,
      seen?.closest('a')===e, [w.width,w.height],e.querySelector('img').currentSrc.split('/').pop()]
  });
  note(width+'x'+height,result);
  if(!result[0]||result[1]!=='playing'||!result[2]||!result[3])await page.screenshot({path:'work/v3/problem'+width+'.png',scale:'css'});
  await context.close();
 }
 {
  const {page,context,media}=await setup(b,true,false,'light','no-preference',undefined,undefined,()=>sessionStorage.removeItem('galal-portfolio-intro-v1'));
  await page.waitForTimeout(550);
  let pre=await media.evaluate(e=>[!!document.querySelector('body > .signature'),e.dataset.motionState,performance.getEntriesByType('resource').some(r=>r.name.endsWith('display.svg'))]);
  await page.keyboard.press('Escape');await page.waitForTimeout(950);
  let post=await media.getAttribute('data-motion-state');note('intro handoff',[pre,post]);assert(!pre[2]&&post==='playing');
  const multi=await media.evaluate(async el=>{
    const {mount,getController}=await import('/assets/js/product-motion/player.js?v=2');
    const shadow=el.cloneNode(true);shadow.querySelector('.pm-window >span')?.remove();
    shadow.style.cssText='position:fixed;top:270px;left:2px;width:210px;height:200px;z-index:100';
    document.body.append(shadow);
    const first=getController(el);
    const second=mount(shadow,{load:()=>import('/assets/js/product-motion/hamdan-v3.js'),autoplay:'all',compact:'all'});
    second.play();await new Promise(r=>setTimeout(r,470));
    const a=[first.state,first.time,second.state,second.time];
    await new Promise(r=>setTimeout(r,210));
    const b=[first.state,first.time,second.state,second.time];
    second.destroy();shadow.remove();await new Promise(r=>setTimeout(r,200));
    return [a,b,[first.state,first.time]];
  });note('mutual exclusion',multi);assert(multi[0][1]===multi[1][1]&&multi[0][3]<multi[1][3]&&multi[2][1]>multi[1][1]);
  await context.close();
 }
 {
  const context=await b.newContext({javaScriptEnabled:false,viewport:{width:1440,height:950}});
  await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  const page=await context.newPage();await page.goto(origin+'/index.html#projects');const media=page.locator(sel(false)).first();
  await center(page,media);const loaded=await media.evaluate(e=>[e.querySelector('img').naturalWidth,e.href]);
  note('JavaScript disabled',loaded);assert(loaded[0]>0);await context.close()
 }
}finally{await b.close()}})()
