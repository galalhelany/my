// The localized HTML supplies the header and links. One observer controls its two states.
(() => {
  const root = document.documentElement;
  const region = document.querySelector('.mp-header-region');
  const boundary = document.querySelector('.mp-header-boundary');
  const expanded = region.querySelector('[data-header-expanded]');
  const compactActions = region.querySelector('[data-header-compact]');
  const heroActions = region.querySelector('.mp-hero-actions');
  const theme = region.querySelector('.mp-theme-toggle');
  const palette = document.querySelector('.app-aside .option.theme input');
  const locale = region.querySelector('.mp-language');
  const localePath = locale.getAttribute('href');
  const brand = region.querySelector('.mp-brand');
  const skip = region.querySelector('.mp-skip');
  const disclosures = region.querySelectorAll('.mp-details');
  const reader = document.querySelector('[data-reader]')?.reader;
  const readingSettings = document.querySelector('[data-reading-settings]');
  const mobile = matchMedia('(max-width: 1020px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let workExpanded = false;
  let themePicker;
  let readingPicker;

  function setCompact(compact, animate = true) {
    compact = compact && !workExpanded && !reader;
    if (!animate) expanded.parentElement.removeAttribute('data-header-motion');
    if (expanded.inert === compact) return;
    const outgoing = compact ? expanded : compactActions;
    if (outgoing.contains(document.activeElement) || (compact && heroActions?.contains(document.activeElement))) {
      brand.focus({ preventScroll: true });
    }
    if (animate) expanded.parentElement.setAttribute('data-header-motion', '');
    expanded.inert = compact;
    compactActions.inert = !compact;
    heroActions?.toggleAttribute('inert', compact);
    if (mobile.matches) measureHeader();
  }

  function syncLocale() {
    if (reader) return;
    locale.setAttribute('href', localePath + location.search + location.hash);
  }

  function syncPreferences() {
    themePicker?.sync();
    syncLocale();
    readingPicker?.sync();
  }

  function syncRoute() {
    if (!mobile.matches) return;
    syncPreferences();
    if (root.dataset.mobilePage === 'home') {
      skip.setAttribute('href', root.hasAttribute('data-mobile-active') ? '#mobile-main' : '#portfolio-content');
      const keepExpanded = root.hasAttribute('data-mobile-active') && root.dataset.mobileScreen === 'work';
      if (workExpanded !== keepExpanded) {
        workExpanded = keepExpanded;
        setCompact(boundary.getBoundingClientRect().bottom <= 0, false);
      }
    }
  }

  function createReadingLabels(dialog) {
    let active;
    let hideTimer;

    function clear() {
      clearTimeout(hideTimer);
      active?.removeAttribute('data-label-state');
      active = undefined;
    }

    return {
      clear,
      show(caption) {
        if (!dialog.hasAttribute('data-visible')) return;
        if (active !== caption) clear();
        clearTimeout(hideTimer);
        active = caption;
        caption.dataset.labelState = 'visible';
      },
      release(caption) {
        if (active !== caption) return;
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => { caption.dataset.labelState = 'fading'; }, 800);
      }
    };
  }

  let lastSliderTick = -Infinity;

  function tickSlider(event, dialog) {
    if (!event.isTrusted || !mobile.matches || !dialog.hasAttribute('data-visible') || typeof navigator.vibrate !== 'function') return;
    const now = performance.now();
    if (now - lastSliderTick < 60) return;
    lastSliderTick = now;
    try {
      navigator.vibrate(10);
    } catch {
      // Vibration may be blocked by the browser or device settings.
    }
  }

  function createPickerSlider(dialog, { source, label, read, apply, describe, key }, activeDrags, labels) {
    // Both pickers share the real theme track, ticks and 48px icon thumb.
    const rail = document.createElement('div');
    rail.className = 'app-aside';
    if (labels) rail.classList.add('reading-rail');
    const option = source.closest('.option').cloneNode(true);
    option.removeAttribute('tabindex');
    option.removeAttribute('aria-label');
    option.removeAttribute('aria-expanded');
    option.querySelector('.dots').setAttribute('aria-hidden', 'true');
    const icon = option.querySelector('svg');
    icon.setAttribute('aria-hidden', 'true');
    const slider = option.querySelector('input');
    if (labels) {
      slider.min = '0';
      slider.max = '4';
      slider.id = 'reading-' + key;
      const paths = ['M5 18l6-13h2l6 13M7 14h10','M5 4v16m-3-3 3 3 3-3M2 7l3-3 3 3m4-3h9m-9 8h9m-9 8h9','M4 5h16M4 9h10M4 15h16M4 19h10','M3 4v16m18-16v16M6 12h12m-3-3 3 3-3 3M9 9l-3 3 3 3'];
      icon.setAttribute('viewBox','0 0 24 24');
      icon.innerHTML = '<path d="' + paths[['size','leading','gap','width'].indexOf(key)] + '" style="fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"/>';
    }
    if (!labels) slider.removeAttribute('id');
    slider.setAttribute('aria-label', label);
    slider.setAttribute('aria-orientation', labels ? 'horizontal' : 'vertical');
    rail.append(option);
    dialog.append(rail);

    let caption;
    if (labels) {
      const title = document.createElement('label');
      title.htmlFor = slider.id;
      title.textContent = label;
      caption = document.createElement('bdi');
      caption.dir = 'ltr';
      caption.className = 'mp-reading-slider-label';
      caption.setAttribute('aria-hidden','true');
      rail.prepend(title, caption);
      const rangeKeys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End']);
      slider.addEventListener('keydown', event => {
        if (rangeKeys.has(event.key)) labels.show(caption);
      });
      slider.addEventListener('keyup', event => {
        if (rangeKeys.has(event.key) && dragging === undefined) labels.release(caption);
      });
      slider.addEventListener('blur', () => {
        if (dragging === undefined) labels.release(caption);
      });
    }

    const dots = option.querySelectorAll('.dot');
    const min = Number(slider.min);
    const max = Number(slider.max);
    let dragging;

    function sync() {
      slider.value = read();
      if (describe) {
        const current = dots[slider.valueAsNumber * ((dots.length - 1) / max)];
        if (current && !current.hasAttribute('data-current')) {
          option.querySelector('[data-current]')?.removeAttribute('data-current');
          current.setAttribute('data-current','');
        }
        caption.textContent = describe();
        slider.setAttribute('aria-valuetext',caption.textContent);
      }
      option.style.setProperty('--mp-theme-position', (slider.valueAsNumber - min) / (max - min));
    }

    function preview(event) {
      const previous = read();
      if (slider.value === previous) return;
      apply(slider.value);
      sync();
      if (slider.value !== previous) tickSlider(event, dialog);
    }

    function previewAt(event) {
      const center = dot => {
        const { top, height } = dot.getBoundingClientRect();
        return top + height / 2;
      };
      const bottom = center(dots[0]);
      const top = center(dots[dots.length - 1]);
      slider.valueAsNumber = Math.round(min + (max - min) * (bottom - event.clientY) / (bottom - top));
      preview(event);
    }

    slider.addEventListener('input', preview);
    if (labels) {
      // Keep native range dragging, keyboard steps and RTL mirroring.
      slider.addEventListener('pointerdown', event => {
        if (event.button || !event.isPrimary) return;
        dragging = event.pointerId;
        slider.setPointerCapture(dragging);
        activeDrags.add(dragging);
        labels.show(caption);
      });
      slider.addEventListener('lostpointercapture', event => {
        activeDrags.delete(event.pointerId);
        if (dragging === event.pointerId) {
          dragging = undefined;
          labels.release(caption);
        }
      });
      return {rail, slider, sync};
    }
    slider.addEventListener('pointerdown', event => {
      if ((!event.isPrimary && dialog.id === 'mp-theme-picker') || event.button !== 0 || dragging !== undefined) return;
      event.preventDefault();
      dragging = event.pointerId;
      activeDrags.add(dragging);
      labels?.show(caption);
      slider.setPointerCapture(dragging);
      slider.focus({ preventScroll: true });
      previewAt(event);
    });
    slider.addEventListener('pointermove', event => {
      if (event.pointerId === dragging) previewAt(event);
    });
    slider.addEventListener('pointerup', event => {
      if (event.pointerId === dragging) previewAt(event);
    });
    slider.addEventListener('lostpointercapture', event => {
      activeDrags.delete(event.pointerId);
      if (event.pointerId === dragging) {
        dragging = undefined;
        labels?.release(caption);
      }
    });
    return { slider, sync };
  }

  function createPicker(trigger, controls, reading = false) {
    const dialog = document.createElement('dialog');
    dialog.className = reading ? 'reading-settings-panel' : 'mp-theme-picker mp-picker-surface';
    dialog.id = reading ? 'mp-reading-settings' : 'mp-theme-picker';
    dialog.setAttribute('aria-label', trigger.getAttribute('aria-label'));

    const activeDrags = new Set();
    const labels = reading ? createReadingLabels(dialog) : null;
    if (reading) reader.desktopSettings.setAttribute('aria-controls',dialog.id);
    const sliders = controls.map(control => createPickerSlider(dialog, control, activeDrags, labels));
    document.body.append(dialog);
    trigger.setAttribute('aria-controls', dialog.id);
    let backdropPress;
    let closeTimer;
    let opener = trigger;
    const syncPanel = reading ? reader.setupPanel(dialog, sliders, () => close()) : null;

    function sync() {
      for (const entry of sliders) entry.sync();
      syncPanel?.();
    }

    function close(animate = true, restore = true) {
      if (!dialog.open) return;
      clearTimeout(closeTimer);
      const side = reading && !dialog.matches(':modal');
      dialog.removeAttribute('data-visible');
      opener.setAttribute('aria-expanded','false');
      labels?.clear();
      if (side) {
        dialog.inert = true;
        reader.setPanel(false,animate);
      }
      const finish = () => {
        dialog.close();
        if (reading) reader.refreshTools();
        dialog.inert = false;
        if (!restore) return;
        if (reading) {
          (mobile.matches ? trigger : reader.desktopSettings).focus({preventScroll:true});
        } else if (mobile.matches) {
          (trigger === theme && expanded.inert ? brand : trigger).focus({preventScroll:true});
        }
      };
      if (animate && !reducedMotion.matches) {
        const duration = side ? parseFloat(getComputedStyle(dialog).getPropertyValue('--motion-layout')) : 270;
        closeTimer = setTimeout(finish,duration);
      } else finish();
    }
    function open(source = trigger, animate = true) {
      if (dialog.hasAttribute('data-visible')) {
        if (reading) close();
        return;
      }
      clearTimeout(closeTimer);
      sync();
      opener = source;
      opener.setAttribute('aria-controls',dialog.id);
      const side = reading && !mobile.matches;
      dialog.inert = false;
      if (!dialog.open) {
        if (side) dialog.show();
        else dialog.showModal();
        dialog.getBoundingClientRect();
      }
      if (side) reader.setPanel(true,animate);
      if (reading) reader.refreshTools();
      dialog.setAttribute('data-visible','');
      opener.setAttribute('aria-expanded','true');
      if (reading) dialog.querySelector('.reading-options').scrollTop = 0;
      const selected = dialog.querySelector('input[type=radio]:checked') || dialog.querySelector('.reading-panel-header button');
      (selected || sliders[0].slider).focus({preventScroll:true});
      if (reading && selected?.matches('input')) {
        const scroller = dialog.querySelector('.reading-options');
        const card = selected.closest('label');
        if (card.offsetTop + card.offsetHeight > scroller.clientHeight) {
          scroller.scrollTop = card.offsetTop - 12;
        }
      }
      dialog.scrollTop = 0;
    }
    function adapt() {
      if (!dialog.open) return;
      const visible = dialog.hasAttribute('data-visible');
      const focus = document.activeElement;
      const pos = dialog.querySelector('.reading-options').scrollTop;
      close(false,false);
      if (visible) {
        open(mobile.matches ? trigger : reader.desktopSettings,false);
        dialog.querySelector('.reading-options').scrollTop = pos;
        if (dialog.contains(focus)) focus.focus({preventScroll:true});
      }
    }
    if (reading) document.addEventListener('keydown',event=>{
      if (event.key !== 'Escape' || !dialog.open || dialog.matches(':modal') ||
          document.querySelector('dialog:modal,[data-case-lightbox]')) return;
      event.preventDefault();
      close();
    },true);

    const onBackdrop = event => {
      if (event.target !== dialog) return false;
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
    };
    dialog.addEventListener('pointerdown', event => { backdropPress = activeDrags.size === 0 && onBackdrop(event); });
    dialog.addEventListener('click', event => {
      if (backdropPress && onBackdrop(event)) close();
      backdropPress = false;
    });
    dialog.addEventListener('keydown', event => { event.stopPropagation(); });
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      close();
    });
    return {sync,close,open,adapt};
  }

  theme.addEventListener('click', () => {
    themePicker ??= createPicker(theme, [{
      source: palette,
      label: theme.getAttribute('aria-label'),
      read: () => root.dataset.mobileTheme,
      apply: value => window.dispatchEvent(new CustomEvent('mobile-portfolio-theme', { detail: value }))
    }]);
    themePicker.open();
  });
  if (palette && !palette.hasAttribute('aria-label')) {
    palette.setAttribute('aria-label', theme.dataset.desktopLabel);
  }

  region.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link === locale) syncLocale();
  });
  locale.addEventListener('focus', syncLocale);
  locale.addEventListener('pointerdown', syncLocale);

  if (reader) {
    const openReading = event => {
      readingPicker ??= createPicker(readingSettings, reader.controls, true);
      readingPicker.open(event.currentTarget);
    };
    readingSettings.addEventListener('click', openReading);
    reader.desktopSettings.addEventListener('click', openReading);
    window.addEventListener('reading:preferences', () => readingPicker?.sync());
  }

  document.addEventListener('pointerdown', event => {
    if (!mobile.matches) return;
    for (const disclosure of disclosures) {
      if (disclosure.open && !disclosure.contains(event.target)) disclosure.open = false;
    }
  });

  document.addEventListener('keydown', event => {
    if (!mobile.matches || event.key !== 'Escape' || document.querySelector('[data-case-lightbox]')) return;
    const disclosure = region.querySelector('.mp-details[open]');
    if (disclosure) {
      disclosure.open = false;
      disclosure.querySelector('summary').focus();
    }
    const menu = region.querySelector('[data-portfolio-menu][aria-expanded="true"]');
    if (menu) {
      menu.click();
      menu.focus();
    }
  });

  const headerObserver = new IntersectionObserver(([entry]) => {
    if (entry.boundingClientRect.bottom <= 0) setCompact(true);
    else if (entry.intersectionRatio === 1) setCompact(false);
  }, { threshold: [0, 1] });
  const preferences = new MutationObserver(syncPreferences);
  const headerBox = region.querySelector('.mp-header');
  const toolbar = region.querySelector('.mp-tools');

  function measureHeader() {
    root.style.setProperty('--mp-header-height', headerBox.offsetHeight + 'px');
    if (toolbar?.offsetHeight) root.style.setProperty('--mp-tools-height', toolbar.offsetHeight + 'px');
  }

  const headerSize = new ResizeObserver(measureHeader);

  function syncViewport() {
    theme.disabled = !mobile.matches;
    if (reader) {
      readingSettings.disabled = !mobile.matches;
      readingPicker?.adapt();
      root.toggleAttribute('data-reading-settings-ready', mobile.matches);
    }
    root.toggleAttribute('data-portfolio-header-ready', mobile.matches);
    if (!mobile.matches) {
      themePicker?.close(false);
      headerObserver.disconnect();
      headerSize.disconnect();
      root.style.removeProperty('--mp-header-height');
      root.style.removeProperty('--mp-tools-height');
      preferences.disconnect();
      return;
    }

    syncRoute();
    setCompact(boundary.getBoundingClientRect().bottom <= 0, false);
    headerObserver.observe(boundary);
    headerSize.observe(headerBox);
    if (toolbar) headerSize.observe(toolbar);
    preferences.observe(root, { attributeFilter: ['data-mobile-theme'] });
  }

  mobile.addEventListener('change', syncViewport);
  window.addEventListener('mobile-portfolio-routechange', syncRoute);
  window.addEventListener('pageshow', event => {
    if (mobile.matches && event.persisted) {
      setCompact(boundary.getBoundingClientRect().bottom <= 0, false);
      syncRoute();
    }
  });
  syncViewport();
})();
