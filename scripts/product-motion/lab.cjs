// Local QA only. Run from a scratch directory with Playwright available outside the site.
require('node:fs').mkdirSync('work', {recursive:true});
const { chromium }=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs=require('fs');
const before=process.argv[2]==='before', label=before?'before':'after', origin=process.env.PERF_ORIGIN || 'http://127.0.0.1:'+(before?8693:8695);
const sel=m=>m?'.mp-work-card .mp-project-image':'#projects .project-card__media-link';
async function setup(browser,m,arabic=false,theme='light',motion='no-preference',size,intercept,init) {
 const context=await browser.newContext({viewport:size||(m?{width:390,height:844}:{width:1440,height:950}),isMobile:m,hasTouch:m,deviceScaleFactor:m?2:1,colorScheme:theme,reducedMotion:motion});
 await context.route('**/*',async r=>{
  const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();
  if(intercept && await intercept(r,u.pathname))return;
  return r.continue();
 });
 await context.addInitScript(()=>{
  sessionStorage.setItem('galal-portfolio-intro-v1','1');
  window.metrics={cls:0,long:[],frames:[],lcp:0};
  new PerformanceObserver(e=>{for(let s of e.getEntries())if(!s.hadRecentInput)metrics.cls+=s.value}).observe({type:'layout-shift',buffered:true});
  new PerformanceObserver(e=>{for(let s of e.getEntries())metrics.lcp=Math.round(s.startTime)}).observe({type:'largest-contentful-paint',buffered:true});
  new PerformanceObserver(e=>{for(let s of e.getEntries())metrics.long.push(Math.round(s.duration))}).observe({type:'longtask',buffered:true});
  let last;function frame(t){if(last)metrics.frames.push(t-last);last=t;requestAnimationFrame(frame)}requestAnimationFrame(frame)
 });
 if(init)await context.addInitScript(init);
 const page=await context.newPage(); page.on('response',r=>{if(r.status()>=400)console.warn('HTTP',r.status(),r.url())});page.on('pageerror',err=>console.warn('page error',err.message));
 await page.goto(origin+'/index'+(arabic?'-ar':'')+'.html',{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
 const media=page.locator(sel(m)).first();
 return {page,context,media}
}
async function center(page,media){await media.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(500)}
async function measure(page,media) {
 return page.evaluate(el=>{
 let res=performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin));
 let hm=res.filter(r=>/hamdan-awards(-light|-mockup|\.webp)|product-motion|hamdan\//.test(r.name));
 let f=metrics.frames.splice(0).sort((a,b)=>a-b);
 const timing=performance.getEntriesByType('navigation')[0];
 return {lcp:metrics.lcp,fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),cls:+metrics.cls.toFixed(5),long:metrics.long.splice(0),frame95:+f[Math.floor(f.length*.95)]?.toFixed(2),frames:f.length,bytes:res.reduce((a,b)=>a+b.encodedBodySize,timing.encodedBodySize),hamdan:hm.map(r=>[r.name.split('/').pop(),r.encodedBodySize]),rect:el.getBoundingClientRect().toJSON(),state:el.dataset.motionState,theme:document.body.className};
 },await media.elementHandle())
}
async function launch(){return chromium.launch({channel:'chrome',headless:true})}
module.exports={setup,measure,center,launch,origin,sel};
if(require.main===module)(async()=>{
 let browser=await launch(),out={chrome:browser.version(),samples:[]};
 try{for(let i=0;i<Number(process.argv[3]||1);i++)for(let m of [false,true]){
 const {page,context,media}=await setup(browser,m);
 await page.waitForTimeout(850);const initial=await measure(page,media);
 if(!m)await center(page,media);
 if(i===0)await page.screenshot({path:'work/'+label+'-'+(m?'m':'d')+'.png',scale:'css'});
 const idle=await measure(page,media);
 if(!m)await media.hover({position:{x:50,y:45}});
 await page.waitForTimeout(5100);const played=await measure(page,media);
 out.samples.push({m,initial,idle,played}); console.log(JSON.stringify(out.samples.at(-1)));
 await context.close();fs.writeFileSync('work/'+label+'-metrics.json',JSON.stringify(out,null,2))
 }}finally{await browser.close()}
})()
