(() => {
  const body = document.querySelector('[data-case-study-project="ato"]');
  if (!body) return;

  const article = body.querySelector('.case-study-article');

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
