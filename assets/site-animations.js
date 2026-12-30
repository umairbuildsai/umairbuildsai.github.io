/* Site animations — 30 Dec 2026. Vanilla, no library, passive listeners,
   IntersectionObserver + rAF only. Desktop-only: magnetic + spotlight. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  /* 2 — Tab indicator on the demo filter */
  var filter = document.querySelector('.demo-filter');
  var indicator = null;
  function moveIndicator(animate) {
    if (!filter || !indicator) return;
    var active = filter.querySelector('button[aria-pressed="true"]');
    if (!active) { indicator.style.opacity = '0'; return; }
    if (!animate) indicator.style.transition = 'none';
    indicator.style.width = active.offsetWidth + 'px';
    indicator.style.height = active.offsetHeight + 'px';
    indicator.style.transform = 'translate(' + active.offsetLeft + 'px,' + active.offsetTop + 'px)';
    indicator.style.opacity = '1';
    if (!animate) requestAnimationFrame(function () { indicator.style.transition = ''; });
  }
  if (filter) {
    indicator = document.createElement('span');
    indicator.className = 'tab-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    filter.insertBefore(indicator, filter.firstChild);
    filter.classList.add('has-indicator');
    moveIndicator(false);
    var rT;
    window.addEventListener('resize', function () {
      clearTimeout(rT); rT = setTimeout(function () { moveIndicator(false); }, 120);
    }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveIndicator(false); });
  }

  /* 8 — Animated sorting: FLIP the demo grid when a filter tab is clicked.
     Capture on document runs before the existing filter handler, so we can
     record positions first, then animate after it toggles visibility. */
  var grid = document.getElementById('demoGrid');
  if (grid && filter) {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.demo-filter button[data-filter]') : null;
      if (!btn) return;
      var cards = $$('.show-card[data-category]', grid);
      var before = new Map();
      if (!reduced) cards.forEach(function (c) {
        if (c.style.display !== 'none') before.set(c, c.getBoundingClientRect());
      });
      requestAnimationFrame(function () {
        moveIndicator(true);
        if (reduced) return;
        cards.forEach(function (c) {
          if (c.style.display === 'none') return;
          var prev = before.get(c);
          if (!prev) { /* newly shown */
            c.classList.remove('flip-in'); void c.offsetWidth; c.classList.add('flip-in');
            return;
          }
          var now = c.getBoundingClientRect();
          var dx = prev.left - now.left, dy = prev.top - now.top;
          if (!dx && !dy) return;
          c.style.transition = 'none';
          c.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
          requestAnimationFrame(function () {
            c.style.transition = 'transform .45s cubic-bezier(.22,1,.36,1)';
            c.style.transform = '';
            setTimeout(function () { c.style.transition = ''; }, 480);
          });
        });
      });
    }, true);
  }

  /* 3 — Number counter on scroll into view */
  var counters = $$('.count[data-target]');
  function setFinal(el) {
    var t = +el.dataset.target, suf = el.dataset.suffix || '';
    el.textContent = (el.dataset.comma === '1' ? t.toLocaleString('en-US') : String(t)) + suf;
  }
  if (counters.length && !reduced && 'IntersectionObserver' in window) {
    counters.forEach(function (el) { el.textContent = '0' + (el.dataset.suffix || ''); });
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, target = +el.dataset.target, suf = el.dataset.suffix || '';
        var start = null, dur = 950;
        function tick(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          var val = Math.round(target * eased);
          el.textContent = (el.dataset.comma === '1' ? val.toLocaleString('en-US') : String(val)) + suf;
          if (p < 1) requestAnimationFrame(tick); else setFinal(el);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
    setTimeout(function () { counters.forEach(setFinal); }, 6000); /* safety */
  } else {
    counters.forEach(setFinal);
  }

  /* 7 — Slide direction: alternating entry for content blocks */
  var blocks = $$('.svc-row,.what-cell,.step,.faq-item,.feat-card,.svc-card,.watch-card');
  if (blocks.length && !reduced && 'IntersectionObserver' in window) {
    blocks.forEach(function (el, i) {
      el.classList.add('slide-in', i % 2 ? 'from-right' : 'from-left');
    });
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); sio.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    blocks.forEach(function (el) { sio.observe(el); });
    setTimeout(function () { blocks.forEach(function (el) { el.classList.add('in'); }); }, 3500);
  }

  if (!fine || reduced) return; /* 5 + 6 are desktop-pointer only */

  /* 5 — Magnetic buttons (hero CTAs already have their own pull) */
  $$('.btn').forEach(function (btn) {
    if (btn.closest('.intro-cta')) return;
    btn.classList.add('magnetic');
    var raf = null;
    btn.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = 'translate(' + (x * 0.14) + 'px,' + (y * 0.22) + 'px)';
      });
    }, { passive: true });
    btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
  });

  /* 6 — Mouse spotlight on cards */
  $$('.show-card,.svc-card,.watch-card,.feat-card').forEach(function (card) {
    var raf = null;
    card.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    }, { passive: true });
  });
})();
