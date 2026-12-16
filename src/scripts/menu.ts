// Menu mobile (burger).
export function init(): () => void {
  const mast = document.querySelector<HTMLElement>('.mast');
  const burger = mast?.querySelector<HTMLButtonElement>('.mast__burger');
  const menu = document.getElementById('menu');
  if (!mast || !burger || !menu) return () => {};
  const ac = new AbortController();
  const opts = { signal: ac.signal };
  const mq = window.matchMedia('(max-width: 759px)');
  const setMenu = (open: boolean) => {
    mast.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    menu.inert = mq.matches && !open;
  };
  burger.addEventListener('click', () => setMenu(!mast.classList.contains('is-open')), opts);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mast.classList.contains('is-open')) {
      setMenu(false);
      burger.focus();
    }
  }, opts);
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) setMenu(false);
  }, opts);
  mq.addEventListener('change', () => setMenu(false), opts);
  setMenu(false);
  return () => ac.abort();
}
