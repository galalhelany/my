// Generate two stills from the actual time-zero scene. No recording or video.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const { execFileSync } = require('node:child_process');
const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const folder = resolve(__dirname, '../../../assets/img/product-motion/hamdan-v2');
  mkdirSync('work/v2', { recursive:true });
  const browser = await chromium.launch({ channel:'chrome', headless:true });
  try {
    const page = await browser.newPage({ viewport:{ width:1460, height:1500 }, deviceScaleFactor:1 });
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(resolve('Hamdan Awards V2.html')).href);
    await page.waitForFunction(() => !document.getElementById('toggle').disabled);
    for (const [mode, width] of [['wide',1190],['compact',854]]) {
      if (mode === 'compact') {
        await page.locator('#phone').evaluate(el => el.click());
        await page.waitForSelector('#art.compact');
      }
      await page.addStyleTag({ content:
        '#art,#art.compact{position:fixed;top:0;left:0;z-index:5;width:'+width+'px!important;border-radius:0}' });
      const art = page.locator('#art');
      const path = resolve('work/v2/'+mode+'-poster.png');
      await page.locator('#restart').evaluate(el => el.click());
      const first = await art.screenshot({path, scale:'css'});
      await page.locator('#time').evaluate(el => {
        el.value=el.max;
        el.dispatchEvent(new Event('input'));
      });
      const last = await art.screenshot({scale:'css'});
      if (!first.equals(last)) throw Error('Ending does not match the poster in '+mode);
      execFileSync(process.env.PYTHON || 'python3', [
        '-c','from PIL import Image; import sys; Image.open(sys.argv[1]).save(sys.argv[2],quality=84,method=6)',
        path, resolve(folder,mode+'.webp')
      ]);
      console.log(mode+' poster and first/last frame verification complete');
    }
  } finally { await browser.close(); }
})();
