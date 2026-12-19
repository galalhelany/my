// Generate two stills from the actual time-zero scene. No recording or video.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const { execFileSync } = require('node:child_process');
const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const folder = resolve(__dirname, '../../../assets/img/product-motion/hamdan-v3');
  mkdirSync('work/v3', { recursive:true });
  const browser = await chromium.launch({ channel:'chrome', headless:true });
  try {
    const page = await browser.newPage({ viewport:{ width:1460, height:1500 }, deviceScaleFactor:1 });
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(resolve(process.argv[2]||'Hamdan Awards V3.html')).href);
    await page.waitForFunction(() => !document.getElementById('toggle').disabled);
    for (const [mode, width] of [['wide',1190],['compact',854]]) {
      if (mode === 'compact') {
        await page.locator('#phone').evaluate(el => el.click());
        await page.waitForSelector('#art.compact');
      }
      await page.addStyleTag({ content:
        '#art,#art.compact{position:fixed;top:0;left:0;z-index:5;width:'+width+'px!important;border-radius:0}' });
      const art = page.locator('#art');
      const path = resolve('work/v3/'+mode+'-poster.png');
      await page.locator('#time').evaluate(el => {
        el.value=0;
        el.dispatchEvent(new Event('input'));
      });
      await art.screenshot({path, scale:'css'});
      for(const ms of [3050,6350,8050,10820,13100,15520,17600,18850]) {
        await page.locator('#time').evaluate((el,m)=>{
          el.value=m;
          el.dispatchEvent(new Event('input'));
        },ms);
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      }
      await page.locator('#time').evaluate(el => {
        el.value=el.max;
        el.dispatchEvent(new Event('input'));
      });
      const end=resolve('work/v3/'+mode+'-end.png');
      await art.screenshot({path:end,scale:'css'});
      // Assess the decoded pixels. Browser image resampling may vary slightly
      // after a zoom, even when the SVG projection is identical.
      execFileSync(process.env.PYTHON || 'python3', [
        '-c',`from PIL import Image,ImageChops,ImageStat
import sys
a,b=[Image.open(path).convert('RGB') for path in sys.argv[1:3]]
assert a.size==b.size
difference=ImageChops.difference(a,b)
mean=ImageStat.Stat(difference).mean
print(a.size,'per-channel mean absolute difference',mean)
assert max(mean)<0.5, 'Check the opening and closing compositions'
a.save(sys.argv[3],quality=89,method=6)`,
        path,end,resolve(folder,mode+'.webp')
      ],{stdio:'inherit'});
      console.log(mode+' poster and first/last frame verification complete');
    }
  } finally { await browser.close(); }
})();
