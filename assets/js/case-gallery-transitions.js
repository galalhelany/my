(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';

  async function decodeThumbnail(image) {
    try {
      await image.decode();
    } catch (error) {
      if (image.complete && image.naturalWidth) return;
      const full = image.dataset.caseCarouselFullSrc;
      if (!full || full === image.getAttribute('src')) throw error;
      image.removeAttribute('srcset');
      delete image.dataset.caseCarouselSrcset;
      image.dataset.caseCarouselSrc = full;
      image.src = full;
      await image.decode();
    }
  }

  function transition(host, initial = null) {
    host.classList.add('gallery-transition-host');
    let current = initial;
    let pending;
    let finish;

    function clearPending() {
      if (!pending) return;
      pending.discard();
      pending = null;
      host.removeAttribute('aria-busy');
    }

    return async function show(prepare, direction, onCommit, onError) {
      clearPending();
      finish?.();
      let next;
      try {
        next = prepare();
      } catch {
        onError?.();
        return;
      }
      if (next === current) return;
      pending = next;
      const incoming = next.element;
      incoming.classList.add('gallery-transition-layer', 'gallery-transition-preparing');
      incoming.inert = true;
      incoming.hidden = false;
      host.setAttribute('aria-busy', 'true');
      try {
        incoming.dispatchEvent(new Event('case-study:prepare-carousel'));
        const images = [...incoming.querySelectorAll('[data-case-carousel-slide][aria-hidden="false"] img[src]')];
        if (!images.length) throw new Error('Carousel has no visible images');
        await Promise.allSettled(images.map(decodeThumbnail));
      } catch {
        if (pending === next) {
          clearPending();
          onError?.();
        }
        return;
      }
      if (pending !== next) return;
      pending = null;
      host.removeAttribute('aria-busy');

      const outgoing = current;
      current = next;
      const before = host.getBoundingClientRect().height;
      incoming.classList.remove('gallery-transition-layer', 'gallery-transition-preparing');
      incoming.inert = false;
      if (outgoing) {
        outgoing.element.classList.add('gallery-transition-layer');
        outgoing.element.inert = true;
      }
      onCommit?.(next, outgoing);

      if (!outgoing || outgoing.placeholder || reducedMotion.matches || !incoming.animate) {
        outgoing?.discard();
        return;
      }
      const after = host.getBoundingClientRect().height;
      const options = {duration: 280, easing};
      const animations = [
        incoming.animate([{opacity: 0, transform: `translateX(${direction * 10}px)`}, {opacity: 1, transform: 'none'}], options),
        outgoing.element.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateX(${direction * -10}px)`}], options),
      ];
      if (Math.abs(before - after) > 1) {
        animations.push(host.animate([{height: `${before}px`}, {height: `${after}px`}], options));
      }
      const cleanup = () => {
        if (finish !== cleanup) return;
        finish = null;
        animations.forEach(animation => animation.cancel());
        outgoing.discard();
      };
      finish = cleanup;
      Promise.allSettled(animations.map(animation => animation.finished)).then(cleanup);
    };
  }

  function tabs(strip, onSelect) {
    const buttons = [...strip.querySelectorAll('[role="tab"]')];
    let selected = buttons.find(button => button.getAttribute('aria-selected') === 'true');
    const rtl = document.documentElement.dir === 'rtl';
    function select(button) {
      const direction = Math.sign(buttons.indexOf(button) - buttons.indexOf(selected)) * (rtl ? -1 : 1);
      selected = button;
      for (const candidate of buttons) {
        const active = candidate === button;
        candidate.classList.toggle('is-active', active);
        candidate.setAttribute('aria-selected', String(active));
        candidate.tabIndex = active ? 0 : -1;
      }
      const inner = button.getBoundingClientRect();
      const outer = strip.getBoundingClientRect();
      if (inner.left < outer.left || inner.right > outer.right) {
        strip.scrollBy({left: inner.left < outer.left ? inner.left - outer.left : inner.right - outer.right});
      }
      onSelect(button, direction);
    }

    strip.addEventListener('click', event => {
      const button = event.target.closest('[role="tab"]');
      if (buttons.includes(button)) select(button);
    });
    strip.addEventListener('keydown', event => {
      const index = buttons.indexOf(event.target);
      if (index < 0) return;
      const step = (event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1);
      const next = event.key === 'Home' ? 0
        : event.key === 'End' ? buttons.length - 1
        : ['ArrowLeft', 'ArrowRight'].includes(event.key) ? (index + step + buttons.length) % buttons.length : -1;
      if (next < 0) return;
      event.preventDefault();
      buttons[next].focus({preventScroll: true});
      select(buttons[next]);
    });
    return select;
  }

  window.portfolioGallery = {transition, tabs};
})();
