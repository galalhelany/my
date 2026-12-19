// Only the small lifecycle controller is shared. Each project loads on demand.
import { mount } from './player.js?v=2';

// The host already measures its sticky header and navigation for scroll snap.
// Only refresh viewport bounds when the existing measurements change.
function workViewport(update) {
  const page = document.documentElement;
  let top, bottom;
  function refresh() {
    const header = parseFloat(page.style.getPropertyValue('--mp-work-header')) || 0;
    const nav = parseFloat(page.style.getPropertyValue('--mp-work-nav')) || 0;
    if (header === top && nav === bottom) return;
    top = header;
    bottom = nav;
    update(top, bottom);
  }
  const changes = new MutationObserver(refresh);
  changes.observe(page,{ attributes:true, attributeFilter:['style'] });
  const resize = () => update(top, bottom);
  refresh();
  window.addEventListener('resize', resize, { passive:true });
  return () => {
    changes.disconnect();
    window.removeEventListener('resize', resize);
  };
}

const projects = {
  hamdan: {
    load: () => import('./hamdan-v3.js'),
    pauseControl: true,
    compact: '(max-width: 1220px)',
    autoplay: '(max-width: 1020px), (hover: none), (pointer: coarse)',
    threshold: .35,
    returnMs: 320
  }
};

const players = new Map();

function initialize() {
  for (const link of document.querySelectorAll('[data-product-motion]')) {
    const config = projects[link.dataset.productMotion];
    if (config && !players.has(link)) {
      const viewport = link.closest('.mp-work-card') ? workViewport : undefined;
      players.set(link, mount(link, { ...config, viewport }));
    }
  }
}

// Wait for the portfolio's real intro to hand off the page. A transparent
// mobile panel underneath it can already be geometrically in the viewport.
if (document.querySelector('body > .signature')) {
  window.addEventListener('signature-end', initialize, { once: true });
} else initialize();

window.addEventListener('pagehide', event => {
  for (const player of players.values()) event.persisted ? player.suspend(true) : player.destroy();
  if (!event.persisted) players.clear();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) for (const player of players.values()) player.suspend(false);
});
window.addEventListener('signature-visibility', event => {
  for (const player of players.values()) player.suspend(event.detail);
});
