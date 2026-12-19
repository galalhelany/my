// The browser owns navigation, history and the lifetime of both snapshots.
(() => {
  const desktop = matchMedia('(width > 1020px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const home = /\/(?:index(?:-ar)?\.html)?$/;
  const study = /\/(?:hamdan-awards|mosaic-arc-erp|arab-tourism-organization)-case-study(?:-ar)?\.html$/;

  function route(activation) {
    if (!activation?.from?.url || !activation.entry?.url) return;
    const from = new URL(activation.from.url);
    const to = new URL(activation.entry.url);
    if (from.origin !== location.origin || to.origin !== location.origin) return;
    if (home.test(from.pathname) && study.test(to.pathname)) return 'study';
    if (study.test(from.pathname) && home.test(to.pathname) &&
        (to.hash === '#projects' || activation.navigationType === 'traverse')) return 'projects';
  }

  // Wait only for layout, never for lazy project media. Bound the wait in
  // case a font stalls, and yield immediately to user input or a new page.
  function prepare(projects) {
    const controls = new AbortController();
    const { signal } = controls;
    root.setAttribute('data-project-pending', '');
    return new Promise(resolve => {
      function finish() {
        if (signal.aborted) return;
        controls.abort();
        clearTimeout(limit);
        if (projects && desktop.matches) window.dispatchEvent(new Event('project-return'));
        root.removeAttribute('data-project-pending');
        resolve();
      }
      const limit = setTimeout(finish, 2200);
      for (const type of ['pagehide', 'keydown', 'pointerdown', 'wheel', 'touchstart']) {
        window.addEventListener(type, finish, { signal, passive: true });
      }
      function measure() {
        // Request layout before consulting fonts.ready on a streaming page.
        document.body.getBoundingClientRect();
        document.fonts.ready.then(finish);
      }
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', measure, { once: true, signal });
      } else measure();
    });
  }

  const initialProjects = desktop.matches && home.test(location.pathname) &&
    (route(window.navigation?.activation) === 'projects' ||
      (location.hash === '#projects' && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward'));
  let initialLayout = initialProjects ? prepare(true) : null;

  // A second activation of the same link must not restart a slow navigation.
  // Leave native shortcuts, other targets and same-document changes alone.
  let pending;
  window.navigation?.addEventListener('navigate', event => {
    pending = null;
    if (!desktop.matches || event.destination.sameDocument || event.downloadRequest != null) return;
    const link = event.sourceElement;
    if (link?.matches('#projects a[href], .case-study-back') && link.origin === location.origin) {
      pending = { href: link.href, signal: event.signal };
    }
  });
  document.addEventListener('click', event => {
    if (!pending || pending.signal.aborted || event.button || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href]');
    if (link?.href === pending.href && !link.target && !link.hasAttribute('download')) event.preventDefault();
  });
  window.addEventListener('pagehide', () => { pending = null; });

  window.addEventListener('pageswap', event => {
    if (!desktop.matches || !event.viewTransition) return;
    if (reduced.matches || !route(event.activation)) return event.viewTransition.skipTransition();
    root.setAttribute('data-project-leaving', '');
    event.viewTransition.finished.finally(() => root.removeAttribute('data-project-leaving'));
  });

  window.addEventListener('pagereveal', event => {
    root.removeAttribute('data-project-leaving');
    if (!desktop.matches) return;
    const direction = route(window.navigation?.activation);
    if (direction === 'projects' && !initialLayout) window.dispatchEvent(new Event('project-return'));
    const layout = initialLayout;
    initialLayout = null;
    const transition = event.viewTransition;
    if (!transition) return;
    if (!direction || reduced.matches || !document.body) return transition.skipTransition();

    // View transition pseudos inherit from html, while the theme lives on body.
    const style = getComputedStyle(document.body);
    root.style.setProperty('--project-paper', style.getPropertyValue('--sidebar-paper'));
    root.style.setProperty('--project-rail', style.getPropertyValue('--sidebar-width'));
    root.dataset.projectSlide = direction;
    // Let the cover run immediately. If fonts take longer than the cover,
    // keep the new snapshot at the start of its reveal, then resume there.
    const ready = layout || (direction === 'study' ? prepare(false) : Promise.resolve());
    transition.ready.then(async () => {
      const animations = root.getAnimations({ subtree: true });
      const cover = animations.find(a => a.animationName === 'project-sheet' &&
        a.effect.pseudoElement === '::view-transition-group(root)');
      const sheet = animations.find(a => a.animationName === 'project-sheet' &&
        a.effect.pseudoElement === '::view-transition-image-pair(root)');
      if (!cover || !sheet || !root.hasAttribute('data-project-pending')) return;
      const reveal = animations.filter(a => a === sheet || a.animationName === 'project-in');
      reveal.forEach(a => a.pause());
      // The compositor assigns the actual start after the first rendering tick.
      await Promise.all([cover.ready, ready]);
      const resume = Math.max(cover.startTime, document.timeline.currentTime - sheet.effect.getTiming().delay);
      for (const animation of reveal) {
        if (animation.playState !== 'idle') animation.startTime = resume;
      }
    }).catch(() => transition.skipTransition());
    transition.finished.finally(() => {
      delete root.dataset.projectSlide;
      root.style.removeProperty('--project-paper');
      root.style.removeProperty('--project-rail');
    });
  });
})();
