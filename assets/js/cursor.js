(function () {
  'use strict';

  var cursorMedia = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

  if (!document.body) {
    return;
  }

  var clientMarquee = document.getElementById('clients');
  var projects = document.getElementById('projects');
  var projectCursorTemplate = document.getElementById('project-card-cursor');
  var projectLiveLabel = projectCursorTemplate &&
    projectCursorTemplate.content.querySelector('[data-project-cursor-label]').textContent;
  var desktopProjectLayout = window.matchMedia('(width > 1020px) and ((pointer: none) or (any-pointer: fine))');
  var cursor = document.createElement('div');
  cursor.className = 'site-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="site-cursor__halo">' +
    (clientMarquee || projects ? '<span class="site-cursor__client-ripple"></span>' +
      '<svg class="site-cursor__client-arrow" width="20" height="20" viewBox="0 0 24 24" ' +
      'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M7 17 17 7M7 7h10v10"/></svg>' : '') +
    '</span><span class="site-cursor__dot"></span>' +
    '<span class="site-cursor__caret"></span>' +
    '<span class="site-cursor__zoom"><span class="site-cursor__zoom-bar"></span>' +
    '<span class="site-cursor__zoom-bar site-cursor__zoom-bar--vertical"></span></span>' +
    '<span class="site-cursor__magnifier"><span class="site-cursor__magnifier-text"></span>' +
    '<span class="site-cursor__magnifier-logo"></span></span>';
  document.body.appendChild(cursor);

  var magnifierText = cursor.querySelector('.site-cursor__magnifier-text');
  var magnifierLogo = cursor.querySelector('.site-cursor__magnifier-logo');
  var isCaseStudyPage = document.body.classList.contains('case-study-page');
  var magnifierSize = 174;
  var magnifierZoom = 1.55;
  var activeHeading = null;
  var activeLogo = null;
  var activeClientLink = null;
  var activeProjectCard = null;
  var projectFigure = null;
  var projectArtwork = null;
  var projectLabel = null;
  var pendingHeading = null;
  var pendingLogo = null;
  var pointerX = -80;
  var pointerY = -80;
  var cursorFrame = null;
  var pointerTarget = null;
  var activeParagraph = null;
  var headingStylesDirty = true;
  var enabled = false;

  // The regular experience logos inherit the active site color. These values
  // are applied only to the cloned SVG inside the lens, revealing each
  // company's original identity without changing the page design.
  var originalLogoColors = {
    'ICS / Innovation Consulting & Solutions': ['#818285', '#27B6A9', '#27B6A9', '#02021E'],
    'Digital Wink LTD': ['#005DAC', '#005DAC'],
    'Variin': ['#000000', '#000000', '#4EB1BA'],
    'Larsa': ['#006CA2', '#006CA2', '#006CA2'],
    'Data Masher': ['#F10000', '#F10000'],
    'Workato': ['#67EADD'],
    'Digital Upgrade ME': ['#2E3192', '#FFCC66', '#2E3192', '#2E3192', '#FFCC66'],
    'Aktarr': ['#FE4296'],
    'Agenda': ['#185E65']
  };

  function clearMagnifier() {
    if (!activeHeading && !activeLogo) { return; }
    activeHeading = null;
    activeLogo = null;
    magnifierText.textContent = '';
    magnifierLogo.textContent = '';
    cursor.classList.remove('is-magnifier', 'is-logo-magnifier');
  }

  function mirrorHeadingContent(heading) {
    var styleProperties = [
      'color',
      'display',
      'font-family',
      'font-size',
      'font-style',
      'font-weight',
      'letter-spacing',
      'line-height',
      'margin-top',
      'margin-right',
      'margin-bottom',
      'margin-left',
      'padding-top',
      'padding-right',
      'padding-bottom',
      'padding-left',
      'text-align',
      'text-decoration',
      'text-transform',
      'white-space',
      'word-break',
      'overflow-wrap',
      'direction'
    ];

    var fragment = document.createDocumentFragment();
    Array.from(heading.childNodes).forEach(function (node) {
      fragment.appendChild(node.cloneNode(true));
    });

    var sourceElements = Array.from(heading.querySelectorAll('*'));
    var mirroredElements = Array.from(fragment.querySelectorAll('*'));

    mirroredElements.forEach(function (mirroredElement, index) {
      var sourceElement = sourceElements[index];
      if (!sourceElement) {
        return;
      }

      mirroredElement.removeAttribute('id');
      var sourceStyles = window.getComputedStyle(sourceElement);
      styleProperties.forEach(function (property) {
        mirroredElement.style.setProperty(property, sourceStyles.getPropertyValue(property));
      });
    });
    magnifierText.replaceChildren(fragment);
  }

  // Recreate only the active heading inside the circular lens. Positioning the
  // enlarged copy opposite the pointer makes the lens behave like a magnifier
  // without duplicating the page or reading unrelated content.
  function renderMagnifier(heading) {
    if (!heading) {
      clearMagnifier();
      return;
    }

    var bounds = heading.getBoundingClientRect();
    var localX = pointerX - bounds.left;
    var localY = pointerY - bounds.top;

    if (activeHeading !== heading || headingStylesDirty) {
      // Snapshot computed values before changing the live lens. Typography
      // only changes on entry, font load, resize, theme or reading-size changes.
      var styles = window.getComputedStyle(heading);
      var properties = ['fontFamily', 'fontSize', 'fontStyle', 'fontWeight', 'lineHeight',
        'letterSpacing', 'textAlign', 'textTransform', 'whiteSpace', 'direction', 'color', 'padding'];
      var values = properties.map(function (property) { return styles[property]; });
      mirrorHeadingContent(heading);
      properties.forEach(function (property, index) { magnifierText.style[property] = values[index]; });
      activeHeading = heading;
      activeLogo = null;
      magnifierLogo.textContent = '';
      headingStylesDirty = false;
    }

    var width = bounds.width + 'px';
    if (magnifierText.style.width !== width) { magnifierText.style.width = width; }
    magnifierText.style.transform = 'translate3d(' +
      (magnifierSize / 2 - localX * magnifierZoom) + 'px,' +
      (magnifierSize / 2 - localY * magnifierZoom) + 'px,0) scale(' + magnifierZoom + ')';

    toggleClass('is-logo-magnifier', false);
    toggleClass('is-magnifier', true);
  }

  function renderLogoMagnifier(logo) {
    if (!logo) {
      clearMagnifier();
      return;
    }

    if (activeLogo !== logo) {
      var sourceSvg = logo.querySelector('svg');
      var item = logo.closest('.item');
      var company = item ? item.querySelector('.company') : null;
      var companyName = company ? company.textContent.trim() : '';
      var colors = originalLogoColors[companyName];

      magnifierLogo.textContent = '';
      magnifierText.textContent = '';
      activeHeading = null;
      activeLogo = logo;

      if (sourceSvg) {
        var logoClone = sourceSvg.cloneNode(true);
        logoClone.removeAttribute('width');
        logoClone.removeAttribute('height');

        // The visible Variin mark uses two monochrome shapes. Restore the
        // cyan overlap that completes the original-color version in the lens.
        if (companyName === 'Variin' && logoClone.querySelectorAll('path').length === 2) {
          var accentPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          accentPath.setAttribute('d', 'M31.9849 35.3291H42.4899L44.8711 29.7646H30.8711L31.2456 31.7635L31.6105 33.5979L31.7833 34.5047L31.8697 34.9581L31.9849 35.3291Z');
          logoClone.appendChild(accentPath);
        }

        if (colors) {
          logoClone.querySelectorAll('path').forEach(function (path, index) {
            path.setAttribute('fill', colors[index] || colors[colors.length - 1]);
          });
        }

        if (companyName === 'Agenda') {
          var agendaPath = logoClone.querySelector('path');
          if (agendaPath) {
            agendaPath.setAttribute('stroke', '#034881');
            agendaPath.setAttribute('stroke-width', '2');
          }
        }

        magnifierLogo.appendChild(logoClone);
      }
    }

    toggleClass('is-magnifier', true);
    toggleClass('is-logo-magnifier', true);
  }

  function toggleClass(name, value) {
    if (cursor.classList.contains(name) !== value) { cursor.classList.toggle(name, value); }
  }

  // Borrow the existing cursor for the philosophy scene. Only its artwork
  // travels. Hit testing always belongs to the physical pointer.
  var guide;
  function releaseGuide(follow) {
    if (!guide) return;
    var current = guide;
    guide = null;
    var from = cursor.getBoundingClientRect();
    current.motion.onfinish = null;
    current.motion.cancel();
    current.turn.cancel();
    current.fade.cancel();
    current.box.remove();
    cursor.classList.remove('is-guided');
    current.arrow.remove();
    if (follow && pointerTarget) {
      // The offset decays independently of new pointer samples.
      cursor.animate({ translate: [(from.left - pointerX) + 'px ' + (from.top - pointerY) + 'px', '0 0'] },
        { duration: 230, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
  }

  function guideWords(event) {
    if (!enabled || !window.matchMedia('(width > 1020px)').matches) return;
    if (guide) return;
    var { scene, start, drag, emphasis, interval, duration } = event.detail;
    var sign = document.documentElement.dir === 'rtl' ? -1 : 1;
    var gap = Math.max(10, window.innerWidth * 0.009);
    // Measure the shaped runs once. The grid rows themselves span the viewport.
    var lines = Array.from(scene.children, function (line) {
      var range = document.createRange();
      range.selectNodeContents(line);
      return range.getBoundingClientRect();
    });
    var left = Math.min(lines[0].left, lines[1].left) - 8;
    var right = Math.max(lines[0].right, lines[1].right) + 8;
    var anchor = { x: sign > 0 ? right : left, y: lines[1].bottom + 8 };
    var end = { x: sign > 0 ? left : right, y: lines[0].top - 8 };
    function target(line) {
      return { x: (sign > 0 ? line.right : line.left) + gap * sign,
        y: line.top + line.height / 2 };
    }
    var first = target(lines[0]), second = target(lines[1]);
    var box = document.createElement('span');
    box.className = 'site-cursor__selection';
    box.setAttribute('aria-hidden', 'true');
    var arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    arrow.setAttribute('class', 'site-cursor__guide');
    arrow.setAttribute('viewBox', '0 0 24 24');
    arrow.innerHTML = '<path fill="currentColor" d="M0 12 22 2 17 12 22 22Z"/>';
    var ease = 'cubic-bezier(0.3, 0.05, 0.2, 1)';
    var initial = pointerTarget ? { x: pointerX, y: pointerY } :
      { x: anchor.x + sign * 88, y: anchor.y + 55 };
    var bend = { x: anchor.x + (initial.x - anchor.x) * 0.38 + sign * 12,
      y: anchor.y + (initial.y - anchor.y) * 0.38 - 12 };
    var leave = drag.fadeAt + drag.fade;
    function frame(point, time, angle, scale, opacity, easing) {
      return { point, time, angle, scale, opacity, easing: easing || ease };
    }
    var path = [
      frame(initial, 0, 20, 1, 0, 'ease-in'),
      frame(bend, drag.approach * 0.48, 34, 1, 1, 'ease-out'),
      frame(anchor, drag.approach, 34, 1, 1),
      frame(anchor, drag.begin - drag.press, 34, 1, 1),
      frame(anchor, drag.begin, 34, 0.83, 1, 'cubic-bezier(0.32, 0.04, 0.22, 1)'),
      frame(end, drag.end, 34, 0.83, 1),
      frame(end, drag.releaseAt, 34, 0.83, 1),
      frame(end, drag.fadeAt, 34, 1, 1),
      frame(end, leave, 34, 1, 1, 'ease-in-out'),
      frame({ x: first.x, y: end.y - 14 }, emphasis + 90, -15, 1, 1, 'ease-out'),
      frame(first, emphasis + 220, -8, 1, 1),
      frame(first, emphasis + interval * 0.65, -8, 1, 1),
      frame(second, emphasis + interval + 180, 7, 1, 1),
      frame(second, duration - 240, 7, 1, 1),
      frame(second, duration, 7, 1, 0)
    ];
    cursor.append(box, arrow);
    cursor.classList.add('is-guided');
    // Position and extents interpolate in the very same keyframe segment.
    // The box grows back from the hotspot, keeping the press corner fixed.
    var motion = cursor.animate(path.map(function (step) {
      var full = step.time >= drag.end && step.time <= leave;
      return { transform: 'translate3d(' + step.point.x + 'px,' + step.point.y + 'px,0)',
        width: (full ? right - left : 0) + 'px',
        height: (full ? anchor.y - end.y : 0) + 'px',
        easing: step.easing, offset: step.time / duration };
    }), { duration, fill: 'both' });
    var turn = arrow.animate(path.map(function (step) {
      return { transform: 'translateY(-50%) scaleX(' + sign + ') rotate(' + step.angle + 'deg) scale(' + step.scale + ')',
        opacity: step.opacity, offset: step.time / duration, easing: step.easing };
    }), { duration, fill: 'both' });
    var fade = box.animate([{ opacity: 1 }, { opacity: 1, offset:
      (drag.fadeAt - drag.begin) / (leave - drag.begin) }, { opacity: 0 }],
      { delay: drag.begin, duration: leave - drag.begin, fill: 'forwards' });
    motion.startTime = turn.startTime = fade.startTime = start;
    fade.onfinish = function () { box.remove(); };
    guide = { motion, turn, arrow, box, fade };
    motion.onfinish = function () { releaseGuide(true); };
  }

  if (document.body.classList.contains('homepage-page')) {
    window.addEventListener('signature-guide', guideWords);
    window.addEventListener('signature-end', function () { releaseGuide(false); });
  }

  function renderProjectCursor(zone) {
    var card = zone ? zone.closest('.project-card') : null;
    if (activeProjectCard !== card) {
      if (activeProjectCard) {
        activeProjectCard.classList.remove('is-project-cursor-visible');
      }
      activeProjectCard = card;
      projectFigure = card && card.querySelector('figure');
      projectArtwork = card && card.querySelector('.project-card__cursor');
      if (projectFigure && !projectArtwork && projectCursorTemplate) {
        projectArtwork = projectCursorTemplate.content.firstElementChild.cloneNode(true);
        projectFigure.append(projectArtwork);
      }
      projectLabel = projectArtwork && projectArtwork.querySelector('[data-project-cursor-label]');
    }
    if (!projectFigure || !projectLabel) return;

    var bounds = projectFigure.getBoundingClientRect();
    var header = zone.closest('.project-card__header');
    var top = header ? header.getBoundingClientRect().top - bounds.top : 0;
    var size = 160;
    var x = Math.max(8, Math.min(bounds.width - size - 8, pointerX - bounds.left - size / 2));
    var y = Math.max(top + 8, Math.min(bounds.height - size - 8, pointerY - bounds.top - size / 2));
    var live = zone.dataset.projectCursorZone === 'live';
    var arabic = document.documentElement.lang === 'ar';
    var text = live
      ? (card.dataset.projectLiveLabel || projectLiveLabel)
      : (arabic ? 'عرض الحالة' : 'View case');
    if (projectLabel.textContent !== text) projectLabel.textContent = text;
    projectArtwork.style.setProperty('--project-cursor-x', x + 'px');
    projectArtwork.style.setProperty('--project-cursor-y', y + 'px');
    var brandedLive = live && (projects?.contains(card) || zone.matches('.project-card__media-link') ||
      (desktopProjectLayout.matches && card.dataset.productId === 'masaa'));
    projectArtwork.classList.toggle('project-card__cursor--branded', brandedLive);
    card.classList.toggle('is-project-cursor-live', live);
    card.classList.add('is-project-cursor-visible');
  }

  function renderCursor() {
    cursorFrame = null;
    var target = pointerTarget;
    if (!enabled || document.hidden || !target || !target.isConnected) {
      hideCursor();
      return;
    }
    var projectZone = target.closest('.project-card [data-project-cursor-zone]');
    var projectCursorZone = projectZone && !projectZone.closest('.project-card__actions') ? projectZone : null;
    var unlinkedProjectMedia = desktopProjectLayout.matches && !projectZone && target.closest(
      '#projects .project-card__media[data-product-motion]'
    );
    renderProjectCursor(projectCursorZone);
    toggleClass('is-project-region', Boolean(unlinkedProjectMedia || (desktopProjectLayout.matches && projectCursorZone)));
    if (projectZone || unlinkedProjectMedia || isNativeCursorTarget(target)) {
      hideSiteCursor();
      return;
    }
    updateTarget(target);
    if (pendingLogo) {
      renderLogoMagnifier(pendingLogo);
    } else {
      renderMagnifier(pendingHeading);
    }
    // A direct transform avoids cascading inherited position variables through
    // every cloned heading/SVG descendant on every pointer frame.
    cursor.style.transform = 'translate3d(' + pointerX + 'px,' + pointerY + 'px,0)';
    toggleClass('is-visible', true);
  }

  function hideCursor() {
    releaseGuide(false);
    window.cancelAnimationFrame(cursorFrame);
    cursorFrame = null;
    pointerTarget = null;
    renderProjectCursor(null);
    toggleClass('is-project-region', false);
    hideSiteCursor();
  }

  function hideSiteCursor() {
    activeParagraph = null;
    pendingHeading = null;
    pendingLogo = null;
    clearMagnifier();
    updateClientLink(null);
    ['is-visible', 'is-interactive', 'is-client-link', 'is-text', 'is-gallery-zoom-in',
      'is-gallery-zoom-out', 'is-pressed'].forEach(function (name) { toggleClass(name, false); });
  }

  function isNativeCursorTarget(target) {
    return Boolean(target.closest(
      'input, textarea, select, iframe, [contenteditable="true"]'
    ));
  }

  function isInteractiveTarget(target) {
    // Keep the audience options' existing cursor treatment after adding keyboard semantics.
    if (target.closest('.section.intro .option[role="button"]')) {
      return false;
    }
    return Boolean(target.closest(
      'a, button, label, summary, [role="button"], [data-cursor="interactive"]'
    ));
  }

  function onPointerMove(event) {
    if (event.pointerType && event.pointerType !== 'mouse') {
      hideCursor();
      return;
    }

    var target = event.type === 'pointerout' ? event.relatedTarget : event.target;
    pointerTarget = target instanceof Element ? target : null;
    pointerX = event.clientX;
    pointerY = event.clientY;
    releaseGuide(true);
    if (!cursorFrame) { cursorFrame = window.requestAnimationFrame(renderCursor); }
  }

  function updateClientLink(link) {
    if (link === activeClientLink) { return; }
    if (activeClientLink) {
      activeClientLink.style.removeProperty('--client-logo-hover-x');
      activeClientLink.style.removeProperty('--client-logo-hover-origin');
    }
    activeClientLink = link;
    if (!link) { return; }

    // Bring a partly visible link inside the marquee without seeking the track.
    var viewport = clientMarquee.getBoundingClientRect();
    var item = link.getBoundingClientRect();
    var left = item.left - viewport.left;
    var right = viewport.right - item.right;
    var shift = Math.max(0, -left) - Math.max(0, -right);
    if (shift) { link.style.setProperty('--client-logo-hover-x', shift + 'px'); }
    if (Math.min(left, right) < 6) {
      link.style.setProperty('--client-logo-hover-origin', left < right ? 'left' : 'right');
    }
  }

  function updateTarget(target) {
    var clientLink = clientMarquee ? target.closest('#clients .client-logo-marquee__item') : null;
    updateClientLink(clientLink);
    var isExternalLink = Boolean(clientLink);
    toggleClass('is-client-link', isExternalLink);

    var viewerImage = target.closest('[data-viewer="desktop"] [data-case-lightbox-media]');
    var galleryZoomOut = viewerImage && viewerImage.classList.contains('is-zoomed');
    var galleryZoomIn = viewerImage ? !galleryZoomOut : target.closest('[data-case-carousel-zoom], [data-mosaic-audit-zoom]');
    // Experience-logo lenses are homepage-only. Their SVG clone is recolored
    // with the original palette while the visible logo remains theme-aware.
    pendingLogo = isCaseStudyPage || galleryZoomIn || galleryZoomOut
      ? null
      : target.closest('.section.background .logo');
    // Keep the lens on the original editorial text as well as section headings.
    pendingHeading = pendingLogo || galleryZoomIn || galleryZoomOut
      ? null
      : target.closest('h2, .principle-word, .section.background .company, .contact-interest');
    var isInteractive = !pendingLogo && !pendingHeading && !galleryZoomIn && !galleryZoomOut &&
      isInteractiveTarget(target);
    var paragraph = !pendingLogo && !pendingHeading && !isInteractive
      ? target.closest('p')
      : null;

    if (paragraph && paragraph !== activeParagraph) {
      var paragraphStyles = window.getComputedStyle(paragraph);
      var paragraphLineHeight = parseFloat(paragraphStyles.lineHeight);
      var paragraphFontSize = parseFloat(paragraphStyles.fontSize) || 16;
      var caretHeight = Number.isFinite(paragraphLineHeight) ? paragraphLineHeight : paragraphFontSize * 1.25;
      cursor.style.setProperty('--site-cursor-caret-height', Math.max(16, Math.min(caretHeight, 42)) + 'px');
    }
    activeParagraph = paragraph;
    toggleClass('is-interactive', isInteractive && !isExternalLink);
    toggleClass('is-text', Boolean(paragraph));
    toggleClass('is-gallery-zoom-in', Boolean(galleryZoomIn));
    toggleClass('is-gallery-zoom-out', Boolean(galleryZoomOut));
  }

  document.addEventListener('case-study:zoom-change', function (event) {
    if (enabled && event.target instanceof Element && event.target.matches(':hover')) updateTarget(event.target);
  });

  document.addEventListener('pointerdown', function (event) {
    if (enabled && (!event.pointerType || event.pointerType === 'mouse')) {
      cursor.classList.add('is-pressed');
    }
  }, { passive: true });

  document.addEventListener('pointerup', function () {
    cursor.classList.remove('is-pressed');
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', hideCursor);
  window.addEventListener('blur', hideCursor);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      hideCursor();
    }
  });

  function invalidateStyles() {
    headingStylesDirty = true;
    activeParagraph = null;
  }
  var styleObserver = new MutationObserver(invalidateStyles);
  function mobileAppIsVisible() {
    return document.documentElement.hasAttribute('data-mobile-active');
  }
  function start() {
    if (enabled || !cursorMedia.matches || mobileAppIsVisible() || document.body.hasAttribute('data-reading-focus')) { return; }
    enabled = true;
    document.documentElement.classList.add('custom-cursor-enabled');
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    [clientMarquee, projects].forEach(function (surface) {
      if (!surface) return;
      surface.addEventListener('pointerover', onPointerMove, { passive: true });
      surface.addEventListener('pointerout', onPointerMove, { passive: true });
    });
    // Observe only shell attributes, never the moving cursor subtree.
    styleObserver.observe(document.body, { attributes: true });
    styleObserver.observe(document.documentElement, { attributes: true });
    invalidateStyles();
  }
  function stop() {
    enabled = false;
    document.removeEventListener('pointermove', onPointerMove);
    [clientMarquee, projects].forEach(function (surface) {
      if (!surface) return;
      surface.removeEventListener('pointerover', onPointerMove);
      surface.removeEventListener('pointerout', onPointerMove);
    });
    styleObserver.disconnect();
    hideCursor();
    document.documentElement.classList.remove('custom-cursor-enabled');
  }
  window.addEventListener('resize', invalidateStyles, { passive: true });
  if (document.fonts) { document.fonts.addEventListener('loadingdone', invalidateStyles); }
  function syncCursor() {
    if (cursorMedia.matches && !mobileAppIsVisible() && !document.body.hasAttribute('data-reading-focus')) start();
    else if (enabled) stop();
  }
  if (document.querySelector('[data-reader]')) window.addEventListener('reading:preferences', syncCursor);
  cursorMedia.addEventListener('change', syncCursor);
  window.addEventListener('mobile-portfolio-routechange', syncCursor);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', start);
  start();
}());
