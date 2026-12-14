import { getEntry, type CollectionEntry } from 'astro:content';
import type { Lang } from './i18n';

export type PageCollection = 'site' | 'home' | 'services' | 'contact' | 'legal';

/** Contenu d'une page dans une langue ; échoue au build si le fichier manque. */
export async function getPage<C extends PageCollection>(c: C, lang: Lang): Promise<CollectionEntry<C>['data']> {
  const entry = (await getEntry(c, lang)) as CollectionEntry<C> | undefined;
  if (!entry) throw new Error(`Contenu manquant : src/content/${c}/${lang}.yaml`);
  return entry.data;
}

/** Données communes (contact, tarifs, paires). */
export async function getBusiness() {
  const entry = await getEntry('business', 'info');
  if (!entry) throw new Error('Contenu manquant : src/content/business/info.yaml');
  return entry.data;
}
