// Run from the repository root with Playwright available outside the site runtime.
// Example: PLAYWRIGHT_PATH=/path/to/playwright node scripts/reading-regression.cjs webkit
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const playwright = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const engine = process.argv[2] || 'chromium';
const origin = 'http://127.0.0.1:8887';
const cases = [
  ['mosaic-arc-erp', 'details-ia', 'tldr-interface'],
  ['hamdan-awards', 'applicant-portal', 'solution'],
  ['arab-tourism-organization', 'finding-a-report', 'finding-a-report']
];

// Fulfill from disk, including on CI. No server or third-party requests.
async function routeLocal(route) {
  const url = new URL(route.request().url());
  const file = decodeURIComponent(url.pathname).slice(1);
  if (url.origin !== origin || !file || file.includes('..') || path.isAbsolute(file)) return route.abort();
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return route.fulfill({ status: 404, body: '' });
  return route.fulfill({ path: file });
}

async function check(browser, project, section, summary, width, height, ar) {
  const mobile = width <= 1020;
  const context = await browser.newContext({
    viewport: { width, height }, hasTouch: mobile, reducedMotion: 'reduce',
    isMobile: mobile && engine !== 'firefox', serviceWorkers: 'block'
  });
  try {
    await context.route('**/*', routeLocal);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(7000);
    const url = origin + '/' + project + '-case-study' + (ar ? '-ar' : '') + '.html';
    const current = id => page.waitForFunction(target =>
      document.querySelector('.reading-list [aria-current="location"]')?.hash === '#' + target, id);
    await page.goto(url + '#' + section);
    await page.evaluate(() => document.fonts.ready);
    await current(section);
    if (mobile) {
      await page.locator('[data-reader-toc]').press('Enter');
      assert.equal(await page.locator('.reading-sheet[open]').count(), 1);
    }
    const group = page.locator('.reading-chapter.is-current');
    await group.locator('summary').press('Space');
    assert.equal(await group.locator('summary').getAttribute('aria-expanded'), 'false');
    assert.ok(await group.locator('.reading-children').evaluate(element => element.inert));
    await group.locator('summary').press('Enter');
    assert.equal(await group.locator('summary').getAttribute('aria-expanded'), 'true');
    if (mobile) {
      await page.keyboard.press('Escape');
      assert.ok(await page.evaluate(() => document.activeElement.matches('[data-reader-toc]')));
    }
    const time = page.locator('.reading-duration');
    const detailsTime = await time.innerText();
    await page.locator(mobile ? '[data-reading-settings]' : '.reading-settings').press('Enter');
    const panel = page.locator('#mp-reading-settings');
    assert.equal(await panel.locator('input[type=range]').count(), 4);
    assert.equal(await panel.locator('input[type=radio]').count(), 5);
    assert.equal(await panel.locator('input[type=checkbox],select').count(), 0);
    assert.ok(await panel.locator('.reading-custom').evaluate(node => node.inert));
    assert.equal(await panel.evaluate(element => element.matches(':modal')), mobile);
    assert.ok(await panel.locator('input[value=default]').evaluate(input => document.activeElement === input));
    await page.keyboard.press('ArrowDown');
    assert.ok(await panel.locator('input[value=comfortable]').isChecked());
    const custom = panel.locator('input[value=custom]');
    await custom.press('Space');
    assert.ok(await custom.isChecked());
    assert.equal(await panel.locator('#reading-size').inputValue(), '3');
    await panel.locator('#reading-width').press('ArrowUp');
    assert.ok(await panel.locator('.reading-custom').isVisible());
    await panel.locator('input[value=compact]').press('Space');
    assert.ok(await panel.locator('.reading-custom').evaluate(node => node.inert));
    await custom.press('Space');
    assert.equal(await panel.locator('#reading-width').inputValue(), '3');
    assert.equal(await panel.locator('#reading-size').inputValue(), '3');
    await panel.locator('input[value="deep"]').press('Space');
    assert.equal(await panel.locator('input:checked[type=radio]').inputValue(), 'deep');
    assert.equal(await panel.locator('#reading-size').inputValue(), '3');
    assert.equal(await panel.locator('#reading-width').getAttribute('aria-orientation'), 'horizontal');
    assert.equal(await panel.locator('button[data-reading-view]').count(), 0);
    const toolbar = page.locator('.reading-float');
    assert.equal(await toolbar.locator('button[data-reading-view]').count(), 2);
    assert.ok(await page.evaluate(({ mobile, ar }) => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const main = rect('main');
      const side = rect('#mp-reading-settings');
      const controls = rect('.reading-float');
      const header = document.querySelector(mobile ? '.mp-tools' : '.app-header');
      const buttons = [...document.querySelectorAll('.reading-float :is(a,button)')]
        .map(button => button.getBoundingClientRect()).filter(r => r.width > 0);
      return buttons.length === (mobile ? 6 : 4) && buttons.every(r =>
        r.left >= 0 && r.right <= innerWidth && r.height >= 44 &&
        Math.abs(r.top + r.height / 2 - controls.top - controls.height / 2) <= 1) &&
        getComputedStyle(header).visibility === 'hidden' &&
        !rect('.reading-meter').width && !rect('.reading-rule').width &&
        controls.width > 0 && controls.width < innerWidth &&
        (mobile || (side.height === innerHeight &&
          (ar ? main.left >= side.right && controls.left >= side.right :
            main.right <= side.left && controls.right <= side.left)));
    }, { mobile, ar }));
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('dialog[open]') &&
      document.body.hasAttribute('data-reading-focus'));
    await current(section);
    await toolbar.locator('button[data-reading-view=tldr]').press('Enter');
    await current(summary);
    assert.ok(await toolbar.locator('button[data-reading-view=tldr]').isVisible());
    await toolbar.locator('button[data-reading-view=details]').press('Enter');
    await current(section);
    assert.equal(await page.locator('.case-study-reading-mode').count(), 1);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.body.hasAttribute('data-reading-focus'));
    await current(section);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.locator('button[data-reading-view="tldr"]').press('Enter');
    assert.notEqual(await time.innerText(), detailsTime);
    await page.goto(url + '?view=tldr#' + summary);
    await current(summary);
    await page.reload();
    await current(summary);
    assert.equal(await page.locator('body').getAttribute('data-case-text-size'), 'large');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.deepEqual(errors, []);
    console.log('PASS', project, width, ar ? 'ar' : 'en');
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await playwright[engine].launch(engine === 'chromium' ? {channel: 'chrome'} : {});
  try {
    for (const study of cases) {
      for (const ar of [false, true]) {
        await check(browser, ...study, 1440, 900, ar);
        await check(browser, ...study, 390, 844, ar);
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
