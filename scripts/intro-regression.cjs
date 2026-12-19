// Run from the repository root with Playwright and Chrome available.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const origin = 'http://127.0.0.1:8887';

async function check(browser, file, colorScheme) {
  const page = await browser.newPage({ viewport: { width: 1906, height: 992 }, colorScheme, reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const local = decodeURIComponent(url.pathname).slice(1);
    if (url.origin !== origin || local.includes('..') || path.isAbsolute(local) ||
        !fs.existsSync(local) || !fs.statSync(local).isFile()) return route.abort();
    return route.fulfill({ path: local });
  });

  // A running animation can still be hidden behind the static return scene.
  async function checkOpening() {
    await page.waitForSelector('body > .signature .signature__hook');
    assert.equal(await page.evaluate(() => {
      const front = document.elementsFromPoint(50, 300).find(e => e.matches('.signature'));
      return scrollY === 0 && front === document.querySelector('body > .signature') &&
        !document.querySelector('.signature-scroll .signature:not([hidden])');
    }), true, file + ' must paint the opening scene first');
  }

  await page.goto(origin + '/' + file, { waitUntil: 'domcontentloaded' });
  await checkOpening();
  // Let the real timeline play without seeking or dispatching synthetic events.
  await page.waitForFunction(() => {
    const line = document.querySelector('.signature__hook > div');
    return line && getComputedStyle(line).backgroundColor !== 'rgba(0, 0, 0, 0)';
  });
  await page.waitForSelector('.site-cursor.is-guided .site-cursor__selection');
  await page.waitForFunction(() => {
    const role = document.querySelector('.signature__roles > div');
    return role && Number(getComputedStyle(role).opacity) > 0.9;
  });
  // Start sampling before the final hold ends. The first entrance must
  // finish automatically, with the same surface behind both scenes.
  await page.evaluate(() => {
    const surface = document.querySelector('.sidebar-surface');
    const main = document.querySelector('.app-main');
    const paper = getComputedStyle(surface).backgroundColor;
    const tabs = document.querySelector('#hello .options');
    const top = tabs.getBoundingClientRect().top;
    const brand = document.querySelector('#site-title > span');
    const range = document.createRange();
    function bounds(word) {
      range.selectNodeContents(word);
      const { x, y, width, height } = range.getBoundingClientRect();
      return [x, y + height / 2, width];
    }
    window.entrance = { full: false, retracted: false, landed: false, stable: true };
    let previous = innerWidth;
    function sample() {
      const rect = surface.getBoundingClientRect();
      const width = document.dir === 'rtl' ? innerWidth - rect.left : rect.right;
      window.entrance.full ||= rect.left < 1 && rect.right > innerWidth - 1;
      const signature = document.querySelector('.signature-scroll .signature:not([hidden]) .signature__name > span');
      if (signature) {
        const target = bounds(brand);
        window.entrance.landed ||= bounds(signature).every((n, i) => Math.abs(n - target[i]) < 0.5);
        window.entrance.retracted ||= width < innerWidth * 0.8 && width > innerWidth * 0.5;
      }
      window.entrance.stable &&= scrollY === 0 && document.querySelector('#hello').getBoundingClientRect().top === 0 &&
        tabs.getBoundingClientRect().top === top && width <= previous + 0.5 && rect.height === innerHeight &&
        getComputedStyle(surface).backgroundColor === paper && +getComputedStyle(surface).zIndex < +getComputedStyle(main).zIndex &&
        document.querySelector('.app-nav [aria-current]')?.hash === '#hello';
      previous = width;
      if (signature || document.querySelector('body > .signature')) requestAnimationFrame(sample);
    }
    sample();
  });
  await page.waitForSelector('.signature-scroll .signature:not([hidden])');
  await page.waitForSelector('.app-main:not([inert])');
  assert.deepEqual(await page.evaluate(() => window.entrance), { full: true, retracted: true, landed: true, stable: true });
  assert.equal(await page.evaluate(() => scrollY), 0);

  // Derive the expected travel independently from the visible sidebar.
  const snapshot = () => page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const nav = document.querySelector('.app-nav');
    return {
      y: scrollY, links: rect('.app-nav').top, sticky: parseFloat(getComputedStyle(nav).top),
      group: ['#hello .options', '#audience-panel', '#clients'].map(s => rect(s).top),
      active: Array.from(nav.querySelectorAll('[aria-current="location"]'), a => a.hash),
      textEnd: rect('#hello .text.is--visible').bottom, headingEnd: rect('#projects h2').bottom,
      gap: rect('#projects h2').top - rect('#clients .client-logo-marquee__item').bottom
    };
  });
  const start = await snapshot();
  const travel = start.links - start.sticky;
  assert.ok(travel > 0);
  assert.equal(start.group[0], 160);
  const moveTo = async y => {
    const target = Math.round(y);
    await page.mouse.wheel(0, target - await page.evaluate(() => scrollY));
    await page.waitForFunction(value => scrollY === value, target);
    return snapshot();
  };
  for (const y of [travel / 2, travel / 4, travel - 1, travel + 1, travel + 80]) {
    const state = await moveTo(y);
    const released = Math.max(0, state.y - travel);
    assert.ok(Math.abs(state.links - Math.max(start.sticky, start.links - state.y)) < 1);
    state.group.forEach((top, i) => assert.ok(Math.abs(top - start.group[i] + released) <= 1));
    assert.deepEqual(state.active, ['#hello']);
    if (released) assert.ok(Math.abs(state.gap - 144) < 1);
  }
  const projects = await moveTo(travel + start.textEnd + 2);
  assert.ok(projects.textEnd <= 0 && projects.headingEnd < page.viewportSize().height);
  assert.deepEqual(projects.active, ['#projects']);
  assert.deepEqual((await moveTo(travel / 2)).active, ['#hello']);
  await moveTo(0);
  await page.waitForTimeout(200);
  await page.mouse.wheel(0, -3);
  await page.waitForSelector('.signature-scroll .signature:not([hidden])');
  await page.waitForFunction(() => !document.querySelector('.sidebar-surface').getAnimations().length);
  assert.equal(await page.locator('.signature__hook').count(), 0);
  // Wait beyond the initial reading hold to catch an automatic return loop.
  await page.waitForTimeout(3800);
  assert.equal(await page.locator('.app-main').evaluate(e => e.inert), true);
  await page.mouse.wheel(0, 3);
  await page.waitForFunction(() => document.querySelector('.sidebar-surface').getAnimations()[0]?.currentTime > 350);
  await page.mouse.wheel(0, -3);
  await page.waitForFunction(() => !document.querySelector('.sidebar-surface').getAnimations().length);
  assert.equal(await page.locator('.app-main').evaluate(e => e.inert), true);
  await page.keyboard.press('Escape');
  await page.waitForSelector('.app-main:not([inert])');
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight / 2));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await checkOpening();
  await page.mouse.wheel(0, 3);
  await page.waitForSelector('.app-main:not([inert])');
  assert.equal(await page.evaluate(() => scrollY), 0);
  assert.equal(await page.locator('body > .signature').count(), 0);

  // Reloading a direct link must use the final, font-dependent section offset.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(origin + '/' + file + '#projects');
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => Math.abs(document.querySelector('#projects').getBoundingClientRect().top) < 1);
  assert.deepEqual((await snapshot()).active, ['#projects']);

  await page.setViewportSize({ width: 1021, height: 700 });
  await page.locator('.app-nav [href="#contact"]').press('Enter');
  await page.waitForFunction(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1);
  const status = await page.evaluate(() => {
    const text = document.querySelector('#contact .status p');
    const line = text.getBoundingClientRect();
    const dot = document.querySelector('#contact .look .dot').getBoundingClientRect();
    return {
      diameter: dot.width,
      gap: document.dir === 'rtl' ? dot.left - line.right : line.left - dot.right,
      offset: dot.top + dot.height / 2 - line.top - parseFloat(getComputedStyle(text).lineHeight) / 2
    };
  });
  assert.equal(status.diameter, 8);
  assert.equal(status.gap, 12);
  assert.ok(Math.abs(status.offset) < 0.1);
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await Promise.all([check(browser, 'index.html', 'light'), check(browser, 'index-ar.html', 'dark')]);
    console.log('Desktop introduction and return checks passed.');
  } finally {
    await browser.close();
  }
})();
