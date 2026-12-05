(() => {
  const body = document.querySelector('[data-case-study-project="ato"]');
  if (!body) return;

  const article = body.querySelector('.case-study-article');
  const languages = [...body.querySelectorAll('[data-ato-language]')];
  const languagePaths = languages.map(link => [link, link.getAttribute('href')]);

  function syncReadingMode() {
    const quick = body.dataset.readingView === 'tldr';
    const hash = window.location.hash;
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    languagePaths.forEach(([link, path]) => {
      link.href = path + (quick ? '?view=tldr' : '') + (article.contains(target) ? hash : '');
    });
    if (!quick) {
      const active = document.activeElement;
      if (active?.matches('[data-reading-switch]')) body.querySelector('button[data-reading-view="details"]')?.focus();
    }
  }

  syncReadingMode();
  new MutationObserver(syncReadingMode).observe(body, { attributes: true, attributeFilter: ['data-reading-view'] });
  window.addEventListener('hashchange', syncReadingMode);
  window.addEventListener('popstate', syncReadingMode);
  body.addEventListener('click', event => {
    if (event.target.closest('.case-study-nav a, .mp-case-toc a')) queueMicrotask(syncReadingMode);
  });
  languages.forEach(link => link.addEventListener('click', syncReadingMode));

  article.addEventListener('click', event => {
    const link = event.target.closest('a[data-ato-zoom]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const items = [{
      src: link.href,
      alt: link.querySelector('img').alt,
      width: Number(link.dataset.width),
      height: Number(link.dataset.height)
    }];
    link.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('case-study:open-lightbox', { detail: {
      items,
      index: 0,
      language: document.documentElement.lang,
      label: link.closest('figure').querySelector('figcaption').textContent.trim()
    } }));
  });

})();
