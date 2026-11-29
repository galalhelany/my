(function () {
  'use strict';

  // Replace this centralized placeholder data with final case-study content later.
  var projects = {
    'enterprise-platform': {
      image: 'assets/img/projects/hamdan-awards-mockup.png',
      en: {
        title: 'Hamdan Awards',
        category: 'Enterprise Product · Multi-Role Workflows · Design System -Digital Ecosystem',
        summary: 'Designing a scalable digital ecosystem for award applications, evaluation, and management.',
        role: 'Lead Product Designer',
        timeline: '6 months',
        platform: 'Web',
        year: '2024',
        sector: 'Government · Education · Digital Platform',
        collaborator: 'Ashraqat Maher — UI/UX Designer',
        overview: 'This placeholder case study describes how a fragmented enterprise workflow could be transformed into one clear, scalable product experience. It is ready to be replaced with the real project context, responsibilities, and evidence.',
        challenge: 'Teams relied on disconnected tools and inconsistent processes, making everyday tasks slow and reducing visibility for decision-makers.'
      },
      ar: {
        title: 'جوائز حمدان',
        category: 'منظومة رقمية · تجربة مؤسسية · نظام تصميم',
        summary: 'تصميم منظومة رقمية قابلة للتوسع للتقديم على الجوائز وتقييمها وإدارتها.',
        role: 'مصمم منتجات رئيسي',
        timeline: '6 أشهر',
        platform: 'الويب',
        year: '2024',
        sector: 'حكومي · تعليم · منصة رقمية',
        collaborator: 'إشراقات ماهر — مصممة UI/UX',
        overview: 'تشرح دراسة الحالة التجريبية هذه كيف يمكن تحويل سير عمل مؤسسي متفرق إلى تجربة منتج واضحة وقابلة للتوسع. المحتوى جاهز للاستبدال بسياق المشروع الحقيقي والمسؤوليات والأدلة.',
        challenge: 'اعتمدت الفرق على أدوات منفصلة وعمليات غير متسقة، مما أبطأ المهام اليومية وقلل وضوح المعلومات أمام صناع القرار.'
      }
    },
    'mosaic-erp': {
      image: 'assets/img/projects/mosaic-arc-erp-mockup.png',
      en: {
        title: 'Mosaic — ARC ERP',
        category: 'Enterprise ERP · Systems Thinking · Complex Workflows',
        summary: 'Designing a scalable ERP for architectural hardware distribution.',
        role: 'Product Designer / UI/UX Designer',
        platform: 'Web · Responsive',
        sector: 'Construction · Architectural Hardware · B2B SaaS',
        overview: 'Mosaic is a specialized ARC ERP model for door, frame, and architectural hardware distributors.',
        challenge: 'The early design contained interface screens but lacked the architecture, workflows, design system, responsive foundations, and permission model required for a scalable enterprise product.'
      },
      ar: {
        title: 'Mosaic — ARC ERP',
        category: 'نظام ERP مؤسسي · تفكير منظومي · مسارات عمل معقدة',
        summary: 'تصميم نظام ERP قابل للتوسع لتوزيع التجهيزات المعمارية.',
        role: 'مصمم منتجات / مصمم UI/UX',
        platform: 'ويب متجاوب',
        sector: 'الإنشاءات · التجهيزات المعمارية · B2B SaaS',
        overview: 'Mosaic نموذج متخصص ضمن ARC ERP لموزعي الأبواب والإطارات والتجهيزات المعمارية.',
        challenge: 'احتوى التصميم المبكر على شاشات واجهة، لكنه افتقر إلى البنية ومسارات العمل ونظام التصميم وأسس التجاوب ونموذج الصلاحيات اللازمة لمنتج مؤسسي قابل للتوسع.'
      }
    },
    'workforce-system': {
      image: 'assets/img/projects/laffah-mockup.png',
      en: {
        title: 'Laffah',
        category: 'Consumer Product · E-commerce · Responsive Web',
        summary: 'Reimagining the digital ordering experience for a growing restaurant brand.',
        role: 'Product Designer',
        timeline: '10 weeks',
        platform: 'Responsive web',
        year: '2025',
        sector: 'Food & Beverage · E-commerce · Consumer',
        overview: 'This placeholder case study outlines a scalable B2B product approach for managers, employees, and administrators. Replace it later with the real workflows, constraints, and implementation details.',
        challenge: 'Different roles needed quick access to different actions, while legacy navigation and dense forms created avoidable errors and support requests.'
      },
      ar: {
        title: 'لفاح',
        category: 'منتج استهلاكي · تجارة إلكترونية · ويب متجاوب',
        summary: 'إعادة تصور تجربة الطلب الرقمي لعلامة مطاعم متنامية.',
        role: 'مصمم منتجات',
        timeline: '10 أسابيع',
        platform: 'ويب متجاوب',
        year: '2025',
        sector: 'أغذية ومشروبات · تجارة إلكترونية · مستهلك',
        overview: 'توضح دراسة الحالة التجريبية نهجًا قابلًا للتوسع لمنتج B2B يخدم المديرين والموظفين والمسؤولين. يمكن استبدالها لاحقًا بسير العمل والقيود وتفاصيل التنفيذ الحقيقية.',
        challenge: 'احتاج كل دور إلى وصول سريع لإجراءات مختلفة، بينما تسببت بنية التنقل القديمة والنماذج الكثيفة في أخطاء وطلبات دعم يمكن تجنبها.'
      }
    },
    'retail-dashboard': {
      image: 'assets/img/projects/abh-manufacturing-mockup.png',
      en: {
        title: 'ABH Manufacturing',
        category: 'B2B Product · Product Discovery · Responsive Web',
        summary: 'Transforming a complex product ecosystem into a scalable digital experience.',
        role: 'UX/UI Designer',
        timeline: '8 weeks',
        platform: 'Desktop web',
        year: '2025',
        sector: 'Manufacturing · B2B · Product Discovery',
        overview: 'This placeholder story presents a dashboard redesign focused on hierarchy, faster scanning, and more confident decisions. Replace the sample metrics with verified project results when available.',
        challenge: 'High-value data was spread across reports, forcing teams to spend too much time assembling information before they could make a decision.'
      },
      ar: {
        title: 'ABH Manufacturing',
        category: 'منتج B2B · اكتشاف المنتجات · ويب متجاوب',
        summary: 'تحويل منظومة منتجات معقدة إلى تجربة رقمية قابلة للتوسع.',
        role: 'مصمم UX/UI',
        timeline: '8 أسابيع',
        platform: 'ويب لسطح المكتب',
        year: '2025',
        sector: 'تصنيع · B2B · اكتشاف المنتجات',
        overview: 'تعرض هذه القصة التجريبية إعادة تصميم لوحة معلومات تركّز على التسلسل البصري وسرعة القراءة واتخاذ قرارات أكثر ثقة. يمكن استبدال المؤشرات التجريبية بنتائج موثقة لاحقًا.',
        challenge: 'كانت البيانات المهمة موزعة على تقارير متعددة، مما أجبر الفرق على قضاء وقت طويل في جمع المعلومات قبل اتخاذ القرار.'
      }
    },
    'service-marketplace': {
      image: 'assets/img/projects/ras-al-khaimah-awards.png',
      en: {
        title: 'Ras Al Khaimah Awards',
        category: 'Enterprise Product · Admin Dashboard · Workflow Optimization',
        summary: 'Streamlining administrative workflows for an awards management platform.',
        role: 'Product Designer',
        timeline: '14 weeks',
        platform: 'Mobile + web',
        year: '2025',
        sector: 'Government · Education · Awards Platform',
        overview: 'This placeholder case study shows how a two-sided marketplace can balance customer discovery with provider operations. Real interviews, journey maps, and conversion results can be inserted later.',
        challenge: 'Customers struggled to compare providers, while service teams lacked a consistent way to manage availability, requests, and booking changes.'
      },
      ar: {
        title: 'جوائز رأس الخيمة',
        category: 'منتج مؤسسي · لوحة إدارة · تحسين مسارات العمل',
        summary: 'تبسيط مسارات العمل الإدارية لمنصة إدارة الجوائز.',
        role: 'مصمم منتجات',
        timeline: '14 أسبوعًا',
        platform: 'الجوال والويب',
        year: '2025',
        sector: 'حكومي · تعليم · منصة جوائز',
        overview: 'توضح دراسة الحالة التجريبية كيف يمكن لسوق ثنائي الأطراف الموازنة بين اكتشاف العملاء وعمليات مقدمي الخدمة. يمكن إضافة المقابلات وخرائط الرحلة ونتائج التحويل الفعلية لاحقًا.',
        challenge: 'واجه العملاء صعوبة في مقارنة مقدمي الخدمة، بينما افتقرت فرق الخدمة إلى طريقة موحدة لإدارة التوفر والطلبات وتغييرات الحجز.'
      }
    },
    'design-system': {
      image: 'assets/img/client-logos/arab-organization.png',
      en: {
        title: 'Arab Tourism Organization',
        category: 'Information Architecture · UX/UI · Responsive Web',
        summary: 'Restructuring a content-rich digital experience for easier discovery.',
        role: 'Design System Lead',
        timeline: 'Ongoing',
        platform: 'Multi-platform',
        year: '2026',
        sector: 'Tourism · Public Sector · Content Platform',
        overview: 'This placeholder case study describes the foundations, governance, and product patterns behind a scalable design system. Component coverage and adoption data can replace the sample content later.',
        challenge: 'Product teams were recreating similar patterns independently, producing inconsistent interactions and slowing the design-to-development handoff.'
      },
      ar: {
        title: 'المنظمة العربية للسياحة',
        category: 'هندسة معلومات · UX/UI · ويب متجاوب',
        summary: 'إعادة هيكلة تجربة رقمية غنية بالمحتوى لتسهيل الاكتشاف.',
        role: 'قائد نظام التصميم',
        timeline: 'مستمر',
        platform: 'منصات متعددة',
        year: '2026',
        sector: 'سياحة · قطاع عام · منصة محتوى',
        overview: 'تصف دراسة الحالة التجريبية الأسس والحوكمة وأنماط المنتج وراء نظام تصميم قابل للتوسع. يمكن استبدال المحتوى التجريبي ببيانات تغطية المكونات والتبني لاحقًا.',
        challenge: 'كانت فرق المنتجات تعيد إنشاء أنماط متشابهة بشكل مستقل، مما أدى إلى تفاعلات غير متسقة وأبطأ عملية التسليم من التصميم إلى التطوير.'
      }
    }
  };

  var sharedCopy = {
    en: {
      labels: {
        role: 'Role',
        timeline: 'Timeline',
        platform: 'Platform',
        year: 'Year',
        sector: 'Sector',
        readTime: 'Read time',
        collaborator: 'Collaborator'
      },
      approach: [
        { text: 'Align stakeholders around the problem, audience, constraints, and measurable definition of success.', showInTldr: true },
        { text: 'Map priority journeys and simplify the information architecture before moving into interface details.', showInTldr: false },
        { text: 'Prototype the critical workflows, test assumptions, and iterate based on evidence and technical input.', showInTldr: true },
        { text: 'Document reusable patterns and provide development-ready specifications for a consistent handoff.', showInTldr: false }
      ],
      outcomes: [
        { text: '[Placeholder] Reduced time to complete the primary workflow by 30%.', showInTldr: true },
        { text: '[Placeholder] Improved consistency across the highest-traffic product journeys.', showInTldr: true },
        { text: '[Placeholder] Established reusable patterns that accelerated future releases.', showInTldr: true }
      ],
      imageAlt: 'Project interface collage',
      supportingCaption: 'Supporting visual placeholder — replace with final project imagery.',
      nextLabel: 'Next case study'
    },
    ar: {
      labels: {
        role: 'الدور',
        timeline: 'المدة',
        platform: 'المنصة',
        year: 'السنة',
        sector: 'القطاع',
        readTime: 'وقت القراءة',
        collaborator: 'المتعاونة'
      },
      approach: [
        { text: 'توحيد رؤية أصحاب المصلحة حول المشكلة والجمهور والقيود والتعريف القابل للقياس للنجاح.', showInTldr: true },
        { text: 'رسم رحلات الاستخدام ذات الأولوية وتبسيط بنية المعلومات قبل الانتقال إلى تفاصيل الواجهة.', showInTldr: false },
        { text: 'إنشاء نماذج أولية لسير العمل الأساسي واختبار الافتراضات والتكرار بناءً على الأدلة والمدخلات التقنية.', showInTldr: true },
        { text: 'توثيق الأنماط القابلة لإعادة الاستخدام وتقديم مواصفات جاهزة للتطوير لضمان تسليم متسق.', showInTldr: false }
      ],
      outcomes: [
        { text: '[محتوى تجريبي] تقليل وقت إكمال سير العمل الأساسي بنسبة 30٪.', showInTldr: true },
        { text: '[محتوى تجريبي] تحسين الاتساق عبر رحلات المنتج الأكثر استخدامًا.', showInTldr: true },
        { text: '[محتوى تجريبي] تأسيس أنماط قابلة لإعادة الاستخدام تسرّع الإصدارات المستقبلية.', showInTldr: true }
      ],
      imageAlt: 'مجموعة من واجهات المشروع',
      supportingCaption: 'صورة مساندة تجريبية — استبدلها بصور المشروع النهائية.',
      nextLabel: 'دراسة الحالة التالية'
    }
  };

  /* Keep case-study navigation aligned with the six projects on the homepage. */
  var slugs = Object.keys(projects);
  var pageParameters = new URLSearchParams(window.location.search);
  var requestedSlug = pageParameters.get('project');
  var requestedView = pageParameters.get('view');
  var isMosaicShell = /(?:^|\/)mosaic-arc-erp-case-study(?:-ar)?\.html$/.test(window.location.pathname);
  var defaultSlug = isMosaicShell ? 'mosaic-erp' : slugs[0];
  var slug = projects[requestedSlug] ? requestedSlug : defaultSlug;
  var isMosaicCaseStudy = slug === 'mosaic-erp';
  var readingView = requestedView === 'tldr' ? 'tldr' : 'details';
  var language = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  var caseStudyPaths = isMosaicCaseStudy
    ? { en: 'mosaic-arc-erp-case-study.html', ar: 'mosaic-arc-erp-case-study-ar.html' }
    : { en: 'hamdan-awards-case-study.html', ar: 'hamdan-awards-case-study-ar.html' };
  var project = projects[slug];
  var content = project[language];
  var copy = sharedCopy[language];
  var currentIndex = slugs.indexOf(slug);
  var nextSlug = slugs[(currentIndex + 1) % slugs.length];
  var supportingSlugs = [
    slugs[(currentIndex + 1) % slugs.length],
    slugs[(currentIndex + 2) % slugs.length]
  ];

  function setText(field, value) {
    var element = document.querySelector('[data-project-field="' + field + '"]');
    if (element) {
      element.textContent = value;
    }
  }

  function renderList(field, items) {
    var list = document.querySelector('[data-project-list="' + field + '"]');
    if (!list) {
      return;
    }

    list.textContent = '';
    items.forEach(function (item) {
      var itemData = typeof item === 'string' ? { text: item, showInTldr: true } : item;
      var listItem = document.createElement('li');
      listItem.textContent = itemData.text;
      listItem.setAttribute('data-reading-copy', '');
      listItem.setAttribute('data-reading-mode', itemData.showInTldr === false ? 'supporting' : 'essential');
      list.appendChild(listItem);
    });
  }

  setText('category', content.category);
  setText('title', content.title);
  setText('summary', content.summary);
  setText('role-label', copy.labels.role);
  setText('timeline-label', copy.labels.timeline);
  setText('platform-label', copy.labels.platform);
  setText('year-label', copy.labels.year);
  setText('sector-label', copy.labels.sector);
  setText('read-time-label', copy.labels.readTime);
  setText('collaborator-label', copy.labels.collaborator);
  setText('role', content.role);
  setText('timeline', content.timeline);
  setText('platform', content.platform);
  setText('year', content.year);
  setText('sector', content.sector);
  setText('collaborator', content.collaborator || '—');
  setText('overview', content.overview);
  setText('challenge', content.challenge);
  setText('gallery-caption-1', copy.supportingCaption);
  setText('gallery-caption-2', copy.supportingCaption);
  setText('next-label', copy.nextLabel);
  setText('next-title', projects[nextSlug][language].title);
  renderList('approach', copy.approach);
  renderList('outcomes', copy.outcomes);

  var heroImage = document.querySelector('[data-project-image="hero"]');
  if (heroImage) {
    heroImage.src = project.image;
    heroImage.alt = copy.imageAlt + ': ' + content.title;
  }

  supportingSlugs.forEach(function (supportingSlug, index) {
    var supportingImage = document.querySelector('[data-project-image="supporting-' + (index + 1) + '"]');
    if (supportingImage) {
      supportingImage.src = projects[supportingSlug].image;
      supportingImage.alt = copy.imageAlt + ': ' + projects[supportingSlug][language].title;
    }
  });

  function buildCaseStudyPath(targetLanguage, view) {
    var path = caseStudyPaths[targetLanguage];
    if (view !== 'tldr') {
      return path;
    }
    return path + '?view=tldr';
  }

  // Keep language controls on the current case study and reading mode.
  document.querySelectorAll('[data-project-language]').forEach(function (languageLink) {
    var targetLanguage = languageLink.getAttribute('data-project-language');
    languageLink.href = buildCaseStudyPath(targetLanguage, readingView);
  });

  // Footer AI links use the current project rather than the homepage prompt.
  // Gemini also receives the prompt through the clipboard because it does not
  // consistently preserve query-string prompts when opening a new chat.
  function getCaseStudySummaryPrompt() {
    var caseStudyUrl = 'https://galalhelany.com/' + caseStudyPaths[language];

    if (language === 'ar') {
      return 'راجع دراسة حالة ' + content.title + ' على ' + caseStudyUrl +
        ' وقدّم ملخصًا موجزًا ودقيقًا لمسؤول توظيف أو قائد منتج. وضّح سياق المشروع وهدفه، ودور جلال حيلاني وتعاونه مع الفريق، والمشكلات الأساسية للمستخدمين والعمليات، ومنهج البحث والتصميم، وأهم قرارات تجربة المستخدم والمنتج، وكيف تعمل مكونات المنظومة معًا، ثم النتائج والأثر والدروس المستفادة. اعتمد فقط على المعلومات المعروضة في دراسة الحالة، وافصل بوضوح بين الحقائق والاستنتاجات، واحترم ملاحظة السرية، ونظّم الإجابة بعناوين قصيرة ونقاط سهلة القراءة.';
    }

    return 'Review the ' + content.title + ' product-design case study at ' + caseStudyUrl +
      ' and provide a concise, factual summary for a recruiter or product leader. Explain the project context and objective, Galal Helany’s role and collaboration, the main user and operational problems, the research and design approach, the most important UX and product decisions, how the parts of the ecosystem work together, and the verified outcomes, impact, and key learning. Base the answer only on the case study, clearly distinguish facts from inference, respect the confidentiality note, and organize the response with short headings and scannable bullets.';
  }

  function fallbackCopyText(value) {
    var textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    document.body.removeChild(textarea);
    return copied;
  }

  function copyCaseStudyPrompt(value) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(value).then(function () {
        return true;
      }).catch(function () {
        return fallbackCopyText(value);
      });
    }
    return Promise.resolve(fallbackCopyText(value));
  }

  function initializeCaseStudyAiSummary() {
    var prompt = getCaseStudySummaryPrompt();

    document.querySelectorAll('.case-study-footer .ai-summary').forEach(function (summary) {
      var feedback = summary.querySelector('.ai-summary__feedback');

      summary.querySelectorAll('.ai-summary__link').forEach(function (link) {
        var baseUrl = link.getAttribute('data-ai-url');
        var modelName = link.getAttribute('data-ai-name');

        if (baseUrl) {
          link.href = baseUrl + encodeURIComponent(prompt);
        }

        if (modelName === 'Gemini') {
          link.title = language === 'ar'
            ? 'ينسخ نص دراسة الحالة ثم يفتح Gemini'
            : 'Copies the case-study prompt, then opens Gemini';
          link.addEventListener('click', function () {
            copyCaseStudyPrompt(prompt).then(function (copied) {
              if (!feedback) {
                return;
              }
              feedback.textContent = copied
                ? (language === 'ar'
                  ? 'تم نسخ النص — الصقه في Gemini باستخدام Ctrl+V أو ⌘V.'
                  : 'Prompt copied — paste it in Gemini with Ctrl+V or ⌘V.')
                : (language === 'ar'
                  ? 'تعذّر النسخ تلقائيًا. انسخ النص يدويًا بعد فتح Gemini.'
                  : 'Automatic copying was unavailable. Paste the prompt manually in Gemini.');
              window.clearTimeout(summary.aiFeedbackTimer);
              summary.aiFeedbackTimer = window.setTimeout(function () {
                feedback.textContent = '';
              }, 7000);
            });
          });
        }
      });
    });
  }

  initializeCaseStudyAiSummary();

  // Shared portfolio shell ---------------------------------------------------
  var body = document.body;
  var article = document.querySelector('.case-study-article');
  var navigationButton = document.querySelector('[data-portfolio-menu]');
  var navigationLinks = Array.from(document.querySelectorAll('.case-study-nav .item'));
  var mobileToc = document.querySelector('.mp-case-toc');
  var scrollingSection;
  var initialSectionHash = window.location.hash;

  function sectionLinkForHash(hash) {
    return navigationLinks.find(function (link) { return link.hash === hash; });
  }

  function sectionForLink(link) {
    var section = document.getElementById(link.hash.slice(1));
    return article && article.contains(section) ? section : null;
  }

  function readingViewForLocation() {
    var link = sectionLinkForHash(window.location.hash);
    var sectionView = link && link.getAttribute('data-reading-nav');
    return sectionView || (new URLSearchParams(window.location.search).get('view') === 'tldr' ? 'tldr' : 'details');
  }

  if (mobileToc && article) {
    // Keep the compact table of contents in sync with the article navigation.
    var chevron = mobileToc.querySelector('svg');
    var rows = navigationLinks.flatMap(function (link) {
      if (!sectionForLink(link)) return [];
      var row = document.createElement('li');
      var mode = link.getAttribute('data-reading-nav');
      if (mode) row.setAttribute('data-mobile-reading', mode);
      var anchor = document.createElement('a');
      anchor.href = link.hash;
      anchor.textContent = link.textContent;
      if (chevron) anchor.append(chevron.cloneNode(true));
      row.append(anchor);
      return [row];
    });
    mobileToc.replaceChildren(...rows);
  }
  var themeControl = document.querySelector('.app-aside .option.theme');
  var themeSlider = document.querySelector('.app-aside .option.theme .slider');
  var readingButtons = document.querySelectorAll('button[data-reading-view]');
  var conditionalNavigationLinks = document.querySelectorAll('[data-reading-nav]');
  var textSizeControl = document.querySelector('.app-aside .option.text-size');
  var textSizeSlider = textSizeControl ? textSizeControl.querySelector('.slider') : null;
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The reading switch and utility row remain separate fixed-position groups.
  function keepFloatingControlsClear() {
    var utilities = document.querySelector('.app-aside');
    var reading = document.querySelector('.case-study-reading-bar');
    if (!utilities || !reading) { return; }
    var compact = window.matchMedia('(max-width: 1020px)');
    var frame;
    var gap = 16;

    function update() {
      frame = null;
      if (reading.hasAttribute('data-mobile-reading-bar')) { return; }
      var bottom = '';
      if (compact.matches && utilities.getClientRects().length) {
        var bounds = utilities.getBoundingClientRect();
        // Layout coordinates exclude the switch's existing footer/reading-mode transforms.
        var left = reading.offsetLeft;
        var right = left + reading.offsetWidth;
        var inlineGap = Math.max(left - bounds.right, bounds.left - right);
        if (inlineGap < gap) {
          bottom = Math.max(0, window.innerHeight - bounds.top + gap).toFixed(2) + 'px';
        }
      }
      if (bottom) {
        if (reading.style.getPropertyValue('--case-reading-controls-bottom') !== bottom) {
          reading.style.setProperty('--case-reading-controls-bottom', bottom);
        }
      } else {
        reading.style.removeProperty('--case-reading-controls-bottom');
      }
    }

    function schedule() {
      if (!frame) { frame = window.requestAnimationFrame(update); }
    }

    if ('ResizeObserver' in window) {
      var observer = new ResizeObserver(function () {
        window.cancelAnimationFrame(frame);
        // Follow each expansion frame before paint; position changes do not resize either group.
        update();
      });
      observer.observe(utilities);
      observer.observe(reading);
    }
    utilities.addEventListener('transitionend', schedule);
    window.addEventListener('resize', schedule, { passive: true });
    compact.addEventListener('change', schedule);
    if (document.fonts) { document.fonts.ready.then(schedule); }
    update();
  }

  keepFloatingControlsClear();

  function setupMobileReadingBar() {
    const bar = document.querySelector('.case-study-reading-bar');
    const navigation = document.querySelector('#mobile-portfolio .mp-nav');
    if (!bar || !navigation) return;

    const root = document.documentElement;
    const mobile = window.matchMedia('(max-width: 1020px)');
    const originalPosition = document.createComment('Reading bar desktop position');
    bar.before(originalPosition);
    let previousY = 0;

    function measure() {
      root.style.setProperty('--mp-case-nav-height', navigation.getBoundingClientRect().height + 'px');
      root.style.setProperty('--mp-case-mode-height', bar.getBoundingClientRect().height + 'px');
    }

    function updateDirection() {
      const y = Math.max(0, window.scrollY);
      const delta = y - previousY;
      if (y > 8 && Math.abs(delta) < 12) return;
      bar.toggleAttribute('data-reading-bar-hidden', y > 8 && delta > 0);
      previousY = y;
    }

    function resetDirection() {
      if (!mobile.matches) return;
      previousY = Math.max(0, window.scrollY);
      bar.removeAttribute('data-reading-bar-hidden');
    }

    const observer = new ResizeObserver(measure);
    function syncViewport() {
      if (mobile.matches) {
        navigation.closest('#mobile-portfolio').before(bar);
        bar.setAttribute('data-mobile-reading-bar', '');
        root.setAttribute('data-mobile-reading-bar', '');
        resetDirection();
        measure();
        observer.observe(navigation);
        observer.observe(bar);
        window.addEventListener('scroll', updateDirection, { passive: true });
      } else {
        window.removeEventListener('scroll', updateDirection);
        observer.disconnect();
        root.removeAttribute('data-mobile-reading-bar');
        root.style.removeProperty('--mp-case-nav-height');
        root.style.removeProperty('--mp-case-mode-height');
        originalPosition.after(bar);
        bar.removeAttribute('data-mobile-reading-bar');
        bar.removeAttribute('data-reading-bar-hidden');
      }
    }
    mobile.addEventListener('change', syncViewport);
    window.addEventListener('pageshow', () => window.requestAnimationFrame(resetDirection));
    syncViewport();
  }

  setupMobileReadingBar();

  function initializeMetricCounters() {
    var counterElements = Array.from(document.querySelectorAll('.case-study-metrics strong'));
    if (!counterElements.length || prefersReducedMotion) {
      return;
    }

    var counters = counterElements.map(function (element) {
      var originalText = element.textContent.trim();
      var numberMatch = originalText.match(/[\d,]+(?:\.\d+)?/);
      if (!numberMatch) {
        return null;
      }

      var numericText = numberMatch[0].replace(/,/g, '');
      var decimalPoint = numericText.indexOf('.');
      var decimalPlaces = decimalPoint === -1 ? 0 : numericText.length - decimalPoint - 1;
      var target = Number(numericText);

      element.setAttribute('aria-label', originalText);

      return {
        element: element,
        originalText: originalText,
        prefix: originalText.slice(0, numberMatch.index),
        suffix: originalText.slice(numberMatch.index + numberMatch[0].length),
        target: target,
        decimalPlaces: decimalPlaces,
        usesGrouping: numberMatch[0].indexOf(',') !== -1
      };
    }).filter(Boolean);

    if (!counters.length) {
      return;
    }

    function formatCounterValue(counter, value) {
      var fixedValue = value.toFixed(counter.decimalPlaces);
      var parts = fixedValue.split('.');
      if (counter.usesGrouping) {
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      }
      return counter.prefix + parts.join('.') + counter.suffix;
    }

    counters.forEach(function (counter) {
      counter.element.textContent = formatCounterValue(counter, 0);
      counter.element.classList.add('is-counter-pending');
    });

    var hasAnimated = false;

    function animateCounters() {
      if (hasAnimated) {
        return;
      }
      hasAnimated = true;

      counters.forEach(function (counter, index) {
        window.setTimeout(function () {
          var startTime = null;
          var duration = 1600;

          counter.element.classList.add('is-counter-active');

          function updateCounter(timestamp) {
            if (startTime === null) {
              startTime = timestamp;
            }

            var progress = Math.min((timestamp - startTime) / duration, 1);
            var easedProgress = 1 - Math.pow(1 - progress, 3);
            var currentValue = counter.target * easedProgress;
            counter.element.textContent = formatCounterValue(counter, currentValue);

            if (progress < 1) {
              window.requestAnimationFrame(updateCounter);
            } else {
              counter.element.textContent = counter.originalText;
              counter.element.classList.remove('is-counter-pending', 'is-counter-active');
            }
          }

          window.requestAnimationFrame(updateCounter);
        }, index * 110);
      });
    }

    var metrics = document.querySelector('.case-study-metrics');
    if ('IntersectionObserver' in window && metrics) {
      var metricsObserver = new IntersectionObserver(function (entries) {
        if (!entries.some(function (entry) { return entry.isIntersecting; })) {
          return;
        }

        metricsObserver.disconnect();
        animateCounters();
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });

      metricsObserver.observe(metrics);
    } else {
      animateCounters();
    }
  }

  initializeMetricCounters();

  // All three product galleries share one data-driven carousel on the English and
  // Arabic pages. Generated slides keep image references out of the HTML.
  function padGalleryNumber(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function localizeGalleryNumber(value, galleryLanguage) {
    var formatted = padGalleryNumber(value);
    if (galleryLanguage !== 'ar') {
      return formatted;
    }

    var arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return formatted.replace(/\d/g, function (digit) {
      return arabicDigits[Number(digit)];
    });
  }

  function buildAwardsManagementSlides(galleryLanguage) {
    var assetRoot = 'assets/img/case-studies/hamdan/awards-management/';
    var slides = [
      ['00-mobile-awards-management.png', 'Three mobile screens for reviewing and filtering award applications', 'ثلاث شاشات جوال لمراجعة طلبات الجوائز وتصفيتها'],
      ['01-admin.webp', 'Administrator dashboard with a table of submissions and row actions', 'لوحة الإدارة تعرض جدول الطلبات وإجراءات كل طلب'],
      ['02-admin-detail.webp', 'Submission table with a tooltip for a row action', 'جدول الطلبات مع تلميح يوضح وظيفة أحد الأزرار'],
      ['03-judge.webp', 'Awards review table with color-coded statuses', 'جدول مراجعة الجوائز مع حالات مميّزة بالألوان'],
      ['04-team-lead.webp', 'Team lead dashboard with application filters and status badges', 'لوحة رئيس الفريق تعرض فلاتر الطلبات وشارات حالاتها'],
      ['05-team-lead-01.webp', 'Team lead dashboard with several filter menus open', 'لوحة رئيس الفريق مع عدة قوائم تصفية مفتوحة'],
      ['06-team-lead-02.webp', 'Application filters with options open above the results table', 'خيارات تصفية الطلبات مفتوحة فوق جدول النتائج'],
      ['07-team-lead-03.webp', 'Filtered applications with tan-highlighted rows', 'نتائج تصفية الطلبات مع صفوف مظلّلة باللون البيج'],
      ['08-team-lead-04.webp', 'Filtered applications with green-highlighted rows', 'نتائج تصفية الطلبات مع صفوف مظلّلة بالأخضر'],
      ['09-team-lead-05.webp', 'Filtered application records with status badges', 'سجلات الطلبات المصفّاة مع شارات توضح حالاتها'],
      ['10-team-lead-06.webp', 'Filtered applications with orange-highlighted rows', 'نتائج تصفية الطلبات مع صفوف مظلّلة بالبرتقالي'],
      ['11-team-lead-07.webp', 'Application results with several color-coded review statuses', 'نتائج الطلبات مع حالات مراجعة مميّزة بألوان مختلفة'],
      ['12-team-lead-08.webp', 'Application table with a tooltip over a row action', 'جدول الطلبات مع تلميح لإجراء خاص بأحد الطلبات'],
      ['13-team-lead-09.webp', 'Side panel listing field-judging requirements', 'لوحة جانبية تعرض متطلبات التحكيم الميداني'],
      ['14-team-lead-10.webp', 'Expanded application rows with evaluation and assignment details', 'صفوف موسّعة تعرض تفاصيل التقييم والإسناد'],
      ['15-team-lead-11.webp', 'Completed applications in the educational foundations awards', 'الطلبات المكتملة ضمن جوائز المؤسسات التعليمية'],
      ['16-team-lead-12.webp', 'Export menu for completed award applications', 'قائمة تصدير طلبات الجوائز المكتملة'],
      ['17-team-lead-13.webp', 'More actions menu in the completed applications table', 'قائمة الإجراءات الإضافية في جدول الطلبات المكتملة'],
      ['18-team-lead-14.webp', 'Awards dashboard with the category navigation expanded', 'لوحة الجوائز مع قائمة التنقّل بين الفئات موسّعة'],
      ['19-committee.webp', 'Dual committee dashboard with no records to display', 'لوحة اللجان الثنائية دون سجلات لعرضها'],
      ['20-committee-01.webp', 'Year selector open on the dual committee dashboard', 'قائمة اختيار السنة مفتوحة في لوحة اللجان الثنائية'],
      ['21-committee-02.webp', 'Applications review table showing results from multiple judges', 'جدول مراجعة الطلبات يعرض نتائج عدة محكّمين'],
      ['22-committee-03.webp', 'Applications review table with additional scoring columns', 'جدول مراجعة الطلبات مع أعمدة إضافية للدرجات'],
      ['23-committee-04.webp', 'Award applications table showing results across judging stages', 'جدول طلبات الجوائز يعرض نتائج مراحل التحكيم'],
      ['24-committee-05.webp', 'Judging results table with color-coded application statuses', 'جدول نتائج التحكيم مع حالات الطلبات مميّزة بالألوان'],
      ['25-committee-06.webp', 'Application results table with scores and judging status badges', 'جدول نتائج الطلبات يعرض الدرجات وشارات حالة التحكيم'],
      ['26-committee-07.webp', 'Judging results table with a row action tooltip', 'جدول نتائج التحكيم مع تلميح لإجراء خاص بأحد الصفوف'],
      ['27-committee-08.webp', 'Dialog for assigning a judge to the fourth stage', 'نافذة إسناد المرحلة الرابعة إلى محكّم'],
      ['28-committee-09.webp', 'Open judge selection menu for the fourth stage', 'قائمة اختيار المحكّم للمرحلة الرابعة'],
      ['29-committee-10.webp', 'Details panel with a breakdown of scores by criterion', 'لوحة التفاصيل تعرض الدرجات حسب معيار التقييم'],
      ['30-committee-11.webp', 'Committee edit panel with judging criteria fields', 'لوحة تعديل اللجنة مع حقول معايير التحكيم'],
      ['31-committee-12.webp', 'Add Application panel with a list of eligible entries to select', 'لوحة إضافة طلب مع قائمة بالطلبات المتاحة للاختيار'],
      ['32-committee-13.webp', 'Date range picker for the judging schedule', 'أداة اختيار نطاق التواريخ لجدول التحكيم'],
      ['33-committee-14.webp', 'Edit Dual Committee dialog', 'نافذة تعديل بيانات اللجنة الثنائية'],
      ['34-committee-15.webp', 'Dual committee management table with populated records', 'جدول إدارة اللجان الثنائية يعرض سجلات اللجان'],
      ['35-committee-16.webp', 'Dual committee records with a tooltip over a row action', 'سجلات اللجان الثنائية مع تلميح لإجراء خاص بأحد الصفوف'],
      ['36-committee-17.webp', 'Dual committee table showing additional columns and row controls', 'جدول اللجان الثنائية يعرض أعمدة إضافية وأزرار الإجراءات'],
      ['37-committee-18.webp', 'Dual committee table with a tooltip beside the row controls', 'جدول اللجان الثنائية مع تلميح بجوار أزرار الإجراءات']
    ];

    return slides.map(function (slide, index) {
      return {
        src: assetRoot + slide[0],
        alt: galleryLanguage === 'ar' ? slide[2] : slide[1],
        width: 1920,
        height: index === 0 ? 1080 : 1250
      };
    });
  }

  function buildApplicantPortalSlides(galleryLanguage) {
    var assetRoot = 'assets/img/case-studies/hamdan/applicant-portal/';
    var descriptions = [
      ['Applicant portal with cards for local, Gulf, and international competitions', 'منصة التقديم تعرض بطاقات المنافسات المحلية والخليجية والدولية'],
      ['Grid of video guides organized by award category', 'شبكة أدلة مرئية مرتبة حسب فئات الجوائز'],
      ['Participation guide displayed in a PDF viewer', 'دليل المشاركة معروض في عارض ملفات PDF'],
      ['Applicant profile with personal and contact information fields', 'ملف المتقدّم مع حقول البيانات الشخصية ومعلومات التواصل'],
      ['Local and Gulf competition cards with registration countdowns', 'بطاقات المنافسات المحلية والخليجية مع عدّ تنازلي للتسجيل'],
      ['Competitions page selected in the sidebar, with countdowns and Read More buttons', 'صفحة المنافسات محدّدة في القائمة الجانبية وتعرض العدّ التنازلي وأزرار اقرأ المزيد'],
      ['Competition calendar and award category cards', 'تقويم المنافسة وبطاقات فئات الجوائز'],
      ['Applicant dashboard with expanded navigation beside the welcome card', 'لوحة المتقدّم مع قائمة التنقّل الموسّعة بجوار بطاقة الترحيب'],
      ['Education award guidelines with expandable sections and application steps', 'إرشادات الجائزة التعليمية في أقسام قابلة للتوسيع مع خطوات التقديم'],
      ['Eligibility declarations with yes-or-no questions about training and prior participation', 'إقرارات الأهلية بأسئلة نعم أو لا عن التدريب والمشاركة السابقة'],
      ['Application form for applicant and school details with a progress indicator', 'نموذج بيانات المتقدّم والمدرسة مع مؤشر تقدّم الطلب'],
      ['Application form for the school address and contact details', 'نموذج عنوان المدرسة ومعلومات التواصل معها'],
      ['Attachments step with an upload area and two evidence files', 'خطوة المرفقات مع منطقة رفع الملفات وملفَّين من الأدلة'],
      ['Evidence attachments list with PDF icons and upload progress', 'قائمة مرفقات الأدلة مع رموز PDF ومؤشر تقدّم الرفع'],
      ['Confirmation that the award application was submitted', 'رسالة تؤكد إرسال طلب الجائزة'],
      ['Dialog showing judging criteria and a scoring matrix', 'نافذة تعرض معايير التحكيم وجدول توزيع الدرجات'],
      ['Terms and conditions with an option to accept them', 'الشروط والأحكام مع خيار الموافقة عليها']
    ];

    return descriptions.map(function (description, index) {
      return {
        src: assetRoot + 'applicant-' + padGalleryNumber(index + 1) + '.png',
        alt: galleryLanguage === 'ar' ? description[1] : description[0],
        width: 1920,
        height: 1229
      };
    });
  }

  function buildWebsiteSlides(galleryLanguage) {
    var assetRoot = 'assets/img/case-studies/hamdan/website/';
    var descriptions = [
      ['Education Awards page with an award ceremony banner and the site footer', 'صفحة الجوائز التعليمية مع صورة لحفل تكريم وتذييل الموقع'],
      ['Education Awards page listing award categories and their descriptions', 'صفحة الجوائز التعليمية تعرض الفئات ووصف كل جائزة'],
      ['Hamdan Foundation homepage with a portrait, action links, and summary statistics', 'الصفحة الرئيسية لمؤسسة حمدان مع صورة شخصية وروابط وأرقام موجزة'],
      ['Diagram of the foundation’s initiatives and related websites', 'مخطط يربط مبادرات المؤسسة بالمواقع ذات الصلة'],
      ['Homepage awards overview with an award ceremony photograph and a link', 'نبذة عن الجوائز في الصفحة الرئيسية مع صورة لحفل التكريم ورابط'],
      ['News section of the Hamdan Foundation homepage with article cards', 'قسم الأخبار في الصفحة الرئيسية لمؤسسة حمدان مع بطاقات المقالات']
    ];

    return descriptions.map(function (description, index) {
      return {
        src: assetRoot + 'website-' + padGalleryNumber(index + 1) + '.png',
        alt: galleryLanguage === 'ar' ? description[1] : description[0],
        width: 1920,
        height: 1255
      };
    });
  }

  function buildMosaicCreateRoleSlides(galleryLanguage) {
    var assetRoot = 'assets/img/projects/';
    var descriptions = [
      ['Create New Role screen with a filtered user search result', 'نموذج إنشاء دور مع نتيجة البحث عن مستخدم لإسناد الدور إليه'],
      ['Create New Role screen with the assigned-user list open', 'نموذج إنشاء دور مع قائمة المستخدمين مفتوحة'],
      ['Create New Role screen with the assigned-user search field active', 'حقل البحث نشط ضمن قائمة المستخدمين في نموذج إنشاء دور'],
      ['Create New Role screen before users are assigned', 'نموذج إنشاء دور قبل إسناده إلى أي مستخدم'],
      ['Configured System Admin role with assigned users and permission switches', 'دور مسؤول النظام مع المستخدمين المسند إليهم ومفاتيح تفعيل الصلاحيات'],
      ['Create New Role screen showing a duplicate-role error notification', 'نموذج إنشاء دور مع إشعار بأن اسم الدور مستخدم بالفعل'],
      ['Configured System Admin role with assigned users', 'دور مسؤول النظام مع قائمة المستخدمين المسند إليهم'],
      ['Create New Role form with role details and assigned users', 'نموذج إنشاء دور يعرض تفاصيل الدور والمستخدمين المسند إليهم'],
      ['Create New Role screen with expanded permission groups and checkboxes', 'نموذج إنشاء دور مع مجموعات صلاحيات موسّعة وخانات اختيار'],
      ['Create New Role screen with assigned users and collapsed permissions', 'نموذج إنشاء دور مع المستخدمين المسند إليهم والصلاحيات مطوية'],
      ['Create New Role screen while editing the role description', 'نموذج إنشاء دور أثناء تحرير وصف الدور'],
      ['Create New Role screen while entering a role name', 'نموذج إنشاء دور أثناء إدخال اسم الدور'],
      ['Roles list with the Create New Role action', 'قائمة الأدوار مع زر إنشاء دور جديد'],
      ['Roles list showing a successful role-creation notification', 'قائمة الأدوار مع إشعار بنجاح إنشاء الدور']
    ];

    return descriptions.map(function (description, index) {
      return {
        src: assetRoot + 'mosaic-create-role-' + padGalleryNumber(index + 1) + '.png',
        alt: galleryLanguage === 'ar' ? description[1] : description[0],
        width: 1440,
        height: 1024
      };
    });
  }

  function buildMosaicModifyRolesSlides(galleryLanguage) {
    var assetRoot = 'assets/img/projects/';
    var descriptions = [
      ['Roles list with the Edit Role action open', 'قائمة الأدوار مع خيار تعديل الدور في قائمة الإجراءات'],
      ['Edit Role screen showing the unsaved changes confirmation dialog', 'نافذة للتأكيد بشأن التغييرات غير المحفوظة أثناء تعديل الدور'],
      ['Edit Role screen with expanded permissions and selected access rules', 'نموذج تعديل دور مع صلاحيات موسّعة وقواعد وصول محدّدة'],
      ['Edit Role screen with mixed permission selections', 'نموذج تعديل دور مع مجموعات صلاحيات تتضمن خيارات محدّدة وأخرى غير محدّدة'],
      ['Roles list showing an error notification after an update attempt', 'قائمة الأدوار مع إشعار بتعذّر التحديث'],
      ['Roles list showing the successful role update notification', 'قائمة الأدوار مع إشعار بنجاح تحديث الدور']
    ];

    return descriptions.map(function (description, index) {
      return {
        src: assetRoot + 'mosaic-modify-roles-' + padGalleryNumber(index + 1) + '.png',
        alt: galleryLanguage === 'ar' ? description[1] : description[0],
        width: 1440,
        height: 1024
      };
    });
  }

  function buildMosaicCreateHardwareSetSlides(galleryLanguage) {
    var assetRoot = 'assets/img/projects/';
    var descriptions = [
      ['Hardware Sets empty state with Create Hardware Set action', 'قائمة مجموعات التجهيزات فارغة مع زر إنشاء مجموعة'],
      ['Hardware list showing the Delete Hardware confirmation dialog', 'قائمة التجهيزات مع نافذة تأكيد حذف أحد العناصر'],
      ['Hardware list with a selected hardware record', 'قائمة التجهيزات مع تحديد أحد السجلات'],
      ['Hardware list showing a successful export notification', 'قائمة التجهيزات مع إشعار بنجاح التصدير'],
      ['Hardware list showing an export-in-progress notification', 'قائمة التجهيزات مع إشعار بأن التصدير جارٍ'],
      ['Hardware Sets table with the name filter active', 'جدول مجموعات التجهيزات مع تفعيل حقل تصفية الاسم'],
      ['Hardware Sets list with records', 'جدول سجلات مجموعات التجهيزات'],
      ['Hardware Sets list before creating a new hardware set', 'قائمة مجموعات التجهيزات قبل إنشاء مجموعة جديدة'],
      ['Create New Hardware Set form with completed fields', 'نموذج إنشاء مجموعة تجهيزات بعد تعبئة الحقول'],
      ['Create New Hardware Set form before data entry', 'نموذج إنشاء مجموعة تجهيزات قبل تعبئة الحقول'],
      ['Hardware Sets list showing an error notification', 'قائمة مجموعات التجهيزات مع إشعار خطأ'],
      ['Hardware Sets list showing a successful creation notification', 'قائمة مجموعات التجهيزات مع إشعار بنجاح إنشاء المجموعة']
    ];

    return descriptions.map(function (description, index) {
      return {
        src: assetRoot + 'mosaic-create-hardware-set-' + padGalleryNumber(index + 1) + '.png',
        alt: galleryLanguage === 'ar' ? description[1] : description[0],
        width: 1440,
        height: 1024
      };
    });
  }

  function buildMosaicSetsManagementSlides(galleryLanguage) {
    var assetRoot = 'assets/img/projects/';
    var descriptions = [
      ['Sets Management screen with hardware selected and products listed', 'إدارة مجموعات التجهيزات مع سجلّات تجهيزات محدّدة ومنتجات مدرجة'],
      ['Sets Management screen with two hardware records selected and products listed', 'إدارة مجموعات التجهيزات مع سجلَّي تجهيزات محدّدين ومنتجات مدرجة'],
      ['Sets Management screen with hardware selected and an empty products list', 'إدارة مجموعات التجهيزات مع تجهيزات محدّدة وقائمة منتجات فارغة'],
      ['Sets Management screen with one hardware record selected', 'إدارة مجموعات التجهيزات مع سجل تجهيزات واحد محدّد'],
      ['Sets Management screen with no hardware records selected', 'إدارة مجموعات التجهيزات دون تحديد أي سجل تجهيزات'],
      ['Sets Management screen with an empty products list', 'إدارة مجموعات التجهيزات مع قائمة منتجات فارغة'],
      ['Sets Management screen with a selected hardware set in inline edit mode', 'تعديل مجموعة تجهيزات محدّدة مباشرةً داخل الجدول'],
      ['Sets Management screen before selecting a hardware set', 'إدارة مجموعات التجهيزات قبل اختيار مجموعة']
    ];

    return descriptions.map(function (description, index) {
      return {
        src: assetRoot + 'mosaic-sets-management-' + padGalleryNumber(index + 1) + '.png',
        alt: galleryLanguage === 'ar' ? description[1] : description[0],
        width: 1920,
        height: 1024
      };
    });
  }

  function buildMosaicModifyUsersSuperAdminSlides(galleryLanguage) {
    var assetRoot = 'assets/img/projects/';
    var descriptions = [
      ['Edit user screen showing the unsaved changes confirmation dialog', 'نافذة للتأكيد بشأن التغييرات غير المحفوظة أثناء تعديل مستخدم'],
      ['Edit user screen with profile, organization, and assigned roles', 'نموذج تعديل مستخدم يعرض الملف الشخصي والمؤسسة والأدوار المسندة'],
      ['User Management list showing an error notification', 'قائمة المستخدمين مع إشعار بتعذّر التحديث'],
      ['User Management list showing a successful update notification', 'قائمة المستخدمين مع إشعار بنجاح التحديث'],
      ['User Management list with the Edit action open', 'قائمة المستخدمين مع خيار التعديل في قائمة الإجراءات']
    ];

    return descriptions.map(function (description, index) {
      return {
        src: assetRoot + 'mosaic-modify-users-super-admin-' + padGalleryNumber(index + 1) + '.png',
        alt: galleryLanguage === 'ar' ? description[1] : description[0],
        width: 1440,
        height: 1024
      };
    });
  }

  function openCaseStudyLightbox(galleryItems, startIndex, galleryLanguage, galleryLabel, syncCarousel) {
    var existingLightbox = document.querySelector('[data-case-lightbox]');
    if (existingLightbox) {
      existingLightbox.remove();
    }

    var returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    var activeLightboxIndex = startIndex;
    var isClosing = false;
    var lightbox = document.createElement('div');
    var figure = document.createElement('figure');
    var mediaButton = document.createElement('button');
    var image = document.createElement('img');
    var caption = document.createElement('figcaption');
    var previousLightboxButton = document.createElement('button');
    var nextLightboxButton = document.createElement('button');
    var hasMultipleImages = galleryItems.length > 1;
    var closeDelay = prefersReducedMotion ? 0 : 240;

    lightbox.className = 'case-study-lightbox';
    if (!hasMultipleImages) {
      lightbox.classList.add('case-study-lightbox--single');
    }
    lightbox.setAttribute('data-case-lightbox', '');
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', galleryLanguage === 'ar'
      ? 'عارض صور بالحجم الكامل: ' + galleryLabel
      : 'Full-size image viewer: ' + galleryLabel);
    lightbox.tabIndex = -1;

    figure.className = 'case-study-lightbox__figure';
    mediaButton.className = 'case-study-lightbox__media-button';
    mediaButton.type = 'button';
    mediaButton.setAttribute('data-case-lightbox-media', '');
    image.className = 'case-study-lightbox__image';
    image.setAttribute('aria-hidden', 'true');
    image.decoding = 'async';
    image.draggable = false;
    caption.className = 'case-study-lightbox__caption';
    caption.setAttribute('aria-live', 'polite');
    caption.setAttribute('aria-atomic', 'true');

    previousLightboxButton.className = 'case-study-lightbox__arrow case-study-lightbox__arrow--previous';
    previousLightboxButton.type = 'button';
    previousLightboxButton.setAttribute('aria-label', galleryLanguage === 'ar' ? 'الصورة السابقة' : 'Previous image');
    previousLightboxButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>' +
      '<span>' + (galleryLanguage === 'ar' ? 'الصورة السابقة' : 'Previous photo') + '</span>';

    nextLightboxButton.className = 'case-study-lightbox__arrow case-study-lightbox__arrow--next';
    nextLightboxButton.type = 'button';
    nextLightboxButton.setAttribute('aria-label', galleryLanguage === 'ar' ? 'الصورة التالية' : 'Next image');
    nextLightboxButton.innerHTML = '<span>' + (galleryLanguage === 'ar' ? 'الصورة التالية' : 'Next photo') + '</span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';

    mediaButton.appendChild(image);
    figure.appendChild(mediaButton);
    figure.appendChild(caption);
    if (hasMultipleImages) {
      lightbox.appendChild(previousLightboxButton);
    }
    lightbox.appendChild(figure);
    if (hasMultipleImages) {
      lightbox.appendChild(nextLightboxButton);
    }

    function updateLightbox(requestedIndex, shouldAnimate) {
      activeLightboxIndex = (requestedIndex + galleryItems.length) % galleryItems.length;
      var item = galleryItems[activeLightboxIndex];
      var currentNumber = localizeGalleryNumber(activeLightboxIndex + 1, galleryLanguage);
      var totalNumber = localizeGalleryNumber(galleryItems.length, galleryLanguage);

      if (shouldAnimate) {
        figure.classList.add('is-changing');
      }

      image.onload = function () {
        figure.classList.remove('is-changing');
        figure.classList.add('is-ready');
      };
      image.src = item.src;
      image.alt = item.alt;
      image.width = item.width;
      image.height = item.height;
      mediaButton.setAttribute('aria-label', galleryLanguage === 'ar'
        ? 'إغلاق عارض الصورة: ' + item.alt
        : 'Close image viewer: ' + item.alt);
      caption.textContent = galleryLanguage === 'ar'
        ? galleryLabel + (hasMultipleImages ? ' · الصورة ' + currentNumber + ' من ' + totalNumber : '') +
          ' · اضغط Esc للإغلاق'
        : galleryLabel + (hasMultipleImages ? ' · Photo ' + currentNumber + ' of ' + totalNumber : '') +
          ' · Esc to close';

      if (typeof syncCarousel === 'function') {
        syncCarousel(activeLightboxIndex);
      }
    }

    function closeLightbox() {
      if (isClosing) {
        return;
      }

      isClosing = true;
      lightbox.classList.add('is-closing');
      document.documentElement.classList.remove('case-study-lightbox-open');
      body.classList.remove('case-study-lightbox-open');

      window.setTimeout(function () {
        lightbox.remove();
        var customCursor = document.querySelector('.site-cursor');
        if (customCursor) {
          customCursor.classList.remove('is-visible', 'is-gallery-zoom-in', 'is-gallery-zoom-out');
        }
        if (returnFocus && document.contains(returnFocus)) {
          returnFocus.focus({ preventScroll: true });
        }
      }, closeDelay);
    }

    mediaButton.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
    previousLightboxButton.addEventListener('click', function () {
      updateLightbox(activeLightboxIndex - 1, true);
    });
    nextLightboxButton.addEventListener('click', function () {
      updateLightbox(activeLightboxIndex + 1, true);
    });

    lightbox.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (hasMultipleImages && event.key === 'ArrowLeft') {
        event.preventDefault();
        updateLightbox(activeLightboxIndex - 1, true);
      } else if (hasMultipleImages && event.key === 'ArrowRight') {
        event.preventDefault();
        updateLightbox(activeLightboxIndex + 1, true);
      } else if (event.key === 'Tab') {
        var focusableControls = hasMultipleImages
          ? [previousLightboxButton, mediaButton, nextLightboxButton]
          : [mediaButton];
        var focusedIndex = focusableControls.indexOf(document.activeElement);
        var nextFocusIndex;

        if (event.shiftKey) {
          nextFocusIndex = focusedIndex <= 0 ? focusableControls.length - 1 : focusedIndex - 1;
        } else {
          nextFocusIndex = focusedIndex >= focusableControls.length - 1 ? 0 : focusedIndex + 1;
        }

        event.preventDefault();
        focusableControls[nextFocusIndex].focus();
      }
    });

    document.body.appendChild(lightbox);
    document.documentElement.classList.add('case-study-lightbox-open');
    body.classList.add('case-study-lightbox-open');
    updateLightbox(activeLightboxIndex, false);
    window.requestAnimationFrame(function () {
      lightbox.classList.add('is-open');
      lightbox.focus({ preventScroll: true });
    });
  }

  function initializeCaseStudyCarousels() {
    document.querySelectorAll('[data-case-carousel]').forEach(function (carousel) {
      var galleryLanguage = carousel.getAttribute('data-carousel-language') === 'ar' ? 'ar' : 'en';
      var galleryType = carousel.getAttribute('data-carousel-type');
      var stage = carousel.querySelector('[data-case-carousel-stage]');
      var viewport = carousel.querySelector('[data-case-carousel-viewport]');
      var previousButton = carousel.querySelector('[data-case-carousel-previous]');
      var nextButton = carousel.querySelector('[data-case-carousel-next]');
      var currentLabel = carousel.querySelector('[data-case-carousel-current]');
      var totalLabel = carousel.querySelector('[data-case-carousel-total]');
      var galleryItems;
      if (galleryType === 'applicant') {
        galleryItems = buildApplicantPortalSlides(galleryLanguage);
      } else if (galleryType === 'website') {
        galleryItems = buildWebsiteSlides(galleryLanguage);
      } else if (galleryType === 'mosaic-create-role' || galleryType === 'mosaic-role-management') {
        galleryItems = buildMosaicCreateRoleSlides(galleryLanguage);
      } else if (galleryType === 'mosaic-modify-roles') {
        galleryItems = buildMosaicModifyRolesSlides(galleryLanguage);
      } else if (galleryType === 'mosaic-create-hardware-set') {
        galleryItems = buildMosaicCreateHardwareSetSlides(galleryLanguage);
      } else if (galleryType === 'mosaic-sets-management') {
        galleryItems = buildMosaicSetsManagementSlides(galleryLanguage);
      } else if (galleryType === 'mosaic-modify-users-super-admin') {
        galleryItems = buildMosaicModifyUsersSuperAdminSlides(galleryLanguage);
      } else {
        galleryItems = buildAwardsManagementSlides(galleryLanguage);
      }
      var activeIndex = 0;
      var pointerStartX = null;

      if (!stage || !viewport || !previousButton || !nextButton || !galleryItems.length) {
        return;
      }

      var existingSlides = stage.querySelectorAll('[data-case-carousel-slide]');
      var fragment = document.createDocumentFragment();
      var renderedSlides = galleryItems.map(function (item, index) {
        var slide = existingSlides[index];
        var zoomButton;

        if (slide) {
          zoomButton = slide.querySelector('[data-case-carousel-zoom]');
        } else {
          slide = document.createElement('figure');
          zoomButton = document.createElement('button');
          var image = document.createElement('img');

          slide.className = 'case-study-carousel__slide';
          slide.setAttribute('data-case-carousel-slide', '');
          slide.setAttribute('role', 'group');
          slide.setAttribute('aria-roledescription', galleryLanguage === 'ar' ? 'شريحة' : 'slide');
          slide.setAttribute('aria-label', localizeGalleryNumber(index + 1, galleryLanguage) +
            (galleryLanguage === 'ar' ? ' من ' : ' of ') +
            localizeGalleryNumber(galleryItems.length, galleryLanguage));

          image.setAttribute('data-case-carousel-src', item.src);
          image.alt = item.alt;
          image.setAttribute('aria-hidden', 'true');
          image.width = item.width;
          image.height = item.height;
          image.decoding = 'async';
          image.loading = 'lazy';
          image.draggable = false;

          zoomButton.className = 'case-study-carousel__zoom';
          zoomButton.type = 'button';
          zoomButton.setAttribute('data-case-carousel-zoom', '');
          zoomButton.appendChild(image);
          slide.appendChild(zoomButton);
          fragment.appendChild(slide);
        }

        zoomButton.setAttribute('aria-label', (galleryLanguage === 'ar' ? 'فتح الصورة بالحجم الكامل: ' :
          'Open full-size image: ') + item.alt);
        zoomButton.addEventListener('click', function () {
          openCaseStudyLightbox(
            galleryItems,
            index,
            galleryLanguage,
            carousel.getAttribute('aria-label') || '',
            function (lightboxIndex) {
              showSlide(Math.min(lightboxIndex, pairCount - 1));
            }
          );
        });
        return slide;
      });
      stage.appendChild(fragment);

      var pairCount = Math.max(1, renderedSlides.length - 1);

      function showSlide(nextIndex) {
        var shouldResetTrack = nextIndex < 0 || nextIndex >= pairCount;
        activeIndex = (nextIndex + pairCount) % pairCount;

        // Load the visible pair and its nearest neighbours only, keeping the
        // gallery light without duplicating the carousel content.
        [-1, 0, 1, 2].forEach(function (offset) {
          var nearbyIndex = activeIndex + offset;
          if (nearbyIndex < 0 || nearbyIndex >= renderedSlides.length) {
            return;
          }
          var nearbyImage = renderedSlides[nearbyIndex].querySelector('img');
          var source = nearbyImage ? nearbyImage.getAttribute('data-case-carousel-src') : '';
          if (nearbyImage && source && !nearbyImage.getAttribute('src')) {
            nearbyImage.loading = offset === 0 || offset === 1 ? 'eager' : 'lazy';
            nearbyImage.src = source;
          }
        });

        renderedSlides.forEach(function (slide, index) {
          var isVisible = index === activeIndex || index === activeIndex + 1;
          var slideZoomButton = slide.querySelector('[data-case-carousel-zoom]');
          slide.setAttribute('aria-hidden', String(!isVisible));
          if (slideZoomButton) {
            slideZoomButton.tabIndex = isVisible ? 0 : -1;
          }
        });

        // Movement is handled only with a GPU-accelerated track transform;
        // there is intentionally no opacity or cross-fade animation.
        if (shouldResetTrack) {
          stage.classList.add('is-resetting');
        }
        stage.style.transform = 'translate3d(' + (activeIndex * -50) + '%, 0, 0)';
        if (shouldResetTrack) {
          window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
              stage.classList.remove('is-resetting');
            });
          });
        }

        if (currentLabel) {
          currentLabel.textContent =
            localizeGalleryNumber(activeIndex + 1, galleryLanguage) + '\u2013' +
            localizeGalleryNumber(activeIndex + 2, galleryLanguage);
        }
      }

      if (totalLabel) {
        totalLabel.textContent = localizeGalleryNumber(renderedSlides.length, galleryLanguage);
      }

      viewport.setAttribute('tabindex', '0');
      viewport.setAttribute('role', 'region');
      viewport.setAttribute('aria-roledescription', galleryLanguage === 'ar' ? 'عرض شرائح' : 'carousel');
      viewport.setAttribute('aria-label', carousel.getAttribute('aria-label') ||
        (galleryLanguage === 'ar' ? 'معرض دراسة الحالة' : 'Case study gallery'));

      previousButton.addEventListener('click', function () {
        showSlide(activeIndex - 1);
      });

      nextButton.addEventListener('click', function () {
        showSlide(activeIndex + 1);
      });

      viewport.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          showSlide(activeIndex - 1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          showSlide(activeIndex + 1);
        } else if (event.key === 'Home') {
          event.preventDefault();
          showSlide(0);
        } else if (event.key === 'End') {
          event.preventDefault();
          showSlide(pairCount - 1);
        }
      });

      viewport.addEventListener('pointerdown', function (event) {
        if (!event.isPrimary) {
          return;
        }
        pointerStartX = event.clientX;
      }, { passive: true });

      viewport.addEventListener('pointerup', function (event) {
        if (pointerStartX === null || !event.isPrimary) {
          return;
        }

        var distance = event.clientX - pointerStartX;
        pointerStartX = null;
        if (Math.abs(distance) < 48) {
          return;
        }
        showSlide(activeIndex + (distance < 0 ? 1 : -1));
      }, { passive: true });

      viewport.addEventListener('pointercancel', function () {
        pointerStartX = null;
      }, { passive: true });

      if ('IntersectionObserver' in window) {
        var carouselLoadObserver = new IntersectionObserver(function (entries, observer) {
          if (!entries.some(function (entry) { return entry.isIntersecting; })) {
            return;
          }
          showSlide(0);
          observer.disconnect();
        }, { rootMargin: '600px 0px' });
        carouselLoadObserver.observe(carousel);
      } else {
        showSlide(0);
      }
    });
  }

  document.addEventListener('case-study:open-lightbox', function (event) {
    var detail = event.detail || {};
    if (!Array.isArray(detail.items) || !detail.items.length) {
      return;
    }
    openCaseStudyLightbox(
      detail.items,
      Number(detail.index) || 0,
      detail.language === 'ar' ? 'ar' : 'en',
      detail.label || 'Case study gallery',
      typeof detail.onChange === 'function' ? detail.onChange : function () {}
    );
  });

  initializeCaseStudyCarousels();

  function initializeEvidencePreviews() {
    document.querySelectorAll('.case-study-research').forEach(function (section) {
      var preview = section.querySelector('[data-evidence-preview]');
      var previewImages = preview
        ? Array.prototype.slice.call(preview.querySelectorAll('img'))
        : [];
      var steps = Array.prototype.slice.call(section.querySelectorAll('.case-study-process li'));
      var activeIndex = -1;

      if (!preview || !previewImages.length || previewImages.length !== steps.length) {
        return;
      }

      function showPreview(index) {
        activeIndex = index;
        preview.classList.add('is-active');
        previewImages.forEach(function (image, imageIndex) {
          image.classList.toggle('is-active', imageIndex === index);
        });
        steps.forEach(function (step, stepIndex) {
          step.classList.toggle('is-evidence-active', stepIndex === index);
        });
      }

      function hidePreview() {
        activeIndex = -1;
        preview.classList.remove('is-active');
        previewImages.forEach(function (image) {
          image.classList.remove('is-active');
        });
        steps.forEach(function (step) {
          step.classList.remove('is-evidence-active');
        });
      }

      function restorePointerOrFocusPreview() {
        var focusedIndex = steps.indexOf(document.activeElement);
        if (focusedIndex >= 0) {
          showPreview(focusedIndex);
          return;
        }

        var hoveredIndex = steps.findIndex(function (step) {
          return step.matches(':hover');
        });
        if (hoveredIndex >= 0) {
          showPreview(hoveredIndex);
        } else {
          hidePreview();
        }
      }

      steps.forEach(function (step, index) {
        step.addEventListener('pointerenter', function () {
          showPreview(index);
        });
        step.addEventListener('pointerleave', restorePointerOrFocusPreview);
        step.addEventListener('focus', function () {
          showPreview(index);
        });
        step.addEventListener('blur', function () {
          window.requestAnimationFrame(restorePointerOrFocusPreview);
        });
        step.addEventListener('click', function () {
          if (window.matchMedia('(hover: none)').matches) {
            if (activeIndex === index) {
              hidePreview();
            } else {
              showPreview(index);
            }
          }
        });
      });
    });
  }

  initializeEvidencePreviews();

  // Read time uses the visible editorial copy plus a short visual scan
  // allowance. TL;DR therefore updates the metadata without adding time to
  // the floating mode control.
  function calculateReadTime(view) {
    var words = 0;
    var wordsPerMinute = language === 'ar' ? 180 : 220;

    document.querySelectorAll('[data-reading-copy]').forEach(function (element) {
      var isSupporting = element.closest('[data-reading-mode="supporting"]');
      var isDetailsOnly = element.closest('[data-reading-mode="details-only"]');
      var isTldrOnly = element.closest('[data-reading-mode="tldr-only"]');
      var isInterfaceCopy = element.closest('[data-reading-mode="chrome"]');
      if (isInterfaceCopy ||
          (view === 'tldr' && isSupporting) ||
          (isMosaicCaseStudy && view === 'tldr' && isDetailsOnly) ||
          (isMosaicCaseStudy && view === 'details' && isTldrOnly)) {
        return;
      }

      var text = element.textContent.trim();
      if (text) {
        words += text.split(/\s+/).length;
      }
    });

    var visibleVisuals = 0;
    document.querySelectorAll('.case-study-media img, .case-study-gallery img').forEach(function (image) {
      var isSupporting = image.closest('[data-reading-mode="supporting"]');
      var isDetailsOnly = image.closest('[data-reading-mode="details-only"]');
      var isTldrOnly = image.closest('[data-reading-mode="tldr-only"]');
      if ((!isMosaicCaseStudy && (view !== 'tldr' || !isSupporting)) ||
          (isMosaicCaseStudy && view === 'details' && !isTldrOnly) ||
          (isMosaicCaseStudy && view === 'tldr' && !isSupporting && !isDetailsOnly)) {
        visibleVisuals += 1;
      }
    });

    var estimatedSeconds = (words / wordsPerMinute) * 60 + (visibleVisuals * 12);
    return Math.max(1, Math.ceil(estimatedSeconds / 60));
  }

  function updateReadTime() {
    var readTime = document.querySelector('[data-project-read-time]');
    if (!readTime) {
      return;
    }

    var minutes = calculateReadTime(readingView);
    readTime.textContent = language === 'ar' ? '~' + minutes + ' د' : '~' + minutes + ' min';
  }

  function updateReadingLinks(view) {
    document.querySelectorAll('[data-project-language]').forEach(function (languageLink) {
      var targetLanguage = languageLink.getAttribute('data-project-language');
      languageLink.href = buildCaseStudyPath(targetLanguage, view);
    });
  }

  function commitReadingView(view, shouldUpdateUrl) {
    readingView = view === 'tldr' ? 'tldr' : 'details';
    body.setAttribute('data-reading-view', readingView);

    readingButtons.forEach(function (button) {
      var isActive = button.getAttribute('data-reading-view') === readingView;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    conditionalNavigationLinks.forEach(function (link) {
      var linkMode = link.getAttribute('data-reading-nav');
      var shouldHide = linkMode !== readingView;
      link.hidden = shouldHide;
      link.setAttribute('aria-hidden', String(shouldHide));
      if (shouldHide) {
        link.setAttribute('tabindex', '-1');
      } else {
        link.removeAttribute('tabindex');
      }
    });

    updateReadTime();
    updateReadingLinks(readingView);
    if (sidebarTracking) { sidebarTracking.refresh(); }
    if (desktopCaseNavigation) { desktopCaseNavigation.refresh(); }
    if (compactCaseNavigation) { compactCaseNavigation.refresh(); }

    if (shouldUpdateUrl && window.history && window.history.replaceState) {
      var updatedUrl = new URL(window.location.href);
      if (isMosaicCaseStudy) {
        updatedUrl.searchParams.delete('project');
        if (readingView === 'tldr') {
          updatedUrl.searchParams.set('view', 'tldr');
        } else {
          updatedUrl.searchParams.delete('view');
        }
      } else {
        updatedUrl.searchParams.delete('project');
        if (readingView === 'tldr') {
          updatedUrl.searchParams.set('view', 'tldr');
        } else {
          updatedUrl.searchParams.delete('view');
        }
      }
      window.history.replaceState({ readingView: readingView }, '', updatedUrl);
    }
  }

  function setReadingView(view, options) {
    var settings = options || {};
    var nextView = view === 'tldr' ? 'tldr' : 'details';
    if (nextView === readingView && body.getAttribute('data-reading-view')) {
      return;
    }

    if (settings.animate !== false && !prefersReducedMotion && article) {
      article.classList.add('is-reading-transitioning');
      window.setTimeout(function () {
        commitReadingView(nextView, settings.updateUrl !== false);
        window.requestAnimationFrame(function () {
          article.classList.remove('is-reading-transitioning');
        });
      }, 90);
    } else {
      commitReadingView(nextView, settings.updateUrl !== false);
    }
  }

  function scrollToCaseStudyTop() {
    scrollingSection = null;
    initialSectionHash = null;
    if (window.location.hash) {
      var url = new URL(window.location.href);
      url.hash = '';
      window.history.replaceState(window.history.state, '', url);
    }
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'auto'
    });
  }

  readingButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      scrollToCaseStudyTop();
      setReadingView(button.getAttribute('data-reading-view'), { updateUrl: true, animate: true });
    });
  });

  // TL;DR ends with an explicit path back to the full narrative.
  document.querySelectorAll('[data-reading-switch]').forEach(function (button) {
    button.addEventListener('click', function () {
      scrollToCaseStudyTop();
      setReadingView(button.getAttribute('data-reading-switch'), { updateUrl: true, animate: true });
    });
  });

  // Five persistent text sizes reuse the theme selector's vertical slider.
  var textSizeStorageKey = 'caseStudyTextSize';
  var textSizeStates = ['extra-small', 'small', 'default', 'large', 'extra-large'];
  var textSizeLabels = language === 'ar'
    ? ['صغير جدًا', 'صغير', 'افتراضي', 'كبير', 'كبير جدًا']
    : ['extra small', 'small', 'default', 'large', 'extra large'];

  function removeTextSizeClasses() {
    Array.from(body.classList).forEach(function (className) {
      if (className.indexOf('text-size--') === 0) {
        body.classList.remove(className);
      }
    });
  }

  function applyTextSize(value, shouldPersist) {
    var numericValue = Number(value);
    var safeValue = Number.isInteger(numericValue) ? Math.min(4, Math.max(0, numericValue)) : 1;
    var size = textSizeStates[safeValue];
    removeTextSizeClasses();
    body.classList.add('text-size--' + String(safeValue).padStart(2, '0'));
    body.setAttribute('data-case-text-size', size);
    if (textSizeSlider) {
      textSizeSlider.value = safeValue;
      textSizeSlider.setAttribute('aria-valuetext', textSizeLabels[safeValue]);
    }

    if (shouldPersist) {
      try {
        window.localStorage.setItem(textSizeStorageKey, String(safeValue));
      } catch (error) {
        // The selector remains usable when browser storage is unavailable.
      }
    }
  }

  function readSavedTextSize() {
    try {
      var storedValue = window.localStorage.getItem(textSizeStorageKey);
      if (storedValue === null) {
        return 1;
      }
      var savedValue = Number(storedValue);
      return Number.isInteger(savedValue) && savedValue >= 0 && savedValue <= 4 ? savedValue : 1;
    } catch (error) {
      return 1;
    }
  }

  function showTextSizeOptions() {
    body.classList.add('text-size-slider--is--visible');
    if (textSizeControl) {
      textSizeControl.setAttribute('aria-expanded', 'true');
    }
  }

  function hideTextSizeOptions() {
    body.classList.remove('text-size-slider--is--visible');
    if (textSizeControl) {
      textSizeControl.setAttribute('aria-expanded', 'false');
    }
  }

  if (textSizeControl) {
    textSizeControl.addEventListener('pointerenter', showTextSizeOptions);
    textSizeControl.addEventListener('pointerleave', hideTextSizeOptions);
    textSizeControl.addEventListener('focusin', showTextSizeOptions);
    textSizeControl.addEventListener('focusout', function (event) {
      if (!textSizeControl.contains(event.relatedTarget)) {
        hideTextSizeOptions();
      }
    });
    textSizeControl.addEventListener('click', function (event) {
      if ((event.pointerType === 'touch' || window.matchMedia('(hover: none)').matches) && event.target !== textSizeSlider) {
        showTextSizeOptions();
      }
    });
  }

  if (textSizeSlider) {
    textSizeSlider.addEventListener('input', function () {
      applyTextSize(this.value, true);
    });
  }

  applyTextSize(readSavedTextSize(), false);
  setupReadingLineHeight();
  commitReadingView(readingViewForLocation(), true);

  function setupReadingLineHeight() {
    const key = 'caseStudyLineHeight';
    const levels = ['1.4', '1.55', '', '1.85', '1.9'];
    const labels = language === 'ar'
      ? ['ضيق جدًا', 'ضيق', 'افتراضي', 'واسع', 'واسع جدًا']
      : ['Very tight', 'Tight', 'Default', 'Loose', 'Very loose'];

    function apply(value, persist) {
      const index = Number(value ?? 2);
      const selected = Number.isInteger(index) && index >= 0 && index < levels.length ? index : 2;
      article.dataset.caseLineHeight = String(selected);
      article.dataset.caseLineHeightLabel = labels[selected];
      article.style.setProperty('--case-reading-leading', levels[selected]);
      if (persist) {
        try { window.localStorage.setItem(key, String(selected)); } catch { /* Storage is optional. */ }
      }
    }

    let saved;
    try { saved = window.localStorage.getItem(key); } catch { /* Use the default spacing. */ }
    apply(saved, false);
    window.addEventListener('mobile-reading-line-height', event => apply(event.detail, true));
  }

  function removeThemeClasses() {
    Array.from(body.classList).forEach(function (className) {
      if (className.indexOf('theme--') === 0) {
        body.classList.remove(className);
      }
    });
  }

  function applyTheme(value) {
    var themeValue = String(value).padStart(2, '0');
    removeThemeClasses();
    body.classList.add('theme--' + themeValue);
    if (themeSlider) {
      themeSlider.value = Number(value);
    }
  }

  // Match the homepage's automatic dark-mode choice on first load.
  if (!body.hasAttribute('data-mobile-theme-ready')) {
    applyTheme(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 0 : 16);
  }

  if (themeSlider) {
    themeSlider.addEventListener('input', function () {
      applyTheme(this.value);
    });
  }

  function showThemeSlider() {
    body.classList.add('theme-slider--is--visible');
  }

  function hideThemeSlider() {
    body.classList.remove('theme-slider--is--visible');
  }

  if (themeControl) {
    themeControl.addEventListener('pointerenter', showThemeSlider);
    themeControl.addEventListener('pointerleave', hideThemeSlider);
    themeControl.addEventListener('focusin', showThemeSlider);
    themeControl.addEventListener('focusout', hideThemeSlider);
    themeControl.addEventListener('click', function (event) {
      if (event.pointerType === 'touch' || window.matchMedia('(hover: none)').matches) {
        showThemeSlider();
      }
    });
  }

  document.addEventListener('pointerdown', function (event) {
    if (themeControl && !themeControl.contains(event.target)) {
      hideThemeSlider();
    }
    if (textSizeControl && !textSizeControl.contains(event.target)) {
      hideTextSizeOptions();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      hideThemeSlider();
      hideTextSizeOptions();
    }
  });

  var navigationCloseTimer;

  function setMobileNavigation(isOpen) {
    window.clearTimeout(navigationCloseTimer);
    if (navigationButton) {
      navigationButton.setAttribute('aria-expanded', String(isOpen));
    }

    if (isOpen) {
      body.classList.add('mobile-nav--is--transitioning');
      window.requestAnimationFrame(function () {
        if (navigationButton.getAttribute('aria-expanded') !== 'true') { return; }
        body.classList.add('mobile-nav--is--visible');
        compactCaseNavigation.refresh();
      });
    } else {
      body.classList.remove('mobile-nav--is--visible');
      navigationCloseTimer = window.setTimeout(function () {
        body.classList.remove('mobile-nav--is--transitioning');
      }, 500);
    }
  }

  if (navigationButton) {
    navigationButton.addEventListener('click', function () {
      setMobileNavigation(navigationButton.getAttribute('aria-expanded') !== 'true');
    });
    window.matchMedia('(max-width: 1020px)').addEventListener('change', function (event) {
      if (!event.matches && body.classList.contains('mobile-nav--is--transitioning')) {
        setMobileNavigation(false);
      }
    });
  }

  function visitCaseSection(link, target) {
    initialSectionHash = null;
    if (window.location.hash !== link.hash) {
      window.history.pushState(window.history.state, '', link.hash);
    }
    sidebarTracking.activate(link);
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollingSection = reduceMotion ? null : {
      target: target,
      hash: link.hash,
      top: window.scrollY + target.getBoundingClientRect().top
    };
    target.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
  }

  document.addEventListener('scrollend', function () {
    var destination = scrollingSection;
    scrollingSection = null;
    if (!destination || window.location.hash !== destination.hash) return;
    // Lazy media can move a distant section while the browser is scrolling.
    var position = window.scrollY + destination.target.getBoundingClientRect().top;
    if (Math.abs(position - destination.top) > 1) {
      destination.target.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  });

  // Section links use the case-study content itself for quick in-page travel.
  navigationLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var target = sectionForLink(link);
      if (!target) return;

      event.preventDefault();
      if (body.classList.contains('mobile-nav--is--visible')) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
      setMobileNavigation(false);
      visitCaseSection(link, target);
    });
  });

  // Share the responsive viewport without changing the case-study tracker or desktop sidebar.
  function createCompactCaseNavigation() {
    return window.createCompactNavigationViewport({
      nav: document.querySelector('.case-study-nav'),
      propertyPrefix: '--case-compact',
      prefersReducedMotion: prefersReducedMotion
    });
  }

  // Desktop-only viewport for the existing list; no wheel interception or new selection state.
  function createDesktopCaseNavigation() {
    var nav = document.querySelector('.case-study-nav');
    var viewport = nav ? nav.querySelector('.content') : null;
    var utilities = document.querySelector('.app-aside');
    if (!nav || !viewport || !utilities) {
      return { refresh: function () {}, reveal: function () {} };
    }
    var desktop = window.matchMedia('(width > 1020px)');
    var enabled = false;
    var layoutFrame;
    var fadeFrame;
    var resizeObserver;

    function updateFades() {
      fadeFrame = null;
      if (!enabled) { return; }
      nav.classList.toggle('has-overflow-above', viewport.scrollTop > 1);
      nav.classList.toggle('has-overflow-below',
        viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop > 1);
    }

    function scheduleFades() {
      if (enabled && !fadeFrame) { fadeFrame = window.requestAnimationFrame(updateFades); }
    }

    function updateLayout() {
      layoutFrame = null;
      if (!enabled) { return; }
      var styles = window.getComputedStyle(viewport);
      var gap = parseFloat(styles.paddingInlineStart) || 16;
      var top = viewport.getBoundingClientRect().top;
      var bottom = Math.min(utilities.getBoundingClientRect().top, window.innerHeight) - gap;
      var available = Math.max(0, bottom - top).toFixed(2) + 'px';
      if (nav.style.getPropertyValue('--case-nav-available-height') !== available) {
        nav.style.setProperty('--case-nav-available-height', available);
      }
      updateFades();
    }

    function scheduleLayout() {
      if (enabled && !layoutFrame) { layoutFrame = window.requestAnimationFrame(updateLayout); }
    }

    function reveal(link, immediate) {
      if (!enabled || !link || link.hidden || !viewport.contains(link)) { return; }
      var bounds = viewport.getBoundingClientRect();
      var target = link.getBoundingClientRect();
      var styles = window.getComputedStyle(viewport);
      var focusSpace = parseFloat(styles.paddingBlockStart) || 6;
      var fadeSize = parseFloat(window.getComputedStyle(nav, '::before').blockSize) || 20;
      var above = viewport.scrollTop > 1;
      var below = viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop > 1;
      var top = bounds.top + viewport.clientTop + focusSpace + (above ? fadeSize : 0);
      var bottom = bounds.top + viewport.clientTop + viewport.clientHeight - focusSpace - (below ? fadeSize : 0);
      var offset = target.top < top ? target.top - top : target.bottom > bottom ? target.bottom - bottom : 0;
      if (Math.abs(offset) < 1) { return; }
      // Element.scrollTo affects this viewport only, never the main article.
      viewport.scrollTo({
        top: viewport.scrollTop + offset,
        behavior: immediate || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
    }

    function revealFocus(event) {
      var link = event.target.closest('.item');
      if (link) { reveal(link, true); }
    }

    function stop() {
      enabled = false;
      if (resizeObserver) { resizeObserver.disconnect(); resizeObserver = null; }
      window.cancelAnimationFrame(layoutFrame);
      window.cancelAnimationFrame(fadeFrame);
      layoutFrame = fadeFrame = null;
      viewport.removeEventListener('scroll', scheduleFades);
      viewport.removeEventListener('focusin', revealFocus);
      window.removeEventListener('resize', scheduleLayout);
      utilities.removeEventListener('transitionend', scheduleLayout);
      nav.style.removeProperty('--case-nav-available-height');
      nav.classList.remove('has-overflow-above', 'has-overflow-below');
    }

    function start() {
      if (enabled || !desktop.matches) { return; }
      enabled = true;
      viewport.addEventListener('scroll', scheduleFades, { passive: true });
      viewport.addEventListener('focusin', revealFocus);
      window.addEventListener('resize', scheduleLayout, { passive: true });
      if ('ResizeObserver' in window) {
        resizeObserver = new ResizeObserver(scheduleLayout);
        resizeObserver.observe(utilities);
        resizeObserver.observe(viewport);
      } else {
        utilities.addEventListener('transitionend', scheduleLayout);
      }
      scheduleLayout();
    }

    desktop.addEventListener('change', function () { desktop.matches ? start() : stop(); });
    window.addEventListener('pagehide', stop);
    window.addEventListener('pageshow', start);
    if (document.fonts) { document.fonts.ready.then(scheduleLayout); }
    start();
    return { refresh: scheduleLayout, reveal: reveal };
  }

  // Select by document order at one reading line, never observer callback order.
  // Keep the preceding destination active through unlinked editorial interludes.
  function trackSidebarNavigation(items, options) {
    items = items.filter(function (item) { return item.section; }).sort(function (a, b) {
      if (a.section === b.section) { return 0; }
      return a.section.compareDocumentPosition(b.section) & 2 ? 1 : -1;
    });
    var observer;
    var frame;
    var readingLine;
    var pendingLink;
    var pendingTimer;

    function select(link) {
      var changed = link && link.getAttribute('aria-current') !== 'location';
      items.forEach(function (item) {
        var active = item.link === link && !item.link.hidden;
        item.link.classList.toggle('is--active', active);
        if (active) {
          item.link.setAttribute('aria-current', 'location');
        } else {
          item.link.removeAttribute('aria-current');
        }
      });
      if (changed && options.onActiveChange) { options.onActiveChange(link); }
    }

    function clearPending() {
      window.clearTimeout(pendingTimer);
      pendingLink = null;
    }

    function update() {
      frame = null;
      var visible = items.filter(function (item) {
        return !item.link.hidden && !item.section.hidden && item.section.getClientRects().length;
      });
      if (!visible.length) { return; }
      var current = visible[0];
      visible.forEach(function (item) {
        if (item.section.getBoundingClientRect().top <= readingLine + 2) { current = item; }
      });
      if (window.scrollY > 2 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        current = visible[visible.length - 1];
      }
      if (pendingLink && visible.some(function (item) { return item.link === pendingLink; })) {
        if (current.link !== pendingLink) { return; }
      }
      clearPending();
      select(current.link);
    }

    function schedule() {
      if (!frame) { frame = window.requestAnimationFrame(update); }
    }

    function rebuild() {
      var height = Math.max(4, window.innerHeight);
      var clearance = 0;
      if (options.anchorClearance && items.length) {
        clearance = (parseFloat(window.getComputedStyle(document.documentElement).scrollPaddingTop) || 0) +
          (parseFloat(window.getComputedStyle(items[0].section).scrollMarginTop) || 0);
      }
      readingLine = Math.floor(Math.min(height - 2, Math.max(height * 0.3, clearance + 2)));
      if ('IntersectionObserver' in window) {
        if (observer) { observer.disconnect(); }
        observer = new IntersectionObserver(schedule, {
          rootMargin: '-' + readingLine + 'px 0px -' + (height - readingLine - 2) + 'px 0px',
          threshold: 0
        });
        items.forEach(function (item) { observer.observe(item.section); });
      }
      schedule();
    }

    function activate(link) {
      clearPending();
      pendingLink = link;
      select(link);
      // Hold the clicked destination during smooth travel, including the mobile delay.
      pendingTimer = window.setTimeout(function () { clearPending(); schedule(); }, 1500);
    }

    function cancelPending() {
      initialSectionHash = null;
      scrollingSection = null;
      if (pendingLink) { clearPending(); schedule(); }
    }
    window.addEventListener('wheel', cancelPending, { passive: true });
    window.addEventListener('touchstart', cancelPending, { passive: true });
    document.addEventListener('keydown', function (event) {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].indexOf(event.key) !== -1) {
        cancelPending();
      }
    });
    window.addEventListener('resize', rebuild, { passive: true });
    window.addEventListener('load', schedule, { once: true });
    if ('IntersectionObserver' in window && items.length) {
      // A short final section may never reach the reading line before page end.
      var endObserver = new IntersectionObserver(schedule, { threshold: [0, 1] });
      endObserver.observe(options.footer || items[items.length - 1].section);
    } else {
      // Only browsers without IntersectionObserver need a scroll listener.
      window.addEventListener('scroll', schedule, { passive: true });
    }
    rebuild();
    return { activate: activate, refresh: schedule };
  }

  var closingSection = document.querySelector('[data-case-closing]');
  var caseStudyFooter = document.querySelector('.case-study-footer');
  var desktopCaseNavigation = createDesktopCaseNavigation();
  var compactCaseNavigation = createCompactCaseNavigation();
  var sidebarTracking = trackSidebarNavigation(navigationLinks.map(function (link) {
    return { link: link, section: sectionForLink(link) };
  }), {
    anchorClearance: true,
    footer: caseStudyFooter,
    onActiveChange: function (link) {
      mobileToc?.querySelectorAll('a').forEach(function (item) {
        if (item.hash === link.hash) item.setAttribute('aria-current', 'location');
        else item.removeAttribute('aria-current');
      });
      desktopCaseNavigation.reveal(link, false);
      compactCaseNavigation.reveal(link, false);
    }
  });

  mobileToc?.addEventListener('click', function (event) {
    var link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var sidebarLink = sectionLinkForHash(link.hash);
    var target = sidebarLink && !sidebarLink.hidden && sectionForLink(sidebarLink);
    if (!target) return;
    event.preventDefault();
    link.closest('details').open = false;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    visitCaseSection(sidebarLink, target);
  });

  var sectionNavigationFrame;
  function syncSectionFromLocation() {
    initialSectionHash = null;
    scrollingSection = null;
    setReadingView(readingViewForLocation(), { updateUrl: false, animate: false });
    window.cancelAnimationFrame(sectionNavigationFrame);
    var hash = window.location.hash;
    var link = sectionLinkForHash(hash);
    var target = link && sectionForLink(link);
    if (!target) {
      sidebarTracking.refresh();
      return;
    }
    // Let the browser restore history and the compact header set its offset first.
    sectionNavigationFrame = window.requestAnimationFrame(function () {
      if (window.location.hash !== hash) return;
      sidebarTracking.activate(link);
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
  }

  window.addEventListener('DOMContentLoaded', function () {
    if (!sectionLinkForHash(initialSectionHash)) return;
    // The localized fonts can change the height of content above the target.
    function alignInitialSection() {
      if (window.location.hash === initialSectionHash) syncSectionFromLocation();
    }
    if (document.fonts) document.fonts.ready.then(alignInitialSection);
    else alignInitialSection();
  }, { once: true });
  window.addEventListener('popstate', syncSectionFromLocation);
  window.addEventListener('hashchange', syncSectionFromLocation);

  if ('IntersectionObserver' in window) {
    if (closingSection) {
      var closingObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          body.classList.toggle('case-study-closing--is-visible', entry.isIntersecting);
          // Keep the final linked section selected through the unlinked closing.
          sidebarTracking.refresh();
        });
      }, { rootMargin: '0px', threshold: 0 });
      closingObserver.observe(closingSection);
    }

    // The floating Details/TL;DR switch is useful while reading, but should
    // disappear when the footer itself enters the viewport.
    if (caseStudyFooter) {
      var footerObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          body.classList.toggle('case-study-footer--is-visible', entry.isIntersecting);
        });
      }, { threshold: 0.01 });
      footerObserver.observe(caseStudyFooter);
    }
  }

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1020 && body.classList.contains('mobile-nav--is--visible')) {
      setMobileNavigation(false);
    }
  }, { passive: true });

  // Preserve the homepage theme shortcuts: W/B toggles monochrome and S
  // travels through the spectrum one step at a time.
  document.addEventListener('keydown', function (event) {
    if (event.target.matches('input, textarea, select')) {
      return;
    }

    var key = event.key.toLowerCase();
    if (key === 'w' || key === 'b') {
      applyTheme(body.classList.contains('theme--00') ? 16 : 0);
    } else if (key === 's') {
      var currentValue = themeSlider ? Number(themeSlider.value) : 16;
      applyTheme(currentValue <= 0 ? 16 : currentValue - 1);
    }
  });
})();
