// Formulaire de contact : type prérempli via ?type=…, objet du mail, envoi Netlify sans quitter la page.

export function pickType(search: string, allowed: string[]): string | null {
  const t = new URLSearchParams(search).get('type');
  return t && allowed.includes(t) ? t : null;
}

export function buildSubject(typeLabel: string, name: string): string {
  return `[Site] ${typeLabel} — ${name}`;
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function init(): () => void {
  const form = document.querySelector<HTMLFormElement>('form.form[name="contact"]');
  if (!form) return () => {};
  const select = form.querySelector<HTMLSelectElement>('select[name="type"]');
  const subject = form.querySelector<HTMLInputElement>('input[name="subject"]');
  const out = document.querySelector<HTMLElement>('.sent');
  if (select) {
    const allowed = [...select.options].map((o) => o.value).filter(Boolean);
    const type = pickType(window.location.search, allowed);
    if (type) select.value = type;
  }
  const ac = new AbortController();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (form.elements.namedItem('name') as HTMLInputElement | null)?.value.trim() ?? '';
    const typeLabel = select?.selectedOptions[0]?.textContent?.trim() ?? '';
    if (subject) subject.value = buildSubject(typeLabel, name);
    try {
      const body = new URLSearchParams(new FormData(form) as unknown as Record<string, string>).toString();
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch {
      form.submit(); // repli : envoi classique vers la page de remerciement
      return;
    }
    form.classList.add('is-sent');
    form.inert = true;
    window.setTimeout(() => { form.hidden = true; }, reduced() ? 0 : 420);
    if (out) {
      const msg = document.createElement('p');
      msg.className = 'sent__msg';
      msg.textContent = out.dataset.sent ?? '';
      out.replaceChildren(msg);
      out.classList.add('is-shown');
    }
  }, { signal: ac.signal });
  return () => ac.abort();
}
