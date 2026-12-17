import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

// L'admin (Sveltia) doit décrire exactement les fichiers de contenu :
// un champ déclaré mais absent casse l'édition, un champ présent mais non déclaré serait perdu à l'enregistrement.
type Field = { name: string; widget?: string; i18n?: boolean | string; fields?: Field[]; field?: Field };
type FileEntry = { name: string; file: string; i18n?: boolean; fields: Field[] };
type Collection = { name: string; files?: FileEntry[] };

const config = existsSync('public/admin/config.yml') ? parse(readFileSync('public/admin/config.yml', 'utf8')) : null;
const locales: string[] = config?.i18n?.locales ?? [];

function resolve(entry: FileEntry): string[] {
  return entry.file.includes('{{locale}}') ? locales.map((l) => entry.file.replace('{{locale}}', l)) : [entry.file];
}

/** Compare la forme des données avec la déclaration des champs ; renvoie les écarts. */
function diff(fields: Field[], data: Record<string, unknown>, path: string): string[] {
  const out: string[] = [];
  const declared = new Set(fields.map((f) => f.name));
  for (const key of Object.keys(data ?? {})) if (!declared.has(key)) out.push(`non déclaré : ${path}${key}`);
  for (const f of fields) {
    const v = data?.[f.name];
    if (v === undefined) {
      out.push(`absent du fichier : ${path}${f.name}`);
      continue;
    }
    if (f.widget === 'object' && f.fields) out.push(...diff(f.fields, v as Record<string, unknown>, `${path}${f.name}.`));
    if (f.widget === 'list') {
      if (!Array.isArray(v)) out.push(`pas une liste : ${path}${f.name}`);
      else if (f.fields) v.forEach((item, i) => out.push(...diff(f.fields!, item, `${path}${f.name}[${i}].`)));
    }
  }
  return out;
}

describe('Sveltia CMS config', () => {
  it('exists and targets the GitHub backend with fr/en', () => {
    expect(config).not.toBeNull();
    expect(config.backend.name).toBe('github');
    expect(locales).toEqual(['fr', 'en']);
  });
  it('points at the real GitHub repository on the main branch (not a placeholder)', () => {
    expect(config.backend.repo).toBe('Shugela/yasmine-traduction');
    expect(config.backend.branch).toBe('main');
  });
  it('stores every upload in the folder the site reads (photo optimised, PDF published)', () => {
    expect(config.media_folder).toBe('src/assets/uploads');
    expect(config.public_folder).toBe('/src/assets/uploads');
  });

  const entries: FileEntry[] = (config?.collections ?? []).flatMap((c: Collection) => c.files ?? []);
  it('declares a file entry for every content file', () => {
    const paths = entries.flatMap(resolve).sort();
    expect(paths).toEqual([
      'src/content/business/info.yaml',
      ...['contact', 'home', 'legal', 'services', 'site'].flatMap((p) => [`src/content/${p}/en.yaml`, `src/content/${p}/fr.yaml`]),
    ].sort());
  });

  it.each(entries.flatMap((e) => resolve(e).map((p) => [p, e] as const)))('%s matches its declared fields', (path, entry) => {
    expect(existsSync(path)).toBe(true);
    expect(diff(entry.fields, parse(readFileSync(path, 'utf8')), '')).toEqual([]);
  });

  // Sveltia : un champ sans `i18n: true` n'est modifiable qu'en français et masqué en anglais.
  const untranslatable = (fields: Field[], path: string): string[] =>
    fields.flatMap((f) => [
      ...(f.i18n === true ? [] : [`${path}${f.name}`]),
      ...(f.fields ? untranslatable(f.fields, `${path}${f.name}.`) : []),
    ]);
  it.each(entries.filter((e) => e.i18n).map((e) => [e.name, e] as const))('every field of %s is editable in both languages', (_, entry) => {
    expect(untranslatable(entry.fields, '')).toEqual([]);
  });
});
