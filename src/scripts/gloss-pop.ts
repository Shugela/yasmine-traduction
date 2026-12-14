// Bulles du glossaire : placement dans l'écran, ouverture au clic, fermeture avec Échap.
function placePop(g: Element) {
  const pop = g.querySelector<HTMLElement>('.gloss__pop');
  const word = g.querySelector('.gloss__word');
  if (!pop || !word) return;
  const r = word.getBoundingClientRect();
  const w = pop.offsetWidth;
  const vw = document.documentElement.clientWidth;
  const left = r.left + r.width / 2 - w / 2;
  let dx = 0;
  if (left < 10) dx = 10 - left;
  else if (left + w > vw - 10) dx = vw - 10 - (left + w);
  pop.style.setProperty('--dx', `${Math.round(dx)}px`);
}

const glossOf = (t: EventTarget | null) => (t instanceof Element ? t.closest('.gloss') : null);

export function init(): () => void {
  if (!document.querySelector('.gloss')) return () => {};
  const ac = new AbortController();
  const opts = { signal: ac.signal };
  document.addEventListener('pointerover', (e) => {
    const g = glossOf(e.target);
    if (g) placePop(g);
  }, opts);
  document.addEventListener('focusin', (e) => {
    const g = glossOf(e.target);
    if (g) {
      g.classList.remove('is-hushed');
      placePop(g);
    }
  }, opts);
  document.addEventListener('pointerout', (e) => {
    const g = glossOf(e.target);
    if (g && !(e.relatedTarget instanceof Node && g.contains(e.relatedTarget))) g.classList.remove('is-hushed');
  }, opts);
  document.addEventListener('click', (e) => {
    const g = glossOf(e.target);
    document.querySelectorAll('.gloss.is-open').forEach((o) => {
      if (o !== g) o.classList.remove('is-open');
    });
    if (g && e.target instanceof Element && e.target.closest('.gloss__word')) {
      placePop(g);
      g.classList.toggle('is-open');
      g.classList.remove('is-hushed');
    }
  }, opts);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.gloss').forEach((g) => {
      if (g.classList.contains('is-open') || g.matches(':hover, :focus-within')) {
        g.classList.remove('is-open');
        g.classList.add('is-hushed');
      }
    });
  }, opts);
  return () => ac.abort();
}
