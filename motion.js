(function () {
  'use strict';

  var prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
   * 1. One-shot reveal for Feature cards (unobserve after fire)
   *    Stagger delay applies only during reveal; removed on
   *    transitionend so hover transform reacts instantaneously.
   * --------------------------------------------------------- */
  function initFeatureCards() {
    var cards = Array.prototype.slice.call(
      document.querySelectorAll('.feature-card')
    );
    if (!cards.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      cards.forEach(function (card) {
        card.classList.add('is-ready');
      });
      return;
    }

    function finishReveal(card) {
      if (card.dataset.revealDone === '1') return;
      card.dataset.revealDone = '1';
      card.classList.remove('is-revealing');
      card.classList.add('is-ready');
      card.style.removeProperty('--stagger');
    }

    function revealCard(card, indexInBatch) {
      if (card.dataset.revealed === '1') return;
      card.dataset.revealed = '1';

      var delay = Math.min(indexInBatch * 85, 340);
      card.style.setProperty('--stagger', delay + 'ms');
      card.classList.add('is-revealing');

      requestAnimationFrame(function () {
        card.classList.add('is-visible');
      });

      var onEnd = function (e) {
        if (e.propertyName !== 'transform') return;
        card.removeEventListener('transitionend', onEnd);
        finishReveal(card);
      };
      card.addEventListener('transitionend', onEnd);

      // Fallback in case transitionend doesn't fire (e.g. tab backgrounded)
      window.setTimeout(function () {
        card.removeEventListener('transitionend', onEnd);
        finishReveal(card);
      }, delay + 650);
    }

    var observer = new IntersectionObserver(
      function (entries) {
        var batchIndex = 0;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var target = entry.target;
          observer.unobserve(target);
          revealCard(target, batchIndex++);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -32px 0px' }
    );

    cards.forEach(function (card) {
      observer.observe(card);
    });
  }

  /* ---------------------------------------------------------
   * 2. Stats counter (waits for real /api/stats DOM update)
   *    If /api/stats fails to load, MutationObserver never fires
   *    and no fake/hardcoded number is ever animated.
   *    IntersectionObserver triggers once and then unobserves.
   * --------------------------------------------------------- */
  function initStatsCounter() {
    var statsBar = document.querySelector('.stats-bar');
    var usersEl = document.getElementById('stat-users');
    var downloadsEl = document.getElementById('stat-downloads');
    if (!statsBar || !usersEl || !downloadsEl) return;

    if (prefersReducedMotion || !('MutationObserver' in window)) {
      return;
    }

    var state = {
      usersTarget: null,
      downloadsTarget: null,
      usersSuffix: '+',
      statsLoaded: false,
      inView: false,
      started: false
    };

    function parseTarget(text) {
      var raw = String(text || '').trim();
      var digits = raw.replace(/[^\d]/g, '');
      if (!digits) return null;
      var num = parseInt(digits, 10);
      return Number.isFinite(num) && num >= 0 ? num : null;
    }

    function animateValue(el, target, formatFn, durationMs) {
      var start = performance.now();

      function tick(now) {
        var progress = Math.min((now - start) / durationMs, 1);
        // easeOutCubic
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = Math.round(eased * target);
        el.textContent = formatFn(current);
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = formatFn(target);
        }
      }

      el.textContent = formatFn(0);
      requestAnimationFrame(tick);
    }

    function maybeStart() {
      if (state.started || !state.statsLoaded || !state.inView) return;
      state.started = true;

      if (state.usersTarget !== null) {
        animateValue(
          usersEl,
          state.usersTarget,
          function (v) {
            return v.toLocaleString('en-US') + state.usersSuffix;
          },
          1050
        );
      }

      if (state.downloadsTarget !== null) {
        animateValue(
          downloadsEl,
          state.downloadsTarget,
          function (v) {
            return v.toLocaleString('en-US');
          },
          1200
        );
      }
    }

    var mo = new MutationObserver(function () {
      if (state.statsLoaded) return;

      var usersRaw = usersEl.textContent || '';
      var downloadsRaw = downloadsEl.textContent || '';
      var uVal = parseTarget(usersRaw);
      var dVal = parseTarget(downloadsRaw);

      if (uVal === null && dVal === null) return;

      state.usersTarget = uVal;
      state.usersSuffix = usersRaw.indexOf('+') !== -1 ? '+' : '';
      state.downloadsTarget = dVal;
      state.statsLoaded = true;
      mo.disconnect();
      maybeStart();
    });

    mo.observe(usersEl, { childList: true });
    mo.observe(downloadsEl, { childList: true });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            io.unobserve(entry.target);
            state.inView = true;
            maybeStart();
          });
        },
        { threshold: 0.25 }
      );
      io.observe(statsBar);
    } else {
      state.inView = true;
      maybeStart();
    }
  }

  /* ---------------------------------------------------------
   * 3. FAQ Accordion (multi-open preserved, aria-expanded sync)
   * --------------------------------------------------------- */
  function initFaqAccordion() {
    var items = Array.prototype.slice.call(
      document.querySelectorAll('#rules .faq-item')
    );
    if (!items.length) return;

    items.forEach(function (item) {
      var btn = item.querySelector('.faq-trigger');
      var panel = item.querySelector('.faq-panel');
      if (!btn || !panel) return;

      btn.addEventListener('click', function () {
        var willOpen = !item.classList.contains('is-open');
        item.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        panel.setAttribute('aria-hidden', willOpen ? 'false' : 'true');
      });
    });
  }

  initFeatureCards();
  initStatsCounter();
  initFaqAccordion();
})();
