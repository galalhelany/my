// One controller per long-form document. Keep the source anchors and the site's picker.
(() => {
  'use strict';
  const speeds = { en: 220, ar: 180 };
  // A chapter starts at its first public anchor. The same IDs occur in both translations.
  const chapters = {
    mosaic: [
      ['details-overview', 'Overview', 'مقدمة'], ['details-audit', 'Research', 'البحث'],
      ['details-problem', 'Strategy', 'الاستراتيجية'], ['details-flows', 'Design', 'التصميم'],
      ['details-testing', 'Validation', 'التحقق'], ['details-outcome', 'Outcomes', 'النتائج'],
      ['tldr-overview', 'Context', 'السياق'], ['tldr-insights', 'Approach', 'المنهج'],
      ['tldr-validation', 'Results', 'النتائج']
    ],
    hamdan: [
      ['overview', 'Context', 'السياق'], ['research', 'Discovery', 'الاستكشاف'],
      ['applicant-portal', 'Experience', 'التجربة'], ['solution', 'Approach', 'المنهج'],
      ['outcomes', 'Impact', 'الأثر']
    ],
    ato: [
      ['overview', 'Context', 'السياق'], ['information-architecture', 'Discovery', 'اكتشاف المحتوى'],
      ['design-system-interactions', 'Publishing', 'النشر'], ['final-experience', 'Delivery', 'التسليم']
    ]
  };
  const clamp = n => Math.max(0, Math.min(1, n));
  const el = (tag, name, label) => {
    const node = document.createElement(tag);
    if (name) node.className = name;
    if (label) node.textContent = label;
    return node;
  };
  const button = (name, label, path) => {
    const node = el('button', name, path ? '' : label);
    node.type = 'button';
    if (path) {
      node.title = label;
      node.setAttribute('aria-label', label);
      node.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="' + path + '"/></svg>';
    }
    return node;
  };
  function read(key, storage = 'localStorage') {
    try { return JSON.parse(window[storage].getItem(key)); } catch { return null; }
  }
  function save(key, value, storage = 'localStorage') {
    try {
      if (value == null) window[storage].removeItem(key);
      else window[storage].setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 1020px)');
  const names = ['size', 'leading', 'gap', 'width', 'focus'];
  const presets = {
    default: [2, 2, 2, 2, false],
    comfortable: [3, 3, 3, 2, false],
    compact: [1, 1, 1, 3, false],
    deep: [3, 3, 3, 2, true]
  };
  const validStep = value => Number.isInteger(value) && value >= 0 && value <= 4;
  function preferences(stored) {
    const values = stored || { size: read('caseStudyTextSize'), leading: read('caseStudyLineHeight') };
    return Object.fromEntries(names.map((key, i) => {
      const v = values[key];
      return [key, i > 3 ? v === true : validStep(v) ? v : 2];
    }));
  }

  window.createPortfolioReader = (article, desktop) => {
    if (!article?.dataset.reader) return;
    if (article.reader) return article.reader;
    const project = article.dataset.reader;
    const root = document.documentElement;
    const body = document.body;
    const lang = root.lang === 'ar' ? 'ar' : 'en';
    const ar = lang === 'ar';
    const t = (en, arabic) => ar ? arabic : en;
    const fmt = new Intl.NumberFormat(lang);
    const percent = new Intl.NumberFormat(lang, {style: 'percent'});
    const wpm = Number(article.dataset.wpm) > 0 ? Number(article.dataset.wpm) : speeds[lang];
    const minute = n => n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتان' : fmt.format(n) + (n % 100 >= 3 && n % 100 <= 10 ? ' دقائق' : ' دقيقة');
    const duration = n => t(n + ' min read', minute(n) + ' للقراءة');
    const remaining = n => {
      if (n <= 0) return t('End of article', 'نهاية المقال');
      if (n < 1) return t('Less than a minute left', 'أقل من دقيقة متبقية');
      const m = Math.ceil(n);
      return t('About ' + m + ' min left', m === 2 ? 'متبقٍ نحو دقيقتين' : 'متبقٍ نحو ' + minute(m));
    };
    const nav = document.querySelector('.case-study-nav');
    const list = nav.querySelector('.content');
    const hero = article.querySelector('.case-study-hero');
    const time = hero.querySelector('[data-project-read-time]');
    const tools = document.querySelector('.mp-tools');
    const bar = document.querySelector('.case-study-reading-bar');
    const toc = tools.querySelector('[data-reader-toc]');
    const setting = tools.querySelector('[data-reading-settings]');
    const languageLinks = [...document.querySelectorAll('[data-project-language], [data-ato-language], .mp-language')];
    const entries = [...list.querySelectorAll('a.item')].map(link => ({
      link, title: link.textContent.trim(), id: link.hash.slice(1), target: document.getElementById(link.hash.slice(1)),
      mode: link.dataset.readingNav
    })).filter(row => article.contains(row.target));
    if (!entries.length) return;
    const rowFor = hash => entries.find(row => row.link.hash === hash);
    const modeFromUrl = () => rowFor(location.hash)?.mode ||
      (new URLSearchParams(location.search).get('view') === 'tldr' ? 'tldr' : 'details');
    const stored = read('portfolio.reading.v2');
    const prefs = preferences(stored);
    const key = 'portfolio.reading.position.' + project;
    const transferKey = 'portfolio.reading.language';
    const urlFor = (href, id, view = mode) => {
      const u = new URL(href, location.href);
      u.hash = id || '';
      if (view === 'tldr') u.searchParams.set('view', view);
      else u.searchParams.delete('view');
      return u;
    };
    let mode, active, rows = [], groups = [], minutes, end, line, width;
    let frame, pending, lastY, saveTimer, historyFrame, current, resume, lastPercent, lastMinutes, dirty = true;
    const previous = new Set();
    const isBack = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    const byMode = new Map();

    // Count the active editorial text once per mode. Exclude carousel clones, controls
    // and collapsed content. The first read also establishes the layout for measurement.
    function estimate() {
      if (!byMode.has(mode)) {
        const copy = article.querySelectorAll('h1,h2,h3,p,li,blockquote,figcaption,dd,[data-reading-copy]');
        let count = 0;
        const counts = new Map();
        for (const part of copy) {
          if (part.closest('nav,footer,button,[hidden],[aria-hidden="true"],[data-reading-mode="chrome"],[data-case-carousel],[data-mosaic-audit-carousel],.visually-hidden,details:not([open]),[data-reading-ignore]')) continue;
          if (part.parentElement.closest('h1,h2,h3,p,li,blockquote,figcaption,dd,[data-reading-copy]')) continue;
          if (!part.getClientRects().length) continue;
          const words = (part.innerText.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}’'-]*/gu) || []).length;
          count += words;
          const section = part.closest('.case-study-section[id]');
          if (section) counts.set(section,(counts.get(section) || 0) + words);
        }
        byMode.set(mode, {total:count/wpm, counts});
      }
      const result = byMode.get(mode);
      minutes = result.total;
      for (const row of rows) {
        const words = result.counts.get(row.target);
        if (words >= wpm/2) row.link.title = duration(Math.ceil(words/wpm));
        else row.link.removeAttribute('title');
      }
      time.textContent = duration(Math.max(1, Math.ceil(minutes)));
    }

    const meter = el('div', 'reading-meter');
    const amount = el('bdi');
    const left = el('span');
    meter.append(amount, left);
    const rail = el('i','reading-progress');
    nav.prepend(rail,meter);
    const rule = el('span', 'reading-rule');
    const fill = el('i');
    rule.append(fill);
    tools.append(rule);
    const status = el('span', 'visually-hidden');
    status.role = 'status';
    body.append(status);
    const copyTitle = t('Copy section link', 'نسخ رابط القسم');
    const copy = button('reading-copy', copyTitle, 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7');
    const closePath = 'M6 6l12 12M6 18 18 6';
    const sheet = el('dialog', 'reading-sheet');
    sheet.id = 'reading-contents';
    sheet.setAttribute('aria-label', toc.getAttribute('aria-label'));
    toc.setAttribute('aria-controls', sheet.id);
    const top = el('div', 'reading-sheet-head');
    const close = button('reading-icon', t('Close', 'إغلاق'), closePath);
    top.append(el('strong', '', toc.getAttribute('aria-label')), close);
    const sheetNav = el('nav');
    sheetNav.setAttribute('aria-label', sheet.getAttribute('aria-label'));
    sheet.append(top, sheetNav);
    const sheetStatus = el('span','visually-hidden');
    sheetStatus.role = 'status';
    sheet.append(sheetStatus);
    body.append(sheet);
    function closeSheet(restore = true) {
      if (!sheet.open) return;
      sheet.close();
      refreshTools();
      toc.setAttribute('aria-expanded', 'false');
      if (restore) toc.focus({preventScroll:true});
    }
    function moveContents() {
      clearFocusMotion();
      closeSheet(false);
      (compact.matches ? sheetNav : nav).append(meter, list);
      placeControls();
      desktop.refresh();
      requestAnimationFrame(()=>{ syncMarker(false,true); slideSegment(false); });
    }
    compact.addEventListener('change', moveContents);
    toc.onclick = () => {
      if (!active) return;
      if (active.group.manual !== false) expand(active.group,true,false);
      sheet.showModal();
      refreshTools();
      toc.setAttribute('aria-expanded', 'true');
      const selected = active.group.expanded ? active.link : active.group.summary;
      selected.focus({preventScroll:true});
      syncMarker(false,false);
      sheet.scrollTop = selected.getBoundingClientRect().top - sheet.getBoundingClientRect().top + sheet.scrollTop - sheet.clientHeight / 2;
    };
    close.onclick = () => closeSheet();
    sheet.oncancel = event => { event.preventDefault(); closeSheet(); };
    sheet.onclick = e => { if (e.target === sheet && e.clientY < sheet.getBoundingClientRect().top) closeSheet(); };
    let swipe;
    top.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || !e.isPrimary) return;
      swipe = e.clientY;
      top.setPointerCapture(e.pointerId);
    });
    top.onpointerup = e => {
      if (swipe != null && e.clientY - swipe > 52) closeSheet();
      swipe = null;
    };
    top.onpointercancel = () => { swipe = null; };

    const indicator = el('i','reading-marker');
    const segment = el('span','reading-segment');
    const switcher = bar.querySelector('.case-study-reading-mode');
    const tokens = getComputedStyle(body);
    const token = name => tokens.getPropertyValue('--' + name).trim();
    const timing = name => parseFloat(token('motion-' + name));
    const ease = { standard:token('motion-standard'), layout:token('reader-ease'), exit:token('motion-exit') };
    const delays = {
      expand:timing('expand'), mark:timing('indicator'), layout:timing('layout'), content:timing('content')
    };
    const effects = new Map();
    function stopEffect(node) {
      effects.get(node)?.cancel();
      effects.delete(node);
    }
    function play(node, frames, duration, easing = ease.standard, finish, delay = 0) {
      stopEffect(node);
      if (motion.matches || !node.animate) { finish?.(); return; }
      const anim = node.animate(frames, {duration, delay, easing, fill:finish ? 'both' : delay ? 'backwards' : 'none'});
      effects.set(node,anim);
      anim.onfinish = () => {
        if (effects.get(node) === anim) {
          effects.delete(node);
          finish?.();
          if (finish) anim.cancel();
        }
      };
    }
    function finishEffects() {
      for (const effect of effects.values()) effect.finish();
    }
    switcher.prepend(segment);
    segment.setAttribute('aria-hidden','true');
    indicator.setAttribute('aria-hidden','true');
    function slideSegment(animate = true) {
      const selected = switcher.querySelector('.is-active');
      if (!selected) return;
      const before = segment.getBoundingClientRect();
      const x = selected.offsetLeft;
      const w = selected.offsetWidth;
      segment.style.width = w + 'px';
      segment.style.transform = 'translateX(' + x + 'px)';
      if (animate && before.width && w) {
        const shift = before.left - switcher.getBoundingClientRect().left - switcher.clientLeft;
        play(segment, [{transform:'translateX(' + shift + 'px)',width:before.width+'px'}, {transform:'translateX(' + x + 'px)',width:w+'px'}], delays.mark);
      } else stopEffect(segment);
    }

    // Keep the native disclosure open until the closing motion has ended.
    // inert follows intent immediately, even on a mid-animation reversal.
    function expand(group, open, animate = true) {
      const {box, summary, body:children, links} = group;
      if (group.expanded === open) return;
      const from = children.getBoundingClientRect().height;
      const opacity = from ? Number(getComputedStyle(links).opacity) : 0;
      const translate = from ? getComputedStyle(links).transform : 'translateY(-5px)';
      group.expanded = open;
      summary.setAttribute('aria-expanded',String(open));
      if (!open && children.contains(document.activeElement)) summary.focus({preventScroll:true});
      children.inert = !open;
      if (open) box.open = true;
      stopEffect(children);
      stopEffect(links);
      const finish = () => {
        box.open = group.expanded;
        syncMarker(false, !list.contains(document.activeElement));
      };
      if (!animate || motion.matches || !box.offsetWidth) {
        box.open = open;
        return;
      }
      const to = open ? links.offsetHeight : 0;
      play(children, [{height:from+'px'}, {height:to+'px'}], delays.expand, ease.standard, finish);
      group.goal = to;
      play(links, [{opacity,transform:translate}, {opacity:open?1:0,transform:open?'none':'translateY(-5px)'}], delays.expand);
    }

    let copyTimer, copyRequest = 0;
    const check = button('', '', 'M4 12l5 5L20 6').firstChild;
    const notice = el('span','reading-confirmation');
    check.classList.add('reading-check');
    notice.setAttribute('aria-hidden','true');
    copy.append(check,notice);
    status.setAttribute('aria-live','polite');
    function clearCopy() {
      ++copyRequest;
      clearTimeout(copyTimer);
      copy.classList.remove('is-copied','copy-failed');
      notice.textContent = '';
    }
    const chapterChoices = new Map();
    function groupLinks() {
      clearCopy();
      linkSize.disconnect();
      groups.forEach(g => { stopEffect(g.body); stopEffect(g.links); });
      const starts = chapters[project] || [];
      const fragment = document.createDocumentFragment();
      groups = [];
      rows = entries.filter(r => !r.mode || r.mode === mode);
      let group;
      for (const row of rows) {
        const start = starts.find(([id]) => id === row.id);
        if (start || !group) {
          const box = el('details', 'reading-chapter');
          const summary = el('summary');
          const children = el('div','reading-children');
          const links = el('div','reading-links');
          const num = el('span', 'reading-number', String(groups.length + 1).padStart(2, '0'));
          num.setAttribute('aria-hidden','true');
          const icon = el('i','reading-disclosure');
          icon.setAttribute('aria-hidden','true');
          summary.append(num, el('span', '', start?.[ar ? 2 : 1] || t('Contents','المحتويات')),icon);
          children.id = 'chapter-' + row.id;
          summary.setAttribute('aria-controls',children.id);
          children.append(links);
          box.append(summary,children);
          const key = mode + '/' + row.id;
          const record = {box,summary,body:children,links,first:row,manual:chapterChoices.get(key)};
          group = record;
          linkSize.observe(links);
          summary.onclick = e => {
            e.preventDefault();
            record.manual = !record.expanded;
            chapterChoices.set(key,record.manual);
            expand(record,record.manual);
            syncMarker(true,false);
          };
          expand(record,record.manual === true,false);
          groups.push(record);
          fragment.append(box);
        }
        row.group = group;
        row.wrap ||= el('div', 'reading-row');
        row.wrap.append(row.link);
        group.links.append(row.wrap);
      }
      list.replaceChildren(indicator,fragment);
      list.classList.add('reading-list');
      active = null;
    }

    // Predict the final center of the target once, including siblings that are
    // still opening or closing. The highlight never animates the page itself.
    function syncMarker(animate, reveal) {
      if (!active || !list.offsetWidth || (!compact.matches && prefs.focus)) return;
      const group = active.group;
      const target = group.expanded ? active.link : group.summary;
      let dy = target.getBoundingClientRect().top - list.getBoundingClientRect().top
        + list.scrollTop + target.offsetHeight / 2 - indicator.offsetHeight / 2;
      for (const g of groups) {
        if (g === group) break;
        if (effects.has(g.body)) dy += (g.expanded ? g.links.offsetHeight : 0) - g.body.getBoundingClientRect().height;
      }
      if (effects.has(group.links) && group.expanded) {
        dy += group.body.getBoundingClientRect().top - group.links.getBoundingClientRect().top;
      }
      const end = 'translateY(' + Math.round(dy) + 'px)';
      const before = indicator.style.transform;
      if (before !== end) {
        const from = before && getComputedStyle(indicator).transform;
        indicator.style.transform = end;
        if (animate && from) play(indicator,[{transform:from},{transform:end}],delays.mark);
        else stopEffect(indicator);
      }
      if (reveal && !compact.matches) desktop.reveal(target,!animate);
    }
    function activate(row) {
      if (row === active) return;
      clearCopy();
      const animate = Boolean(active);
      if (active?.group !== row.group) {
        if (active && !active.group.manual && !active.group.box.contains(document.activeElement)) expand(active.group,false);
        if (row.group.manual !== false) expand(row.group,true,animate);
      }
      active = row;
      for (const r of rows) {
        r.link.classList.toggle('is--active', r === row);
        r.wrap.classList.toggle('is-past', r.start < row.start);
        if (r === row) r.link.setAttribute('aria-current', 'location');
        else r.link.removeAttribute('aria-current');
      }
      for (const g of groups) {
        g.box.classList.toggle('is-current', g === row.group);
        g.box.classList.toggle('is-past', g.first.start < row.group.first.start);
      }
      row.wrap.append(copy);
      copy.setAttribute('aria-label', copyTitle + ' · ' + row.title);
      toc.querySelector('span').textContent = row.title;
      toc.setAttribute('aria-label', sheet.getAttribute('aria-label') + ' · ' + row.title);
      for (const link of languageLinks) link.href = urlFor(link.href, row.id);
      syncMarker(animate,!list.contains(document.activeElement));
    }


    let journey, depthIntent, modeMemory, landmarks = [], landmarkRow, anchorLine;
    let layoutFrame, markerFrame;
    const main = article.closest('main');
    const appHeader = document.querySelector('.app-header');
    const mobileHeader = document.querySelector('.mp-header');
    const viewParts = [switcher,nav,appHeader,document.querySelector('body > .app-aside'),mobileHeader,tools];
    const blocks = [...article.querySelectorAll(':scope > :is(.case-study-hero,.case-study-media,.case-study-note,.case-study-carousel), .case-study-section__heading, .case-study-section__content')];

    // ResizeObserver can run during either half of the depth transition.
    // The visual translation must never become part of a saved document offset.
    function depthShift(node) {
      if (!effects.size) return 0;
      const block = node.closest('.case-study-section__heading,.case-study-section__content,.case-study-hero,.case-study-note,.case-study-media,.case-study-carousel');
      if (!effects.has(block)) return 0;
      return parseFloat(getComputedStyle(block).translate.split(' ')[1]) || 0;
    }
    function measure() {
      dirty = false;
      width = innerWidth;
      // WebKit can report a stale viewport position for fixed elements on
      // the frame that a shorter reading depth clamps the document scroll.
      // An anchor clears the floating pill on small screens. Hiding the pill
      // never changes this inset or the document layout.
      const headerHeight = prefs.focus ? parseFloat(getComputedStyle(main).paddingBlockStart) || 0
        : compact.matches ? (parseFloat(getComputedStyle(tools).top) || 0) + tools.offsetHeight
        : Math.max(bar.offsetTop + bar.offsetHeight, appHeader.offsetHeight);
      line = Math.ceil(headerHeight + (compact.matches ? 20 : 28));
      if (prefs.focus) {
        const style = getComputedStyle(float);
        const edge = parseFloat(style.insetInlineEnd) || 0;
        const gutter = (main.clientWidth - article.offsetWidth) / 2;
        if (gutter < float.offsetWidth + edge + 8) line = Math.ceil(parseFloat(style.top) + float.offsetHeight + 12);
      }
      if (line !== anchorLine) {
        root.style.setProperty('--reading-inset',line + 'px');
        anchorLine = line;
      }
      const y = scrollY;
      for (const row of rows) {
        const heading = row.target.querySelector('.case-study-section__heading h2') || row.target;
        row.start = row.target === hero ? 0 : Math.max(0, heading.getBoundingClientRect().top - depthShift(heading) + y - line);
      }
      const bottom = rows.at(-1).target.getBoundingClientRect().bottom + y;
      const inset = compact.matches && !prefs.focus && innerHeight > 480 ?
        parseFloat(getComputedStyle(root).getPropertyValue('--mp-case-nav-height')) || 70 : 0;
      end = Math.max(1, bottom - innerHeight + inset);
      rows.forEach((row,i) => { row.span = Math.max(1, (rows[i+1]?.start ?? bottom - line) - row.start); });
      landmarkRow = null;
    }
    function position(y = scrollY) {
      const row = y >= end ? rows.at(-1) : rows.findLast(r => r.start <= y + 2) || rows[0];
      return {section:row.id, offset:clamp((y - row.start) / row.span), progress:clamp(y / end)};
    }
    function locate(point) {
      if (point.origin) return 0;
      const row = rows.find(r => r.id === point.section);
      if (!row) return 0;
      if (point.node?.getClientRects().length) {
        const y = scrollY + point.node.getBoundingClientRect().top - depthShift(point.node) - line - point.delta;
        if (point.intro) return Math.max(0,y);
        // WebKit rounds scroll offsets down. Keep a heading on its own side
        // of the boundary through successive width and focus changes.
        if (y >= row.start - 2 && y < row.start + row.span) return Math.max(row.start,y);
      }
      return row.start + row.span * point.offset;
    }

    // Cache prose offsets only on entry to a section or after a layout change.
    // They survive the resize event, which fires after the browser has reflowed.
    function rememberBlocks(row) {
      if (row === landmarkRow) return;
      landmarkRow = row;
      const points = [];
      const selector = 'h1,h2,h3,p,blockquote,li,dd,.case-study-carousel__viewport,.mosaic-audit-carousel__viewport,figure.case-study-media';
      const y = scrollY;
      const first = row === rows[0] ? hero : row.target;
      for (let node = first; node && node !== rows[rows.indexOf(row)+1]?.target; node = node.nextElementSibling) {
        if (node.dataset.readingMode === 'chrome') break;
        if (!node.offsetHeight) continue;
        const nodes = node.matches(selector) ? [node] : node.querySelectorAll(selector);
        for (const part of nodes) {
          if (part.closest('[hidden],[aria-hidden=true],.case-study-carousel__slide')) continue;
          const rect = part.getBoundingClientRect();
          const offset = y - depthShift(part);
          if (rect.height && rect.width) points.push({node:part,top:rect.top+offset,bottom:rect.bottom+offset});
        }
      }
      landmarks = points;
    }
    function capture() {
      if (scrollY < 2 || !current) return {origin:true,section:rows[0].id,offset:0};
      const point = position();
      const row = rows.find(r=>r.id===point.section);
      const intro = scrollY + 2 < rows[0].start;
      if (row !== landmarkRow) return point;
      const aim = scrollY + line;
      let best, score = Infinity;
      for (const part of landmarks) {
        const delta = part.top - aim;
        if (part.bottom < scrollY || part.top > scrollY + innerHeight) continue;
        const distance = Math.abs(delta) + (part.bottom < aim ? 40 : 0);
        if (distance < score) { score = distance; best = part; }
      }
      return best ? {...point,node:best.node,delta:best.top-aim,intro} : point;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(()=>paint());
    }
    function invalidate() { dirty = true; schedule(); }
    function paint(focusChange = false) {
      frame = 0;
      if (body.classList.contains('case-study-lightbox-open')) return;
      const restore = focusChange || Boolean(dirty && pending && !journey);
      if (dirty) {
        if (!byMode.has(mode)) estimate();
        measure();
        if (pending && !journey) scrollTo({top:locate(pending),behavior:'instant'});
        if (journey) journey.destination = journey.row.start;
      }
      const y = Math.max(0, scrollY);
      current = position(y);
      let row = rows.find(r => r.id === current.section);
      // A small dead band on reverse travel prevents chatter at a boundary.
      if (!journey && !pending && active && row.start < active.start && y >= active.start - 8) row = active;
      if (!journey) {
        activate(row);
        rememberBlocks(row);
      }
      const p = current.progress;
      const rounded = p === 1 ? 1 : Math.floor(p * 100) / 100;
      const eta = minutes * (1 - p);
      const bucket = eta < 1 && eta > 0 ? .5 : Math.ceil(eta);
      if (rounded !== lastPercent || lastMinutes !== bucket) {
        const full = remaining(eta);
        amount.textContent = percent.format(rounded);
        if (lastMinutes !== bucket) left.textContent = full;
        lastMinutes = bucket;
        lastPercent = rounded;
      }
      if (compact.matches) fill.style.transform = 'scaleX(' + p + ')';
      else rail.style.transform = 'scaleY(' + p + ')';
      if (lastY !== y || focusChange) {
        // Restoring a passage isn't a swipe on the compact reading bar.
        if (compact.matches && !prefs.focus) {
          article.dispatchEvent(new CustomEvent('reading:scroll',{detail:{restore,focusChange}}));
        }
        lastY = y;
      }
      recordProgress(p);
    }
    const resize = new ResizeObserver(invalidate);
    // If a font loads or a column rewraps during expansion, retarget the same
    // timeline. Observing the inner list avoids tracking the animated height.
    const linkSize = new ResizeObserver(changes => {
      for (const {target} of changes) {
        const group = groups.find(g=>g.links===target);
        const effect = group && effects.get(group.body)?.effect;
        if (!effect || !group.expanded || group.goal === target.offsetHeight) continue;
        group.goal = target.offsetHeight;
        const from = effect.getKeyframes()[0].height;
        effect.setKeyframes([{height:from},{height:group.goal+'px'}]);
      }
    });
    function observe() {
      resize.disconnect();
      [article, bar, float, tools, document.querySelector('.mp-hero'), document.querySelector('.mp-header'), ...rows.map(r => r.target)].filter(Boolean).forEach(node => resize.observe(node));
    }
    const menuSize = new ResizeObserver(() => {
      cancelAnimationFrame(markerFrame);
      markerFrame = requestAnimationFrame(() => {
        if (!groups.some(g=>effects.has(g.body))) syncMarker(false,false);
      });
    });
    menuSize.observe(list);
    const segmentSize = new ResizeObserver(()=>slideSegment(false));
    segmentSize.observe(switcher);
    switcher.querySelectorAll('[data-reading-view]').forEach(b=>segmentSize.observe(b));

    // Commit a single width change, restore the passage synchronously, then
    // interpolate only visible blocks. No transformed ancestor of fixed UI.
    function visibleBlocks() {
      const visible = new Map();
      for (const node of blocks) {
        const rect = node.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight && rect.width) {
          if (node===hero) rect.titleTop = hero.querySelector('h1').getBoundingClientRect().top;
          if (node.matches('.case-study-section__heading')) rect.titleBottom = node.querySelector('h2')?.getBoundingClientRect().bottom ?? rect.top;
          visible.set(node,rect);
        }
      }
      return visible;
    }
    // The switch and mobile buttons change parents at layout commit. Leave
    // just their old appearance behind while the live controls move. Never
    // duplicate the document, its navigation tree, or the settings dialog.
    const departures = new Map();
    function releaseSurface(node) {
      departures.get(node)?.remove();
      departures.delete(node);
      node.removeAttribute('data-departing');
      if (node===mobileHero || node===tools) node.style.removeProperty('--departure-top');
    }
    function retainSurface(host, surface) {
      const image = surface.cloneNode(true);
      image.inert = true;
      image.setAttribute('aria-hidden','true');
      for (const item of image.querySelectorAll('[id]')) item.removeAttribute('id');
      image.querySelector('.reading-focus')?.classList.remove('reading-focus');
      host.setAttribute('data-departing','');
      host.append(image);
      departures.set(host,image);
    }

    const aside = document.querySelector('body > .app-aside');
    const bottomNav = document.querySelector('#mobile-portfolio .mp-nav');
    const mobileHero = document.querySelector('.mp-hero');
    const surfaces = [appHeader,nav,aside,bar,mobileHeader,tools,bottomNav,mobileHero].filter(Boolean);
    const focusEffects = new Map();
    const revealDelay = 450, revealDuration = 300;
    function clearFocusMotion() {
      for (const animation of focusEffects.values()) animation.cancel();
      focusEffects.clear();
      departures.forEach((_,node)=>releaseSurface(node));
      releaseSurface(nav);
      if (mobileHero) releaseSurface(mobileHero);
    }
    function animateSurface(node,frames,duration,delay = 0,easing = ease.layout) {
      const animation = node.animate(frames,{duration,delay,fill:'both',easing});
      focusEffects.set(node,animation);
      animation.onfinish = ()=>{
        if (focusEffects.get(node)!==animation) return;
        focusEffects.delete(node);
        releaseSurface(node);
        animation.cancel();
      };
    }
    function surfaceState(node) {
      const style = getComputedStyle(node);
      return {translate:style.translate,opacity:Number(style.opacity)};
    }
    function prepareFocus(entering,moving) {
      // Sample an interrupted entrance/exit before cancelling it. The return
      // trip starts at the current pixels, even during the toolbar delay.
      const interrupted = new Map();
      if (moving) for (const node of focusEffects.keys()) interrupted.set(node,surfaceState(node));
      clearFocusMotion();
      if (!moving) return;
      const source = entering ? bar : float;
      const heroRect = compact.matches && entering && mobileHero?.getBoundingClientRect();
      if (source.offsetWidth && !source.matches('[data-reading-bar-hidden],[data-idle]')) retainSurface(source,switcher);
      if (!compact.matches && entering) nav.setAttribute('data-departing','');
      if (compact.matches && entering) {
        tools.style.setProperty('--departure-top',tools.getBoundingClientRect().top+'px');
        retainSurface(tools,mobileInner);
        if (heroRect?.bottom > 0) {
          mobileHero.style.setProperty('--departure-top',heroRect.top+'px');
          mobileHero.setAttribute('data-departing','');
        }
      }
      return interrupted;
    }
    function moveFocusChrome(entering,interrupted) {
      const phone = compact.matches;
      const bounds = new Map(surfaces.map(node=>[node,node.getBoundingClientRect()]));
      // Header and tools travel as one surface, including the progress rule.
      const top = Math.max(...(phone ? [mobileHeader,tools,mobileHero] : [appHeader,bar])
        .map(node=>bounds.get(node)?.bottom || 0)) + 12;
      const bottom = innerHeight - Math.min(bounds.get(bottomNav)?.top ?? innerHeight,
        phone && bar.offsetWidth ? bounds.get(bar).top : innerHeight) + 12;
      for (const [node,rect] of bounds) {
        if (!rect.width || !rect.height || rect.bottom<=0 || rect.top>=innerHeight) {
          if (node.hasAttribute('data-departing')) releaseSurface(node);
          continue;
        }
        const side = node===nav || node===aside;
        const below = node===bottomNav || (phone && node===bar);
        const x = side ? (rect.left+rect.width/2 < innerWidth/2 ? -rect.right-20 : innerWidth-rect.left+20) : 0;
        const y = side ? 0 : below ? bottom : -top;
        const away = {translate:x+'px '+y+'px',opacity:0};
        const home = {translate:'0px 0px',opacity:1};
        const start = interrupted.get(node) || (entering ? home : away);
        if (node===bar && (entering ? !departures.has(bar) : bar.hasAttribute('data-reading-bar-hidden'))) continue;
        const finish = entering ? away : home;
        const frames = [{...start,visibility:'visible',easing:entering ? 'linear' : ease.layout}];
        if (entering) frames.push({...start,offset:.1,opacity:start.opacity*.92,easing:'cubic-bezier(.32,0,.45,1)'});
        frames.push({...finish,visibility:'visible'});
        animateSurface(node,frames,side ? 490 : 440,entering || interrupted.has(node) ? 0 : 130,'linear');
      }
      const raised = {opacity:0,translate:'0 -12px'};
      const resting = {opacity:1,translate:'0 0'};
      if (entering) {
        animateSurface(float,[interrupted.get(float)||raised,resting],revealDuration,interrupted.has(float)?0:revealDelay);
      } else if (departures.has(float)) {
        animateSurface(float,[interrupted.get(float)||resting,raised],150);
      }
    }


    // Only the two visible columns need to change their measure. Pin their
    // destination heights and margins so wrapping cannot push the document
    // or change the saved position. No scale is applied to text.
    function moveReadingBlock(node,old,rect,before,after,entering,delay,duration,lineShift) {
      const dx = ar ? old.right-rect.right : old.left-rect.left;
      const dy = node===hero ? old.titleTop-rect.titleTop :
        old.top < 0 && rect.top < 0 ? lineShift : old.top-rect.top;
      const from = {translate:dx+'px '+dy+'px',opacity:.95};
      const to = {translate:'0px 0px',opacity:1};
      const path = [from];
      const section = node.parentElement;
      if (section.matches('.case-study-section')) {
        const heading = section.querySelector('.case-study-section__heading');
        const content = section.querySelector('.case-study-section__content');
        const grid = entering ? before : after;
        const title = grid.get(heading);
        const prose = grid.get(content);
        const columns = title && prose && Math.abs(title.top-prose.top)<4 && Math.abs(title.left-prose.left)>80;
        if (columns && old.top>=-20 && rect.top>=-20 && (node===heading || node===content)) {
          const style = getComputedStyle(node);
          const fixed = {height:style.height,marginInlineStart:style.marginInlineStart,
            marginInlineEnd:style.marginInlineEnd,maxInlineSize:'none',boxSizing:'border-box'};
          Object.assign(from,fixed,{width:old.width+'px'});
          Object.assign(to,fixed,{width:rect.width+'px'});
          // Route the prose below the title before centering it. Reverse
          // the route when restoring the original side-by-side layout.
          const turn = entering ? .32 : .68;
          const corner = {...(entering ? from : to),offset:turn};
          if (node===content) {
            const y = Math.max(old.top,rect.top,title.titleBottom+18)-rect.top;
            corner.translate = (entering?dx:0)+'px '+y+'px';
          }
          path.push(corner);
          // Let the title widen first and narrow last so a wrapped line
          // never occupies the same space as the incoming paragraph.
          from.easing = !entering && node===heading ? 'cubic-bezier(.45,0,.68,.35)' : 'cubic-bezier(.32,0,.38,1)';
          corner.easing = entering && node===heading ? ease.layout : 'cubic-bezier(.32,0,.22,1)';
        } else if (node===content && after.has(heading) && before.has(heading)) {
          // A preset may also change type size. In a single column, keep
          // the new heading and its first paragraph together as one unit.
          const start = before.get(heading);
          const end = after.get(heading);
          if (start.top>=-20 && end.top>=-20) from.translate = dx+'px '+(start.top-end.top)+'px';
        }
      }
      path.push(to);
      // Rebuild cached passage offsets after the final line breaks settle.
      const rewrap = path.length===3;
      play(node,path,duration,rewrap?'linear':ease.layout,rewrap ? invalidate : null,delay);
    }

    function reflow(commit, animate = true, changingFocus = false) {
      stopJourney();
      const point = pending || capture();
      const oldLine = line;
      const moving = animate && !motion.matches;
      const before = moving ? visibleBlocks() : null;
      if (moving && !changingFocus) for (const node of viewParts) before.set(node,node.getBoundingClientRect());
      const wasFocused = prefs.focus;
      const interrupted = changingFocus && prepareFocus(!wasFocused,moving);
      blocks.forEach(stopEffect);
      viewParts.forEach(stopEffect);
      commit();
      pending = point;
      dirty = true;
      cancelAnimationFrame(frame);
      paint(changingFocus);
      desktop.refresh();
      syncMarker(false,false);
      cancelAnimationFrame(layoutFrame);
      layoutFrame = requestAnimationFrame(() => {
        if (!pending) return;
        invalidate();
        syncMarker(false,true);
      });
      if (!moving) return;
      const after = visibleBlocks();
      if (changingFocus) moveFocusChrome(prefs.focus,interrupted);
      else for (const node of viewParts) after.set(node,node.getBoundingClientRect());
      for (const [node,rect] of after) {
        const old = before.get(node);
        if (!rect.width || !old?.width) continue;
        if (changingFocus || (prefs.focus && !viewParts.includes(node))) {
          const entering = changingFocus && prefs.focus;
          const delay = entering && !interrupted.size ? 100 : 0;
          const duration = changingFocus ? (entering ? 550 : 610) : delays.layout;
          moveReadingBlock(node,old,rect,before,after,entering,delay,duration,oldLine-line);
          continue;
        }
        if (prefs.focus && node!==float) continue;
        const dx = ar ? old.right - rect.right : old.left - rect.left;
        if (Math.abs(dx)<1 && Math.abs(old.width-rect.width)<1) continue;
        const control = node === switcher || node === float;
        const shift = control ? dx : Math.sign(dx)*Math.min(Math.abs(dx),48);
        play(node,[{translate:shift+'px 0',opacity:control?1:.72},{translate:'0 0',opacity:1}],delays.layout,ease.layout);
      }
    }

    function setPanel(open,animate) {
      if (body.hasAttribute('data-settings-open') === open) return;
      reflow(()=>body.toggleAttribute('data-settings-open',open),animate);
    }


    function setMode(next) {
      mode = next;
      refreshTools();
      body.dataset.readingView = mode;
      if (!segment.style.width || !switcher.querySelector('.is-active[data-reading-view="' + mode + '"]')) selectDepth(mode,false);
      groupLinks();
      estimate();
      observe();
      invalidate();
    }

    // Keep explicit destinations anchored through late fonts and image loads.
    // User input always releases the anchor. History traversals use native restoration.
    let touched = false, cleared = false, unsaved = false;
    function release() { pending = null; }
    function interact(event) {
      // Dismissing a picker can happen before the next frame of live preview.
      // Only release a pending correction when returning to the document.
      if (event.target.closest?.('dialog, [data-case-lightbox]')) return;
      stopJourney();
      const scrolling = event.type === 'wheel' || event.type === 'touchstart' ||
          (event.type === 'keydown' && ['PageDown','PageUp','Home','End','ArrowUp','ArrowDown',' '].includes(event.key));
      if (!scrolling && event.target.closest?.('.reading-settings,.reading-focus,[data-reading-settings],.text-size')) return;
      if (scrolling) {
        cleared = false;
        if (!event.target.closest?.('[data-reading-view]')) {
          modeMemory = null;
          cancelDepth();
        }
      }
      release();
      touched = true;
    }
    function go(point, focus = false) {
      pending = point;
      if (focus) {
        const row = rows.find(r => r.id === point.section);
        const heading = row?.target.querySelector('h2,h1') || row?.target;
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({preventScroll:true});
        }
      }
      invalidate();
    }
    function fromHash() {
      resume?.remove();
      const row = rowFor(location.hash);
      if (row) go({section:row.id,offset:0});
    }
    // A pushState fragment can cause the browser to reapply the CSS anchor
    // offset instead of the actual point we left. Keep that point in memory.
    const visits = new Map();
    let visitId = 0;
    let traversing = false;
    function restoreHistory() {
      stopJourney();
      cancelDepth();
      traversing = true;
      release();
      if (modeFromUrl() !== mode) setMode(modeFromUrl());
      cancelAnimationFrame(historyFrame);
      historyFrame = requestAnimationFrame(() => {
        traversing = false;
        const point = visits.get(history.state?.readerVisit);
        if (point) go(point);
        else if (rowFor(location.hash)) fromHash();
        else invalidate();
      });
    }
    window.addEventListener('hashchange', () => {
      if (traversing && history.state?.readerVisit) return;
      if (mode !== modeFromUrl()) setMode(modeFromUrl());
      fromHash();
    });
    list.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      cancelDepth();
      modeMemory = null;
      closeSheet(false);
      resume?.remove();
      cleared = false;
      touched = true;
      if (location.hash !== a.hash) {
        const from = history.state?.readerVisit ?? ++visitId;
        visits.set(from, position());
        history.replaceState({...history.state, readerVisit:from}, '');
        history.pushState({...history.state, readerVisit:++visitId}, '', urlFor(location.href, a.hash));
        visits.set(visitId,{section:a.hash.slice(1),offset:0});
      }
      travel(rowFor(a.hash));
      track('section_navigated', {section:a.hash.slice(1)});
    });
    // Use the reader's existing frame scheduling for state. This short-lived
    // animation only writes scroll positions after an explicit link activation.
    function stopJourney() {
      if (!journey) return;
      cancelAnimationFrame(journey.frame);
      journey = null;
      schedule();
    }
    function travel(row) {
      stopJourney();
      release();
      if (dirty) measure();
      const from = scrollY;
      const distance = Math.abs(row.start-from);
      const duration = Math.min(740,310 + 145*Math.log1p(distance/Math.max(1,innerHeight)));
      activate(row);
      const finish = () => {
        journey = null;
        go({section:row.id,offset:0},true);
        syncMarker(false,true);
      };
      if (motion.matches || distance < 3) { finish(); return; }
      const trip = journey = {row,destination:row.start,start:performance.now(),finish};
      function step(now) {
        if (trip !== journey) return;
        const k = clamp((now-trip.start)/duration);
        const eased = k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k+2,3)/2;
        scrollTo({top:from+(trip.destination-from)*eased,behavior:'instant'});
        if (k === 1) finish();
        else trip.frame = requestAnimationFrame(step);
      }
      trip.frame = requestAnimationFrame(step);
    }

    // Only the two Mosaic narratives have entirely different IDs. Keep a
    // reversible mapping for many-to-one transitions while the reader is here.
    const equivalents = {
      mosaic: {
        'tldr-overview': ['details-overview'],
        'tldr-challenge': ['details-challenge','details-problem'],
        'tldr-insights': ['details-discovery','details-audit','details-domain-research','details-competition','details-users','details-processes'],
        'tldr-interface': ['details-key-ui','details-iam','details-ia','details-domain-model','details-flows','details-ux','details-design-system'],
        'tldr-validation': ['details-testing','details-handoff'],
        'tldr-outcome': ['details-outcome','details-takeaways']
      },
      hamdan: {solution:['applicant-portal','awards-management','design-system','website'],challenge:['research']},
      ato: {overview:['challenge','why-it-matters'],'final-experience':['design-system-interactions','system-and-performance']}
    };
    function counterpart(point,next) {
      if (point.origin || point.intro) return point;
      const valid = id=>entries.some(r=>r.id===id && (!r.mode || r.mode===next));
      if (modeMemory?.to === point.section && valid(modeMemory.from.section)) return modeMemory.from;
      if (valid(point.section)) return point;
      for (const [brief,details] of Object.entries(equivalents[project] || {})) {
        if (next === 'tldr' && details.includes(point.section)) return {section:brief,offset:0};
        if (next === 'details' && point.section === brief) return {section:details[0],offset:0};
      }
      const index = entries.findIndex(r=>r.id===point.section);
      const nearest = entries.slice(0,index).reverse().find(r=>valid(r.id)) || entries.find(r=>valid(r.id));
      return {section:nearest.id,offset:0};
    }
    function selectDepth(next,animate = true) {
      for (const b of switcher.querySelectorAll('[data-reading-view]')) {
        const selected = b.dataset.readingView === next;
        b.classList.toggle('is-active',selected);
        b.setAttribute('aria-pressed',String(selected));
      }
      slideSegment(animate);
    }
    let depthTimer;
    function cancelDepth() {
      if (!depthIntent) return;
      clearTimeout(depthTimer);
      depthIntent = null;
      blocks.forEach(stopEffect);
      selectDepth(mode);
    }
    function changeMode(next,focus) {
      if (depthIntent === next || (!depthIntent && next===mode)) return;
      cancelDepth();
      if (next===mode) return;
      stopJourney();
      resume?.remove();
      release();
      depthIntent = next;
      selectDepth(next);
      function swap() {
        depthIntent = null;
        const point = capture();
        const target = counterpart(point,next);
        modeMemory = {from:point,to:target.section};
        setMode(next);
        visits.delete(history.state?.readerVisit);
        history.replaceState(history.state,'',urlFor(location.href,target.origin || target.intro ? '' : target.section));
        go(target,focus);
        cancelAnimationFrame(frame);
        paint();
        if (!motion.matches) for (const [node] of visibleBlocks()) {
          play(node,[{opacity:.55,translate:'0 8px'},{opacity:1,translate:'0 0'}],delays.content-130);
        }
        track('reading_mode_changed');
        status.textContent = time.textContent;
      }
      if (motion.matches) { swap(); return; }
      for (const [node] of visibleBlocks()) {
        play(node,[{opacity:1,translate:'0 0'},{opacity:.55,translate:'0 -8px'}],130,ease.exit);
      }
      depthTimer = setTimeout(swap,130);
    }
    document.addEventListener('click', e => {
      const control = e.target.closest('button[data-reading-view], [data-reading-switch]');
      if (control) changeMode(control.dataset.readingView || control.dataset.readingSwitch,!!control.dataset.readingSwitch);
    });
    copy.onclick = async e => {
      e.stopPropagation();
      clearCopy();
      const request = copyRequest;
      const url = urlFor(location.pathname,active.id).href;
      const live = sheet.open ? sheetStatus : status;
      live.textContent = '';
      try {
        await navigator.clipboard.writeText(url);
        if (request !== copyRequest) return;
        notice.textContent = t('Link copied','تم نسخ الرابط');
        copy.classList.add('is-copied');
        track('case_study_shared',{method:'copy_section_link'});
      } catch {
        if (request !== copyRequest) return;
        notice.textContent = t('Copy failed','تعذّر النسخ');
        copy.classList.add('copy-failed');
      }
      live.textContent = notice.textContent;
      copyTimer = setTimeout(clearCopy,1700);
    };

    function persist() {
      clearTimeout(saveTimer);
      if (!unsaved || !current || cleared || document.querySelector('[data-case-lightbox]')) return;
      unsaved = false;
      if (current.progress >= 0.98) save(key,null);
      else if (current.progress >= 0.05) {
        save(key,{version:1,project,mode,lang,...current,updated:Date.now()});
      }
    }
    function validate(point) {
      return point?.version === 1 && point.project === project && ['details','tldr'].includes(point.mode)
        && ['en','ar'].includes(point.lang) && Number.isFinite(point.updated) && point.updated <= Date.now()
        && Number.isFinite(point.offset) && point.offset === clamp(point.offset)
        && Number.isFinite(point.progress) && point.progress === clamp(point.progress)
        && entries.some(r => r.id === point.section && (!r.mode || r.mode === point.mode));
    }
    function clearHistory() {
      touched = false;
      cleared = true;
      unsaved = false;
      clearTimeout(saveTimer);
      resume?.remove();
      const success = save(key,null);
      status.textContent = success ? t('Reading position cleared','مُسح موضع القراءة') : t('Storage unavailable','التخزين غير متاح');
      return status.textContent;
    }
    function offerResume() {
      const point = read(key);
      if (!validate(point) || point.progress < .05 || point.progress >= .98) return;
      if (new URLSearchParams(location.search).has('view') && point.mode !== mode) return;
      resume = el('aside','reading-resume');
      const title = t('Continue where you left off?', 'هل ترغب بمتابعة القراءة؟');
      resume.setAttribute('aria-label',title);
      const info = el('div');
      info.append(el('strong','',title),el('span','',entries.find(r => r.id === point.section).title + ' · ' +
        (point.mode === 'tldr' ? t('TL;DR','المختصر') : t('Details','التفاصيل')) + ' · ' + percent.format(point.progress)));
      const proceed = button('',t('Continue reading','متابعة القراءة'));
      const reset = button('',t('Start over','البدء من جديد'));
      resume.append(info,proceed,reset);
      time.after(resume);
      proceed.onclick = () => {
        resume.remove();
        if (mode !== point.mode) setMode(point.mode);
        history.replaceState(history.state,'',urlFor(location.href,''));
        go(point,true);
        track('reading_resumed');
      };
      reset.onclick = () => {
        clearHistory();
        hero.querySelector('h1').tabIndex = -1;
        hero.querySelector('h1').focus({preventScroll:true});
        scrollTo({top:0,behavior:'instant'});
      };
    }
    for (const link of languageLinks) {
      const target = link.href;
      link.addEventListener('click', e => {
        if (!current) return;
        const u = urlFor(target,scrollY >= Math.max(1, rows[0].start) ? current.section : '');
        link.href = u;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || e.defaultPrevented) return;
        save(transferKey, {version:1, project, mode, lang, ...current, updated:Date.now(), path:u.pathname+u.search+u.hash},'sessionStorage');
      });
    }
    function restore() {
      const transfer = read(transferKey,'sessionStorage');
      save(transferKey,null,'sessionStorage');
      if (isBack) return;
      if (validate(transfer) && Date.now()-transfer.updated < 30000 && transfer.path === location.pathname+location.search+location.hash) {
        if (transfer.progress > 0 && location.hash) go(transfer);
      } else if (location.hash) fromHash();
      else offerResume();
    }

    const focusLabel = t('Focus mode','وضع التركيز');
    const focusPath = 'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4M9 12h6';
    const focusButtons = [button('reading-icon reading-focus',focusLabel, focusPath),button('mp-control reading-focus',focusLabel, focusPath)];
    const desktopSettings = button('reading-icon reading-settings', setting.getAttribute('aria-label'));
    desktopSettings.textContent = 'Aa';
    desktopSettings.setAttribute('aria-label', setting.getAttribute('aria-label'));
    desktopSettings.title = setting.getAttribute('aria-label');
    desktopSettings.setAttribute('aria-haspopup','dialog');
    desktopSettings.setAttribute('aria-expanded','false');
    bar.querySelector('.case-study-reading-mode').append(focusButtons[0],desktopSettings);
    setting.before(focusButtons[1]);
    setting.textContent = 'Aa';
    const back = tools.querySelector('.mp-back');
    back.setAttribute('aria-label',back.textContent.trim());
    back.replaceChildren(back.querySelector('svg'));
    // Keep one set of buttons and one depth switch. Only their hosts change.
    const float = el('div','reading-float');
    float.role = 'group';
    float.setAttribute('aria-label',tools.getAttribute('aria-label'));
    main.before(float);
    viewParts.push(float);
    const mobileActions = setting.parentElement;
    const mobileInner = back.parentElement;
    let settingsPanel, idle;

    function placeControls() {
      const focused = prefs.focus;
      const phone = compact.matches;
      const selected = document.activeElement;
      const keyboard = selected.matches(':focus-visible');
      const host = focused ? float : bar;
      // Move the segmented control intact. Park the desktop actions in the
      // hidden bar when the compact shell supplies the corresponding controls.
      const mobileTools = focused && phone;
      if (mobileTools !== switcher.contains(toc)) {
        if (mobileTools) {
          bar.append(focusButtons[0],desktopSettings);
          switcher.append(focusButtons[1],setting,toc,back);
        } else {
          mobileInner.prepend(back);
          mobileActions.append(toc,focusButtons[1],setting);
          switcher.append(focusButtons[0],desktopSettings);
        }
      }
      if (switcher.parentElement !== host) host.append(switcher);
      if (keyboard && focusButtons.includes(selected)) focusButtons[Number(phone)].focus({preventScroll:true});
      if (focused && !idle) startTools();
      if (!focused && idle) idle.stop();
    }

    function refreshTools() {
      idle?.restart();
    }

    function startTools() {
      const events = new AbortController();
      const listen = (target,type,fn) => target.addEventListener(type,fn,{
        capture:true,passive:true,signal:events.signal
      });
      const idleMs = 3000;
      const readyAt = performance.now() + (motion.matches ? 0 : revealDelay + revealDuration);
      let timer, deadline, over = false, pressed = false, hidden = false;
      let x, y, touch;
      const protectedUI = () => over || pressed || float.matches(':has(:focus-visible)') ||
        sheet.open || settingsPanel?.open;
      function cancel() {
        clearTimeout(timer);
        timer = null;
      }
      function hide() {
        cancel();
        if (hidden || protectedUI()) return;
        hidden = true;
        float.setAttribute('data-idle','');
      }
      function expire() {
        const wait = deadline - performance.now();
        if (wait > 0) timer = setTimeout(expire,wait);
        else hide();
      }
      // Motion updates the deadline. There is never a queue of mouse timers.
      function restart() {
        if (hidden) {
          hidden = false;
          float.removeAttribute('data-idle');
        }
        deadline = Math.max(readyAt,performance.now()) + idleMs;
        if (!timer && !over && !pressed) timer = setTimeout(expire,deadline-performance.now());
      }
      function onMove(event) {
        if (event.pointerType === 'touch' || event.buttons) return;
        if (Math.abs(event.clientX-x) < 4 && Math.abs(event.clientY-y) < 4) return;
        x = event.clientX;
        y = event.clientY;
        restart();
      }
      listen(window,'pointermove',onMove);
      listen(float,'pointerenter',event=>{
        if (event.target !== float || event.pointerType === 'touch') return;
        over = true;
        cancel();
      });
      listen(float,'pointerleave',event=>{
        if (event.target !== float || event.pointerType === 'touch') return;
        over = false;
        restart();
      });
      listen(float,'pointerdown',()=>{ pressed = true; cancel(); });
      const release = () => {
        if (!pressed) return;
        pressed = false;
        restart();
      };
      listen(window,'pointerup',release);
      listen(window,'pointercancel',release);
      listen(window,'keydown',event=>{ if (event.key === 'Tab') restart(); });
      listen(float,'focusin',restart);
      listen(float,'focusout',restart);

      // Only a short, single, passive tap in the article is a reveal gesture.
      const interactive = 'a,button,summary,input,select,textarea,label,video,audio,img,iframe,[tabindex]:not([tabindex="-1"]),[contenteditable],[role="button"],[data-case-carousel],[data-mosaic-audit-carousel]';
      listen(main,'touchstart',event=>{
        touch = null;
        if (event.touches.length !== 1 || event.target.closest(interactive) || !getSelection()?.isCollapsed) return;
        const point = event.touches[0];
        touch = {x:point.clientX,y:point.clientY,time:event.timeStamp};
      });
      listen(main,'touchmove',event=>{
        if (!touch) return;
        const point = event.touches[0];
        if (event.touches.length !== 1 || !getSelection()?.isCollapsed) { touch = null; return; }
        if (Math.abs(point.clientY-touch.y) > 8) {
          touch = null;
          hide();
        } else if (Math.abs(point.clientX-touch.x) > 8) touch = null;
      });
      listen(main,'touchcancel',()=>{ touch = null; });
      listen(main,'touchend',event=>{
        if (touch && !event.touches.length && event.timeStamp-touch.time < 400 && getSelection()?.isCollapsed) restart();
        touch = null;
      });
      idle = {
        restart,
        stop() {
          cancel();
          events.abort();
          stopEffect(float);
          float.removeAttribute('data-idle');
          idle = null;
        }
      };
      restart();
    }

    const leading = ar ? [1.6,1.75,1.9,2,2.15] : [1.45,1.55,1.72,1.85,1.95];
    const gaps = [.6,.85,1.15,1.45,1.75];
    const widths = ar ? [30,35,40,44,48] : [48,58,67,74,82];
    const probe = article.querySelector('.case-study-section__content p');
    let fontPixels;
    const valueText = key => {
      switch (key) {
        case 'size': return Number(fontPixels.toFixed(2)) + 'px';
        case 'leading': return String(leading[prefs.leading]);
        case 'gap': return Number((gaps[prefs.gap]*fontPixels).toFixed(2)) + 'px';
        case 'width': return widths[prefs.width]+(ar?'rem':'ch');
      }
    };
    const controls = names.slice(0,4).map((key,i) => ({
      source:document.querySelector('aside.app-aside .theme input'), key,
      label:t(['Font size','Line height','Paragraph spacing','Reading width'],['حجم الخط','ارتفاع السطر','تباعد الفقرات','عرض النص'])[i],
      read:()=>String(prefs[key]),
      describe:()=>valueText(key),
      apply:value=>update({[key]:Number(value)})
    }));
    function preset() {
      return Object.keys(presets).find(id=>presets[id].every((v,i)=>prefs[names[i]]===v)) || 'custom';
    }
    const manualKeys = names.slice(0,4);
    const manualValues = config => Object.fromEntries(manualKeys.map(key=>[key,config[key]]));
    let selectedPreset = stored?.preset === 'custom' ? 'custom' : prefs.focus ? 'deep' : preset();
    let custom = manualKeys.every(k=>validStep(stored?.custom?.[k])) ? manualValues(stored.custom) :
      selectedPreset === 'custom' ? manualValues(prefs) : null;
    const presetValues = id => Object.fromEntries(names.map((key,i)=>[key,presets[id][i]]));
    function selectPreset(id) {
      if (id === 'custom') {
        // Only typography and measure belong to Custom. Leaving Deep Focus
        // restores normal navigation without losing those four choices.
        update({...(custom || manualValues(prefs)), focus:false},id);
        return;
      }
      update(presetValues(id),id);
    }
    function syncValues() {
      fontPixels = parseFloat(getComputedStyle(probe).fontSize);
      window.dispatchEvent(new Event('reading:preferences'));
    }
    function applyPreferences() {
      const index = prefs.size;
      const old = [...body.classList].find(c=>c.startsWith('text-size--'));
      const next = 'text-size--0' + index;
      if (old !== next) {
        if (old) body.classList.remove(old);
        body.classList.add(next);
        body.dataset.caseTextSize = ['extra-small','small','default','large','extra-large'][index];
      }
      article.dataset.caseLineHeight = prefs.leading;
      article.style.setProperty('--case-reading-leading', leading[prefs.leading]);
      article.style.setProperty('--reading-gap', gaps[prefs.gap]+'em');
      article.style.setProperty('--reading-measure', widths[prefs.width]+(ar?'rem':'ch'));
      body.toggleAttribute('data-reading-focus',prefs.focus);
      root.toggleAttribute('data-reading-focus',prefs.focus);
      body.toggleAttribute('data-reading-reduced',motion.matches);
      root.toggleAttribute('data-reading-reduced',motion.matches);
      for (const b of focusButtons) {
        b.querySelector('path').setAttribute('d',prefs.focus ? 'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5' : focusPath);
        b.setAttribute('aria-pressed',String(prefs.focus));
        const label = prefs.focus ? t('Exit focus mode','إنهاء وضع التركيز') : focusLabel;
        b.setAttribute('aria-label',label);
        b.title = label;
      }
      placeControls();
      syncValues();
    }
    function update(values, id) {
      const before = prefs.focus;
      const manual = id === 'custom' || (!id && !('focus' in values));
      const changed = Object.entries(values).some(([key,value])=>prefs[key]!==value);
      const commit = ()=>{
        Object.assign(prefs, values);
        if (id) selectedPreset = id;
        else if (manual || selectedPreset === 'custom') selectedPreset = 'custom';
        else selectedPreset = prefs.focus ? 'deep' : preset();
        if (manual) custom = manualValues(prefs);
        applyPreferences();
      };
      if (changed) reflow(commit,'focus' in values || Object.keys(values).length > 1,'focus' in values && values.focus!==before);
      else commit();
      save('portfolio.reading.v2',{...prefs,preset:selectedPreset,custom});
      if (!before && prefs.focus) track('focus_mode_enabled');
      track('reading_settings_changed',{preset:selectedPreset});
    }
    focusButtons.forEach(b=>b.onclick=()=>update({focus:!prefs.focus}));
    motion.addEventListener('change', () => {
      if (motion.matches) {
        clearFocusMotion();
        finishEffects();
        if (journey) { const finish = journey.finish; stopJourney(); finish(); }
      }
      applyPreferences();
    });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || e.defaultPrevented || !prefs.focus || document.querySelector('dialog[open],[data-case-lightbox],:popover-open')) return;
      update({focus:false});
      focusButtons[Number(compact.matches)].focus({preventScroll:true});
    });
    function setupPanel(panel, sliders, dismiss) {
      const header = el('div','reading-panel-header');
      const done = button('reading-icon',t('Close settings','إغلاق الإعدادات'),closePath);
      done.onclick = dismiss;
      header.append(el('h2','',setting.getAttribute('aria-label')),done);
      const content = el('div','reading-options');
      const choices = el('fieldset','reading-presets');
      choices.setAttribute('aria-label',t('Reading presets','أنماط القراءة'));
      const list = el('div','reading-preset-list');
      const descriptions = [
        ['default',4,t('Default','افتراضي'),t('The original reading experience.','إعدادات القراءة الأساسية.')],
        ['comfortable',3,t('Comfortable','مريح'),t('Larger text with more breathing room.','نص أكبر ومسافات أوسع للقراءة.')],
        ['compact',6,t('Compact','مكثّف'),t('More content in less space.','محتوى أكثر ضمن مساحة أقل.')],
        ['deep',4,t('Deep Focus','تركيز عميق'),t('A distraction-free reading experience.','قراءة هادئة دون مشتتات.')],
        ['custom',3,t('Custom','مخصّص'),t('Adjust the reading experience to your preferences.','اضبط تجربة القراءة بما يناسبك.')]
      ];
      const radios = descriptions.map(([id,lines,name,description])=>{
        const card = el('label','reading-preset');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'reading-preset';
        radio.value = id;
        radio.setAttribute('aria-labelledby','preset-'+id);
        radio.setAttribute('aria-describedby','preset-'+id+'-description');
        if (id === 'custom') radio.setAttribute('aria-controls','reading-adjustments');
        radio.onchange = ()=>selectPreset(id);
        // Some touch browsers skip :active on the transparent radio.
        radio.onpointerdown = event=>{
          if (event.pointerType === 'touch') card.setAttribute('data-pressed','');
        };
        radio.onpointerup = radio.onpointercancel = ()=>card.removeAttribute('data-pressed');
        const preview = el('span','reading-preview');
        preview.setAttribute('aria-hidden','true');
        const sample = el('span','reading-sample');
        for (let n=0;n<lines;n++) sample.append(el('i'));
        if (id==='deep') preview.append(el('span','preview-nav'),el('span','preview-tools'));
        preview.append(sample);
        const copy = el('span','preset-copy');
        const title = el('strong','',name);
        const detail = el('span','',description);
        title.id = 'preset-'+id;
        detail.id = title.id+'-description';
        copy.append(title,detail);
        const indicator = el('span','preset-check');
        indicator.setAttribute('aria-hidden','true');
        indicator.append(check.cloneNode(true));
        card.append(radio,preview,copy,indicator);
        list.append(card);
        return radio;
      });
      choices.append(list);
      const adjustments = el('div','reading-custom');
      adjustments.id = 'reading-adjustments';
      const inner = el('div','reading-custom-inner');
      adjustments.append(inner);
      function section(title) {
        const group = el('section','reading-option-group');
        group.append(el('h3','',title));
        inner.append(group);
        return group;
      }
      const typography = section(t('Typography','الخط والتباعد'));
      const layout = section(t('Layout','التخطيط'));
      sliders.forEach(({rail},i)=>(i===3?layout:typography).append(rail));
      content.append(choices,adjustments);
      const footer = el('div','reading-panel-footer');
      const reset = button('',t('Reset to defaults','استعادة الإعدادات الافتراضية'));
      reset.prepend(button('','','M3 4v6h6M3 10a9 9 0 1 1 2 8').firstChild);
      reset.onclick = ()=>{
        selectPreset('default');
        content.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});
      };
      footer.append(reset);
      panel.append(header,content,footer);
      settingsPanel = panel;
      panel.addEventListener('close',()=>list.querySelector('[data-play]')?.removeAttribute('data-play'));
      const customCard = list.lastElementChild;
      function revealCustom() {
        if (adjustments.inert || !panel.open || adjustments.contains(document.activeElement)) return;
        const top = customCard.offsetTop - 12;
        if (content.scrollHeight > content.clientHeight) {
          content.scrollTo({top:Math.max(0,top),behavior:motion.matches?'instant':'smooth'});
        }
      }
      adjustments.addEventListener('transitionend',event=>{
        if (event.target===adjustments && event.propertyName==='grid-template-rows') revealCustom();
      });
      let last;
      return () => {
        const id = selectedPreset;
        if (last===id) return;
        const animate = last && panel.open;
        last = id;
        for (const input of radios) {
          input.checked = input.value===id;
          input.parentElement.toggleAttribute('data-play',Boolean(animate && input.checked));
        }
        const expanded = id==='custom';
        if (!expanded && adjustments.contains(document.activeElement)) {
          list.querySelector(':checked').focus({preventScroll:true});
        }
        adjustments.inert = !expanded;
        adjustments.toggleAttribute('data-expanded',expanded);
        if (expanded && animate && motion.matches) revealCustom();
      };
    }

    // No tracker is installed here. The host must grant consent before any event.
    function allowed() {
      return location.origin === 'https://galalhelany.com' && window.portfolioConsent?.analytics === true &&
        typeof window.gtag === 'function' && !navigator.webdriver && !navigator.globalPrivacyControl &&
        navigator.doNotTrack !== '1' && !new URLSearchParams(location.search).has('test');
    }
    function track(name, data = {}) {
      if (!allowed()) return;
      const signature = JSON.stringify([mode, name, data]);
      if (previous.has(signature)) return;
      previous.add(signature);
      window.gtag('event',name,{article:project,language:lang,reading_mode:mode,...data});
    }
    const sessions = {};
    function recordProgress(p) {
      if (!touched || document.hidden || !allowed()) return;
      const session = sessions[mode] ||= {time:0,intervals:new Set()};
      const now = performance.now();
      if (session.last && Math.abs(session.last.p - p) > .0001) {
        const delta = now - session.last.time;
        if (delta < 15000) session.time += delta;
        session.intervals.add(Math.floor(p*10));
      }
      session.last = {p,time:now};
      if (session.time < 3000) return;
      track('reading_started');
      for (const milestone of [25,50,75,100]) {
        if (p*100 >= milestone) track('reading_progress',{milestone});
      }
      if (p===1 && session.intervals.size >= 6 && session.time >= Math.max(15000,minutes*12000)) track('reading_completed');
    }
    function scroll() {
      schedule();
      // Scrolling can start without a touch event (including assistive
      // scrolling). Don't restore an old passage on the next height change.
      if (compact.matches && !prefs.focus && pending && !dirty && !journey &&
          Math.abs(scrollY-lastY)>2 && !document.querySelector('dialog:modal')) release();
      if (!touched || body.classList.contains('case-study-lightbox-open')) return;
      if (cleared || journey || document.querySelector('dialog:modal')) return;
      unsaved = true;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(persist,750);
    }
    function viewport() {
      if (width !== innerWidth) {
        clearFocusMotion();
        stopJourney();
        if (current && !pending) pending = capture();
        syncValues();
        groups.forEach(g=>{
          if (effects.has(g.body)) { stopEffect(g.body); stopEffect(g.links); g.box.open = g.expanded; }
        });
        requestAnimationFrame(()=>syncMarker(false,true));
      }
      invalidate();
    }
    function start() {
      if (prefs.focus && !idle) startTools();
      window.addEventListener('scroll',scroll,{passive:true});
      window.addEventListener('resize',viewport,{passive:true});
      observe();
      invalidate();
    }
    function stop() {
      clearFocusMotion();
      persist();
      idle?.stop();
      stopJourney();
      cancelDepth();
      clearCopy();
      finishEffects();
      cancelAnimationFrame(layoutFrame);
      cancelAnimationFrame(markerFrame);
      resize.disconnect();
      window.removeEventListener('scroll',scroll);
      window.removeEventListener('resize',viewport);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(historyFrame);
      frame = 0;
    }
    for (const type of ['wheel','touchstart','pointerdown','keydown']) window.addEventListener(type,interact,{capture:true,passive:true});
    article.addEventListener('toggle',e=>{
      if (e.target.matches('details')) { byMode.clear(); invalidate(); }
    },true);
    article.addEventListener('load',invalidate,true);
    document.fonts?.addEventListener('loadingdone',invalidate);
    document.addEventListener('visibilitychange',()=>{
      if (document.hidden) {
        persist();
        if (sessions[mode]) sessions[mode].last = null;
      }
    });
    window.addEventListener('pagehide',stop);
    window.addEventListener('pageshow', e=>{
      if (e.persisted) { release(); start(); }
      else if (pending) requestAnimationFrame(invalidate);
    });
    moveContents();
    applyPreferences();
    setMode(modeFromUrl());
    restore();
    start();
    article.reader = {controls, desktopSettings, setupPanel, setPanel, refreshTools, restoreHistory, track, invalidate};
    return article.reader;
  };
})();
