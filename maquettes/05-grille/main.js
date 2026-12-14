/* 05 — Grille typographique : volet de page, grille dessinée, révélations,
   numéros de section, bandeau des outils, bascule FR/EN « décodée ». */
(function () {
  'use strict';

  var AY = window.AY;
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var WIPE_KEY = 'ay05-wipe';

  /* ---------- Textes propres à cette maquette ---------- */
  AY.add({
    fr: {
      'g.skip': 'Aller au contenu',
      'g.nav': 'Navigation principale',
      'g.lang': 'Langue',
      'g.menu': 'Menu',
      'g.close': 'Fermer',
      'g.amt.translation': '0,08 €',
      'g.unit.translation': '/ mot',
      'g.amt.subtitling': '10,00 €',
      'g.unit.subtitling': '/ minute',
      'g.amt.postediting': '0,04 €',
      'g.unit.postediting': '/ mot'
    },
    en: {
      'g.skip': 'Skip to content',
      'g.nav': 'Main navigation',
      'g.lang': 'Language',
      'g.menu': 'Menu',
      'g.close': 'Close',
      'g.amt.translation': '€0.08',
      'g.unit.translation': '/ word',
      'g.amt.subtitling': '€10.00',
      'g.unit.subtitling': '/ minute',
      'g.amt.postediting': '€0.04',
      'g.unit.postediting': '/ word'
    }
  });

  /* ---------- Effet de décodage lettre à lettre ---------- */
  var UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var LO = 'abcdefghijklmnopqrstuvwxyz';
  var DG = '0123456789';

  function charset(c) {
    if (/[0-9]/.test(c)) return DG;
    if (c && c !== c.toLowerCase()) return UP;
    return LO;
  }
  function pick(set) { return set.charAt(Math.floor(Math.random() * set.length)); }
  function isBlank(c) { return !c || /\s/.test(c); }

  // Fait passer el de `from` à `to` : chaque position garde l'ancienne lettre,
  // passe par des lettres intermédiaires, puis se pose sur la nouvelle.
  function decode(el, from, to, dur, done) {
    if (el._decode) cancelAnimationFrame(el._decode);
    var n = Math.max(from.length, to.length);
    var numeric = /[0-9]/.test(to) && !/[A-Za-z]{2,}/.test(to);
    var plan = [];
    for (var i = 0; i < n; i++) {
      var a = from.charAt(i), b = to.charAt(i);
      var start = (i / n) * dur * 0.3 + Math.random() * dur * 0.1;
      var end = Math.min(dur, start + dur * 0.3 + Math.random() * dur * 0.3);
      plan.push({ a: a, b: b, start: start, end: end, set: numeric ? DG : charset(isBlank(b) ? a : b), r: '' });
    }
    var t0 = performance.now();
    var lastStep = -1;
    function tick(now) {
      var t = now - t0;
      var step = Math.floor(t / 45);
      if (step !== lastStep) {
        lastStep = step;
        for (var k = 0; k < n; k++) plan[k].r = pick(plan[k].set);
      }
      var s = '';
      for (var j = 0; j < n; j++) {
        var p = plan[j];
        if (t >= p.end) s += p.b;
        else if (t < p.start) s += p.a;
        else s += (isBlank(p.a) && isBlank(p.b)) ? (p.b || p.a) : p.r;
      }
      if (t < dur) {
        el.textContent = s;
        el._decode = requestAnimationFrame(tick);
      } else {
        el.textContent = to;
        el._decode = 0;
        if (done) done();
      }
    }
    el._decode = requestAnimationFrame(tick);
  }

  /* ---------- Bascule FR/EN ---------- */
  function textIn(key, lang) {
    var current = AY.lang;
    AY.lang = lang;
    var value = AY.t(key);
    AY.lang = current;
    return value;
  }

  var swapTimer = 0;
  var fadeTimer = 0;
  AY.onToggle = function (lang) {
    if (reduce.matches) { AY.setLang(lang); return; }

    var decodeList = [];
    var fadeList = [];
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      if (el.tagName === 'OPTION' || el.closest('[hidden]')) return;
      var to = textIn(el.dataset.i18n, lang);
      var from = el.textContent;
      if (from === to) return;
      if (Math.max(from.length, to.length) > 64) fadeList.push(el);
      else decodeList.push([el, from, to]);
    });

    clearTimeout(swapTimer);
    clearTimeout(fadeTimer);
    fadeList.forEach(function (el) { el.classList.add('i18n-fade', 'is-fading'); });
    decodeList.forEach(function (item) { decode(item[0], item[1], item[2], 560); });

    // Les textes longs ont disparu : on change la langue (les éléments en
    // cours de décodage sont réécrits à l'image suivante), puis fondu entrant.
    swapTimer = setTimeout(function () {
      AY.setLang(lang);
      fadeList.forEach(function (el) { el.classList.remove('is-fading'); });
      fadeTimer = setTimeout(function () {
        fadeList.forEach(function (el) { el.classList.remove('i18n-fade'); });
      }, 200);
    }, 150);
  };

  // La note « Traduit de l'anglais » n'existe qu'en français.
  function syncQuoteNote() {
    var note = document.querySelector('.quote__note');
    if (note) note.hidden = !AY.t('trusted.quote.note');
  }
  document.addEventListener('ay:langchange', syncQuoteNote);
  syncQuoteNote();

  /* ---------- Volet bleu entre les pages ---------- */
  var wipe = document.querySelector('.wipe');
  var leaving = false;

  function storeWipe(on) {
    try {
      if (on) sessionStorage.setItem(WIPE_KEY, '1');
      else sessionStorage.removeItem(WIPE_KEY);
    } catch (e) { /* stockage indisponible : pas de volet à l'arrivée */ }
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if (!a || !wipe) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    if (reduce.matches || leaving) return;

    e.preventDefault();
    leaving = true;
    closeMenu();
    storeWipe(true);
    var gone = false;
    function go() { if (gone) return; gone = true; location.href = url.href; }
    wipe.addEventListener('transitionend', go, { once: true });
    setTimeout(go, 520);
    root.classList.add('is-covering');
  });

  // Retour arrière depuis le cache : on retire le volet resté fermé.
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    leaving = false;
    root.classList.remove('is-covering', 'wipe-in', 'wipe-out');
    storeWipe(false);
  });

  var arrivedByWipe = root.classList.contains('wipe-in');
  storeWipe(false);

  // Deux images plus tard : le volet sort par la droite, la grille se dessine.
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      root.classList.add('lines-in');
      if (arrivedByWipe && wipe) {
        root.classList.add('wipe-out');
        root.classList.remove('wipe-in');
        var cleared = false;
        var clear = function () {
          if (cleared) return;
          cleared = true;
          root.classList.remove('wipe-out');
        };
        wipe.addEventListener('transitionend', clear, { once: true });
        setTimeout(clear, 1200);
      }
    });
  });

  /* ---------- Menu mobile ---------- */
  var nav = document.getElementById('nav');
  var toggle = nav && nav.querySelector('.nav__toggle');
  var toggleTxt = toggle && toggle.querySelector('.nav__toggle-txt');

  function setMenu(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggleTxt.dataset.i18n = open ? 'g.close' : 'g.menu';
    toggleTxt.textContent = AY.t(toggleTxt.dataset.i18n);
  }
  function closeMenu() { if (nav && nav.classList.contains('is-open')) setMenu(false); }

  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 760px)').addEventListener('change', function (m) { if (m.matches) closeMenu(); });
  }

  /* ---------- Révélations au défilement ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.rv'));

  function markDone(el) { el.classList.add('is-done'); }
  function reveal(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    el.addEventListener('transitionend', function onEnd(e) {
      if (e.target !== el || e.propertyName !== 'clip-path') return;
      el.removeEventListener('transitionend', onEnd);
      markDone(el);
    });
    setTimeout(function () { markDone(el); }, 2200);
  }

  if (reduce.matches || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in', 'is-done'); });
  } else {
    // A fully clipped element never counts as intersecting in Chromium,
    // so observe each .rv's parent (unclipped) and reveal its .rv children.
    var byParent = new Map();
    reveals.forEach(function (el) {
      var p = el.parentElement;
      if (!byParent.has(p)) byParent.set(p, []);
      byParent.get(p).push(el);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        (byParent.get(entry.target) || []).forEach(reveal);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    byParent.forEach(function (_, p) { io.observe(p); });
  }

  /* ---------- Numéros de section : décodage à l'entrée + jauge ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-rail]'));

  if (sections.length && 'IntersectionObserver' in window && !reduce.matches) {
    var numIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        numIO.unobserve(entry.target);
        var num = entry.target;
        var final = num.textContent;
        decode(num, final.replace(/[0-9]/g, '0'), final, 520);
      });
    }, { threshold: 1 });
    sections.forEach(function (s) {
      var num = s.querySelector('.rail__num');
      if (num) numIO.observe(num);
    });
  }

  var bars = sections.map(function (s) {
    return { sec: s, bar: s.querySelector('.rail__bar i') };
  }).filter(function (x) { return x.bar; });

  var ticking = false;
  function updateBars() {
    ticking = false;
    var mid = window.innerHeight * 0.5;
    bars.forEach(function (x) {
      var r = x.sec.getBoundingClientRect();
      var p = (mid - r.top) / Math.max(r.height, 1);
      p = Math.min(1, Math.max(0, p));
      x.bar.style.transform = 'scaleY(' + p.toFixed(3) + ')';
    });
  }
  if (bars.length) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateBars); }
    }, { passive: true });
    window.addEventListener('resize', updateBars);
    updateBars();
  }

  /* ---------- Formulaire de contact ---------- */
  var form = document.getElementById('cform');
  if (form) {
    var select = form.querySelector('select[name="type"]');
    var sent = document.getElementById('cform-sent');
    var allowed = ['translation', 'subtitling', 'postediting', 'other'];

    var preset = new URLSearchParams(location.search).get('type');
    if (select && allowed.indexOf(preset) !== -1) select.value = preset;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var keepType = select ? select.value : '';
      form.reset();
      if (select) select.value = keepType;

      sent.textContent = '';
      var msg = document.createElement('span');
      msg.dataset.i18n = 'contact.sent';
      msg.textContent = AY.t('contact.sent');
      sent.appendChild(msg);
      sent.classList.remove('is-new');
      void sent.offsetWidth;
      sent.classList.add('is-new');
    });

    form.addEventListener('input', function () {
      if (sent && sent.textContent) { sent.textContent = ''; sent.classList.remove('is-new'); }
    });
  }
})();
