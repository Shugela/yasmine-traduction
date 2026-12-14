/* 03 · Feuillets — stacking sheets, sheet flip on language change, page turn. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var nav = doc.querySelector('.nav');
  var canAnimate = typeof Element.prototype.animate === 'function';

  /* ---------- Extra keys (FR + EN) ---------------------------------------- */
  AY.add({
    fr: {
      'nav.menu': 'Menu',
      'nav.close': 'Fermer',
      'nav.lang': 'Langue',
      'nav.label': 'Navigation principale',
      'nav.skip': 'Aller au contenu'
    },
    en: {
      'nav.menu': 'Menu',
      'nav.close': 'Close',
      'nav.lang': 'Language',
      'nav.label': 'Main navigation',
      'nav.skip': 'Skip to content'
    }
  });

  var navH = function () { return nav ? nav.offsetHeight : 0; };

  /* ---------- Document title follows the language ------------------------- */
  function syncTitle() {
    var key = doc.body.dataset.title;
    doc.title = key ? AY.t(key) + ' · AYasmine Translation' : 'AYasmine Translation';
  }
  doc.addEventListener('ay:langchange', syncTitle);
  syncTitle();

  /* ---------- Mobile menu --------------------------------------------------- */
  var toggle = doc.querySelector('.nav__toggle');
  if (toggle && nav) {
    var toggleLabel = toggle.querySelector('[data-i18n]');
    var setMenu = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggleLabel.dataset.i18n = open ? 'nav.close' : 'nav.menu';
      toggleLabel.textContent = AY.t(toggleLabel.dataset.i18n);
    };
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    doc.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false);
    });
    nav.querySelectorAll('.nav__links a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
  }

  /* ---------- Language pairs (from AY.info) -------------------------------- */
  doc.querySelectorAll('[data-pairs]').forEach(function (ul) {
    var pairs = AY.info.pairs[ul.dataset.pairs];
    if (!pairs) return;
    ul.replaceChildren.apply(ul, pairs.map(function (p) {
      var li = doc.createElement('li');
      li.textContent = p;
      return li;
    }));
  });

  /* ---------- Scroll reveals ------------------------------------------------ */
  var reveals = doc.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Services fan opens once the page is in -------------------- */
  var fan = doc.querySelector('.fan');
  if (fan) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { fan.classList.add('is-open'); });
    });
    // once fanned out, hover and focus respond without the opening stagger
    window.setTimeout(function () { fan.classList.add('is-settled'); }, 1400);
  }

  /* ---------- The stack: sticky sheets that arrive tilted and straighten -- */
  var stack = doc.querySelector('.stack');
  var sheets = stack ? Array.prototype.filter.call(stack.children, function (el) {
    return el.classList.contains('sheet');
  }) : [];
  var heroPhoto = doc.querySelector('.hero__photo img');
  var naturalY = [];
  var stickAt = [];
  var ticking = false;

  function layoutStack() {
    if (!sheets.length) return;
    var vh = window.innerHeight;
    var top = navH();
    var y = stack.getBoundingClientRect().top + window.scrollY;
    sheets.forEach(function (sheet, i) {
      var h = sheet.offsetHeight;
      // A short sheet sticks under the nav; a tall one sticks once its
      // bottom edge reaches the bottom of the screen, so it is read in full.
      var stick = Math.min(top, vh - h);
      sheet.style.top = stick + 'px';
      naturalY[i] = y;
      stickAt[i] = stick;
      y += h;
    });
    updateStack();
  }

  function updateStack() {
    ticking = false;
    if (!sheets.length) return;
    var vh = window.innerHeight;
    var sy = window.scrollY;
    var top = navH();
    var still = reduced.matches;
    sheets.forEach(function (sheet, i) {
      if (i === 0) return;
      var y = naturalY[i] - sy;                    // where the sheet would be without sticking
      var arrive = Math.max(stickAt[i], top);
      var p = (vh - y) / Math.max(1, vh - arrive);
      p = Math.min(1, Math.max(0, p));
      var eased = 1 - Math.pow(1 - p, 3);
      var tilt = still ? 0 : (parseFloat(sheet.dataset.tilt) || 0) * (1 - eased);
      sheet.style.transform = Math.abs(tilt) > 0.001 ? 'rotate(' + tilt.toFixed(3) + 'deg)' : '';
      sheets[i - 1].style.setProperty('--dim', eased.toFixed(3));
      if (i === 1 && heroPhoto) {
        heroPhoto.style.transform = still || eased === 0 ? '' : 'translateY(' + (-eased * 28).toFixed(1) + 'px)';
      }
    });
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateStack);
  }

  if (sheets.length) {
    layoutStack();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', layoutStack);
    window.addEventListener('load', layoutStack);
    if ('ResizeObserver' in window) {
      var pending = false;
      var ro = new ResizeObserver(function () {
        if (pending) return;
        pending = true;
        requestAnimationFrame(function () { pending = false; layoutStack(); });
      });
      sheets.forEach(function (s) { ro.observe(s); });
    }
    if (reduced.addEventListener) reduced.addEventListener('change', updateStack);
  }

  /* ---------- Sheet flip ---------------------------------------------------- */
  /* Turns a set of elements over, one after the other. `atEdge(el, i)` runs
     when each element is exactly edge-on, the moment recto becomes verso. */
  function flip(targets, atEdge, done) {
    var halfOut = 300;
    var halfIn = 420;
    var stagger = 80;
    var vh = window.innerHeight;
    var left = targets.length;

    targets.forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      // keep the vanishing point inside the visible part of tall sheets
      var oy = Math.min(r.height, Math.max(0, vh / 2 - r.top));
      var persp = Math.max(1600, Math.round(r.width * 1.8));
      el.style.transformOrigin = '50% ' + oy.toFixed(0) + 'px';

      var out = el.animate([
        { transform: 'perspective(' + persp + 'px) rotateY(0deg)' },
        { transform: 'perspective(' + persp + 'px) rotateY(90deg)' }
      ], { duration: halfOut, delay: i * stagger, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });

      out.onfinish = function () {
        atEdge(el, i);
        var back = el.animate([
          { transform: 'perspective(' + persp + 'px) rotateY(-90deg)' },
          { transform: 'perspective(' + persp + 'px) rotateY(0deg)' }
        ], { duration: halfIn, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
        out.cancel();
        back.onfinish = back.oncancel = function () {
          el.style.transformOrigin = '';
          if (--left === 0 && done) done();
        };
      };
    });
  }

  /* Quiet alternative for reduced motion: a short dip in opacity. */
  function dip(targets, atEdge, done) {
    var left = targets.length;
    targets.forEach(function (el, i) {
      var out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
      out.onfinish = function () {
        atEdge(el, i);
        var back = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
        out.cancel();
        back.onfinish = back.oncancel = function () { if (--left === 0 && done) done(); };
      };
    });
  }

  function turn(targets, atEdge, done) {
    if (!targets.length || !canAnimate) {
      targets.forEach(atEdge);
      if (done) done();
      return;
    }
    (reduced.matches ? dip : flip)(targets, atEdge, done);
  }

  /* Which sheets are actually visible: in the viewport and not entirely
     covered by the next sheet of the stack. */
  function visibleSheets() {
    var vh = window.innerHeight;
    var top = navH();
    var list = Array.prototype.filter.call(doc.querySelectorAll('[data-flip]'), function (el) {
      if (el.hidden || el.offsetParent === null) return false;
      var r = el.getBoundingClientRect();
      if (r.bottom <= top || r.top >= vh || r.width === 0) return false;
      var sheet = el.closest('.stack > .sheet');
      var next = sheet && sheet.nextElementSibling;
      if (next && next.classList.contains('sheet')) {
        var nr = next.getBoundingClientRect();
        if (nr.top <= Math.max(r.top, top) + 4 && nr.bottom >= Math.min(r.bottom, vh) - 4) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return (ra.top - rb.top) || (ra.left - rb.left);
    });
    return list.slice(0, 6);
  }

  /* ---------- Language: recto / verso -------------------------------------- */
  var busy = false;
  var queued = null;

  AY.onToggle = function (lang) {
    if (busy) { queued = lang; return; }
    busy = true;
    var targets = visibleSheets();
    var last = targets.length - 1;

    turn(targets, function (el, i) {
      // this sheet is edge-on: write its verso
      AY.lang = lang;
      AY.apply(el);
      if (i === last) AY.setLang(lang);       // the rest of the page follows
    }, function () {
      if (AY.lang !== lang) AY.setLang(lang);
      busy = false;
      if (queued && queued !== AY.lang) {
        var next = queued;
        queued = null;
        AY.onToggle(next);
      } else {
        queued = null;
      }
    });
  };

  /* ---------- Contact: pre-selected type, the letter turns over when sent -- */
  var form = doc.getElementById('contact-form');
  if (form) {
    var select = form.querySelector('select[name="type"]');
    var type = new URLSearchParams(window.location.search).get('type');
    if (type && select && Array.prototype.some.call(select.options, function (o) { return o.value === type; })) {
      select.value = type;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var letter = form.closest('[data-flip]');
      var sent = doc.getElementById('contact-sent');
      var msg = sent.querySelector('.sent__msg');
      turn([letter], function () {
        form.hidden = true;
        sent.hidden = false;
      }, function () {
        msg.focus({ preventScroll: true });
        var r = letter.getBoundingClientRect();
        if (r.top < navH()) window.scrollTo({ top: window.scrollY + r.top - navH() - 24, behavior: reduced.matches ? 'auto' : 'smooth' });
      });
    });
  }

  /* ---------- Page turn fallback (no cross-document view transitions) ----- */
  var nativeTurn = 'onpagereveal' in window && window.CSS && CSS.supports && CSS.supports('view-transition-name: none');
  var page = doc.querySelector('.page');

  doc.addEventListener('click', function (e) {
    if (nativeTurn || reduced.matches || !canAnimate || !page) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var url = new URL(a.getAttribute('href'), window.location.href);
    if (url.origin !== window.location.origin || !/\.html$/.test(url.pathname)) return;
    if (url.pathname === window.location.pathname && (url.hash || url.search === window.location.search)) return;

    e.preventDefault();
    var r = page.getBoundingClientRect();
    page.style.transformOrigin = '0 ' + (window.innerHeight / 2 - r.top).toFixed(0) + 'px';
    var p = Math.max(1200, Math.round(window.innerWidth * 1.6));
    var leave = page.animate([
      { transform: 'translateX(50vw) perspective(' + p + 'px) translateX(-50vw) rotateY(0deg)', opacity: 1 },
      { transform: 'translateX(50vw) perspective(' + p + 'px) translateX(-50vw) rotateY(-78deg)', opacity: 0 }
    ], { duration: 560, easing: 'cubic-bezier(0.55, 0, 0.75, 0.2)', fill: 'forwards' });
    leave.onfinish = function () { window.location.href = url.href; };
  });

  window.addEventListener('pageshow', function (e) {
    if (!e.persisted || !page) return;
    page.getAnimations().forEach(function (anim) { anim.cancel(); });
    page.style.transformOrigin = '';
    if (nav) {
      nav.classList.remove('is-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  });
})();
