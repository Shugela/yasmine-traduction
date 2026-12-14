// Apparition au défilement. Un élément entièrement rogné (clip-path) ne « croise » jamais
// l'écran dans Chromium : on observe donc son parent.
export function init(): () => void {
  const reveals = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((r) => r.classList.add('is-in'));
    return () => {};
  }
  const byParent = new Map<Element, HTMLElement[]>();
  reveals.forEach((r) => {
    const p = r.parentElement;
    if (!p) return;
    if (!byParent.has(p)) byParent.set(p, []);
    byParent.get(p)!.push(r);
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        (byParent.get(en.target) || []).forEach((r) => r.classList.add('is-in'));
        io.unobserve(en.target);
      });
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0 },
  );
  byParent.forEach((_, p) => io.observe(p));
  return () => io.disconnect();
}
