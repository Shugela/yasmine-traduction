/* 01 · Revue — behaviour: typeset titles, scroll reveals, footnotes,
   staggered language switch, mobile menu, contact letter, page-turn fallback. */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var NORMAL = 350;

  // Keys specific to this mockup (running head, menu, letter address).
  AY.add({
    fr: { 'rev.issue': 'N° 01', 'rev.menu': 'Menu', 'rev.to': 'À', 'rev.tel': 'Tél.' },
    en: { 'rev.issue': 'No. 01', 'rev.menu': 'Menu', 'rev.to': 'To', 'rev.tel': 'Tel.' }
  });

  /* ---------------------------------------------------------------- titles */

  var titles = Array.prototype.slice.call(document.querySelectorAll('.title'));

  function stampLines(el) {
    var words = el.querySelectorAll('.w');
    var line = -1, top = null, k = 0;
    for (var i = 0; i < words.length; i++) {
      var t = words[i].offsetTop;
      if (top === null || Math.abs(t - top) > 4) { line++; top = t; k = 0; }
      words[i].style.setProperty('--d', (line * 170 + k * 50) + 'ms');
      k++;
    }
  }

  function splitTitle(el) {
    var text = el.textContent.trim();
    if (!text) return;
    var words = text.split(/\s+/);
    el.textContent = '';
    words.forEach(function (word, i) {
      var outer = document.createElement('span');
      outer.className = 'w';
      var inner = document.createElement('span');
      inner.className = 'w-i';
      if (i === 0) {
        var first = document.createElement('span');
        first.className = 'ink';
        first.textContent = word.charAt(0);
        inner.appendChild(first);
        inner.appendChild(document.createTextNode(word.slice(1)));
      } else {
        inner.textContent = word;
      }
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    el.classList.add('is-split');
    stampLines(el);
  }

  function splitAll() { titles.forEach(splitTitle); }

  /* ------------------------------------------------------- quote footnote */

  function syncQuoteNote() {
    var hasNote = !!AY.t('trusted.quote.note');
    document.querySelectorAll('[data-if-note]').forEach(function (el) {
      el.hidden = !hasNote;
    });
  }

  /* ---------------------------------------------------------- scroll reveal */

  var io = null;
  function observe(el) {
    if (io) io.observe(el); else el.classList.add('is-in');
  }
  if ('IntersectionObserver' in window && !reduce.matches) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
  }

  // Siblings sharing a [data-stagger] parent come in one after another.
  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    var step = parseInt(group.getAttribute('data-stagger'), 10) || 90;
    group.querySelectorAll(':scope > [data-reveal]').forEach(function (el, i) {
      el.style.setProperty('--rd', (i * step) + 'ms');
    });
  });

  document.querySelectorAll('[data-reveal], .title, .draw').forEach(observe);

  /* ----------------------------------------------------------- footnotes */

  document.querySelectorAll('.fn-mark a[href^="#"]').forEach(function (link) {
    var note = document.getElementById(link.getAttribute('href').slice(1));
    if (!note) return;
    var on = function () { note.classList.add('is-lit'); };
    var off = function () { note.classList.remove('is-lit'); };
    link.addEventListener('mouseenter', on);
    link.addEventListener('focus', on);
    link.addEventListener('mouseleave', off);
    link.addEventListener('blur', off);
  });

  /* ------------------------------------------------------ language switch */

  var switching = false;
  AY.onToggle = function (lang) {
    if (switching) return;
    var cols = Array.prototype.slice.call(document.querySelectorAll('[data-col]'));
    if (reduce.matches || !cols.length) {
      AY.setLang(lang);
      return;
    }
    switching = true;

    // Rank columns by their left edge: the switch ripples left to right.
    var lefts = cols.map(function (el) { return Math.round(el.getBoundingClientRect().left / 12); });
    var ranks = lefts.slice().sort(function (a, b) { return a - b; })
      .filter(function (v, i, arr) { return i === 0 || v !== arr[i - 1]; });
    var maxDelay = 0;
    cols.forEach(function (el, i) {
      var d = ranks.indexOf(lefts[i]) * 90;
      maxDelay = Math.max(maxDelay, d);
      el.style.transitionDelay = d + 'ms';
    });

    html.classList.add('lx-out');
    window.setTimeout(function () {
      AY.setLang(lang);
      html.classList.add('lx-snap');
      html.classList.remove('lx-out');
      void html.offsetWidth;
      html.classList.remove('lx-snap');
      window.setTimeout(function () {
        cols.forEach(function (el) { el.style.transitionDelay = ''; });
        switching = false;
      }, NORMAL + maxDelay + 50);
    }, NORMAL + maxDelay);
  };

  document.addEventListener('ay:langchange', function () {
    splitAll();
    syncQuoteNote();
  });

  /* ------------------------------------------------------------ mobile menu */

  var menuBtn = document.querySelector('.menu-btn');
  var links = document.getElementById('nav-links');
  if (menuBtn && links) {
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', String(open));
      links.classList.toggle('is-open', open);
    };
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('is-open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (links.classList.contains('is-open') && !e.target.closest('.mh-top')) setMenu(false);
    });
  }

  /* ---------------------------------------------------------- contact form */

  var form = document.querySelector('.form');
  if (form) {
    var select = form.querySelector('select[name="type"]');
    var type = (new URLSearchParams(window.location.search).get('type') || '').replace(/[^a-z]/g, '');
    if (select && type && select.querySelector('option[value="' + type + '"]')) {
      select.value = type;
    }
    var sent = document.querySelector('.sent');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var reveal = function () {
        form.hidden = true;
        sent.hidden = false;
        sent.classList.add('is-shown');
        sent.focus();
      };
      if (reduce.matches) { reveal(); return; }
      form.classList.add('is-leaving');
      window.setTimeout(reveal, NORMAL);
    });
  }

  /* -------------------------------------- page-turn fallback (no cross-doc VT) */

  var crossDocVT = 'onpagereveal' in window;
  if (!crossDocVT && !reduce.matches) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      var url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || !/\.html$/.test(url.pathname)) return;
      if (url.pathname === window.location.pathname) return;
      e.preventDefault();
      html.classList.add('is-leaving');
      window.setTimeout(function () { window.location.href = url.href; }, NORMAL);
    });
    window.addEventListener('pageshow', function () { html.classList.remove('is-leaving'); });
  }

  /* ----------------------------------------------------------------- start */

  function start() {
    splitAll();
    syncQuoteNote();
    html.classList.add('ready');
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { titles.forEach(stampLines); });
    }
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { titles.forEach(stampLines); }, 150);
    });
  }

  // i18n.js fills the texts on DOMContentLoaded; split them right after.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
