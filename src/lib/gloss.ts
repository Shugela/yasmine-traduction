import type { Lang } from './i18n';

export interface GlossEntry {
  word: string;
  eq: string;
  gram: string;
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Échappe le texte puis entoure la 1re occurrence de chaque mot du glossaire
 * avec le balisage de la bulle (équivalent dans l'autre langue).
 * Les entrées les plus longues passent en premier ; la casse du texte est conservée.
 */
export function glossify(text: string, entries: GlossEntry[], other: Lang, idPrefix: string): string {
  const lower = text.toLocaleLowerCase();
  const hits: { start: number; end: number; entry: GlossEntry }[] = [];
  const sorted = [...entries].sort((a, b) => b.word.length - a.word.length);
  for (const entry of sorted) {
    const needle = entry.word.toLocaleLowerCase();
    const overlaps = (s: number) => hits.some((h) => s < h.end && s + needle.length > h.start);
    let start = lower.indexOf(needle);
    while (start >= 0 && overlaps(start)) start = lower.indexOf(needle, start + 1);
    if (start < 0) continue;
    hits.push({ start, end: start + needle.length, entry });
  }
  hits.sort((a, b) => a.start - b.start);

  let out = '';
  let pos = 0;
  hits.forEach((h, i) => {
    const id = `${idPrefix}-${i + 1}`;
    out += escapeHtml(text.slice(pos, h.start));
    out +=
      `<span class="gloss"><button class="gloss__word" type="button" aria-describedby="${id}">${escapeHtml(text.slice(h.start, h.end))}</button>` +
      `<span class="gloss__pop" id="${id}" role="tooltip" aria-hidden="true" lang="${other}">` +
      `<span class="gloss__lang">${other.toUpperCase()}</span> <span class="gloss__tr">${escapeHtml(h.entry.eq)}</span> ` +
      `<span class="gloss__gram">${escapeHtml(h.entry.gram)}</span></span></span>`;
    pos = h.end;
  });
  return out + escapeHtml(text.slice(pos));
}
