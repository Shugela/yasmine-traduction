// Bascule FR/EN : les mots visibles s'effacent en cascade, on navigue vers la page équivalente
// (en gardant ?type=…), puis les mots de la nouvelle langue arrivent en cascade.
import { navigate } from 'astro:transitions/client';

const FLAG = 'ay-turn';
const OUT_MS = 360;
const IN_MS = 1000;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function inView(t: Text): boolean {
  const el = t.parentElement;
  if (!el || el.closest('.gloss__pop, .sr, select, textarea, [hidden]')) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
}

function wrapWords(root: HTMLElement): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (t) => (t.nodeValue?.trim() && inView(t as Text) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  let n = 0;
  for (const t of texts) {
    const frag = document.createDocumentFragment();
    for (const part of (t.nodeValue ?? '').split(/(\s+)/)) {
      if (!part) continue;
      if (!part.trim()) {
        frag.append(part);
        continue;
      }
      const w = document.createElement('span');
      w.className = 'w';
      w.textContent = part;
      w.style.setProperty('--d', `${Math.min(n * 7, 460)}ms`);
      n++;
      frag.append(w);
    }
    t.replaceWith(frag);
  }
}

function unwrapWords(root: HTMLElement): void {
  root.querySelectorAll('.w').forEach((w) => w.replaceWith(w.textContent ?? ''));
  root.normalize();
}

export function init(): () => void {
  const ac = new AbortController();
  const timers: number[] = [];
  const main = document.getElementById('main');
  let turning = false;

  if (sessionStorage.getItem(FLAG)) {
    sessionStorage.removeItem(FLAG);
    if (main && !reduced()) {
      wrapWords(main);
      main.classList.add('lx-in');
      timers.push(window.setTimeout(() => {
        main.classList.remove('lx-in');
        unwrapWords(main);
      }, IN_MS));
    }
  }

  // Phase de capture : on passe avant le routeur d'Astro, qui ignore les clics déjà traités.
  document.addEventListener('click', (e) => {
    const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[data-lang-switch]') : null;
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.getAttribute('aria-current')) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    const href = (a.getAttribute('href') ?? '/') + window.location.search;
    if (turning) return;
    turning = true;
    if (reduced() || !main) {
      navigate(href);
      return;
    }
    sessionStorage.setItem(FLAG, '1');
    document.documentElement.classList.add('is-turning');
    wrapWords(main);
    main.classList.add('lx-out');
    timers.push(window.setTimeout(() => navigate(href), OUT_MS));
  }, { signal: ac.signal, capture: true });

  return () => {
    ac.abort();
    timers.forEach((t) => window.clearTimeout(t));
    document.documentElement.classList.remove('is-turning');
  };
}
