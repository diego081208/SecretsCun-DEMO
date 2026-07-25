(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isCoarsePointer = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ============================================================
     CUSTOM CURSOR
     ============================================================ */
  (function initCursor() {
    if (isCoarsePointer) return;
    var dot = document.getElementById('cursor');
    var ring = document.getElementById('cursor-ring');
    if (!dot || !ring) return;

    var ringX = 0, ringY = 0, targetX = 0, targetY = 0;

    window.addEventListener('mousemove', function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
      dot.style.left = targetX + 'px';
      dot.style.top = targetY + 'px';
    });

    function raf() {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    var interactiveSelector = 'a, button, .menu__tab, [data-lightbox], input, textarea';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(interactiveSelector)) {
        dot.classList.add('is-active');
        ring.classList.add('is-active');
      }
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(interactiveSelector)) {
        dot.classList.remove('is-active');
        ring.classList.remove('is-active');
      }
    });
  })();

  /* ============================================================
     HEADER SCROLL STATE
     ============================================================ */
  (function initHeaderScroll() {
    var header = document.getElementById('site-header');
    if (!header) return;
    function update() {
      if (window.scrollY > 40) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
  })();

  /* ============================================================
     MOBILE NAV
     ============================================================ */
  (function initMobileNav() {
    var hamburger = document.getElementById('hamburger');
    var mobileNav = document.getElementById('mobile-nav');
    if (!hamburger || !mobileNav) return;

    hamburger.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('is-open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  })();

  /* ============================================================
     HERO PARTICLES
     ============================================================ */
  (function initParticles() {
    var container = document.getElementById('hero-particles');
    if (!container || prefersReducedMotion) return;

    var count = window.innerWidth < 700 ? 14 : 26;
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      p.className = 'particle';
      var size = (Math.random() * 2.4 + 1).toFixed(1);
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.left = (Math.random() * 100).toFixed(1) + '%';
      p.style.bottom = (Math.random() * 20).toFixed(1) + '%';
      p.style.animationDuration = (Math.random() * 10 + 9).toFixed(1) + 's';
      p.style.animationDelay = (Math.random() * 10).toFixed(1) + 's';
      container.appendChild(p);
    }
  })();

  /* ============================================================
     SCROLL REVEAL (Intersection Observer)
     ============================================================ */
  (function initReveal() {
    var targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    targets.forEach(function (el) { observer.observe(el); });
  })();

  /* ============================================================
     ANIMATED COUNTERS
     ============================================================ */
  (function initCounters() {
    var counters = document.querySelectorAll('.count-up');
    if (!counters.length || !('IntersectionObserver' in window)) return;

    function animateCounter(el) {
      var target = parseInt(el.getAttribute('data-count-to'), 10) || 0;
      if (prefersReducedMotion) { el.textContent = target; return; }

      var duration = 1600;
      var start = null;

      function step(timestamp) {
        if (start === null) start = timestamp;
        var progress = Math.min((timestamp - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { observer.observe(el); });
  })();

  /* ============================================================
     MENU TABS
     ============================================================ */
  (function initMenuTabs() {
    var tabs = document.querySelectorAll('.menu__tab');
    var panels = document.querySelectorAll('.menu__panel');
    if (!tabs.length || !panels.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-tab');

        tabs.forEach(function (t) {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');

        panels.forEach(function (panel) {
          if (panel.getAttribute('data-panel') === target) {
            panel.classList.add('is-active');
          } else {
            panel.classList.remove('is-active');
          }
        });
      });
    });
  })();

  /* ============================================================
     GALLERY LIGHTBOX
     ============================================================ */
  (function initLightbox() {
    var items = document.querySelectorAll('[data-lightbox]');
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var closeBtn = document.getElementById('lightbox-close');
    if (!items.length || !lightbox || !lightboxImg || !closeBtn) return;

    var lastFocused = null;

    function openLightbox(src, caption) {
      lastFocused = document.activeElement;
      lightboxImg.src = src;
      lightboxImg.alt = caption || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      lightboxImg.src = '';
      if (lastFocused) lastFocused.focus();
    }

    items.forEach(function (item) {
      item.addEventListener('click', function () {
        openLightbox(item.getAttribute('data-full'), item.getAttribute('data-caption'));
      });
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(item.getAttribute('data-full'), item.getAttribute('data-caption'));
        }
      });
    });

    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
    });
  })();

  /* ============================================================
     CONTACT FORM (demo only — no real submission)
     ============================================================ */
  (function initContactForm() {
    var form = document.getElementById('reservation-form');
    var note = document.getElementById('form-note');
    if (!form || !note) return;

    var defaultNote = note.textContent;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      note.textContent = 'Gracias — esta es una demostración, así que tu solicitud no fue enviada realmente.';
      note.style.color = 'var(--gold-bright)';
      setTimeout(function () {
        note.textContent = defaultNote;
        note.style.color = '';
        form.reset();
      }, 4200);
    });
  })();

})();
