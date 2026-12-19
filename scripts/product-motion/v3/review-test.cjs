const {launch}=require('./benchmark.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await launch();
 try{
  const log=[];
  for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1370,height:940},
      reducedMotion:mobile?'reduce':'no-preference',hasTouch:mobile,isMobile:mobile});
   const errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
   page.setDefaultTimeout(5000);
   await page.goto(pathToFileURL(path.resolve(process.argv[2]||'Hamdan Awards V3.html')).href);
   const button=page.locator('#toggle'),slider=page.locator('#time');
   async function jump(ms){await slider.evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))},ms)}
   const at=async()=>Number(await slider.inputValue());
   const pose=()=>page.evaluate(()=>{
    const svg=document.querySelector('#art span').shadowRoot.querySelector('svg');
    return [svg.firstChild.getAttribute('transform'),svg.style.transform,
      ...['website','applicant','committee','admin'].map(name=>svg.querySelector('[data-part="'+name+'"]').getAttribute('opacity'))];
   });
   await page.waitForFunction(()=>!document.getElementById('toggle').disabled);
   assert.equal(await at(),0);
   const first=await pose();
   assert.equal(await page.locator('#art').evaluate(e=>e.classList.contains('compact')),mobile);
   await button.click();await page.waitForTimeout(430);await button.click();
   const held=await at();await page.waitForTimeout(160);assert(held>160);assert.equal(await at(),held);
   await page.locator('#ar').click();assert.equal(await page.locator('nav').getAttribute('dir'),'rtl');
   for(const [i,t] of [0,4770,9670,14570].entries()){
    await page.locator('[data-t]').nth(i).click();
    assert.equal(await at(),t);assert.equal((await pose())[i+2],'1')
   }
   await jump(17650);const admin=await pose();
   await jump(3300);await jump(17650);assert.deepEqual(await pose(),admin);
   await slider.press('ArrowLeft');assert.equal(await at(),17400);
   await page.locator(mobile?'#desktop':'#phone').click();
   await page.waitForFunction(m=>document.querySelector('#art').classList.contains('compact')===m,!mobile);
   assert.equal(await at(),17400);
   await page.locator(mobile?'#phone':'#desktop').click();
   await page.waitForFunction(m=>document.querySelector('#art').classList.contains('compact')===m,mobile);
   await jump(20000);assert.deepEqual(await pose(),first);
   assert.equal(await button.textContent(),'Replay');
   await page.locator('#restart').click();await page.waitForTimeout(225);assert((await at())<1000);
   assert.equal(await button.textContent(),'Pause');
   await jump(19800);await page.locator('#loop').click();await button.click();
   await page.waitForTimeout(480);assert((await at())<1400);assert.equal(await button.textContent(),'Pause');
   await page.locator('#loop').click();await jump(19800);await button.click();
   await page.waitForTimeout(480);assert.equal(await button.textContent(),'Replay');
   assert.deepEqual(await pose(),first);assert.deepEqual(errors,[]);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   log.push({mobile,offline:true,playPause:true,chapters:true,replay:true,loop:true,keyboard:true,reverseSeek:true,matchingEndpoints:true});
   await page.close();
  }
  fs.mkdirSync('work/v3',{recursive:true});
  fs.writeFileSync('work/v3/review.json',JSON.stringify(log,null,2));
  console.log(log);
 }finally{await browser.close()}
})()
