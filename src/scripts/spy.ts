// Accueil : l'onglet de la tranche suit la section lue.
const SPY_IDS = ['top', 'about', 'trusted'];

export function init(): () => void {
  const spied = SPY_IDS.map((id) => document.getElementById(id)).filter((x): x is HTMLElement => !!x);
  if (spied.length !== SPY_IDS.length || !('IntersectionObserver' in window)) return () => {};
  const lang = document.documentElement.lang;
  const state: Record<string, boolean> = {};
  const setCurrent = (key: string | null) => {
    document.querySelectorAll<HTMLElement>('.thumbs li[data-key]').forEach((li) => {
      const on = li.dataset.key === key && (li.dataset.on || '').split(' ').includes(lang);
      li.toggleAttribute('data-current', on);
      const a = li.querySelector('a');
      if (!a) return;
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        state[en.target.id] = en.isIntersecting;
      });
      const cur = [...SPY_IDS].reverse().find((id) => state[id]);
      if (cur) setCurrent(cur === 'top' ? null : cur);
    },
    { rootMargin: '-38% 0px -56% 0px' },
  );
  spied.forEach((s) => spy.observe(s));
  return () => spy.disconnect();
}
