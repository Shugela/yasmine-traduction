/* Maquette 04 — Lexique : le site comme un dictionnaire bilingue. */
(function () {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');
  const AY = window.AY;
  if (!AY) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 1. Textes propres à la maquette (FR + EN) ---------- */
  AY.add({
    fr: {
      'lx.t.home': 'AYasmine Translation — Traduction, sous-titrage, adaptation',
      'lx.t.services': 'Services — AYasmine Translation',
      'lx.t.contact': 'Me contacter — AYasmine Translation',
      'lx.t.legal': 'Mentions légales — AYasmine Translation',
      'lx.skip': 'Aller au contenu',
      'lx.nav': 'Navigation principale',
      'lx.lang': 'Langue',
      'lx.menu': 'Menu',
      'lx.thumbs': 'Index alphabétique',
      'lx.other': 'angl.',
      'lx.see': 'voir aussi',
      'lx.ex': 'ex.',
      'lx.fig': 'fig. 1',
      'lx.hint': 'Mots en pointillé : survolez-les pour leur équivalent anglais',
      'lx.clients': 'Clients',
      'lx.testimonial': 'Témoignage',
      'lx.pairs': 'Paires de langues',
      'lx.rate': 'Tarif',
      'lx.choose': 'Choisir…',
      'lx.about.gram': 'loc. adv.',
      'lx.about.phon': '/a pʁɔ.po/',
      'lx.about.eq': 'about me',
      'lx.trusted.gram': 'loc. verb.',
      'lx.trusted.phon': '/il mɔ̃ fɛ kɔ̃.fjɑ̃s/',
      'lx.trusted.eq': 'they trusted me',
      'lx.services.gram': 'n.m. pl.',
      'lx.services.phon': '/sɛʁ.vis/',
      'lx.services.eq': 'services',
      'lx.translation.gram': 'n.f.',
      'lx.translation.phon': '/tʁa.dyk.sjɔ̃/',
      'lx.translation.eq': 'translation, n.',
      'lx.subtitling.gram': 'n.m.',
      'lx.subtitling.phon': '/su.ti.tʁaʒ/',
      'lx.subtitling.eq': 'subtitling, n.',
      'lx.postediting.gram': 'n.f.',
      'lx.postediting.phon': '/pɔst.e.di.sjɔ̃/',
      'lx.postediting.eq': 'post-editing, n.',
      'lx.contact.gram': 'v.t.',
      'lx.contact.phon': '/mə kɔ̃.tak.te/',
      'lx.contact.eq': 'contact me',
      'lx.legal.gram': 'n.f. pl.',
      'lx.legal.phon': '/mɑ̃.sjɔ̃ le.ɡal/',
      'lx.legal.eq': 'legal mentions'
    },
    en: {
      'lx.t.home': 'AYasmine Translation — Translation, subtitling, adaptation',
      'lx.t.services': 'Services — AYasmine Translation',
      'lx.t.contact': 'Contact me — AYasmine Translation',
      'lx.t.legal': 'Legal mentions — AYasmine Translation',
      'lx.skip': 'Skip to content',
      'lx.nav': 'Main navigation',
      'lx.lang': 'Language',
      'lx.menu': 'Menu',
      'lx.thumbs': 'Thumb index',
      'lx.other': 'Fr.',
      'lx.see': 'see also',
      'lx.ex': 'ex.',
      'lx.fig': 'fig. 1',
      'lx.hint': 'Dotted words: hover or focus them for their French equivalent',
      'lx.clients': 'Clients',
      'lx.testimonial': 'Testimonial',
      'lx.pairs': 'Language pairs',
      'lx.rate': 'Rate',
      'lx.choose': 'Choose…',
      'lx.about.gram': 'phr.',
      'lx.about.phon': '/əˈbaʊt miː/',
      'lx.about.eq': 'à propos',
      'lx.trusted.gram': 'phr.',
      'lx.trusted.phon': '/ðeɪ ˈtrʌs.tɪd miː/',
      'lx.trusted.eq': 'ils m’ont fait confiance',
      'lx.services.gram': 'n. pl.',
      'lx.services.phon': '/ˈsɜː.vɪ.sɪz/',
      'lx.services.eq': 'services, n.m. pl.',
      'lx.translation.gram': 'n.',
      'lx.translation.phon': '/trænzˈleɪ.ʃən/',
      'lx.translation.eq': 'traduction, n.f.',
      'lx.subtitling.gram': 'n.',
      'lx.subtitling.phon': '/ˈsʌbˌtaɪ.təl.ɪŋ/',
      'lx.subtitling.eq': 'sous-titrage, n.m.',
      'lx.postediting.gram': 'n.',
      'lx.postediting.phon': '/ˌpəʊstˈed.ɪ.tɪŋ/',
      'lx.postediting.eq': 'post-édition, n.f.',
      'lx.contact.gram': 'v.t.',
      'lx.contact.phon': '/ˈkɒn.tækt miː/',
      'lx.contact.eq': 'me contacter',
      'lx.legal.gram': 'n. pl.',
      'lx.legal.phon': '/ˈliː.ɡəl ˈmen.ʃənz/',
      'lx.legal.eq': 'mentions légales, n.f. pl.'
    }
  });

  /* ---------- 2. Glossaire : mots pointillés + traduction au survol ---------- */
  // [mot dans la langue affichée, équivalent dans l'autre langue, catégorie]
  const GLOSS = {
    en: [
      ['translator', 'traductrice', 'n.f.'],
      ['meticulous', 'méticuleuse', 'adj.'],
      ['research skills', 'compétences de recherche', 'n.f. pl.'],
      ['precision', 'précision', 'n.f.'],
      ['clarity', 'clarté', 'n.f.'],
      ['cultural awareness', 'sensibilité culturelle', 'n.f.'],
      ['diligence', 'rigueur', 'n.f.'],
      ['professionalism', 'professionnalisme', 'n.m.']
    ],
    fr: [
      ['traductrice', 'translator', 'n.'],
      ['méticuleuse', 'meticulous', 'adj.'],
      ['compétences de recherche', 'research skills', 'n. pl.'],
      ['précision', 'precision', 'n.'],
      ['clarté', 'clarity', 'n.'],
      ['sensibilité culturelle', 'cultural awareness', 'n.'],
      ['rigueur', 'diligence', 'n.'],
      ['professionnalisme', 'professionalism', 'n.']
    ]
  };
  let glossId = 0;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function glossify(host) {
    const text = host.textContent;
    const lang = AY.lang;
    const other = lang === 'fr' ? 'en' : 'fr';
    const hits = [];
    for (const [term, tr, gram] of GLOSS[lang] || []) {
      const start = text.indexOf(term);
      if (start < 0) continue;
      const end = start + term.length;
      if (hits.some(h => start < h.end && end > h.start)) continue;
      hits.push({ start, end, term, tr, gram });
    }
    if (!hits.length) return;
    hits.sort((a, b) => a.start - b.start);
    const frag = document.createDocumentFragment();
    let pos = 0;
    for (const h of hits) {
      frag.append(text.slice(pos, h.start));
      const id = 'gl-' + (++glossId);
      const wrap = el('span', 'gloss');
      const word = el('button', 'gloss__word', h.term);
      word.type = 'button';
      word.setAttribute('aria-describedby', id);
      const pop = el('span', 'gloss__pop');
      pop.id = id;
      pop.setAttribute('role', 'tooltip');
      pop.setAttribute('aria-hidden', 'true');
      pop.lang = other;
      pop.append(el('span', 'gloss__lang', other.toUpperCase()), ' ', el('span', 'gloss__tr', h.tr), ' ', el('span', 'gloss__gram', h.gram));
      wrap.append(word, pop);
      frag.append(wrap);
      pos = h.end;
    }
    frag.append(text.slice(pos));
    host.replaceChildren(frag);
  }

  function glossAll() { document.querySelectorAll('[data-gloss]').forEach(glossify); }

  // Garde la bulle dans l'écran (calcul sur la largeur réelle, sans tenir compte des transforms en cours).
  function placePop(g) {
    const pop = g.querySelector('.gloss__pop');
    const word = g.querySelector('.gloss__word');
    if (!pop || !word) return;
    const r = word.getBoundingClientRect();
    const w = pop.offsetWidth;
    const vw = root.clientWidth;
    const left = r.left + r.width / 2 - w / 2;
    let dx = 0;
    if (left < 10) dx = 10 - left;
    else if (left + w > vw - 10) dx = vw - 10 - (left + w);
    pop.style.setProperty('--dx', Math.round(dx) + 'px');
  }

  document.addEventListener('pointerover', e => {
    const g = e.target.closest && e.target.closest('.gloss');
    if (g) placePop(g);
  });
  document.addEventListener('focusin', e => {
    const g = e.target.closest && e.target.closest('.gloss');
    if (g) { g.classList.remove('is-hushed'); placePop(g); }
  });
  document.addEventListener('pointerout', e => {
    const g = e.target.closest && e.target.closest('.gloss');
    if (g && !g.contains(e.relatedTarget)) g.classList.remove('is-hushed');
  });
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('.gloss');
    document.querySelectorAll('.gloss.is-open').forEach(o => { if (o !== g) o.classList.remove('is-open'); });
    if (g && e.target.closest('.gloss__word')) {
      placePop(g);
      g.classList.toggle('is-open');
      g.classList.remove('is-hushed');
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.gloss').forEach(g => {
      if (g.classList.contains('is-open') || g.matches(':hover, :focus-within')) {
        g.classList.remove('is-open');
        g.classList.add('is-hushed');
      }
    });
  });

  /* ---------- 3. Onglets (thumb index) selon la langue ---------- */
  function syncThumbs() {
    document.querySelectorAll('.thumbs li[data-on]').forEach(li => {
      const on = li.dataset.on.split(' ').includes(AY.lang);
      const a = li.querySelector('a');
      if (on) li.removeAttribute('aria-hidden'); else li.setAttribute('aria-hidden', 'true');
      if (a) a.tabIndex = on ? 0 : -1;
    });
  }

  function fillPairs() {
    document.querySelectorAll('[data-pairs]').forEach(ul => {
      const list = AY.info.pairs[ul.dataset.pairs];
      if (!list) return;
      ul.replaceChildren(...list.map(p => el('li', null, p)));
    });
  }

  // Logo de l'accueil : « AYASMINE TRADUCTION » en français, « TRANSLATION » en anglais.
  function syncLogo() {
    const img = document.querySelector('.tp__logo img');
    if (!img) return;
    const fr = AY.lang === 'fr';
    img.src = fr ? '../assets/logo-full-fr.png' : '../assets/logo-full.png';
    img.alt = fr ? 'AYasmine Traduction' : 'AYasmine Translation';
  }

  glossAll();
  syncThumbs();
  fillPairs();
  syncLogo();
  document.addEventListener('ay:langchange', () => { glossAll(); syncThumbs(); syncLogo(); });
  // i18n.js réapplique les textes au DOMContentLoaded (ce qui efface le balisage du glossaire) : on repasse derrière.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', glossAll);

  /* ---------- 4. Bascule FR/EN : chaque mot s'efface puis le nouveau arrive en cascade ---------- */
  let turning = false;

  function inView(n) {
    if (n.closest('.thumbs, title, option, select, .sr, [hidden]')) return false;
    const r = n.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
  }

  function wrapWords(node, start) {
    let n = start;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode: t => (t.parentElement.closest('.gloss__pop') || !t.nodeValue.trim())
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    for (const t of texts) {
      const frag = document.createDocumentFragment();
      for (const part of t.nodeValue.split(/(\s+)/)) {
        if (!part) continue;
        if (!part.trim()) { frag.append(part); continue; }
        const w = el('span', 'w', part);
        w.style.setProperty('--d', Math.min(n * 7, 460) + 'ms');
        n++;
        frag.append(w);
      }
      t.replaceWith(frag);
    }
    return n;
  }

  function unwrapWords(node) {
    node.querySelectorAll('.w').forEach(w => w.replaceWith(w.textContent));
    node.normalize();
  }

  AY.onToggle = function (lang) {
    if (reduce.matches || turning) { AY.setLang(lang); return; }
    turning = true;
    const els = Array.from(document.querySelectorAll('[data-i18n]')).filter(inView);
    let n = 0;
    els.forEach((x, i) => { n = wrapWords(x, n + (i ? 2 : 0)); x.classList.add('lx-out'); });
    root.classList.add('is-turning');
    window.setTimeout(() => {
      AY.setLang(lang); // remplace les textes (et relance le glossaire)
      let m = 0;
      els.forEach((x, i) => { x.classList.remove('lx-out'); m = wrapWords(x, m + (i ? 2 : 0)); x.classList.add('lx-in'); });
      window.setTimeout(() => {
        els.forEach(x => { x.classList.remove('lx-in'); unwrapWords(x); });
        root.classList.remove('is-turning');
        turning = false;
      }, 1000);
    }, 360);
  };

  /* ---------- 5. Apparition au défilement ---------- */
  const reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    // A fully clipped element never counts as intersecting in Chromium,
    // so observe each revealed element's (unclipped) parent instead.
    const byParent = new Map();
    reveals.forEach(r => {
      const p = r.parentElement;
      if (!byParent.has(p)) byParent.set(p, []);
      byParent.get(p).push(r);
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        (byParent.get(en.target) || []).forEach(r => r.classList.add('is-in'));
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    byParent.forEach((_, p) => io.observe(p));
  } else {
    reveals.forEach(r => r.classList.add('is-in'));
  }

  /* ---------- 6. Accueil : l'onglet suit la section lue ---------- */
  const spyIds = ['top', 'about', 'trusted'];
  const spied = spyIds.map(id => document.getElementById(id)).filter(Boolean);
  if (spied.length === 3 && 'IntersectionObserver' in window) {
    const state = {};
    const setCurrent = key => {
      document.querySelectorAll('.thumbs li[data-key]').forEach(li => {
        const on = li.dataset.key === key;
        li.toggleAttribute('data-current', on);
        const a = li.querySelector('a');
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    };
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => { state[en.target.id] = en.isIntersecting; });
      const cur = spyIds.slice().reverse().find(id => state[id]);
      if (cur) setCurrent(cur === 'top' ? null : cur);
    }, { rootMargin: '-38% 0px -56% 0px' });
    spied.forEach(s => spy.observe(s));
  }

  /* ---------- 7. Menu mobile ---------- */
  const mast = document.querySelector('.mast');
  const burger = mast && mast.querySelector('.mast__burger');
  const menu = document.getElementById('menu');
  if (burger && menu) {
    const mq = window.matchMedia('(max-width: 759px)');
    const setMenu = open => {
      mast.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      menu.inert = mq.matches && !open;
    };
    burger.addEventListener('click', () => setMenu(!mast.classList.contains('is-open')));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mast.classList.contains('is-open')) { setMenu(false); burger.focus(); }
    });
    mq.addEventListener('change', () => setMenu(false));
    setMenu(false);
  }

  /* ---------- 8. Contact : type prérempli + confirmation ---------- */
  const form = document.querySelector('.form');
  if (form) {
    const select = form.querySelector('select[name="type"]');
    const type = new URLSearchParams(window.location.search).get('type');
    if (select && type && Array.from(select.options).some(o => o.value === type)) select.value = type;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const out = document.querySelector('.sent');
      form.classList.add('is-sent');
      form.inert = true;
      window.setTimeout(() => { form.hidden = true; }, reduce.matches ? 0 : 420);
      if (out) {
        const msg = el('p', 'sent__msg');
        msg.dataset.i18n = 'contact.sent';
        out.replaceChildren(msg);
        AY.apply(out);
        out.classList.add('is-shown');
      }
    });
  }

  /* ---------- 9. Transition de page de secours (sans View Transitions entre documents) ---------- */
  const crossDocVT = 'CSSViewTransitionRule' in window && window.location.protocol !== 'file:';
  if (!crossDocVT && !reduce.matches) {
    root.classList.add('no-vt');
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || !/\.html$/.test(url.pathname)) return;
      if (url.pathname === window.location.pathname) return; // ancre sur la même page
      e.preventDefault();
      root.classList.add('is-leaving');
      window.setTimeout(() => { window.location.href = url.href; }, 340);
    });
    window.addEventListener('pageshow', ev => { if (ev.persisted) root.classList.remove('is-leaving'); });
  }
})();
