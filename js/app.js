(function () {
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var DEFAULT_CONSULTATION = 'Custom AI / Data Science Consultation';

  function createSvgArrowUpRight(size) {
    var s = size || 14;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(s));
    svg.setAttribute('height', String(s));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>';
    return svg;
  }

  function createSvgSend(size) {
    var s = size || 12;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(s));
    svg.setAttribute('height', String(s));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>';
    return svg;
  }

  function createSvgChevron(direction) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML =
      direction === 'left'
        ? '<path d="m15 18-6-6 6-6"/>'
        : '<path d="m9 18 6-6-6-6"/>';
    return svg;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var data = window.SERVICE_SHOWCASE_DATA;
    if (!data) return;

    var profile = data.profile;
    var introScreen = document.getElementById('intro-screen');
    var mainShowcase = document.getElementById('main-showcase');
    var activeDomainFilter = 'all';
    var activeCertFilter = 'all';
    var isUnlocked = false;

    // 1. Bind Profile Text & Portrait URLs
    var bindMap = {
      brandMark: profile.brandMark,
      introRole: profile.introRole || 'AI Engineer',
      primaryTitle: profile.primaryTitle,
      tagline: profile.tagline,
      yearLabel: profile.yearLabel,
      yearWithCopy: '©' + profile.yearLabel,
      introSummary: profile.introSummary,
      bioHeadline: profile.bioHeadline,
      bioParagraphOne: profile.bioParagraphOne,
      bioParagraphTwo: profile.bioParagraphTwo,
      statementSubcopy: profile.statementSubcopy,
      availability: profile.availability,
      languages: profile.languages,
    };

    document.querySelectorAll('[data-bind]').forEach(function (el) {
      var key = el.getAttribute('data-bind');
      if (key && Object.prototype.hasOwnProperty.call(bindMap, key)) {
        el.textContent = bindMap[key];
      }
    });

    document.querySelectorAll('[data-bind-portrait]').forEach(function (img) {
      img.src = profile.portraitUrl;
      img.alt = profile.portraitAlt;
    });

    // Statement headline first 3 words dark, rest muted
    var statementEl = document.getElementById('statement-headline');
    if (statementEl) {
      statementEl.textContent = '';
      var words = profile.statementHeadline.split(' ');
      words.forEach(function (word, idx) {
        var span = document.createElement('span');
        if (idx >= 3) span.className = 'statement-word-muted';
        span.textContent = word + (idx < words.length - 1 ? ' ' : '');
        statementEl.appendChild(span);
      });
    }

    // Marquee Capabilities
    var marqueeEl = document.getElementById('capabilities-marquee');
    if (marqueeEl) {
      var doubled = data.coreCapabilitiesMarquee.concat(data.coreCapabilitiesMarquee);
      doubled.forEach(function (skill) {
        var span = document.createElement('span');
        span.className = 'marquee-item';
        span.textContent = skill;
        var dot = document.createElement('span');
        dot.className = 'marquee-dot';
        dot.setAttribute('aria-hidden', 'true');
        dot.textContent = '·';
        span.appendChild(dot);
        marqueeEl.appendChild(span);
      });
    }

    // 2. Initialize Particle Canvases
    var particleInstances = window.initAllParticleCanvases
      ? window.initAllParticleCanvases()
      : [];

    function refreshAllParticles() {
      particleInstances.forEach(function (inst) {
        inst.refreshSize();
      });
    }

    // 3. Sticky 3D Portrait Scroll Choreography (Desktop >= 1024px)
    var stageEl = document.getElementById('hero-bio-stage');
    var stickyCardEl = document.getElementById('sticky-avatar-card');
    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var scrollTicking = false;

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function updateStickyPortrait() {
      scrollTicking = false;
      if (!isUnlocked || !stageEl || !stickyCardEl || prefersReducedMotion) return;
      if (window.innerWidth < 1024) return;

      var rect = stageEl.getBoundingClientRect();
      var scrollable = Math.max(1, stageEl.offsetHeight - window.innerHeight);
      var progress = Math.max(0, Math.min(1, -rect.top / scrollable));

      var tPos = Math.min(1, progress / 0.82);
      var yVh = lerp(23, 2, tPos);
      var scale = lerp(0.58, 1, tPos);

      var tRot = progress <= 0.06 ? 0 : Math.min(1, (progress - 0.06) / (0.82 - 0.06));
      var rotateY = lerp(0, 180, tRot);

      stickyCardEl.style.transform =
        'translateY(' + yVh + 'vh) scale(' + scale + ') rotateY(' + rotateY + 'deg)';
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(updateStickyPortrait);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', updateStickyPortrait);

    // 4. Intro Unlock / Lock Replay Logic
    var sliderController = window.initWavyUnlockSlider
      ? window.initWavyUnlockSlider(data.waveDescriptors, function () {
          isUnlocked = true;
          introScreen.classList.add('is-leaving');
          window.setTimeout(function () {
            introScreen.classList.add('is-hidden');
            introScreen.classList.remove('is-leaving');
            mainShowcase.classList.remove('is-hidden');
            window.scrollTo({ top: 0, behavior: 'auto' });
            refreshAllParticles();
            updateStickyPortrait();
          }, 320);
        })
      : null;

    function lockAndReplayIntro() {
      isUnlocked = false;
      closeDropdown();
      closeModal();
      mainShowcase.classList.add('is-hidden');
      introScreen.classList.remove('is-hidden');
      if (sliderController) sliderController.reset();
      window.scrollTo({ top: 0, behavior: 'auto' });
      refreshAllParticles();
    }

    var navReplayBtn = document.getElementById('nav-replay-btn');
    var footerReplayBtn = document.getElementById('footer-replay-btn');
    if (navReplayBtn) navReplayBtn.addEventListener('click', lockAndReplayIntro);
    if (footerReplayBtn) footerReplayBtn.addEventListener('click', lockAndReplayIntro);

    // 5. Floating Pill Navbar Dropdown & Smooth Scroll
    var navWrapper = document.getElementById('nav-wrapper');
    var navToggleBtn = document.getElementById('nav-toggle-btn');
    var navDropdown = document.getElementById('nav-dropdown');
    var navIconDots = document.getElementById('nav-icon-dots');
    var navIconClose = document.getElementById('nav-icon-close');
    var menuOpen = false;

    function closeDropdown() {
      menuOpen = false;
      if (navDropdown) navDropdown.classList.add('is-hidden');
      if (navIconDots) navIconDots.classList.remove('is-hidden');
      if (navIconClose) navIconClose.classList.add('is-hidden');
      if (navToggleBtn) {
        navToggleBtn.setAttribute('aria-expanded', 'false');
        navToggleBtn.setAttribute('aria-label', 'Open navigation menu');
      }
    }

    function toggleDropdown() {
      menuOpen = !menuOpen;
      if (menuOpen) {
        navDropdown.classList.remove('is-hidden');
        navIconDots.classList.add('is-hidden');
        navIconClose.classList.remove('is-hidden');
        navToggleBtn.setAttribute('aria-expanded', 'true');
        navToggleBtn.setAttribute('aria-label', 'Close navigation menu');
      } else {
        closeDropdown();
      }
    }

    if (navToggleBtn) {
      navToggleBtn.addEventListener('click', toggleDropdown);
    }

    document.addEventListener('mousedown', function (e) {
      if (menuOpen && navWrapper && !navWrapper.contains(e.target)) {
        closeDropdown();
      }
    });

    document.querySelectorAll('[data-scroll-target]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        var selector = el.getAttribute('data-scroll-target');
        closeDropdown();
        var target = selector ? document.querySelector(selector) : null;
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    // 6. Service Request Select & Pre-selection Helper
    var serviceSelect = document.getElementById('service-request-select');
    if (serviceSelect) {
      var defaultOpt = document.createElement('option');
      defaultOpt.value = DEFAULT_CONSULTATION;
      defaultOpt.textContent = DEFAULT_CONSULTATION;
      serviceSelect.appendChild(defaultOpt);

      data.serviceDomains.forEach(function (domain) {
        domain.items.forEach(function (item) {
          var opt = document.createElement('option');
          opt.value = item.title;
          opt.textContent = item.title;
          serviceSelect.appendChild(opt);
        });
      });
    }

    function requestSpecificService(serviceTitle) {
      if (serviceSelect) {
        serviceSelect.value = serviceTitle || DEFAULT_CONSULTATION;
      }
      var feedbackEl = document.getElementById('form-feedback');
      if (feedbackEl) feedbackEl.classList.add('is-hidden');
      var contactEl = document.getElementById('contact');
      if (contactEl) contactEl.scrollIntoView({ behavior: 'smooth' });
    }

    // 7. Service Scope Detail Modal
    var modalBackdrop = document.getElementById('service-modal-backdrop');
    var modalCard = document.getElementById('service-modal-card');
    var modalCloseBtn = document.getElementById('modal-close-btn');
    var modalArtwork = document.getElementById('modal-artwork');
    var modalIndex = document.getElementById('modal-index');
    var modalCategory = document.getElementById('modal-category');
    var modalTitle = document.getElementById('modal-title');
    var modalValue = document.getElementById('modal-value');
    var modalDeliverable = document.getElementById('modal-deliverable');
    var modalStackLine = document.getElementById('modal-stack-line');
    var modalGithubLink = document.getElementById('modal-github-link');
    var modalRequestBtn = document.getElementById('modal-request-btn');
    var currentModalService = null;

    function openModal(item) {
      currentModalService = item;
      modalArtwork.src = item.artworkUrl;
      modalArtwork.alt = item.artworkAlt;
      modalIndex.textContent = item.indexNumber;
      modalCategory.textContent = item.category;
      modalTitle.textContent = item.title;
      modalValue.textContent = item.businessValue;
      modalDeliverable.textContent = item.deliverableSummary;

      modalStackLine.textContent = '';
      item.stack.forEach(function (tech, idx) {
        var span = document.createElement('span');
        span.textContent = tech;
        modalStackLine.appendChild(span);
        if (idx < item.stack.length - 1) {
          var sep = document.createElement('span');
          sep.style.color = 'rgba(250, 247, 243, 0.3)';
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '·';
          modalStackLine.appendChild(sep);
        }
      });

      if (item.githubUrl) {
        modalGithubLink.href = item.githubUrl;
        modalGithubLink.classList.remove('is-hidden');
      } else {
        modalGithubLink.classList.add('is-hidden');
      }

      modalBackdrop.classList.remove('is-hidden');
    }

    function closeModal() {
      currentModalService = null;
      if (modalBackdrop) modalBackdrop.classList.add('is-hidden');
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', function (e) {
        if (e.target === modalBackdrop) closeModal();
      });
    }
    if (modalCard) {
      modalCard.addEventListener('click', function (e) {
        e.stopPropagation();
      });
    }
    if (modalRequestBtn) {
      modalRequestBtn.addEventListener('click', function () {
        var title = currentModalService ? currentModalService.title : DEFAULT_CONSULTATION;
        closeModal();
        requestSpecificService(title);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (menuOpen) closeDropdown();
        if (currentModalService) closeModal();
      }
    });

    // 8. Render Services & Completed Projects Lanes + Filter Tabs
    var domainTabsContainer = document.getElementById('domain-filter-tabs');
    var lanesContainer = document.getElementById('service-lanes-container');

    function renderDomainTabs() {
      if (!domainTabsContainer) return;
      domainTabsContainer.textContent = '';

      var allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.setAttribute('role', 'tab');
      allBtn.setAttribute('aria-selected', String(activeDomainFilter === 'all'));
      allBtn.className = 'filter-tab-btn' + (activeDomainFilter === 'all' ? ' is-active' : '');
      allBtn.textContent = 'All Domains';
      allBtn.addEventListener('click', function () {
        activeDomainFilter = 'all';
        renderDomainTabs();
        renderServiceLanes();
      });
      domainTabsContainer.appendChild(allBtn);

      data.serviceDomains.forEach(function (lane) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(activeDomainFilter === lane.id));
        btn.className = 'filter-tab-btn' + (activeDomainFilter === lane.id ? ' is-active' : '');

        var idxSpan = document.createElement('span');
        idxSpan.className = 'font-mono-tabular filter-tab-index';
        idxSpan.textContent = lane.indexNumber;
        btn.appendChild(idxSpan);

        var labelText = document.createTextNode(lane.title.split('&')[0].trim());
        btn.appendChild(labelText);

        btn.addEventListener('click', function () {
          activeDomainFilter = lane.id;
          renderDomainTabs();
          renderServiceLanes();
        });
        domainTabsContainer.appendChild(btn);
      });
    }

    function renderServiceLanes() {
      if (!lanesContainer) return;
      lanesContainer.textContent = '';

      var visible =
        activeDomainFilter === 'all'
          ? data.serviceDomains
          : data.serviceDomains.filter(function (d) {
              return d.id === activeDomainFilter;
            });

      visible.forEach(function (lane) {
        var laneBlock = document.createElement('div');
        laneBlock.className = 'lane-block';

        // Lane Header
        var header = document.createElement('div');
        header.className = 'lane-header';

        var titleGroup = document.createElement('div');
        var meta = document.createElement('div');
        meta.className = 'lane-meta';

        var idxSpan = document.createElement('span');
        idxSpan.className = 'font-mono-tabular lane-index';
        idxSpan.textContent = lane.indexNumber;

        var countSpan = document.createElement('span');
        countSpan.className = 'lane-count';
        countSpan.textContent = lane.countLabel;

        meta.appendChild(idxSpan);
        meta.appendChild(countSpan);

        var h3 = document.createElement('h3');
        h3.className = 'lane-title';
        h3.textContent = lane.title;

        var sub = document.createElement('p');
        sub.className = 'lane-subtitle';
        sub.textContent = lane.subtitle;

        titleGroup.appendChild(meta);
        titleGroup.appendChild(h3);
        titleGroup.appendChild(sub);

        // Scroll track + buttons
        var scrollTrack = document.createElement('div');
        scrollTrack.className = 'wh-lane-scroll';

        var controls = document.createElement('div');
        controls.className = 'lane-nav-controls';

        var prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'lane-scroll-btn';
        prevBtn.setAttribute('aria-label', 'Scroll ' + lane.title + ' left');
        prevBtn.appendChild(createSvgChevron('left'));
        prevBtn.addEventListener('click', function () {
          scrollTrack.scrollBy({ left: -360, behavior: 'smooth' });
        });

        var nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'lane-scroll-btn';
        nextBtn.setAttribute('aria-label', 'Scroll ' + lane.title + ' right');
        nextBtn.appendChild(createSvgChevron('right'));
        nextBtn.addEventListener('click', function () {
          scrollTrack.scrollBy({ left: 360, behavior: 'smooth' });
        });

        controls.appendChild(prevBtn);
        controls.appendChild(nextBtn);

        header.appendChild(titleGroup);
        header.appendChild(controls);
        laneBlock.appendChild(header);

        // Cards inside lane
        lane.items.forEach(function (item) {
          var article = document.createElement('article');
          article.className = 'service-card';

          var mediaBtn = document.createElement('button');
          mediaBtn.type = 'button';
          mediaBtn.className = 'wh-reel-card';
          mediaBtn.addEventListener('click', function () {
            openModal(item);
          });

          var img = document.createElement('img');
          img.src = item.artworkUrl;
          img.alt = item.artworkAlt;
          img.referrerPolicy = 'no-referrer';

          var scrim = document.createElement('div');
          scrim.className = 'reel-scrim';
          scrim.setAttribute('aria-hidden', 'true');

          var topRow = document.createElement('div');
          topRow.className = 'reel-top-row';
          var cardIdx = document.createElement('span');
          cardIdx.className = 'font-mono-tabular reel-index';
          cardIdx.textContent = item.indexNumber;
          var cardCat = document.createElement('span');
          cardCat.textContent = item.category;
          topRow.appendChild(cardIdx);
          topRow.appendChild(cardCat);

          var cardTitle = document.createElement('h4');
          cardTitle.className = 'reel-title';
          cardTitle.textContent = item.title;

          mediaBtn.appendChild(img);
          mediaBtn.appendChild(scrim);
          mediaBtn.appendChild(topRow);
          mediaBtn.appendChild(cardTitle);

          var valueP = document.createElement('p');
          valueP.className = 'card-value-copy';
          valueP.textContent = item.businessValue;

          var footerMeta = document.createElement('div');
          footerMeta.className = 'card-footer-meta';
          var footerBar = document.createElement('div');
          footerBar.className = 'card-footer-bar';

          var stackLine = document.createElement('div');
          stackLine.className = 'card-stack-line';
          var maxTags = Math.min(3, item.stack.length);
          for (var t = 0; t < maxTags; t++) {
            var tSpan = document.createElement('span');
            tSpan.textContent = item.stack[t];
            stackLine.appendChild(tSpan);
            if (t < maxTags - 1) {
              var sep = document.createElement('span');
              sep.setAttribute('aria-hidden', 'true');
              sep.textContent = '·';
              stackLine.appendChild(sep);
            }
          }

          var actions = document.createElement('div');
          actions.className = 'card-actions';

          if (item.githubUrl) {
            var ghLink = document.createElement('a');
            ghLink.href = item.githubUrl;
            ghLink.target = '_blank';
            ghLink.rel = 'noopener noreferrer';
            ghLink.className = 'card-action-link';
            var ghSpan = document.createElement('span');
            ghSpan.textContent = 'GitHub';
            ghLink.appendChild(ghSpan);
            ghLink.appendChild(createSvgArrowUpRight(14));
            actions.appendChild(ghLink);
          }

          var scopeBtn = document.createElement('button');
          scopeBtn.type = 'button';
          scopeBtn.className = 'card-action-btn';
          var scopeSpan = document.createElement('span');
          scopeSpan.textContent = 'Scope';
          scopeBtn.appendChild(scopeSpan);
          scopeBtn.appendChild(createSvgArrowUpRight(14));
          scopeBtn.addEventListener('click', function () {
            openModal(item);
          });
          actions.appendChild(scopeBtn);

          var orderBtn = document.createElement('button');
          orderBtn.type = 'button';
          orderBtn.className = 'card-action-btn is-order';
          var orderSpan = document.createElement('span');
          orderSpan.textContent = 'Order';
          orderBtn.appendChild(orderSpan);
          orderBtn.appendChild(createSvgSend(12));
          orderBtn.addEventListener('click', function () {
            requestSpecificService(item.title);
          });
          actions.appendChild(orderBtn);

          footerBar.appendChild(stackLine);
          footerBar.appendChild(actions);
          footerMeta.appendChild(footerBar);

          article.appendChild(mediaBtn);
          article.appendChild(valueP);
          article.appendChild(footerMeta);
          scrollTrack.appendChild(article);
        });

        laneBlock.appendChild(scrollTrack);
        lanesContainer.appendChild(laneBlock);
      });
    }

    renderDomainTabs();
    renderServiceLanes();

    // 9. Render Training & Track Record (GCI University of Tokyo + Datheon)
    var verifiedCount = 0;
    data.serviceDomains.forEach(function (d) {
      d.items.forEach(function (i) {
        if (i.isCompletedProject) verifiedCount++;
      });
    });

    var statProjectsEl = document.getElementById('stat-projects');
    var statCertsEl = document.getElementById('stat-certs');
    var statTrainingsEl = document.getElementById('stat-trainings');
    if (statProjectsEl) statProjectsEl.textContent = String(verifiedCount).padStart(2, '0');
    if (statCertsEl) statCertsEl.textContent = String(data.credentials.length).padStart(2, '0');
    if (statTrainingsEl) statTrainingsEl.textContent = String(data.trainings.length).padStart(2, '0');

    var trainingListEl = document.getElementById('training-rows-list');
    if (trainingListEl) {
      data.trainings.forEach(function (item) {
        var wrap = document.createElement('div');
        wrap.className = 'wh-exp-row-wrap';

        var bg = document.createElement('div');
        bg.className = 'wh-exp-row-bg';
        bg.setAttribute('aria-hidden', 'true');

        var inner = document.createElement('div');
        inner.className = 'wh-exp-row-inner';

        var grid = document.createElement('div');
        grid.className = 'training-row-grid';

        // Left Meta
        var leftCol = document.createElement('div');
        leftCol.className = 'training-col-left';
        var idxSpan = document.createElement('span');
        idxSpan.className = 'font-mono-tabular reel-index';
        idxSpan.style.fontSize = '0.75rem';
        idxSpan.textContent = item.indexNumber;
        var periodP = document.createElement('p');
        periodP.className = 'font-mono-tabular training-period';
        periodP.textContent = item.period;
        var tagP = document.createElement('p');
        tagP.className = 'training-tag';
        tagP.textContent = item.tag;
        leftCol.appendChild(idxSpan);
        leftCol.appendChild(periodP);
        leftCol.appendChild(tagP);

        // Main Info + Modules Grid
        var mainCol = document.createElement('div');
        mainCol.className = 'training-col-main';
        var h3 = document.createElement('h3');
        h3.className = 'training-title';
        h3.textContent = item.programName;
        var instP = document.createElement('p');
        instP.className = 'training-inst';
        instP.textContent = item.institution + ' · ' + item.focusLabel;
        var sumP = document.createElement('p');
        sumP.className = 'training-summary';
        sumP.textContent = item.summary;

        var modulesGrid = document.createElement('div');
        modulesGrid.className = 'modules-grid';
        item.modules.forEach(function (mod) {
          var box = document.createElement('div');
          box.className = 'module-box';
          var t = document.createElement('p');
          t.className = 'module-topic';
          t.textContent = mod.topic;
          var d = document.createElement('p');
          d.className = 'module-detail';
          d.textContent = mod.detail;
          box.appendChild(t);
          box.appendChild(d);
          modulesGrid.appendChild(box);
        });

        mainCol.appendChild(h3);
        mainCol.appendChild(instP);
        mainCol.appendChild(sumP);
        mainCol.appendChild(modulesGrid);

        // Arrow Button
        var arrowCol = document.createElement('div');
        arrowCol.className = 'training-col-arrow training-arrow-col';
        var arrowBtn = document.createElement('button');
        arrowBtn.type = 'button';
        arrowBtn.className = 'wh-exp-row-arrow';
        arrowBtn.setAttribute('aria-label', 'Inquire about expertise from ' + item.programName);
        arrowBtn.appendChild(createSvgArrowUpRight(16));
        arrowBtn.addEventListener('click', function () {
          requestSpecificService(DEFAULT_CONSULTATION);
        });
        arrowCol.appendChild(arrowBtn);

        grid.appendChild(leftCol);
        grid.appendChild(mainCol);
        grid.appendChild(arrowCol);
        inner.appendChild(grid);
        wrap.appendChild(bg);
        wrap.appendChild(inner);
        trainingListEl.appendChild(wrap);
      });
    }

    // 10. Render Verified Certifications + Filter Tabs
    var certTabsEl = document.getElementById('cert-filter-tabs');
    var certsGridEl = document.getElementById('certs-grid');
    var CERT_FILTERS = [
      { id: 'all', label: 'All' },
      { id: 'data', label: 'Python and data' },
      { id: 'ai', label: 'AI and ML' },
    ];

    function renderCertTabs() {
      if (!certTabsEl) return;
      certTabsEl.textContent = '';
      CERT_FILTERS.forEach(function (tab) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(activeCertFilter === tab.id));
        btn.className = 'filter-tab-btn' + (activeCertFilter === tab.id ? ' is-active' : '');
        btn.textContent = tab.label;
        btn.addEventListener('click', function () {
          activeCertFilter = tab.id;
          renderCertTabs();
          renderCertsGrid();
        });
        certTabsEl.appendChild(btn);
      });
    }

    function renderCertsGrid() {
      if (!certsGridEl) return;
      certsGridEl.textContent = '';

      var list =
        activeCertFilter === 'all'
          ? data.credentials
          : data.credentials.filter(function (c) {
              return c.category === activeCertFilter;
            });

      list.forEach(function (cert) {
        var card = document.createElement('article');
        card.className = 'wh-cream-card cert-card';

        var topBlock = document.createElement('div');
        var topRow = document.createElement('div');
        topRow.className = 'cert-top';

        var awardSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        awardSvg.setAttribute('width', '20');
        awardSvg.setAttribute('height', '20');
        awardSvg.setAttribute('viewBox', '0 0 24 24');
        awardSvg.setAttribute('fill', 'none');
        awardSvg.setAttribute('stroke', '#eb4d6d');
        awardSvg.setAttribute('stroke-width', '2');
        awardSvg.setAttribute('aria-hidden', 'true');
        awardSvg.style.flexShrink = '0';
        awardSvg.innerHTML =
          '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>';

        var issuerSpan = document.createElement('span');
        issuerSpan.className = 'cert-issuer';
        issuerSpan.textContent = cert.issuer;

        topRow.appendChild(awardSvg);
        topRow.appendChild(issuerSpan);

        var titleH3 = document.createElement('h3');
        titleH3.className = 'cert-title';
        titleH3.textContent = cert.title;

        topBlock.appendChild(topRow);
        topBlock.appendChild(titleH3);

        var footer = document.createElement('div');
        footer.className = 'cert-footer';
        if (cert.url) {
          var link = document.createElement('a');
          link.href = cert.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.className = 'cert-link';
          var linkLabel = document.createElement('span');
          linkLabel.textContent = 'Verify credential';
          link.appendChild(linkLabel);
          link.appendChild(createSvgArrowUpRight(14));
          footer.appendChild(link);
        } else {
          var muted = document.createElement('span');
          muted.className = 'cert-muted';
          muted.textContent = 'Completed program';
          footer.appendChild(muted);
        }

        card.appendChild(topBlock);
        card.appendChild(footer);
        certsGridEl.appendChild(card);
      });
    }

    renderCertTabs();
    renderCertsGrid();

    // 11. Client-Side Service Request Email Submission (Web3Forms + mailto fallback)
    var form = document.getElementById('service-inquiry-form');
    var nameInput = document.getElementById('client-name');
    var emailInput = document.getElementById('client-email');
    var scopeInput = document.getElementById('client-scope');
    var botcheckInput = document.getElementById('form-botcheck');
    var feedbackBox = document.getElementById('form-feedback');
    var submitBtn = document.getElementById('form-submit-btn');
    var isSubmitting = false;

    function buildMailtoFallback(nameVal, emailVal, serviceVal, messageVal) {
      var subject = encodeURIComponent(
        'AI Service Request: ' + serviceVal + ' (' + (nameVal || 'Client') + ')'
      );
      var body = encodeURIComponent(
        'Client Name: ' +
          nameVal +
          '\nClient Email: ' +
          emailVal +
          '\nRequested Service: ' +
          serviceVal +
          '\n\nProject Details:\n' +
          messageVal
      );
      return 'mailto:' + profile.contactEmail + '?subject=' + subject + '&body=' + body;
    }

    function showFeedback(type, message, mailtoUrl) {
      if (!feedbackBox) return;
      feedbackBox.className = 'form-feedback ' + (type === 'success' ? 'is-success' : 'is-error');
      feedbackBox.textContent = '';

      if (type === 'success') {
        var checkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        checkSvg.setAttribute('width', '16');
        checkSvg.setAttribute('height', '16');
        checkSvg.setAttribute('viewBox', '0 0 24 24');
        checkSvg.setAttribute('fill', 'none');
        checkSvg.setAttribute('stroke', '#047857');
        checkSvg.setAttribute('stroke-width', '2');
        checkSvg.setAttribute('aria-hidden', 'true');
        checkSvg.style.flexShrink = '0';
        checkSvg.style.marginTop = '2px';
        checkSvg.innerHTML =
          '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>';
        feedbackBox.appendChild(checkSvg);
      }

      var contentDiv = document.createElement('div');
      var msgP = document.createElement('p');
      msgP.textContent = message;
      contentDiv.appendChild(msgP);

      if (mailtoUrl) {
        var fallbackA = document.createElement('a');
        fallbackA.href = mailtoUrl;
        fallbackA.className = 'mailto-fallback-link';
        fallbackA.textContent = 'Send via your email app';
        contentDiv.appendChild(fallbackA);
      }

      feedbackBox.appendChild(contentDiv);
    }

    function setSubmitting(loading) {
      isSubmitting = loading;
      if (!submitBtn) return;
      submitBtn.disabled = loading;
      submitBtn.textContent = '';
      if (loading) {
        var spinSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        spinSvg.setAttribute('width', '16');
        spinSvg.setAttribute('height', '16');
        spinSvg.setAttribute('viewBox', '0 0 24 24');
        spinSvg.setAttribute('fill', 'none');
        spinSvg.setAttribute('stroke', 'currentColor');
        spinSvg.setAttribute('stroke-width', '2');
        spinSvg.setAttribute('class', 'icon-spin');
        spinSvg.innerHTML = '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>';
        var label = document.createElement('span');
        label.textContent = 'Sending Request...';
        submitBtn.appendChild(spinSvg);
        submitBtn.appendChild(label);
      } else {
        var sendLabel = document.createElement('span');
        sendLabel.textContent = 'Send Service Request';
        submitBtn.appendChild(sendLabel);
        submitBtn.appendChild(createSvgSend(16));
      }
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (isSubmitting) return;

        var nameVal = nameInput.value.trim();
        var emailVal = emailInput.value.trim();
        var messageVal = scopeInput.value.trim();
        var selectedService = serviceSelect ? serviceSelect.value : DEFAULT_CONSULTATION;
        var isBot = botcheckInput ? botcheckInput.checked : false;

        if (!nameVal || !emailVal || !messageVal) {
          showFeedback('error', 'Please enter your name, email address, and project requirements.');
          return;
        }

        if (!EMAIL_PATTERN.test(emailVal)) {
          showFeedback('error', 'Please enter a valid email address.');
          return;
        }

        if (isBot) {
          showFeedback('success', 'Service request received.');
          return;
        }

        var accessKey = profile.web3FormsAccessKey;
        if (!accessKey) {
          showFeedback(
            'error',
            'Direct email form is not configured. Use the email fallback below.',
            buildMailtoFallback(nameVal, emailVal, selectedService, messageVal)
          );
          return;
        }

        setSubmitting(true);
        if (feedbackBox) feedbackBox.classList.add('is-hidden');

        var formData = new FormData();
        formData.append('access_key', accessKey);
        formData.append('subject', 'New Service Request [' + selectedService + '] from ' + nameVal);
        formData.append('from_name', 'Joseph Botros — AI Engineering Services');
        formData.append('name', nameVal);
        formData.append('email', emailVal);
        formData.append('replyto', emailVal);
        formData.append('service', selectedService);
        formData.append('message', 'Requested Service: ' + selectedService + '\n\n' + messageVal);

        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        })
          .then(function (res) {
            return res
              .json()
              .catch(function () {
                return {};
              })
              .then(function (json) {
                return { ok: res.ok, data: json };
              });
          })
          .then(function (result) {
            setSubmitting(false);
            if (result.ok && result.data.success !== false) {
              showFeedback(
                'success',
                'Your service request has been sent straight to our inbox. Expect a reply within 24 hours.'
              );
              nameInput.value = '';
              emailInput.value = '';
              scopeInput.value = '';
            } else {
              showFeedback(
                'error',
                result.data.message || 'Unable to send request right now. Please try again.',
                buildMailtoFallback(nameVal, emailVal, selectedService, messageVal)
              );
            }
          })
          .catch(function () {
            setSubmitting(false);
            showFeedback(
              'error',
              'Connection error. Check your internet or use the email button below.',
              buildMailtoFallback(nameVal, emailVal, selectedService, messageVal)
            );
          });
      });
    }
  });
})();
