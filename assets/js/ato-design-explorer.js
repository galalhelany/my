(() => {
  const section = document.querySelector('[data-ato-explorer]');
  if (!section) return;

  const language = document.documentElement.lang;
  const arabic = language === 'ar';
  const filters = section.querySelector('[data-explorer-filters]');
  const template = section.querySelector('[data-explorer-carousel]');
  const host = template.parentElement;
  const panelId = template.id;
  const message = section.querySelector('[data-explorer-message]');
  let activeTab = filters.querySelector('[aria-selected="true"]');
  let catalog;
  let request;
  let current = {placeholder: true, element: template, discard: () => template.remove()};
  const show = portfolioGallery.transition(host, current);

  function showCaptions(panel, items) {
    panel.querySelector('[data-explorer-captions]').replaceChildren(...items.map(item => {
      const caption = document.createElement('div');
      const title = document.createElement('h4');
      const description = document.createElement('p');
      caption.className = 'ato-slide-caption';
      title.className = 'ato-caption-title';
      description.className = 'ato-caption-description';
      title.textContent = item.title;
      description.textContent = item.description;
      caption.append(title, description);
      return caption;
    }));
  }

  const emptyPanel = template.cloneNode(true);
  emptyPanel.removeAttribute('id');

  function showCategory(direction = 0) {
    const tab = activeTab;
    const key = tab.dataset.explorerFilter;
    show(() => {
      if (current.key === key) return current;
      const panel = emptyPanel.cloneNode(true);
      panel.hidden = true;
      panel.setAttribute('aria-labelledby', tab.id);
      panel.setAttribute('aria-label', tab.querySelector('[data-explorer-label]').textContent.trim());
      host.append(panel);
      const items = catalog.filter(design => design.category === key).map(design => ({
        ...design,
        src: design.full,
        alt: design.title[language],
        title: design.title[language],
        description: design.description[language],
      }));
      const detail = {items, onChange: visible => showCaptions(panel, visible)};
      panel.dispatchEvent(new CustomEvent('case-study:mount-carousel', {bubbles: true, detail}));
      if (!detail.destroy) {
        panel.remove();
        throw new Error('Design carousel could not mount');
      }
      return {key, tab, element: panel, discard() { detail.destroy?.(); panel.remove(); }};
    }, direction, (next, outgoing) => {
      outgoing?.element.removeAttribute('id');
      next.element.id = panelId;
      current = next;
      message.textContent = '';
    }, () => {
      if (current.tab) select(current.tab);
      message.textContent = arabic ? 'تعذّر تحميل التصاميم. اختر قسمًا لإعادة المحاولة.' : 'The designs could not load. Select a category to try again.';
    });
  }

  function load() {
    if (request || catalog) return;
    host.setAttribute('aria-busy', 'true');
    message.textContent = arabic ? 'جارٍ تحميل التصاميم…' : 'Loading designs…';
    request = fetch('data/ato-design-explorer.json').then(response => {
      if (!response.ok) throw new Error('Design catalog unavailable');
      return response.json();
    }).then(data => {
      if (!Array.isArray(data) || !data.length) throw new Error('Design catalog is empty or invalid');
      const counts = new Map();
      for (const design of data) {
        counts.set(design.category, (counts.get(design.category) || 0) + 1);
      }
      const format = new Intl.NumberFormat(arabic ? 'ar-u-nu-arab' : 'en');
      for (const tab of filters.querySelectorAll('[data-explorer-filter]')) {
        tab.querySelector('.gallery-tab-count').textContent = format.format(counts.get(tab.dataset.explorerFilter) || 0);
      }
      catalog = data;
      showCategory();
    }).catch(() => {
      message.textContent = arabic ? 'تعذّر تحميل التصاميم. اختر قسمًا لإعادة المحاولة.' : 'The designs could not load. Select a category to try again.';
    }).finally(() => {
      request = null;
      if (!catalog) host.removeAttribute('aria-busy');
    });
  }

  const select = portfolioGallery.tabs(filters, (tab, direction) => {
    activeTab = tab;
    if (catalog) showCategory(direction);
    else load();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      load();
    }, { rootMargin: '220px' });
    observer.observe(section);
  } else load();
})();
