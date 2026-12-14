// Invite discrète « English version » : navigateur en anglais, page française, pas encore refusée.
const KEY = 'ay-invite';

export function init(): () => void {
  const box = document.querySelector<HTMLElement>('.lang-invite');
  if (!box) return () => {};
  let dismissed = false;
  try {
    dismissed = localStorage.getItem(KEY) === '0';
  } catch {
    /* stockage indisponible : on affiche quand même */
  }
  const english = (navigator.languages?.[0] ?? navigator.language ?? '').toLowerCase().startsWith('en');
  if (!english || dismissed) return () => {};
  box.hidden = false;
  const ac = new AbortController();
  box.querySelector('.lang-invite__close')?.addEventListener('click', () => {
    box.hidden = true;
    try {
      localStorage.setItem(KEY, '0');
    } catch {
      /* rien */
    }
  }, { signal: ac.signal });
  return () => ac.abort();
}
