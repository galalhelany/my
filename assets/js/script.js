

// Script
//------------------------------------------------------------------------------
var homepageCompactNavigation;
var mobileNavCloseTimer;

(function () {
  const startYears = { product: 2020, visual: 2016 };
  const selector = '[data-experience]';
  const arabicPlurals = document.documentElement.lang === 'ar' ? new Intl.PluralRules('ar') : null;
  let rolloverTimer;

  function updateText(element, value) {
    // Keep the hero's per-word animation span when the value changes in place.
    const text = element.querySelector('.audience-reading-word') || element;
    if (text.textContent !== value) text.textContent = value;
  }

  function renderExperience(currentYear) {
    document.querySelectorAll(selector).forEach(function (counter) {
      // Wait until the parser has inserted the complete fallback number.
      if (!counter.textContent.endsWith('+')) return;
      const years = currentYear - startYears[counter.dataset.experience];
      updateText(counter, years + '+');

      const unit = counter.nextElementSibling;
      if (arabicPlurals && unit?.hasAttribute('data-experience-unit') && /^(سنوات|سنة)$/.test(unit.textContent)) {
        updateText(unit, arabicPlurals.select(years) === 'few' ? 'سنوات' : 'سنة');
      }
    });
  }

  function updateExperience() {
    const now = new Date();
    const currentYear = now.getFullYear();
    renderExperience(currentYear);

    // Recheck long waits for clock changes and schedule local midnight on January 1.
    window.clearTimeout(rolloverTimer);
    const nextYear = new Date(currentYear + 1, 0, 1);
    rolloverTimer = window.setTimeout(updateExperience, Math.min(nextYear - now, 86400000));
  }

  // Update as the HTML streams in so even a partial render has current values.
  const parserObserver = new MutationObserver(function () {
    renderExperience(new Date().getFullYear());
  });
  parserObserver.observe(document.documentElement, { childList: true, characterData: true, subtree: true });

  document.addEventListener('readystatechange', function () {
    parserObserver.disconnect();
    if (!document.querySelector(selector)) return;
    updateExperience();
    window.addEventListener('pageshow', updateExperience);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) updateExperience();
    });
  }, { once: true });
}());

// The localized template is inert until the theme bootstrap has styled the body.
// All tracks use the document timeline, including the two measurement cues.
(function () {
  const key = 'galal-portfolio-intro-v1';
  // Keep the transitions quick. Each hold starts after the last line settles.
  const timing = {
    hook: { lead: 120, first: 650, next: 920, second: 840, caretFade: 130, hold: 1500,
      select: 130, selected: 400, replace: 100 },
    drag: { approach: 520, pause: 150, press: 90, move: 660, hold: 400, release: 120, fade: 180 },
    thought: { emphasis: 620, interval: 410, hold: 1300 },
    journey: { interval: 750, strikeAfter: 540, strike: 240, engineerPause: 350, hold: 1150 },
    identity: { tagline: 240, since: 420, hold: 2600 },
    home: { duration: 850, flight: 650, paper: 540, stagger: 75, blend: 120 },
    reveal: 330, mute: 280, exit: 220, overlap: 140, stagger: 75
  };
  const { hook: opening, drag, thought: idea, journey: roles, identity: signature, home } = timing;
  const easeOut = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const easeInOut = 'cubic-bezier(0.65, 0, 0.25, 1)';
  const settle = 'cubic-bezier(0.42, 0, 0.18, 1)';
  const root = document.documentElement;
  const rtl = root.dir === 'rtl';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(width > 1020px)');
  const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload' && desktop.matches;
  const tracks = [];
  let layer, listeners, start;

  function shouldPlay() {
    if (reduced.matches || document.hidden || location.hash || (!reload && window.scrollY) ||
        !Element.prototype.animate || !window.AbortController ||
        new URLSearchParams(location.search).get('view') === 'full') return false;

    const url = new URL(location.href);
    const replay = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) &&
      url.searchParams.get('intro') === 'replay';
    if (!reload && !replay && (performance.getEntriesByType('navigation')[0]?.type !== 'navigate' ||
        history.state?.mobileScroll || document.referrer.startsWith(location.origin + '/'))) return false;

    try {
      // Only the compact experience is limited to one play per session.
      if (!desktop.matches && !replay && sessionStorage.getItem(key)) return false;
      if (replay) {
        // The mobile language switch copies the query string. Consume this flag once.
        url.searchParams.delete('intro');
        history.replaceState(history.state, '', url);
      }
      sessionStorage.setItem(key, '1');
      return true;
    } catch {
      return desktop.matches;
    }
  }

  function animate(element, frames, at, duration, easing = easeOut, fill = 'both') {
    const track = element.animate(frames, { duration, easing, fill });
    track.startTime = start + at;
    tracks.push(track);
    return track;
  }

  function cue(at, callback) {
    animate(layer, [], 0, at).onfinish = () => {
      if (!layer) return;
      try { callback(); } catch (error) {
        destroy();
        console.error(error);
      }
    };
  }

  function rise(element, at, duration = timing.reveal) {
    animate(element, { opacity: [0, 1], transform: ['translateY(12px)', 'none'] }, at, duration);
  }

  function exit(element, next) {
    animate(element, { opacity: [1, 0], transform: ['none', 'translateY(-10px)'] },
      next - timing.overlap, timing.exit, easeInOut, 'forwards');
  }

  function resolveType() {
    if (document.fonts.status === 'loaded') return;

    // Keep an already visible line in its measured face. Later scenes may
    // pick up the site fonts as they arrive, without holding the timeline.
    const scenes = Array.from(layer.querySelector('.signature__stage').children);
    scenes.forEach(scene => scene.classList.add('signature--fallback'));
    document.fonts.ready.then(() => {
      if (!layer) return;
      const elapsed = performance.now() - start;
      [timing.thought, timing.journey, timing.identity].forEach((scene, i) => {
        if (elapsed < scene.start) scenes[i + 1].classList.remove('signature--fallback');
      });
    });
  }

  // Read advances from the fully shaped line in one batch. Only the paper mask
  // moves. Arabic keeps one continuous run, including vowel marks and ligatures.
  function typingFrames(line) {
    if (rtl) {
      return [0, 0.36, 0.52, 0.9, 1].map(progress => ({
        transform: 'translateX(' + (-100 * progress) + '%)'
      }));
    }
    const text = line.firstChild;
    const range = document.createRange();
    range.setStart(text, 0);
    const width = line.getBoundingClientRect().width;
    const frames = [{ transform: 'translateX(0)', offset: 0 }];
    let beat = 0;
    for (let i = 0; i < text.length; i++) {
      range.setEnd(text, i + 1);
      const advance = range.getBoundingClientRect().width / width;
      beat += text.data[i] === ' ' ? 1.65 : [1, 0.7, 1.2, 0.85, 0.95][i % 5];
      frames.push({ transform: 'translateX(' + (100 * advance) + '%)', offset: beat });
    }
    frames.forEach(frame => { frame.offset /= beat; frame.easing = 'steps(1, end)'; });
    return frames;
  }

  function hook(scene, muted) {
    const t = timing.hook;
    const [first, second] = scene.children;
    const masks = scene.querySelectorAll('.signature__wipe');
    const caret = (mask, at) => animate(mask, { opacity: [1, 0] }, at, t.caretFade, easeInOut, 'forwards');
    animate(second, { opacity: [0, 1] }, t.next, timing.stagger);
    cue(t.lead, () => {
      resolveType();
      const frames = [typingFrames(first), typingFrames(second)];
      const easing = rtl ? 'cubic-bezier(0.32, 0.08, 0.24, 1)' : 'linear';
      animate(masks[0], frames[0], t.lead, t.first, easing);
      animate(masks[1], frames[1], t.next, t.second, easing);
    });
    caret(masks[0], t.lead + t.first);
    if (!desktop.matches) caret(masks[1], t.next + t.second);
    animate(first, { color: muted, opacity: 0.8 }, t.next + t.second, timing.mute, easeOut, 'forwards');
    if (!desktop.matches) return exit(scene, idea.start);

    // The lines already shrink to their shaped text. Paint behind the glyphs
    // without changing the selection, focus, or any of the typing measurements.
    for (const line of [first, second]) {
      animate(line, { backgroundColor: ['transparent', 'var(--color--foreground--20)'] },
        t.selectionAt, t.select);
    }
    animate(first, { opacity: [0.8, 1], color: [muted, 'var(--color-text-primary)'] },
      t.selectionAt, t.select, easeOut, 'forwards');
    caret(masks[1], idea.start - t.replace - t.caretFade);
    animate(scene, { opacity: [1, 0] }, idea.start - t.replace, t.replace / 2, easeInOut);
  }

  function thought(scene, muted) {
    const t = timing.thought;
    Array.from(scene.children).forEach((line, i) => {
      if (desktop.matches) animate(line, { opacity: [0, 1] }, t.start - opening.replace / 2, opening.replace / 2);
      else rise(line, t.start + i * timing.stagger);
      animate(line.firstElementChild, { color: muted, opacity: 0.8 },
        t.start + t.emphasis + i * t.interval, t.mute, easeOut, 'forwards');
    });
    if (desktop.matches) {
      cue(t.start, () => {
        window.dispatchEvent(new CustomEvent('signature-guide', {
          detail: { scene, start: start + t.start, drag, emphasis: t.emphasis, interval: t.interval,
            duration: timing.journey.start - t.start - timing.overlap }
        }));
      });
    }
    exit(scene, timing.journey.start);
  }

  function journey(scene) {
    const t = timing.journey;
    const levels = desktop.matches ? [1, 0.6, 0.4, 0.25, 0.15] : [1, 0.67, 0.5, 0.36, 0.25];
    Array.from(scene.children).forEach((role, i) => {
      const active = role === scene.lastElementChild;
      const engineer = desktop.matches && role.nextElementSibling === scene.lastElementChild;
      const at = active ? t.activeAt : t.start + i * t.interval;
      rise(role, at);
      const strike = role.querySelector('.signature__strike');
      if (!strike) return;
      const strikeAt = at + t.strikeAfter + (engineer ? t.engineerPause : 0);
      animate(strike, { transform: ['scaleX(0)', 'scaleX(1)'] }, strikeAt, t.strike, easeInOut);
      const opacity = levels.slice(0, levels.length - i);
      animate(role, { opacity }, engineer ? t.activeAt : at + t.interval,
        (opacity.length - 1) * t.interval, 'linear', 'forwards');
    });
    if (!desktop.matches) exit(scene, timing.identity.start);
  }

  function identity(name, tagline, since) {
    const t = timing.identity;
    Array.from(name.children).forEach((part, i) => {
      animate(part, {
        clipPath: ['inset(100% -0.1em 0)', 'inset(-0.2em -0.1em -0.2em)'],
        transform: ['translateY(14px)', 'none']
      }, t.start + Math.min(i, 1) * timing.stagger, timing.reveal);
    });
    rise(tagline, t.start + t.tagline);
    rise(since, t.start + t.since);
    if (!desktop.matches) {
      exit(tagline, timing.home.start);
      exit(since, timing.home.start);
    }
  }

  // The document always starts at Hello. Only the final signature covers it,
  // so the entrance never has to offset or correct a native scroll position.
  let destination = 'content';

  function prepareDesktop(scene) {
    scene.classList.add('signature--desktop');
    // Both desktop scenes use the same copy. Keep the compact template intact.
    const rows = scene.querySelector('.signature__roles').children;
    rows[1].firstChild.data = rtl ? 'مصمّم واجهات وتجربة مستخدم.' : 'UI/UX Designer.';
    rows[2].firstChild.data = rows[3].firstChild.data;
    rows[3].firstChild.data = rtl ? 'مهندس تصميم.' : 'Design Engineer.';
    // The fixed sidebar surface supplies the paper for every desktop scene.
    scene.querySelector('.signature__paper').remove();
    const caption = document.createElement('div');
    caption.className = 'signature__caption';
    const identity = scene.querySelector('.signature__identity');
    caption.append(identity.querySelector('.signature__tagline'), identity.querySelector('.signature__since'));
    identity.append(caption);
  }

  function createReturnScene(template) {
    const section = document.createElement('section');
    section.className = 'signature-scroll';
    section.setAttribute('aria-hidden', 'true');
    const scene = template.cloneNode(true);
    prepareDesktop(scene);
    scene.querySelectorAll('.signature__hook, .signature__thought').forEach(node => node.remove());
    scene.hidden = true;
    section.append(scene);

    const surface = document.querySelector('.sidebar-surface');
    const nav = document.getElementById('portfolio-sections');
    const brand = document.querySelector('.mp-header-region');
    const tools = document.querySelector('body > .app-aside');
    const main = document.querySelector('.app-main');
    const name = scene.querySelector('.signature__name');
    const title = document.querySelector('#site-title > span');
    const motionStyles = getComputedStyle(root);
    const duration = parseFloat(motionStyles.getPropertyValue('--sidebar-duration')) || 1050;
    const elementsDuration = parseFloat(motionStyles.getPropertyValue('--sidebar-elements-duration')) || 570;
    const surfaceEase = motionStyles.getPropertyValue('--sidebar-ease').trim() || easeInOut;
    const elementsEase = motionStyles.getPropertyValue('--sidebar-elements-ease').trim() || easeOut;
    let controls, motion;
    let atTop = false;
    let lastWheel = -Infinity;
    let tail = 0;
    let recoil = false;

    function cover(visible) {
      if (visible === !scene.hidden) return;
      scene.hidden = !visible;
      document.body.toggleAttribute('data-signature-cover', visible);
      for (const node of [brand, nav, tools, main]) node.inert = visible;
      window.dispatchEvent(new CustomEvent('signature-visibility', { detail: visible }));
    }

    function clearMotion() {
      if (!motion) return;
      for (const effect of motion.effects) {
        effect.onfinish = null;
        effect.cancel();
      }
      motion = null;
    }

    function finish(content) {
      clearMotion();
      cover(!content);
    }

    // Match the actual first word in both writing directions. Text ranges
    // exclude the different leading of the display and navigation type.
    function landingTransform() {
      const range = document.createRange();
      range.selectNodeContents(name.firstElementChild);
      const from = range.getBoundingClientRect();
      range.selectNodeContents(title);
      const to = range.getBoundingClientRect();
      const origin = name.getBoundingClientRect();
      const sx = to.width / from.width;
      const sy = parseFloat(getComputedStyle(title).fontSize) / parseFloat(getComputedStyle(name).fontSize);
      const dx = to.left - origin.left - (from.left - origin.left) * sx;
      const dy = to.top + to.height / 2 - origin.top - (from.top + from.height / 2 - origin.top) * sy;
      return `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    }

    function playEntrance(direction, position = direction > 0 ? 0 : duration) {
      cover(true);
      const landing = landingTransform();
      const effects = [];
      // Equal end times let every track reverse from the same instant,
      // including tracks still in their initial or final hold.
      function track(element, frames, delay, length, easing = easeOut) {
        const effect = new KeyframeEffect(element, frames, {
          delay, duration: length, endDelay: duration - delay - length, fill: 'both', easing
        });
        effects.push(new Animation(effect, document.timeline));
      }

      const resting = rtl ? 'translateX(calc(100% - var(--sidebar-width)))' :
        'translateX(calc(var(--sidebar-width) - 100%))';
      track(surface, { transform: ['translateX(0)', resting] }, 0, duration, surfaceEase);
      track(main, { opacity: [0, 1] }, 400, 530);
      for (const group of scene.querySelectorAll('.signature__roles, .signature__caption')) {
        track(group, { opacity: [1, 0], transform: ['none', 'translateY(-10px)'] }, 0, timing.exit);
      }
      track(name, { transform: ['none', landing] }, 50, 900, settle);
      for (const part of [name.children[1], name.lastElementChild]) {
        track(part, { opacity: [1, 0] }, 90, 380, easeInOut);
      }
      for (const part of [nav, tools]) {
        track(part, { transform: ['translateX(var(--sidebar-away))', 'none'], opacity: [0, 1] },
          duration - elementsDuration, elementsDuration, elementsEase);
      }

      const group = { effects, direction };
      motion = group;
      effects[0].onfinish = () => {
        if (motion === group) finish(group.direction > 0);
      };
      for (const effect of effects) {
        effect.playbackRate = direction;
        effect.currentTime = position;
        effect.play();
      }
    }

    function travel(direction) {
      if (!motion) {
        const entering = direction > 0;
        if (entering !== scene.hidden) playEntrance(direction);
      } else if (direction !== motion.direction) {
        // Reversing at the very first frame would otherwise restart a Web
        // Animation from the opposite end of its range.
        const time = motion.effects[0].currentTime;
        if (direction < 0 && time <= 0) return finish(false);
        if (direction > 0 && time >= duration) return finish(true);
        motion.direction = direction;
        for (const effect of motion.effects) effect.reverse();
      }
    }

    function remeasure() {
      if (!motion) return;
      const { effects, direction } = motion;
      const position = effects[0].currentTime;
      clearMotion();
      playEntrance(direction, position);
    }

    function wheel(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || window.scrollY > 0 ||
          !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (scene.hidden && (event.target.closest?.('input, textarea, select, dialog') ||
          (nav.contains(event.target) && nav.scrollHeight > nav.clientHeight))) return;

      const direction = Math.sign(event.deltaY);
      // A trackpad can end a gesture with a single opposite pixel. Accept a
      // second sample, a larger reversal or a fresh gesture immediately.
      const adjacent = event.timeStamp - lastWheel < 100;
      const continuing = direction === tail && adjacent;
      lastWheel = event.timeStamp;
      if (adjacent && direction === -tail && !recoil && event.deltaMode === 0 && Math.abs(event.deltaY) <= 1) {
        recoil = true;
        event.preventDefault();
        return;
      }
      recoil = false;
      if (!continuing && scene.hidden && direction > 0) {
        tail = 0;
        return;
      }
      event.preventDefault();
      if (!continuing) travel(direction);
      tail = direction;
    }

    function keydown(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
          event.target.closest?.('input, textarea, select, dialog, [contenteditable]')) return;
      if (!scene.hidden && ['Tab', 'Escape', 'Enter'].includes(event.key)) {
        finish(true);
        return;
      }
      const down = ['ArrowDown', 'PageDown', ' '].includes(event.key) && !event.shiftKey;
      const up = ['ArrowUp', 'PageUp'].includes(event.key) || (event.shiftKey && event.key === ' ');
      if ((!scene.hidden && down) || (up && !window.scrollY && !nav.contains(event.target))) {
        event.preventDefault();
        travel(down ? 1 : -1);
      }
    }

    function boundary(event) {
      const top = window.scrollY <= 0;
      if (!scene.hidden && (!top || (event?.type === 'hashchange' && location.hash))) finish(true);
      if (top === atTop) return;
      atTop = top;
      if (top) {
        // Arriving at Hello from below isn't a request to rewind the intro.
        tail = event?.type === 'scroll' ? -1 : 0;
        recoil = false;
        lastWheel = event?.timeStamp ?? -Infinity;
        window.addEventListener('wheel', wheel, { passive: false, signal: controls.signal });
      } else {
        window.removeEventListener('wheel', wheel);
      }
    }

    function sync() {
      if (desktop.matches && !reduced.matches) {
        if (controls) return;
        controls = new AbortController();
        const options = { signal: controls.signal };
        document.body.prepend(section);
        boundary();
        if (atTop && destination !== 'content' && !location.hash) {
          cover(true);
          if (destination === 'enter') travel(1);
        }
        destination = 'content';
        window.addEventListener('scroll', boundary, { ...options, passive: true });
        window.addEventListener('pageshow', boundary, options);
        window.addEventListener('hashchange', boundary, options);
        window.addEventListener('resize', remeasure, options);
        document.fonts.addEventListener('loadingdone', remeasure, options);
        window.addEventListener('keydown', keydown, options);
        scene.addEventListener('click', () => finish(true), options);
      } else if (controls) {
        controls.abort();
        controls = null;
        atTop = false;
        finish(true);
        section.remove();
      }
    }
    desktop.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    sync();
  }

  function handoff(name) {
    const t = timing.home;
    const title = document.getElementById('site-title');
    if (!title) return skip();
    const source = name.getBoundingClientRect();
    // Match the visible wordmark, excluding the signature's closing period.
    const target = title.getBoundingClientRect();
    const visibleWidth = source.width - name.lastElementChild.getBoundingClientRect().width;
    const scaleX = target.width / visibleWidth;
    const scaleY = parseFloat(getComputedStyle(title).fontSize) / parseFloat(getComputedStyle(name).fontSize);
    const dx = rtl ? target.right - source.right : target.left - source.left;
    const dy = target.top + target.height / 2 - source.top - source.height / 2;
    const blendAt = t.start + t.flight - t.blend;

    // Finish travelling before the crossfade so the two names stay registered.
    const landing = `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`;
    animate(name, { transform: ['none', landing] }, t.start, t.flight - t.blend, settle);
    animate(name, { opacity: [1, 0] }, blendAt, t.blend, easeInOut);
    animate(title, { opacity: [0, 1] }, blendAt, t.blend, easeInOut);
    animate(name.lastElementChild, { opacity: [1, 0] }, t.start, timing.reveal);
    animate(layer.querySelector('.signature__paper'), { opacity: [1, 0] }, t.start, t.paper, easeInOut);
    const groups = ['.mp-nav', '.mp-brand, .mp-header-switch', '#mobile-main', '.mp-hero-links', '.mp-intro'];
    groups.forEach((selector, i) => {
      document.querySelectorAll(selector).forEach(element => {
        const at = t.start + (i + 1) * t.stagger;
        // Moving the snap container's children shifts native mobile scroll targets.
        if (element.id === 'mobile-main') animate(element, { opacity: [0, 1] }, at, timing.reveal);
        else rise(element, at);
      });
    });
  }

  function destroy() {
    listeners.abort();
    for (const track of tracks) {
      track.onfinish = null;
      track.cancel();
    }
    tracks.length = 0;
    layer.remove();
    layer = null;
    window.dispatchEvent(new Event('signature-end'));
  }

  function complete() {
    if (layer) destroy();
  }

  function skip(event) {
    if (layer && desktop.matches) {
      if (event?.type === 'wheel') {
        if (event.ctrlKey || event.metaKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        event.preventDefault();
        destination = event.deltaY > 0 ? 'enter' : 'intro';
      } else if (event?.type === 'keydown' && ['ArrowDown', 'PageDown', ' '].includes(event.key)) {
        event.preventDefault();
        destination = 'enter';
      } else {
        destination = 'content';
      }
    }
    complete();
  }

  function bindInterruptions() {
    const options = { signal: listeners.signal, capture: true, passive: true };
    const input = { ...options, passive: !desktop.matches };
    window.addEventListener('wheel', skip, input);
    window.addEventListener('keydown', skip, input);
    for (const type of ['click', 'focusin',
      'hashchange', 'popstate', 'pagehide', 'mobile-portfolio-theme']) {
      window.addEventListener(type, skip, options);
    }
    layer.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch' || !('ontouchstart' in window)) skip(event);
    }, options);
    layer.addEventListener('touchstart', event => {
      // Touchend still goes to the original (now detached) node. Suppress only
      // this tap's synthetic click. Touchstart and touchmove stay scrollable.
      event.target.addEventListener('touchend', end => end.preventDefault(), { once: true, passive: false });
      skip();
    }, options);
    const initialY = window.scrollY;
    window.addEventListener('scroll', () => { if (window.scrollY !== initialY) skip(); }, { signal: listeners.signal, passive: true });
    document.addEventListener('visibilitychange', skip, options);
    reduced.addEventListener('change', skip, options);
    desktop.addEventListener('change', skip, options);
    const width = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth !== width || performance.now() - start >= timing.home.start) skip();
    }, options);
  }

  function play() {
    opening.selectionAt = opening.next + opening.second + timing.mute + opening.hold;
    idea.start = opening.selectionAt + timing.overlap;
    idea.mute = timing.mute;
    if (desktop.matches) {
      prepareDesktop(layer);
      idea.start = opening.selectionAt + opening.select + opening.selected + opening.replace;
      drag.begin = drag.approach + drag.pause + drag.press;
      drag.end = drag.begin + drag.move;
      drag.releaseAt = drag.end + drag.hold;
      drag.fadeAt = drag.releaseAt + drag.release;
      idea.emphasis = drag.fadeAt + drag.fade + 260;
      idea.interval = 650;
      idea.mute = 360;
      idea.hold = 1550;
    }
    roles.start = idea.start + idea.emphasis + idea.interval + idea.mute + idea.hold + timing.overlap;
    document.body.prepend(layer);
    if (getComputedStyle(layer).position !== 'fixed') return skip();
    bindInterruptions();
    start = performance.now();
    const muted = getComputedStyle(layer).getPropertyValue('--color-text-muted').trim();
    const name = layer.querySelector('.signature__name');
    const roleList = layer.querySelector('.signature__roles');
    // Let the last strike finish before revealing Product Designer.
    const lastInterval = desktop.matches
      ? roles.strikeAfter + roles.engineerPause + roles.strike
      : roles.interval;
    roles.activeAt = roles.start + (roleList.childElementCount - 2) * roles.interval + lastInterval;
    signature.start = roles.activeAt + timing.reveal + roles.hold + timing.overlap;
    home.start = signature.start + signature.since + timing.reveal + signature.hold + timing.overlap;
    hook(layer.querySelector('.signature__hook'), muted);
    thought(layer.querySelector('.signature__thought'), muted);
    journey(roleList);
    identity(name, layer.querySelector('.signature__tagline'), layer.querySelector('.signature__since'));
    if (desktop.matches) {
      // Only the initial story owns this cue. A manual skip cancels it with
      // the rest of the story, and a return to the signature never arms it.
      cue(timing.home.start, () => {
        destination = 'enter';
        complete();
      });
      return;
    }
    cue(timing.home.start, () => handoff(name));
    cue(timing.home.start + timing.home.duration, complete);
  }

  function initialize() {
    const template = document.getElementById('signature-intro');
    if (!template || layer) return;
    template.remove();
    const original = template.content.firstElementChild;
    const eligible = shouldPlay();
    // A replay starts at the signature. Subsequent history traversal stays native.
    if (eligible && reload && history.scrollRestoration === 'auto') {
      history.scrollRestoration = 'manual';
      function restore() {
        window.removeEventListener('pagehide', restore);
        window.removeEventListener('pageshow', afterShow);
        if (desktop.matches) history.scrollRestoration = 'auto';
      }
      function afterShow() {
        // Chrome may apply the previous entry's position just after pageshow.
        setTimeout(restore, 0);
      }
      window.addEventListener('pagehide', restore);
      window.addEventListener('pageshow', afterShow);
    }
    if (window.KeyframeEffect && window.Animation && window.AbortController) {
      document.addEventListener('DOMContentLoaded', () => {
        // Never paint the return scene over the original timed sequence.
        const mount = () => createReturnScene(original);
        if (layer) window.addEventListener('signature-end', mount, { once: true });
        else mount();
      }, { once: true });
    }
    if (!eligible) return;
    listeners = new AbortController();
    layer = original.cloneNode(true);
    try { play(); } catch (error) {
      complete();
      console.error(error);
    }
  }

  window.addEventListener('mobile-portfolio-body', initialize, { once: true });
}());


// The compact portfolio moves the shared sections (including their headings)
// into its own shell. Enhance the original nodes only while desktop is active.
function setupDesktopEditorialSections(finishFaqMotion) {
  var desktop = window.matchMedia('(width > 1020px)');
  var experience = document.getElementById('experience');
  var faq = document.getElementById('before-we-work-together');
  if (!experience || !faq) return;

  var entries = Array.from(experience.querySelectorAll('.item'), function(item, index) {
    var time = item.querySelector('.time');
    return {
      item: item,
      children: Array.from(item.childNodes),
      time: time,
      originalTime: time.textContent,
      expanded: index === 0,
      panelId: 'experience-detail-' + (index + 1)
    };
  });
  var questions = Array.from(faq.querySelectorAll('details.faq__item'), function(item) {
    var summary = item.querySelector('summary');
    return {
      item: item,
      children: Array.from(item.childNodes),
      summary: summary,
      summaryChildren: Array.from(summary.childNodes)
    };
  });

  function mountExperience(entry) {
    var item = entry.item;
    var logo = item.querySelector('.logo');
    var company = item.querySelector('.company');
    var role = item.querySelector('.role');
    var metadata = item.querySelector('.metadata');
    var description = item.querySelector('.description');
    var dates = entry.originalTime.trim().split(' · ');
    var row = document.createElement('div');
    var date = document.createElement('bdi');
    var toggle = document.createElement('button');
    var panel = document.createElement('div');
    var body = document.createElement('div');

    row.className = 'experience-row';
    row.setAttribute('data-cursor', 'interactive');
    date.className = 'experience-date';
    date.dir = 'ltr';
    date.textContent = dates[0];
    entry.time.textContent = dates.slice(1).join(' · ');

    toggle.className = 'experience-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', company.textContent.trim());
    toggle.setAttribute('aria-controls', entry.panelId);
    panel.className = 'experience-panel';
    panel.id = entry.panelId;
    body.className = 'experience-panel-body';

    function syncExpanded() {
      toggle.setAttribute('aria-expanded', String(entry.expanded));
      panel.inert = !entry.expanded;
      item.classList.toggle('is-experience-expanded', entry.expanded);
    }

    row.addEventListener('click', function() {
      entry.expanded = !entry.expanded;
      syncExpanded();
    });
    row.append(logo, company, role, date, toggle);
    body.append(metadata, description);
    panel.append(body);
    item.replaceChildren(row, panel);
    syncExpanded();
  }

  function mountQuestion(entry) {
    var item = entry.item;
    finishFaqMotion.get(item)?.();
    var article = document.createElement('article');
    article.className = 'faq__item faq__item--editorial';
    article.append(entry.summary.querySelector('h3'), item.querySelector('.faq__answer'));
    item.replaceWith(article);
    entry.article = article;
  }

  function syncLayout() {
    if (desktop.matches) {
      if (!experience.hasAttribute('data-desktop-experience')) {
        experience.setAttribute('data-desktop-experience', '');
        entries.forEach(mountExperience);
        questions.forEach(mountQuestion);
      }
    } else if (experience.hasAttribute('data-desktop-experience')) {
      entries.forEach(function(entry) {
        entry.item.replaceChildren(...entry.children);
        entry.time.textContent = entry.originalTime;
        entry.item.classList.remove('is-experience-expanded');
      });
      questions.forEach(function(entry) {
        entry.summary.replaceChildren(...entry.summaryChildren);
        entry.item.replaceChildren(...entry.children);
        entry.article.replaceWith(entry.item);
        entry.article = null;
      });
      experience.removeAttribute('data-desktop-experience');
    }
  }

  desktop.addEventListener('change', syncLayout);
  syncLayout();
}

$(document).ready(function() {
  // console.log('ready!');

  // The compact controller restores its own per-route scroll positions.
  if (history.scrollRestoration && window.matchMedia('(max-width: 1020px)').matches) {
    history.scrollRestoration = 'manual';
  }

  // Fix touch device touch events
  // One bubbling listener retains the legacy touch-hover workaround without
  // allocating a jQuery event record on every element (including SVG paths).
  document.body.addEventListener('touchstart', function () {}, { passive: true });

  // Keep the native details semantics while allowing the FAQ answers to finish
  // their closing motion before the browser removes them from the layout.
  var finishFaqMotion = new Map();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.faq__item').forEach(function(item) {
      var summary = item.querySelector('summary');
      var answer = item.querySelector('.faq__answer');
      var isAnimating = false;
      var answerFrame = null;
      var transitionHandler = null;

      if (!summary || !answer) {
        return;
      }

      function clearAnswerStyles() {
        if (answerFrame !== null) window.cancelAnimationFrame(answerFrame);
        answerFrame = null;
        if (transitionHandler) answer.removeEventListener('transitionend', transitionHandler);
        transitionHandler = null;
        answer.style.removeProperty('max-height');
        answer.style.removeProperty('opacity');
        answer.style.removeProperty('transform');
        item.classList.remove('is-opening', 'is-closing');
        isAnimating = false;
      }

      function finishOnHeightTransition(callback) {
        transitionHandler = function(event) {
          if (event.target !== answer || event.propertyName !== 'max-height') {
            return;
          }

          callback();
        };

        answer.addEventListener('transitionend', transitionHandler);
      }

      function openAnswer() {
        isAnimating = true;
        item.open = true;
        item.classList.add('is-opening');
        answer.style.maxHeight = '0px';
        answer.style.opacity = '0';
        answer.style.transform = 'translate3d(0, -8px, 0)';

        answerFrame = window.requestAnimationFrame(function() {
          answerFrame = window.requestAnimationFrame(function() {
            answerFrame = null;
            answer.style.maxHeight = answer.scrollHeight + 'px';
            answer.style.opacity = '1';
            answer.style.transform = 'translate3d(0, 0, 0)';
          });
        });

        finishOnHeightTransition(clearAnswerStyles);
      }

      function closeAnswer() {
        isAnimating = true;
        item.classList.add('is-closing');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        answer.style.opacity = '1';
        answer.style.transform = 'translate3d(0, 0, 0)';
        answer.getBoundingClientRect();

        answerFrame = window.requestAnimationFrame(function() {
          answerFrame = null;
          answer.style.maxHeight = '0px';
          answer.style.opacity = '0';
          answer.style.transform = 'translate3d(0, -8px, 0)';
        });

        finishOnHeightTransition(function() {
          item.open = false;
          clearAnswerStyles();
        });
      }

      summary.addEventListener('click', function(event) {
        event.preventDefault();
        if (isAnimating) {
          return;
        }

        if (item.open) {
          closeAnswer();
        } else {
          openAnswer();
        }
      });
      finishFaqMotion.set(item, function() {
        if (!isAnimating) return;
        if (item.classList.contains('is-closing')) item.open = false;
        clearAnswerStyles();
      });
    });
  }
  setupDesktopEditorialSections(finishFaqMotion);

  // Duplicate each client-logo group once so the CSS translation loops without
  // a visible jump. The clone is hidden from assistive technology.
  $('.client-logo-marquee').each(function() {
    var $marquee = $(this);
    var $track = $marquee.find('.client-logo-marquee__track');
    var $group = $track.find('.client-logo-marquee__group').first();

    if ($group.length && $track.find('.client-logo-marquee__group').length === 1) {
      var $clone = $group.clone();
      $clone
        .addClass('client-logo-marquee__group--clone')
        .attr('aria-hidden', 'true')
        .removeAttr('role');
      $clone.find('[role="listitem"]').removeAttr('role');
      // Keep the decorative duplicate out of keyboard navigation.
      $clone.find('a').attr('tabindex', '-1');
      $clone.find('img').attr('alt', '');
      $track.append($clone);
      $marquee.addClass('is-ready');
    }
  });

  var clientMarquee = document.getElementById('clients');
  if (clientMarquee) {
    var clientTrack = clientMarquee.querySelector('.client-logo-marquee__track');
    var clientFocusOffset = 0;
    var pressedClientLink = null;

    clientMarquee.addEventListener('pointerdown', function(event) {
      if (event.pointerType === 'mouse' || !event.isPrimary) { return; }
      pressedClientLink = event.target.closest('.client-logo-marquee__item');
      if (pressedClientLink) { pressedClientLink.classList.add('is-pressed'); }
    }, { passive: true });

    function clearPressedClientLink(event) {
      if (pressedClientLink && event.pointerType !== 'mouse' && event.isPrimary) {
        pressedClientLink.classList.remove('is-pressed');
        pressedClientLink = null;
      }
    }
    clientMarquee.addEventListener('pointerup', clearPressedClientLink, { passive: true });
    clientMarquee.addEventListener('pointercancel', clearPressedClientLink, { passive: true });

    function clearClientFocusOffset() {
      clientFocusOffset = 0;
      clientTrack.style.removeProperty('translate');
    }

    clientMarquee.addEventListener('focusin', function(event) {
      if (!event.target.matches('.client-logo-marquee__item:focus-visible') ||
          getComputedStyle(clientTrack).animationName === 'none') {
        clearClientFocusOffset();
        return;
      }

      // Reveal the original link inside the edge fade without seeking the loop.
      var bounds = clientMarquee.getBoundingClientRect();
      var item = event.target.getBoundingClientRect();
      var inset = bounds.width * 0.08;
      clientFocusOffset += Math.max(bounds.left + inset - item.left, 0) -
        Math.max(item.right - (bounds.right - inset), 0);
      clientTrack.style.translate = clientFocusOffset + 'px';
    });

    clientMarquee.addEventListener('focusout', function(event) {
      if (!clientMarquee.contains(event.relatedTarget)) {
        clearClientFocusOffset();
      }
    });
  }

  // Keep decorative loops at their current phase while outside the viewport.
  // A single observer owns all targets; no polling or extra animation loop.
  if ('IntersectionObserver' in window) {
    var ambientTargets = Array.from(document.querySelectorAll('.client-logo-marquee, .project-card__date, .look'));
    var ambientVisibility = new Map();
    function updateAmbientMotion(element) {
      element.classList.toggle('is-motion-paused', document.hidden || !ambientVisibility.get(element));
    }
    var ambientObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        ambientVisibility.set(entry.target, entry.isIntersecting);
        updateAmbientMotion(entry.target);
      });
    });
    function startAmbientMotion() {
      ambientTargets.forEach(function (element) { ambientObserver.observe(element); });
    }
    window.addEventListener('pagehide', function () { ambientObserver.disconnect(); });
    window.addEventListener('pageshow', startAmbientMotion);
    document.addEventListener('visibilitychange', function () { ambientTargets.forEach(updateAmbientMotion); });
    startAmbientMotion();
  }

  var motionLinks = document.querySelectorAll('#projects [data-product-motion]');
  // Keep the inline opening frame in place until the matching desktop WebP is ready.
  motionLinks.forEach(function (link) {
    var surface = link.querySelector('.pm-window');
    var poster = surface.querySelector('img');
    var desktopPoster = surface.querySelector('[data-desktop-poster]');
    if (!desktopPoster) return;
    var openingUrl = new URL(desktopPoster.srcset, document.baseURI).href;

    function syncPoster() {
      surface.classList.toggle('is-opening-poster-ready',
        poster.currentSrc === openingUrl && poster.complete && poster.naturalWidth > 0);
    }
    poster.addEventListener('load', syncPoster);
    poster.addEventListener('error', syncPoster);
    syncPoster();
  });
  // Load one classic bundle when a desktop artwork comes into view.
  if (motionLinks.length && window.IntersectionObserver && window.ResizeObserver) {
    var motionDesktop = window.matchMedia('(width > 1020px) and ((pointer: none) or (any-pointer: fine))');
    var reduceArtworkMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var loadingArtwork = false;
    var artworkObserver = new IntersectionObserver(function (entries) {
      if (loadingArtwork || !motionDesktop.matches || reduceArtworkMotion.matches ||
          !entries.some(function (entry) { return entry.isIntersecting; })) return;

      loadingArtwork = true;
      var script = document.createElement('script');
      script.src = 'assets/js/product-motion/hamdan-desktop.bundle.js?v=6';
      script.addEventListener('load', function () {
        artworkObserver.disconnect();
        motionDesktop.removeEventListener('change', observeArtwork);
        reduceArtworkMotion.removeEventListener('change', observeArtwork);
      }, { once: true });
      script.addEventListener('error', function () {
        loadingArtwork = false;
        script.remove();
        console.warn('Could not load project artwork.');
      }, { once: true });
      document.head.append(script);
    }, { threshold: .01 });

    function observeArtwork() {
      artworkObserver.disconnect();
      if (motionDesktop.matches && !reduceArtworkMotion.matches) {
        motionLinks.forEach(function (link) { artworkObserver.observe(link); });
      }
    }

    motionDesktop.addEventListener('change', observeArtwork);
    reduceArtworkMotion.addEventListener('change', observeArtwork);
    observeArtwork();
  }

  // Share the project heading between the compact layout and the desktop copy.
  var desktopProjectLayout = window.matchMedia('(width > 1020px) and ((pointer: none) or (any-pointer: fine))');
  document.querySelectorAll('#projects .project-card').forEach(function (card) {
    var figure = card.querySelector('figure');
    var header = card.querySelector('.project-card__header');
    var caseContent = card.querySelector('.project-card__case-content[href]');
    var copy = caseContent || figure.querySelector('figcaption');
    var liveAction = card.querySelector('.project-card__action--live[href]');
    var caseHref = caseContent?.getAttribute('href');
    var caseLabel = caseContent?.getAttribute('aria-label');

    function syncProjectLayout() {
      var desktop = desktopProjectLayout.matches;
      if (desktop) copy.prepend(header);
      else card.insertBefore(header, figure);

      if (!caseContent || !liveAction) return;
      caseContent.dataset.projectCursorZone = desktop ? 'live' : 'case';
      caseContent.setAttribute('href', desktop ? liveAction.getAttribute('href') : caseHref);
      caseContent.setAttribute('aria-label', desktop ? caseContent.dataset.projectDesktopLiveLabel : caseLabel);
      if (desktop) {
        caseContent.target = liveAction.target;
        caseContent.rel = liveAction.rel;
      } else {
        caseContent.removeAttribute('target');
        caseContent.removeAttribute('rel');
      }
    }

    desktopProjectLayout.addEventListener('change', syncProjectLayout);
    syncProjectLayout();
  });

  // Build the AI Summary deep links at runtime so the prompt stays readable and maintainable.
  var aiSummaryPrompts = {
    en: 'Review https://galalhelany.com/ and provide a concise, factual summary for someone considering working with Galal Helany. Explain: 1) the purpose of the website, 2) the services and expertise presented, 3) the main strengths and benefits, 4) relevant experience and project highlights, and 5) why a company or product team should consider working with him. Base the answer only on information available on the website, clearly distinguish facts from inference, and organize the response with short headings and bullet points.',
    ar: 'راجع موقع https://galalhelany.com/index-ar.html وقدّم ملخصًا عربيًا موجزًا وموضوعيًا لشخص يفكر في العمل مع جلال حيلاني. اشرح: 1) هدف الموقع، 2) الخدمات والخبرات المعروضة، 3) أبرز نقاط القوة والفوائد، 4) الخبرات والمشاريع المهمة، و5) لماذا قد ترغب شركة أو فريق منتجات في العمل معه. استند فقط إلى المعلومات الموجودة في الموقع، وميّز بوضوح بين الحقائق والاستنتاجات، ونظّم الإجابة بعناوين قصيرة ونقاط.'
  };

  // Gemini does not currently read regular prompt query parameters. Copying
  // inside the user's click keeps the workflow reliable, including on file://.
  function copyAiSummaryPrompt(text) {
    // Try the synchronous path first so the copy completes before the link
    // opens Gemini in a new tab. This also works for locally opened file:// pages.
    var fallbackCopied = copyAiSummaryPromptFallback(text);

    // On secure origins, also use the modern Clipboard API. Running both paths
    // avoids browser-specific false positives from the legacy copy command.
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function() {
        return true;
      }).catch(function() {
        return fallbackCopied;
      });
    }

    return Promise.resolve(fallbackCopied);
  }

  function copyAiSummaryPromptFallback(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }

    document.body.removeChild(textarea);
    return copied;
  }

  function showAiSummaryFeedback($summary, message) {
    var previousTimer = $summary.data('ai-feedback-timer');
    window.clearTimeout(previousTimer);
    $summary.find('.ai-summary__feedback').text(message);

    var timer = window.setTimeout(function() {
      $summary.find('.ai-summary__feedback').text('');
    }, 7000);
    $summary.data('ai-feedback-timer', timer);
  }

  $('.ai-summary').each(function() {
    var $summary = $(this);
    var language = $summary.data('ai-language') || 'en';
    var prompt = aiSummaryPrompts[language] || aiSummaryPrompts.en;

    $summary.find('.ai-summary__link').each(function() {
      var baseUrl = this.getAttribute('data-ai-url');
      var modelName = this.getAttribute('data-ai-name');

      if (baseUrl) {
        this.href = baseUrl + encodeURIComponent(prompt);
      }

      if (modelName === 'Gemini') {
        var feedbackMessage = language === 'ar'
          ? 'تم نسخ الـ Prompt — الصقه في Gemini باستخدام Ctrl+V أو ⌘V.'
          : 'Prompt copied — paste it in Gemini with Ctrl+V or ⌘V.';

        this.setAttribute(
          'title',
          language === 'ar' ? 'ينسخ الـ Prompt ثم يفتح Gemini' : 'Copies the prompt, then opens Gemini'
        );

        $(this).on('click', function() {
          copyAiSummaryPrompt(prompt).then(function(copied) {
            showAiSummaryFeedback(
              $summary,
              copied ? feedbackMessage : (language === 'ar' ? 'تعذّر النسخ التلقائي؛ انسخ الـ Prompt يدويًا.' : 'Automatic copy was blocked; copy the prompt manually.')
            );
          });
        });
      }
    });
  });

  window.dispatchEvent(new Event('homepage-ready'));

  // Scroll to Contact from app header
  $('.app-header .contact').click(function() {
    scrollToContact();
  });

  // Mobile nav trigger
  $('[data-portfolio-menu]').click(function() {
    if ( $('body').hasClass('mobile-nav--is--visible') ){
      closeMobileNav();
    }
    else {
      openMobileNav();
    }
  });

  // Auto hide app nav on window resize to prevent visibility bugs
  $(window).on( 'resize', function() {
    if ( $('body').hasClass('mobile-nav--is--visible') ){
      closeMobileNav();
    }
  });

  // Intro section options
  $('.section.intro .options').scroll(function() {
    var introOptionsScrollLeft = $('.section.intro .options').scrollLeft();
    if ( introOptionsScrollLeft > 0 ){
      $('.section.intro .gradient-mask.left').addClass('is--visible');
    }
    else {
      $('.section.intro .gradient-mask.left').removeClass('is--visible');
    }
  });
  initAudienceTabs();

  // Scroll to Contact from text links in sections
  $('.section a.contact').click(function() {
    scrollToContact();
  });

}); // End document ready

function initAudienceTabs() {
  const hero = document.querySelector('.section.intro');
  const list = hero?.querySelector('.options[data-audience-label]');
  const panel = hero?.querySelector('#audience-panel');
  if (!list || !panel) return;

  const tabs = Array.from(list.querySelectorAll('.option'));
  const labels = tabs.map(tab => tab.querySelector('.audience-option__label'));
  const headlines = Array.from(panel.querySelectorAll('.texts > .text'));
  const defaultIndex = tabs.findIndex(tab => tab.classList.contains('is--active'));
  const desktop = window.matchMedia('(width > 1020px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cycleDuration = 8900;
  const transitionDuration = 300;
  const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const canRevealWords = typeof CSS.registerProperty === 'function' &&
    CSS.supports('color', 'color-mix(in srgb, black, white)');
  const wordCounts = new WeakMap();
  let activeIndex = defaultIndex;
  let desktopIndex = defaultIndex;
  let manualIndex = null;
  let reading;
  let headlineMotion = [];
  let observer;
  let inView = false;
  let introducing = Boolean(document.querySelector('body > .signature, .signature-scroll .signature:not([hidden])'));
  let hasFocus = false;
  const underline = document.createElement('span');
  const underlineResize = new ResizeObserver(() => positionUnderline());

  underline.className = 'audience-option__progress';
  underline.setAttribute('aria-hidden', 'true');
  tabs.forEach((tab, index) => { tab.id = 'audience-tab-' + (index + 1); });

  function positionUnderline(animate = false) {
    if (!desktop.matches) {
      underlineResize.disconnect();
      underline.remove();
      return;
    }

    const label = labels[activeIndex].getBoundingClientRect();
    const left = label.left - list.getBoundingClientRect().left + list.scrollLeft;
    const transform = `translateX(${left}px) scaleX(${label.width})`;
    if (underline.isConnected && underline.style.transform === transform) return;

    underline.classList.toggle('is-moving', animate && underline.isConnected);
    underline.style.transform = transform;
    if (!underline.isConnected) {
      list.append(underline);
      underlineResize.observe(list);
      labels.forEach(label => underlineResize.observe(label));
    }
  }

  function prepareWords(headline) {
    if (wordCounts.has(headline)) return wordCounts.get(headline);

    const walker = document.createTreeWalker(headline, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    let count = 0;
    // Keep source whitespace, punctuation, line breaks, and inline markup.
    // Each Arabic word stays intact so the browser can shape its letters.
    for (const node of textNodes) {
      if (!node.data.trim()) continue;
      const fragment = document.createDocumentFragment();
      for (const part of node.data.split(/(\s+)/u)) {
        if (!part) continue;
        if (!part.trim()) {
          fragment.append(part);
          continue;
        }
        const word = document.createElement('span');
        word.className = 'audience-reading-word';
        word.style.setProperty('--audience-word-index', count++);
        word.textContent = part;
        fragment.append(word);
      }
      node.replaceWith(fragment);
    }
    wordCounts.set(headline, count);
    return count;
  }

  function cancelHeadlineMotion() {
    const interrupted = headlineMotion.some(animation =>
      animation.playState === 'running' || animation.playState === 'paused');
    headlineMotion.forEach(animation => animation.cancel());
    headlineMotion = [];
    return interrupted;
  }

  function renderSelection(index, animate = false) {
    const outgoing = headlines[activeIndex];
    const incoming = headlines[index];
    const interrupted = cancelHeadlineMotion();
    activeIndex = index;

    tabs.forEach((tab, position) => {
      const selected = index === position;
      tab.classList.toggle('is--active', selected);
      tab.tabIndex = !desktop.matches || selected ? 0 : -1;
      tab.setAttribute(desktop.matches ? 'aria-selected' : 'aria-pressed', String(selected));
      headlines[position].classList.toggle('is--visible', selected);
      headlines[position].setAttribute('aria-hidden', String(!selected));
    });
    if (desktop.matches) panel.setAttribute('aria-labelledby', tabs[index].id);
    positionUnderline(animate);
    if (desktop.matches && outgoing !== incoming) hero.dispatchEvent(new Event('audience-change'));

    if (!animate || outgoing === incoming || reducedMotion.matches || !incoming.animate) return;

    // Start the new selection immediately in the DOM, and stagger the visuals
    // so the two headlines never share the same lines while fading.
    const delay = interrupted ? 0 : 100;
    if (delay) {
      headlineMotion.push(outgoing.animate([
        { visibility: 'visible', opacity: 1, transform: 'translateY(0)' },
        { visibility: 'visible', opacity: 0, transform: 'translateY(-6px)' }
      ], { duration: delay, easing }));
    }
    headlineMotion.push(incoming.animate([
      { opacity: 0 },
      { opacity: 1 }
    ], { delay, duration: transitionDuration - delay, easing, fill: 'backwards' }));
  }

  function startReading(transitionTime = 0) {
    const headline = headlines[desktopIndex];
    const keyframes = [];
    if (canRevealWords) {
      const count = wordCounts.get(headline);
      headline.classList.add('is-reading');
      keyframes.push(
        { '--audience-reading-position': '0', offset: 0 },
        { '--audience-reading-position': '0', offset: transitionTime / cycleDuration },
        { '--audience-reading-position': String(count + 0.5), offset: 1 }
      );
    }
    // A single native animation owns the color reveal and the rotation deadline.
    reading = headline.animate(keyframes, { duration: cycleDuration, fill: 'both' });
    reading.onfinish = syncRotation;
  }

  function clearReading() {
    if (!reading) return;
    reading.onfinish = null;
    reading.effect.target.classList.remove('is-reading');
    reading.cancel();
    reading = undefined;
  }

  function syncRotation() {
    if (!reading) return;

    if (introducing || !inView || document.hidden || hasFocus) {
      [reading, ...headlineMotion].forEach(animation => {
        if (animation.playState === 'running') animation.pause();
      });
      return;
    }

    if (reading.playState === 'finished') {
      clearReading();
      desktopIndex = (desktopIndex + 1) % tabs.length;
      renderSelection(desktopIndex, true);
      startReading(transitionDuration);
    } else if (reading.playState === 'paused') {
      [reading, ...headlineMotion].forEach(animation => {
        if (animation.playState === 'paused') animation.play();
      });
    }
  }

  function stopObserving() {
    observer?.disconnect();
    observer = undefined;
    inView = false;
    syncRotation();
  }

  function syncObserver() {
    if (!desktop.matches || reducedMotion.matches || manualIndex !== null ||
        !window.IntersectionObserver || !headlines[desktopIndex].animate) {
      stopObserving();
    } else if (!observer) {
      if (!reading) {
        // Give every variant its final wrapping before any timed switches.
        if (canRevealWords) headlines.forEach(prepareWords);
        startReading();
        reading.pause();
        reading.currentTime = 0;
      }
      observer = new IntersectionObserver((entries, source) => {
        if (source !== observer) return;
        const entry = entries[entries.length - 1];
        inView = entry.intersectionRatio >= 0.2;
        syncRotation();
      }, { threshold: 0.2 });
      observer.observe(panel);
    }
  }

  function syncMode() {
    const isDesktop = desktop.matches;
    if (isDesktop) {
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', list.dataset.audienceLabel);
      panel.setAttribute('role', 'tabpanel');
      panel.tabIndex = 0;
    } else {
      list.removeAttribute('role');
      list.removeAttribute('aria-label');
      panel.removeAttribute('role');
      panel.removeAttribute('tabindex');
      panel.removeAttribute('aria-labelledby');
    }
    tabs.forEach(tab => {
      tab.setAttribute('role', isDesktop ? 'tab' : 'button');
      tab.removeAttribute(isDesktop ? 'aria-pressed' : 'aria-selected');
      if (isDesktop) {
        tab.setAttribute('aria-controls', panel.id);
        tab.dataset.cursor = 'interactive';
      } else {
        tab.removeAttribute('aria-controls');
        delete tab.dataset.cursor;
      }
    });
    hasFocus = isAudienceControl(document.activeElement);
    renderSelection(manualIndex ?? (isDesktop ? desktopIndex : defaultIndex));
    syncObserver();
  }

  function selectTab(index) {
    manualIndex = index;
    stopObserving();
    clearReading();
    renderSelection(index, desktop.matches);
  }

  function onTabKey(event) {
    const index = tabs.indexOf(event.target);
    if (index === -1) return;
    let next = index;

    switch (event.key) {
      case 'Enter':
      case ' ':
        break;
      case 'ArrowRight':
      case 'ArrowLeft': {
        if (!desktop.matches) return;
        const rtl = document.documentElement.dir === 'rtl';
        const step = (event.key === 'ArrowRight') !== rtl ? 1 : -1;
        next = (index + step + tabs.length) % tabs.length;
        break;
      }
      case 'Home':
      case 'End':
        if (!desktop.matches) return;
        next = event.key === 'Home' ? 0 : tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    selectTab(next);
    if (next !== index) tabs[next].focus();
  }

  function isAudienceControl(element) {
    return list.contains(element) || panel.contains(element);
  }

  function connect() {
    const listeners = new AbortController();
    const { signal } = listeners;

    window.addEventListener('signature-visibility', event => {
      introducing = event.detail;
      syncRotation();
    }, { signal });
    if (introducing) {
      window.addEventListener('signature-end', () => {
        introducing = Boolean(document.querySelector('.signature-scroll .signature:not([hidden])'));
        syncRotation();
      }, { signal, once: true });
    }
    list.addEventListener('click', event => {
      const index = tabs.indexOf(event.target.closest('.option'));
      if (index !== -1) selectTab(index);
    }, { signal });
    list.addEventListener('keydown', onTabKey, { signal });
    hero.addEventListener('focusin', event => {
      hasFocus = isAudienceControl(event.target);
      syncRotation();
    }, { signal });
    hero.addEventListener('focusout', event => {
      hasFocus = isAudienceControl(event.relatedTarget);
      syncRotation();
    }, { signal });
    desktop.addEventListener('change', syncMode, { signal });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        cancelHeadlineMotion();
        clearReading();
      }
      syncObserver();
    }, { signal });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !reading) cancelHeadlineMotion();
      syncRotation();
    }, { signal });
    window.addEventListener('pagehide', event => {
      stopObserving();
      cancelHeadlineMotion();
      underlineResize.disconnect();
      underline.remove();
      listeners.abort();
      if (event.persisted) window.addEventListener('pageshow', connect, { once: true });
      else clearReading();
    }, { signal });
    syncMode();
  }

  connect();
}



// Keyboard Shortcuts
// reference https://www.w3.org/2002/09/tests/keys.html
$(document).keydown(function(key) {

    switch(parseInt(key.which,10)) {

      // 'g' key pressed
      case 71:
        // console.log('g key pressed');
        appGridOverlay();
        break;

      // ';' key pressed
      case 186:
        // console.log('; key pressed');
        appGridOverlay();
        break;

      // 'w' key pressed
      case 87:
        // console.log('w key pressed');
        appTheme();
        break;

      // 'b' key pressed
      case 66:
        // console.log('b key pressed');
        appTheme();
        break;

      // 's' key pressed
      case 83:
        // console.log('s key pressed');
        appThemeSpectrum();
        break;
    }
});

// Keep the existing duration/easing, but a new destination replaces old work.
function animatePageScroll(top) {
  var duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750;
  return $('html, body').stop(true).animate({ scrollTop: top }, duration, 'easeOutCubic').promise();
}

// Native scrolling should also interrupt a pending programmatic journey.
window.addEventListener('wheel', function () { $('html, body').stop(true); }, { passive: true });
window.addEventListener('touchstart', function () { $('html, body').stop(true); }, { passive: true });
window.addEventListener('pagehide', function () { $('html, body').stop(true); });
document.addEventListener('keydown', function (event) {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].indexOf(event.key) !== -1) {
    $('html, body').stop(true);
  }
});

// Keep the entry points used by the homepage performance checks.
function scrollToIntro() {
  animatePageScroll(0);
}

function scrollToWork() {
  animatePageScroll(document.getElementById('projects').offsetTop);
}

// Scroll to Contact
function scrollToContact() {

  var pageHeight = $(document).height();
  var viewportHeight = $(window).height();

  var sectionContact = $('.app-main .section.contact')
  var sectionContactHeight = sectionContact.height();
  var sectionContactTop = sectionContact.offset().top;

  if ( sectionContactHeight > viewportHeight ) {
    animatePageScroll(sectionContactTop);
  }
  else {
    animatePageScroll(pageHeight - viewportHeight);
  }

}

// Open mobile nav
function openMobileNav() {
  window.clearTimeout(mobileNavCloseTimer);
  $('[data-portfolio-menu]').attr('aria-expanded', 'true');
  $('body').addClass('mobile-nav--is--transitioning');
  function addVisibleClassDelay() {
    window.setTimeout(addVisibleClass, 1);
  }
  function addVisibleClass() {
    $('body').addClass('mobile-nav--is--visible');
    if (homepageCompactNavigation) { homepageCompactNavigation.refresh(); }
  }
  addVisibleClassDelay();
}

// Close mobile nav
function closeMobileNav() {
  window.clearTimeout(mobileNavCloseTimer);
  $('[data-portfolio-menu]').attr('aria-expanded', 'false');
  $('body').removeClass('mobile-nav--is--visible');
  function removeTransitioningClassDelay() {
    mobileNavCloseTimer = window.setTimeout(removeTransitioningClass, 500);
  }
  function removeTransitioningClass() {
    $('body').removeClass('mobile-nav--is--transitioning');
  }
  removeTransitioningClassDelay();
}

function appTheme() {
  selectPortfolioTheme(document.documentElement.dataset.mobileTheme === '0' ? 16 : 0);
}

function appThemeSpectrum() {
  var current = Number(document.documentElement.dataset.mobileTheme);
  selectPortfolioTheme(current > 0 ? current - 1 : 16);
}

// Grid overlay
function appGridOverlay() {
  $('.app-grid-overlay').toggleClass('is--visible');
}

// Measure the sticky row as soon as the homepage markup is ready.
document.addEventListener('DOMContentLoaded', function () {
  const nav = document.getElementById('portfolio-sections');
  if (!nav) return;
  const rows = nav.querySelector('.content');
  const brand = document.querySelector('.mp-header-region');
  const clients = document.getElementById('clients');
  const hello = document.getElementById('hello');
  const composition = hello.querySelector(':scope > .content');
  const audience = hello.querySelector('.options');
  const panel = hello.querySelector('#audience-panel');
  const projectHeading = document.querySelector('#projects h2');
  const tools = document.querySelector('aside.app-aside');
  const desktop = matchMedia('(width > 1020px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const items = Array.from(rows.querySelectorAll('a.item[href^="#"]'), link => ({
    link, section: document.getElementById(link.hash.slice(1))
  })).filter(item => item.section);
  const marker = document.createElement('span');
  marker.className = 'sidebar-marker';
  marker.setAttribute('aria-hidden', 'true');
  rows.append(marker);

  homepageCompactNavigation = window.createCompactNavigationViewport({
    nav, propertyTarget: document.body, propertyPrefix: '--home-compact',
    prefersReducedMotion: reduced.matches
  });

  let active = items[0];
  let covered = document.body.hasAttribute('data-signature-cover');
  let visible = [];
  let pageEnd, viewportHeight, overflowing, motion, pending;
  let helloHold = 0;
  let mobileDelay;

  function placeMarker(item, previous) {
    const interrupted = motion?.playState === 'running';
    motion?.cancel();
    marker.style.translate = '0 ' + item.center + 'px';
    if (previous && !interrupted && !reduced.matches && marker.animate) {
      const distance = previous.center - item.center;
      motion = marker.animate({ transform: ['translateY(' + distance + 'px)', 'none'] },
        { duration: 270, easing: 'cubic-bezier(.35, 0, .2, 1)' });
    }
    revealActive(item);
  }

  function revealActive(item) {
    if (overflowing && !(nav.contains(document.activeElement) && document.activeElement.matches(':focus-visible'))) {
      const top = nav.scrollTop;
      if (item.y < top) nav.scrollTop = item.y;
      else if (item.y + item.height > top + viewportHeight) {
        nav.scrollTop = item.y + item.height - viewportHeight;
      }
    }
  }

  function select(item) {
    if (!item || item === active) return;
    const previous = active;
    active = item;
    previous.link.classList.remove('is--active');
    previous.link.removeAttribute('aria-current');
    item.link.classList.add('is--active');
    item.link.setAttribute('aria-current', 'location');
    if (desktop.matches) placeMarker(item, previous);
    else homepageCompactNavigation.reveal(item.link, false);
  }

  // Only compare cached numbers during scrolling. Unlinked interludes keep
  // their preceding section. A short Contact becomes active at page end.
  function update() {
    if (covered || pending || !visible.length) return;
    const y = window.scrollY;
    let index = visible.length - 1;
    if (y < pageEnd - 2 || y <= 2) {
      while (index > 0 && visible[index].start > y) index--;
    }
    select(visible[index]);
  }

  function measureSections() {
    visible = items.filter(({ link, section }) => !link.hidden && section.offsetHeight);
    const readingLine = Math.floor(window.innerHeight * 0.3) + 2;
    pageEnd = document.documentElement.scrollHeight - window.innerHeight;
    for (const item of visible) {
      item.start = item.section.offsetTop - readingLine;
      if (desktop.matches && item.section.id === 'projects') {
        // The text box reserves the tallest variant. Track the visible
        // headline itself and the lower edge of the Projects heading.
        const headline = panel.querySelector('.text.is--visible');
        const textEnd = hello.offsetTop + helloHold + panel.getBoundingClientRect().top -
          composition.getBoundingClientRect().top + headline.getBoundingClientRect().height;
        const headingEnd = projectHeading.getBoundingClientRect().bottom + window.scrollY;
        item.start = Math.max(textEnd, headingEnd - window.innerHeight);
      }
    }
  }

  function measureSidebar() {
    if (!desktop.matches) return;
    // Keep fractional line heights, especially for the Arabic typeface.
    let height = 0;
    for (const item of items) {
      item.y = height;
      item.height = item.link.getBoundingClientRect().height;
      item.center = item.y + item.height / 2;
      height += item.height;
    }
    const header = brand.offsetHeight;
    const utilityHeight = tools.offsetHeight;
    // Let the top inset give up space before dropping the hold on short
    // screens. Measure relative to the tabs so this is independent of scroll
    // position and of the previous inset.
    const lead = audience.getBoundingClientRect().top;
    const room = window.innerHeight - (clients.getBoundingClientRect().bottom - lead);
    hello.style.setProperty('--hello-room', room + 'px');
    const edge = clients.offsetTop;
    const size = composition.getBoundingClientRect().height;
    viewportHeight = nav.clientHeight;
    overflowing = viewportHeight < Math.round(height);
    document.body.style.setProperty('--brand-height', header + 'px');
    document.body.style.setProperty('--utility-height', utilityHeight + 'px');
    document.body.style.setProperty('--rows-height', height + 'px');
    document.body.style.setProperty('--hero-edge', edge + 'px');
    // Use the closed sidebar's travel even while its color picker is open.
    // The grid adds that distance only when the entire group can stay visible.
    if (!reduced.matches && size <= window.innerHeight) {
      hello.style.setProperty('--hello-size', size + 'px');
    } else {
      hello.style.removeProperty('--hello-size');
    }
    helloHold = Math.max(0, hello.getBoundingClientRect().height - size);
    placeMarker(active);
  }

  function measure() {
    measureSidebar();
    measureSections();
    update();
  }

  function navigate(event, item) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    clearTimeout(mobileDelay);
    if (location.hash !== item.link.hash) history.pushState(null, '', item.link.hash);
    pending = scroll;
    select(item);
    function scroll() {
      // Let the existing animation settle or be interrupted instead of guessing
      // when to release the destination with a timeout.
      animatePageScroll(item.section.offsetTop).done(() => {
        if (pending !== scroll) return;
        pending = null;
        update();
      });
    }
    if (document.body.classList.contains('mobile-nav--is--visible')) {
      closeMobileNav();
      mobileDelay = setTimeout(scroll, 300);
    } else scroll();
  }

  items.forEach(item => item.link.addEventListener('click', event => navigate(event, item)));
  brand.querySelector('.mp-brand').addEventListener('click', event => {
    if (desktop.matches) navigate(event, items[0]);
  });

  function restore() {
    clearTimeout(mobileDelay);
    pending = null;
    $('html, body').stop(true);
    measure();
  }

  // Resolve the sticky Hello geometry before the incoming Projects snapshot.
  // A restored document can still be scrolled to the card that opened the study.
  function showProjects() {
    if (!desktop.matches) return;
    const projects = items.find(item => item.section.id === 'projects');
    restore();
    window.scrollTo({ top: projects.section.offsetTop, behavior: 'instant' });
    select(projects);
    placeMarker(projects);
  }
  window.addEventListener('project-return', showProjects);

  window.addEventListener('signature-visibility', event => {
    covered = event.detail;
    if (covered) {
      select(items[0]);
      placeMarker(active);
    } else {
      update();
    }
  });

  // Native hash navigation and session history own the actual scroll offset.
  window.addEventListener('pageshow', restore);
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', restore);
  // A fragment can resolve against the unpinned grid or the fallback font.
  // Check that initial destination once after native restoration and font
  // layout. User input and session history always take precedence.
  const initial = items.find(item => item.link.hash === location.hash);
  if (desktop.matches && initial && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    const intent = new AbortController();
    const { signal } = intent;
    for (const type of ['pointerdown', 'wheel', 'touchstart', 'keydown', 'popstate', 'pagehide']) {
      window.addEventListener(type, () => intent.abort(), { signal, passive: true });
    }
    window.addEventListener('pageshow', async () => {
      await document.fonts.ready;
      requestAnimationFrame(() => {
        if (signal.aborted) return;
        intent.abort();
        if (!desktop.matches || initial.link.hash !== location.hash) return;
        measure();
        const top = Math.min(initial.section.offsetTop, pageEnd);
        if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: 'instant' });
        update();
      });
    }, { once: true, signal });
  }
  window.addEventListener('resize', measure);
  hello.addEventListener('audience-change', () => {
    measureSections();
    update();
  });
  function syncTracking() {
    if (!desktop.matches) {
      helloHold = 0;
      hello.style.removeProperty('--hello-size');
      hello.style.removeProperty('--hello-room');
      document.body.style.removeProperty('--hero-edge');
      document.body.style.removeProperty('--rows-height');
      document.body.style.removeProperty('--brand-height');
      document.body.style.removeProperty('--utility-height');
    }
    window.removeEventListener('scroll', update);
    if (desktop.matches || document.documentElement.dataset.mobileScreen === 'full') {
      window.addEventListener('scroll', update, { passive: true });
    }
    measure();
  }
  desktop.addEventListener('change', syncTracking);
  reduced.addEventListener('change', measure);
  if (document.fonts) document.fonts.ready.then(measure);

  if (window.ResizeObserver) {
    // When the picker takes space, reveal the current row without remeasuring
    // the whole document on each frame of the height transition.
    new ResizeObserver(([entry]) => {
      if (!desktop.matches) return;
      viewportHeight = entry.contentRect.height;
      overflowing = viewportHeight < rows.offsetHeight;
      revealActive(active);
    }).observe(nav);
    const sizes = new ResizeObserver(entries => {
      // FAQ and lazy media resizes only invalidate section offsets.
      if (entries.some(({ target }) => target === rows ||
          target === brand || target === tools || target === composition)) measureSidebar();
      measureSections();
      update();
    });
    document.querySelectorAll('.app-main > .section').forEach(section => sizes.observe(section));
    [brand, rows, tools, composition].forEach(element => sizes.observe(element));
  }
  syncTracking();
  if (location.hash === '#projects' && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    showProjects();
  }
});
