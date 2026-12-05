(function () {
  'use strict';

  var cursorMedia = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

  if (!document.body) {
    return;
  }

  var clientMarquee = document.getElementById('clients');
  var cursor = document.createElement('div');
  cursor.className = 'site-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="site-cursor__halo">' +
    (clientMarquee ? '<span class="site-cursor__client-ripple"></span>' +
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

  function renderCursor() {
    cursorFrame = null;
    var target = pointerTarget;
    if (!enabled || document.hidden || !target || !target.isConnected || isNativeCursorTarget(target)) {
      hideCursor();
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
    window.cancelAnimationFrame(cursorFrame);
    cursorFrame = null;
    pointerTarget = null;
    activeParagraph = null;
    pendingHeading = null;
    pendingLogo = null;
    clearMagnifier();
    updateClientLink(null);
    ['is-visible', 'is-interactive', 'is-text', 'is-gallery-zoom-in',
      'is-gallery-zoom-out', 'is-pressed'].forEach(function (name) { toggleClass(name, false); });
  }

  function isNativeCursorTarget(target) {
    return Boolean(target.closest(
      'input, textarea, select, iframe, [contenteditable="true"], ' +
      '.project-card--dual [data-project-cursor-zone]'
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
    if (!cursorFrame) { cursorFrame = window.requestAnimationFrame(renderCursor); }
  }

  function updateClientLink(link) {
    if (link === activeClientLink) { return; }
    if (activeClientLink) {
      activeClientLink.style.removeProperty('--client-logo-hover-x');
      activeClientLink.style.removeProperty('--client-logo-hover-origin');
    }
    activeClientLink = link;
    toggleClass('is-client-link', Boolean(link));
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
    toggleClass('is-interactive', isInteractive && !clientLink);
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
    if (enabled || !cursorMedia.matches || mobileAppIsVisible()) { return; }
    enabled = true;
    document.documentElement.classList.add('custom-cursor-enabled');
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    if (clientMarquee) {
      clientMarquee.addEventListener('pointerover', onPointerMove, { passive: true });
      clientMarquee.addEventListener('pointerout', onPointerMove, { passive: true });
    }
    // Observe only shell attributes, never the moving cursor subtree.
    styleObserver.observe(document.body, { attributes: true });
    styleObserver.observe(document.documentElement, { attributes: true });
    invalidateStyles();
  }
  function stop() {
    enabled = false;
    document.removeEventListener('pointermove', onPointerMove);
    if (clientMarquee) {
      clientMarquee.removeEventListener('pointerover', onPointerMove);
      clientMarquee.removeEventListener('pointerout', onPointerMove);
    }
    styleObserver.disconnect();
    hideCursor();
    document.documentElement.classList.remove('custom-cursor-enabled');
  }
  window.addEventListener('resize', invalidateStyles, { passive: true });
  if (document.fonts) { document.fonts.addEventListener('loadingdone', invalidateStyles); }
  function syncCursor() {
    if (cursorMedia.matches && !mobileAppIsVisible()) start();
    else if (enabled) stop();
  }
  cursorMedia.addEventListener('change', syncCursor);
  window.addEventListener('mobile-portfolio-routechange', syncCursor);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', start);
  start();
}());
