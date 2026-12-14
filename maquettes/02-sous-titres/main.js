/* AYasmine Translation, maquette 02 "Sous-titres"
   Répliques SRT calculées depuis la position de défilement, ligne de temps,
   sous-titre FR/EN du hero, double sous-titre à la bascule de langue,
   coupe au noir entre les pages. */
(function () {
  'use strict';
  window.AYM = true;

  var root = document.documentElement;
  root.classList.add('js');
  var AY = window.AY;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  AY.add({
    fr: {
      'st.fr': 'Traduction – Sous-titrage – Adaptation',
      'st.en': 'Translation – Subtitling – Adaptation',
      'ui.menu': 'Menu',
      'ui.close': 'Fermer',
      'ui.nav': 'Navigation principale',
      'ui.lang': 'Langue',
      'ui.skip': 'Aller au contenu',
      'ui.choose': 'Choisir'
    },
    en: {
      'st.fr': 'Traduction – Sous-titrage – Adaptation',
      'st.en': 'Translation – Subtitling – Adaptation',
      'ui.menu': 'Menu',
      'ui.close': 'Close',
      'ui.nav': 'Main navigation',
      'ui.lang': 'Language',
      'ui.skip': 'Skip to content',
      'ui.choose': 'Choose'
    }
  });

  /* ---------- Données fixes (e-mail, téléphone, SIRET, paires) ---------- */

  document.querySelectorAll('[data-info]').forEach(function (el) {
    var k = el.dataset.info;
    if (k === 'email') { el.textContent = AY.info.email; el.href = 'mailto:' + AY.info.email; }
    if (k === 'phone') { el.textContent = AY.info.phone; el.href = AY.info.phoneHref; }
    if (k === 'siret') { el.textContent = AY.info.siret; }
  });
  document.querySelectorAll('[data-pairs]').forEach(function (ul) {
    var pairs = AY.info.pairs[ul.dataset.pairs] || [];
    ul.replaceChildren.apply(ul, pairs.map(function (p) {
      var li = document.createElement('li');
      li.textContent = p;
      return li;
    }));
  });

  function syncNote() {
    var note = document.querySelector('.testimonial__note');
    if (note) note.hidden = !AY.t('trusted.quote.note');
  }
  syncNote();

  /* ---------- Menu mobile ---------- */

  var toggle = document.querySelector('.nav__toggle');
  function setMenu(open) {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    var label = toggle.querySelector('span');
    label.dataset.i18n = open ? 'ui.close' : 'ui.menu';
    label.textContent = AY.t(label.dataset.i18n);
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); toggle.focus(); }
    });
    document.querySelectorAll('.nav__menu a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
  }

  /* ---------- Répliques SRT et ligne de temps ---------- */

  var MS_PER_PX = 12;   // 1 px de page = 12 ms de film
  var FRAME = 40;       // codes calés sur 25 images/s

  function pad(n, w) { return String(n).padStart(w || 2, '0'); }
  function tc(ms) {
    ms = Math.max(0, Math.round(ms / FRAME) * FRAME);
    return pad(Math.floor(ms / 3600000)) + ':' + pad(Math.floor(ms / 60000) % 60) + ':' +
      pad(Math.floor(ms / 1000) % 60) + ',' + pad(ms % 1000, 3);
  }

  var cueEls = Array.prototype.slice.call(document.querySelectorAll('[data-cue]'));
  var marks = [];
  var docH = 0;
  var maxScroll = 0;
  var tl = document.querySelector('.tl');
  var tlFill = tl && tl.querySelector('.tl__fill');
  var tlTrack = tl && tl.querySelector('.tl__track');
  var tlN = tl && tl.querySelector('.tl__n');
  var tlTc = tl && tl.querySelector('.tl__tc');
  var current = -1;

  function measure() {
    docH = root.scrollHeight;
    maxScroll = Math.max(0, docH - window.innerHeight);
    marks = cueEls.map(function (el) {
      var top = el.getBoundingClientRect().top + window.scrollY;
      return { el: el, top: top, end: top + el.offsetHeight, label: el.querySelector('.cue') };
    });
    marks.forEach(function (m, i) {
      if (!m.label) return;
      var n = m.label.querySelector('.cue__n');
      var t = m.label.querySelector('.cue__tc');
      var start = m.top * MS_PER_PX;
      var end = Math.max(start + FRAME, m.end * MS_PER_PX);
      if (n) n.textContent = String(i + 1);
      if (t) t.textContent = tc(start) + ' --> ' + tc(end);
    });
    if (tlTrack) {
      tlTrack.querySelectorAll('.tl__tick').forEach(function (k) { k.remove(); });
      marks.forEach(function (m, i) {
        if (i === 0) return;
        var k = document.createElement('span');
        k.className = 'tl__tick';
        k.style.left = (m.top / docH * 100).toFixed(3) + '%';
        tlTrack.appendChild(k);
      });
    }
    current = -1;
    update();
  }

  function update() {
    var y = window.scrollY;
    var p = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 1;
    var head = y + window.innerHeight * p;   // tête de lecture
    var idx = 0;
    for (var i = 0; i < marks.length; i++) if (marks[i].top <= head + 1) idx = i;
    if (tlFill) tlFill.style.transform = 'scaleX(' + (docH ? head / docH : 0).toFixed(4) + ')';
    if (tlTc) tlTc.textContent = tc(head * MS_PER_PX);
    if (idx !== current) {
      current = idx;
      if (tlN) tlN.textContent = String(idx + 1);
      marks.forEach(function (m, i) { if (m.label) m.label.classList.toggle('is-current', i === idx); });
    }
    document.body.classList.toggle('is-scrolled', y > 8);
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });

  var measureQueued = false;
  function queueMeasure() {
    if (measureQueued) return;
    measureQueued = true;
    requestAnimationFrame(function () { measureQueued = false; measure(); });
  }
  window.addEventListener('resize', queueMeasure);
  window.addEventListener('load', queueMeasure);
  if ('ResizeObserver' in window) new ResizeObserver(queueMeasure).observe(document.body);
  measure();

  /* ---------- Apparitions ---------- */

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });

    // Titres : entrent, tiennent, sortent, comme une réplique.
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var el = e.target;
        if (e.isIntersecting) {
          el.classList.add('is-in');
          el.classList.remove('is-out');
        } else if (e.boundingClientRect.top < 0) {
          el.classList.add('is-out');
          el.classList.remove('is-in');
        } else {
          el.classList.remove('is-in', 'is-out');
        }
      });
    }, { threshold: 0.35 });
    document.querySelectorAll('.title').forEach(function (el) { tio.observe(el); });
  } else {
    document.querySelectorAll('.rv, .title').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Sous-titre FR/EN du hero ---------- */

  var st = document.querySelector('.st');
  if (st) {
    var lines = st.querySelectorAll('.st__line');
    var k = AY.lang === 'en' ? 1 : 0;
    var timer = 0;
    var running = false;

    var step = function () {
      var line = lines[k % lines.length];
      k++;
      line.classList.add('is-on');                       // entrée
      timer = setTimeout(function () {
        line.classList.remove('is-on');                  // sortie
        timer = setTimeout(step, 520);                   // blanc entre deux répliques
      }, 3400);                                          // tenue
    };
    var play = function () {
      if (running) return;
      running = true;
      timer = setTimeout(step, 1600);
    };
    var stop = function () {
      running = false;
      clearTimeout(timer);
      lines.forEach(function (l) { l.classList.remove('is-on'); });
    };

    var heroVisible = true;
    var sync = function () { if (heroVisible && !document.hidden) play(); else stop(); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        sync();
      }).observe(st);
    }
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  /* ---------- Bascule de langue : double sous-titre ---------- */

  var COPY = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight',
    'textTransform', 'textAlign', 'color', 'wordSpacing', 'paddingTop', 'paddingRight',
    'paddingBottom', 'paddingLeft', 'fontVariantNumeric', 'hyphens'];

  function visibleTextEls() {
    var vh = window.innerHeight;
    return Array.prototype.filter.call(document.querySelectorAll('[data-i18n]'), function (el) {
      if (el.closest('select, .st, [hidden], .rv:not(.is-in), .title:not(.is-in)')) return false;
      if (!el.textContent.trim()) return false;
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.bottom < 0 || r.top > vh) return false;
      return getComputedStyle(el).visibility === 'visible';
    }).slice(0, 60);
  }

  function dualSwap(lang) {
    var els = visibleTextEls();
    var layer = document.createElement('div');
    layer.className = 'dual-layer';
    layer.setAttribute('aria-hidden', 'true');
    var ghosts = [];

    els.forEach(function (el) {
      if (el.textContent.length > 180) return;          // les longs paragraphes se contentent d'un fondu
      var r = el.getBoundingClientRect();
      var cs = getComputedStyle(el);
      var g = document.createElement('div');
      g.className = 'dual-ghost' + (el.closest('.title') ? ' dual-ghost--title' : '');
      COPY.forEach(function (p) { g.style[p] = cs[p]; });
      g.style.left = r.left + 'px';
      g.style.top = r.top + 'px';
      g.style.width = Math.ceil(r.width + 1) + 'px';
      g.style.boxSizing = 'border-box';
      g.style.height = Math.ceil(r.height) + 'px';
      if (cs.display.indexOf('flex') !== -1) {
        g.style.display = 'flex';
        g.style.alignItems = cs.alignItems;
        g.style.justifyContent = cs.justifyContent;
      }
      if (cs.display.indexOf('inline') === 0) g.style.whiteSpace = 'nowrap';
      g.textContent = el.textContent;
      layer.appendChild(g);
      ghosts.push(g);
    });
    document.body.appendChild(layer);

    AY.setLang(lang);

    var ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    ghosts.forEach(function (g) {
      g.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-0.95em)' }],
        { duration: 620, easing: ease, fill: 'forwards' }
      );
    });
    els.forEach(function (el) {
      var long = el.textContent.length > 180;
      el.animate(
        long
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [{ opacity: 0, transform: 'translateY(0.85em)' }, { opacity: 1, transform: 'none' }],
        { duration: long ? 500 : 620, delay: long ? 120 : 60, easing: ease, fill: 'backwards' }
      );
    });
    setTimeout(function () { layer.remove(); }, 900);
  }

  AY.onToggle = function (lang) {
    if (reduce.matches || !Element.prototype.animate) AY.setLang(lang);
    else dualSwap(lang);
  };

  document.addEventListener('ay:langchange', function () {
    syncNote();
    if (toggle) setMenu(document.body.classList.contains('menu-open'));
    var sent = document.querySelector('.srt__sent');
    if (sent && sent.dataset.i18n) sent.textContent = AY.t(sent.dataset.i18n);
    queueMeasure();
  });

  /* ---------- Coupe au noir entre les pages ---------- */

  var cut = document.createElement('div');
  cut.className = 'cut';
  cut.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cut);

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    var url = new URL(a.href, location.href);
    if (url.protocol !== location.protocol || url.origin !== location.origin) return;
    if (!/\.html$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
    e.preventDefault();
    if (reduce.matches) { location.href = url.href; return; }
    try { sessionStorage.setItem('ay-cut', '1'); } catch (err) {}
    cut.classList.add('is-on');
    setTimeout(function () { location.href = url.href; }, 260);
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      cut.classList.remove('is-on');
      root.classList.remove('from-cut');
    }
  });

  /* ---------- Contact ---------- */

  var form = document.querySelector('form.srt');
  if (form) {
    var select = form.querySelector('select[name="type"]');
    var type = new URLSearchParams(location.search).get('type');
    if (select && ['translation', 'subtitling', 'postediting', 'other'].indexOf(type) !== -1) select.value = type;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var sent = form.querySelector('.srt__sent');
      sent.dataset.i18n = 'contact.sent';
      sent.textContent = AY.t('contact.sent');
      sent.classList.remove('is-in');
      void sent.offsetWidth;
      sent.classList.add('is-in');
      form.reset();
    });
  }
})();
