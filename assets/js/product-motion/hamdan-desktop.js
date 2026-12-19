import display from '../../img/product-motion/hamdan-v3/display.svg';
import { createScene } from './hamdan-v3.js';
import mosaicDisplay from '../../img/product-motion/mosaic/display.svg';
import { createScene as createMosaic } from './mosaic.js';
import atoDisplay from '../../img/product-motion/ato/display.svg';
import { createScene as createAto } from './ato.js';
import abhDisplay from '../../img/product-motion/abh/display.svg';
import { createScene as createAbh } from './abh.js';
import laffahDisplay from '../../img/product-motion/laffah/display.svg';
import { createScene as createLaffah } from './laffah.js';
import { mount } from './player.js';


const desktop = matchMedia('(width > 1020px) and ((pointer: none) or (any-pointer: fine))');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const assetRoot = new URL('../../img/product-motion/', document.currentScript.src);
const projects = {
  hamdan: { render: createScene, markup: display, texture: 'hamdan-v3/portals.webp' },
  mosaic: { render: createMosaic, markup: mosaicDisplay, texture: 'mosaic/workspace.webp' },
  ato: { render: createAto, markup: atoDisplay, texture: 'ato/resources.webp' },
  abh: { render: createAbh, markup: abhDisplay, texture: 'abh/hardware.webp' },
  laffah: { render: createLaffah, markup: laffahDisplay, texture: 'laffah/menu.webp' }
};

function initializeMotion(surfaceLink, { render, markup, texture }) {
  const textureUrl = new URL(texture, assetRoot).href;
  const project = {
    create: (root, options) => render(root, { ...options, markup, textureUrl })
  };
  const arabic = document.documentElement.lang === 'ar';
  const unlinked = surfaceLink.matches('div.project-card__media');
  let introductionFinished = !document.querySelector('body > .signature');
  let suspended = false;
  let pausedByUser = false;
  let player;

  function togglePause(controller) {
    pausedByUser = !pausedByUser;
    if (pausedByUser) controller.pause();
    else controller.play();
  }

  function stop() {
    player?.destroy();
    player = undefined;
    if (unlinked) {
      for (const name of ['tabindex','role','aria-label']) surfaceLink.removeAttribute(name);
    }
    surfaceLink.removeAttribute('aria-keyshortcuts');
    surfaceLink.removeAttribute('aria-description');
  }

  function sync() {
    if (!desktop.matches || reducedMotion.matches || !introductionFinished) {
      stop();
      return;
    }
    if (player) return;

    player = mount(surfaceLink, {
      load: () => project,
      autoplay: 'all',
      compact: 'not all',
      threshold: .01,
      loop: true,
      concurrent: true,
      fit: true,
      posterHandoff: true,
      onEscape: togglePause
    });
    if (unlinked) {
      surfaceLink.tabIndex = 0;
      surfaceLink.setAttribute('role', 'group');
      surfaceLink.setAttribute('aria-label', surfaceLink.querySelector('img').alt);
    }
    surfaceLink.setAttribute('aria-keyshortcuts', 'Escape');
    surfaceLink.setAttribute('aria-description', arabic
      ? 'اضغط على Escape لإيقاف الحركة مؤقتًا أو استئنافها.'
      : 'Press Escape to pause or resume the animation.');
    if (pausedByUser) player.pause();
    player.suspend(suspended);
  }

  desktop.addEventListener('change', sync);
  reducedMotion.addEventListener('change', sync);
  window.addEventListener('signature-end', () => {
    introductionFinished = true;
    sync();
  }, { once: true });
  window.addEventListener('signature-visibility', event => {
    suspended = event.detail;
    player?.suspend(suspended);
  });
  window.addEventListener('pagehide', event => {
    if (event.persisted) player?.suspend(true);
    else stop();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) player?.suspend(suspended);
  });
  sync();
}

for (const link of document.querySelectorAll('#projects [data-product-motion]')) {
  const project = projects[link.dataset.productMotion];
  if (project) initializeMotion(link, project);
}
