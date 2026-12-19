const candidates = new Set();
const controllers = new WeakMap();
// Desktop loops share one animation-frame request. Legacy hover and compact
// players still compete for a single active slot.
const pendingFrames = new Set();
let request = 0;
function tick(now) {
  request = 0;
  const callbacks = Array.from(pendingFrames);
  pendingFrames.clear();
  for (const draw of callbacks) draw(now);
}
function schedule(draw) {
  pendingFrames.add(draw);
  if (!request) request = requestAnimationFrame(tick);
}
function unschedule(draw) {
  pendingFrames.delete(draw);
  if (!pendingFrames.size && request) {
    cancelAnimationFrame(request);
    request = 0;
  }
}
let active;
function arbitrate() {
  let next, score = 0;
  for (const candidate of candidates) {
    const rank = candidate.rank();
    if (candidate.concurrent) {
      if (rank > 0) candidate.start();
      else candidate.stop();
      continue;
    }
    if (rank > score) { score = rank; next = candidate; }
  }
  if (next !== active) {
    active?.stop();
    active = next;
  }
  active?.start();
}

export const getController = link => controllers.get(link);

export function mount(link, options) {
  if (controllers.has(link)) return controllers.get(link);
  const surface = link.querySelector('.pm-window');
  const poster = surface.querySelector('img');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const auto = matchMedia(options.autoplay ?? '(hover: none)');
  const compact = matchMedia(options.compact ?? '(max-width: 640px)');
  let threshold = options.threshold ?? .3;
  const lifetime = new AbortController();
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: lifetime.signal });
  let ratio = 0, pointer = false, focus = false, suspended = false, destroyed = false;
  let explicit = null, finished = false, failed = false, leaving = false;
  let timer = 0, last = null, elapsed = 0, mix = 1;
  let layer, painter, pending, exitTimer;
  let controls;
  function state(name) {
    if (destroyed) return;
    link.dataset.motionState = name;
    controls?.sync(name, auto.matches);
  }
  const wanted = () => explicit ?? (auto.matches || pointer || focus);
  const allowed = () => !destroyed && !document.hidden && !suspended && !reduced.matches && ratio >= threshold;
  const selected = () => options.concurrent ? candidate.rank() > 0 : active === candidate;
  const candidate = {
    concurrent: options.concurrent,
    rank: () => {
      if (!allowed() || failed || finished) return 0;
      if (wanted()) return (explicit || !auto.matches ? 3 : 1) + ratio;
      return leaving ? .5 : 0;
    },
    stop, start
  };

  function stop() {
    clearTimeout(timer);
    timer = 0;
    unschedule(draw);
    last = null;
    if (elapsed && !finished) state('paused');
  }

  function rewind() {
    stop();
    elapsed = 0;
    mix = options.posterHandoff ? 0 : 1;
    finished = leaving = false;
    if (layer) layer.style.opacity = '0';
    state('poster');
  }

  function discard() {
    pending?.abort();
    pending = null;
    painter?.destroy?.();
    painter = null;
    layer?.remove();
    layer = null;
    rewind();
  }

  function draw(now) {
    if (!allowed() || !selected()) return;
    const delta = last === null ? 0 : now - last;
    last = now;
    if (leaving) {
      mix = Math.max(0, mix - delta / (options.returnMs ?? 300));
      if (!mix) { rewind(); arbitrate(); return; }
    } else {
      // Keep the animation on the same opening pose as the poster until the blend ends.
      if (!options.posterHandoff || mix === 1) elapsed += delta;
      if (options.loop) elapsed %= painter.duration;
      else elapsed = Math.min(painter.duration, elapsed);
      mix = Math.min(1, mix + delta / 180);
      painter.seek(elapsed);
      if (elapsed >= painter.duration) {
        rewind();
        finished = true;
        state('complete');
        arbitrate();
        return;
      }
    }
    const opacity = String(mix * mix * (3 - 2 * mix));
    if (layer.style.opacity !== opacity) layer.style.opacity = opacity;
    schedule(draw);
  }

  async function prepare() {
    timer = 0;
    if (!selected() || !allowed() || !wanted()) return;
    const task = new AbortController();
    pending = task;
    state('loading');
    try {
      const [project] = await Promise.all([
        options.load(),
        options.posterHandoff ? undefined : poster.decode()
      ]);
      task.signal.throwIfAborted();
      const mounted = document.createElement('span');
      mounted.style.cssText = 'position:absolute;inset:0;z-index:2;opacity:0;pointer-events:none';
      mounted.toggleAttribute('data-autoplay',auto.matches && !!options.pauseControl);
      const root = mounted.attachShadow({ mode: 'open' });
      const instance = await project.create(root, {
        signal: task.signal, poster: poster.currentSrc || poster.src, compact: compact.matches, fit: options.fit
      });
      if (task.signal.aborted) { instance.destroy?.(); return; }
      painter = instance;
      if (options.posterHandoff) mix = 0;
      layer = mounted;
      surface.append(layer);
      state('ready');
    } catch (error) {
      if (task.signal.aborted) return;
      failed = true;
      state('fallback');
    } finally {
      if (pending === task) { pending = null; arbitrate(); }
    }
  }

  function start() {
    if (pending || pendingFrames.has(draw) || timer) return;
    if (!painter) {
      timer = setTimeout(prepare, auto.matches ? (options.entryDelay ?? 180) : 55);
      return;
    }
    state(leaving ? 'returning' : 'playing');
    schedule(draw);
  }

  function sync() {
    clearTimeout(exitTimer);
    if (explicit === false) { arbitrate(); return; }
    if (!wanted()) {
      if (finished || failed) { finished = failed = false; state('poster'); }
      if (!allowed() || !selected()) rewind();
      else if (elapsed && explicit === null) {
        // Retain the current pose through a small pointer excursion.
        stop();
        exitTimer = setTimeout(() => {
          leaving = true;
          arbitrate();
        }, 90);
        return;
      }
    } else if (leaving) {
      leaving = false;
      state('playing');
    }
    arbitrate();
  }

  let observer, lastMargin;
  function observe(top=0,bottom=0) {
    if (destroyed || !('IntersectionObserver' in window)) return;
    const rootMargin = `${-Math.ceil(top)}px 0px ${-Math.ceil(bottom)}px 0px`;
    const normal = options.threshold ?? .3;
    const fraction = Math.min(normal, .6 * Math.max(1,innerHeight-top-bottom)/Math.max(1,surface.clientHeight));
    if (rootMargin === lastMargin && threshold === fraction) return;
    lastMargin = rootMargin;
    threshold = fraction;
    observer?.disconnect();
    observer = new IntersectionObserver(onVisibility, {
      rootMargin, threshold: [...new Set([0,threshold,.5,.75,1])]
    });
    observer.observe(surface);
  }
  function onVisibility(entries,source) {
    if (observer !== source || destroyed) return;
    const entry = entries[entries.length-1];
    ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
    if (!ratio) {
      pointer = false;
      if (finished || failed || leaving) { failed = false; rewind(); }
    }
    sync();
  }

  function intent() {
    explicit = null;
    sync();
  }

  listen(link, 'pointerenter', event => {
    if (event.pointerType === 'touch' || auto.matches) return;
    pointer = true;
    intent();
  });
  listen(link, 'pointerleave', () => { pointer = false; if (!auto.matches) intent(); });
  listen(link, 'focus', () => { focus = link.matches(':focus-visible'); if (focus && !auto.matches) intent(); });
  listen(link, 'blur', () => { focus = false; sync(); });
  listen(link, 'keydown', event => {
    if (event.key !== 'Escape') return;
    if (!options.onEscape) controller.reset();
    else if (!event.repeat) options.onEscape(controller);
  });
  listen(document, 'visibilitychange', sync);
  listen(reduced, 'change', () => { discard(); sync(); });
  listen(compact, 'change', () => { discard(); sync(); });
  listen(auto, 'change', () => { pointer = false; discard(); intent(); });

  let detachViewport;
  const controller = {
    play() { if (!destroyed) { finished = failed = false; explicit = true; sync(); } },
    pause() { if (!destroyed) { explicit = false; leaving = false; sync(); } },
    reset() { if (!destroyed) { explicit = false; failed = false; rewind(); sync(); } },
    suspend(value) { if (!destroyed) { suspended = value; sync(); } },
    get time() { return elapsed; },
    get state() { return destroyed ? 'destroyed' : link.dataset.motionState; },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      clearTimeout(exitTimer);
      lifetime.abort();
      controls?.destroy();
      detachViewport?.();
      observer?.disconnect();
      discard();
      candidates.delete(candidate);
      controllers.delete(link);
      delete link.dataset.motionState;
      arbitrate();
    }
  };
  if (options.pauseControl && window.ResizeObserver) controls = transport(link, surface, controller, lifetime.signal);
  state('poster');
  controllers.set(link, controller);
  candidates.add(candidate);
  if (options.viewport) detachViewport = options.viewport(observe);
  else observe();
  return controller;
}

// A real button beside the native link. Its position follows the thumbnail even
// when the host changes its header, direction or reserved image dimensions.
function transport(link, surface, controller, signal) {
  const button = document.createElement('button');
  const ar = document.documentElement.lang === 'ar';
  button.type = 'button';
  button.className = 'pm-control';
  button.hidden = true;
  link.after(button);
  let holding = false;
  function position() {
    if (button.hidden || !button.offsetParent) return;
    const rect = surface.getBoundingClientRect();
    const host = button.offsetParent.getBoundingClientRect();
    button.style.left = Math.round((ar ? rect.left+3 : rect.right-47)-host.left)+'px';
    button.style.top = Math.round(rect.bottom-host.top-22-Math.max(21,rect.height*.064))+'px';
  }
  const resize = new ResizeObserver(position);
  resize.observe(surface);
  resize.observe(link.parentElement);
  button.addEventListener('click', () => {
    holding = !holding;
    if (holding) controller.pause();
    else controller.play();
  }, {signal});
  return {
    sync(state, automatic) {
      if (state === 'poster' || state === 'complete') holding = false;
      const visible = automatic && (state === 'playing' || (state === 'paused' && holding));
      const opening = visible && button.hidden;
      button.hidden = !visible;
      if (!visible) return;
      button.dataset.paused = String(holding);
      button.setAttribute('aria-label', holding
        ? (ar ? 'استئناف العرض' : 'Resume animation')
        : (ar ? 'إيقاف العرض مؤقتًا' : 'Pause animation'));
      if (opening) position();
    },
    destroy() { resize.disconnect(); button.remove(); }
  };
}
