function selectPortfolioTheme(value) {
  window.dispatchEvent(new CustomEvent('mobile-portfolio-theme', { detail: value }));
}

// Desktop controls use the same palette value, input and persistence as the
// compact header. Only the last swatch preview is independent of the mode.
function initSidebarTools(tools, desktop) {
  const root = document.documentElement;
  const modes = tools.querySelectorAll('[data-sidebar-theme]');
  const trigger = tools.querySelector('.sidebar-color');
  const panel = tools.querySelector('#sidebar-spectrum');
  const slider = panel.querySelector('.slider');
  const socials = tools.querySelector('.sidebar-socials');
  const previewKey = 'portfolio-last-custom-swatch';

  function syncAppearance() {
    const value = root.dataset.mobileTheme;
    const custom = value !== '0' && value !== '16';
    modes.forEach(button => button.setAttribute('aria-pressed', button.dataset.sidebarTheme === value));
    trigger.setAttribute('aria-pressed', custom);
    panel.style.setProperty('--spectrum-position', Number(value) / slider.max);

    if (custom) {
      const swatch = getComputedStyle(root).getPropertyValue('--color--background--100').trim();
      trigger.style.setProperty('--sidebar-swatch', swatch);
      try { localStorage.setItem(previewKey, swatch); } catch { /* Keep the in-page preview. */ }
    } else {
      try {
        const saved = localStorage.getItem(previewKey);
        if (saved && CSS.supports('color', saved)) trigger.style.setProperty('--sidebar-swatch', saved);
      } catch { /* Storage is optional. */ }
    }
  }

  function setOpen(open, restoreFocus = false) {
    trigger.setAttribute('aria-expanded', open);
    document.body.classList.toggle('theme-slider--is--visible', open);
    panel.inert = !open;
    if (open) slider.focus({ preventScroll: true });
    else if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  modes.forEach(button => button.addEventListener('click', () => selectPortfolioTheme(button.dataset.sidebarTheme)));
  trigger.addEventListener('click', () => setOpen(panel.inert));
  slider.addEventListener('input', () => selectPortfolioTheme(slider.value));

  function dismiss(event) {
    if (panel.inert || panel.contains(event.target) || trigger.contains(event.target)) return;
    setOpen(false, event.type === 'pointerdown' && panel.contains(document.activeElement));
  }
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!panel.inert) setOpen(false, true);
    socials.querySelectorAll('a:is(:hover, :focus-visible)').forEach(link => {
      link.setAttribute('data-dismissed', '');
    });
  });
  socials.querySelectorAll('a').forEach(link => {
    const reset = () => link.removeAttribute('data-dismissed');
    link.addEventListener('pointerenter', reset);
    link.addEventListener('focus', reset);
  });

  const preferences = new MutationObserver(syncAppearance);
  function syncViewport() {
    if (desktop.matches) {
      syncAppearance();
      preferences.observe(root, { attributeFilter: ['data-mobile-theme'] });
    } else {
      preferences.disconnect();
      if (!panel.inert) setOpen(false);
    }
  }
  desktop.addEventListener('change', syncViewport);
  window.addEventListener('pagehide', () => { if (!panel.inert) setOpen(false); });
  syncViewport();
}

initSidebarTools(document.querySelector('body > aside.app-aside'), matchMedia('(width > 1020px)'));
