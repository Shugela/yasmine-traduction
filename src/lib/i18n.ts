export type Lang = 'fr' | 'en';
export const LANGS: Lang[] = ['fr', 'en'];
export type RouteKey = 'home' | 'services' | 'contact' | 'legal' | 'thanks';
export type Unit = 'word' | 'minute';

const ROUTES: Record<RouteKey, Record<Lang, string>> = {
  home: { fr: '/', en: '/en/' },
  services: { fr: '/services/', en: '/en/services/' },
  contact: { fr: '/contact/', en: '/en/contact/' },
  legal: { fr: '/mentions-legales/', en: '/en/legal-mentions/' },
  thanks: { fr: '/contact/merci/', en: '/en/contact/thanks/' },
};

export function localizePath(route: RouteKey, lang: Lang): string {
  return ROUTES[route][lang];
}

export function otherLang(lang: Lang): Lang {
  return lang === 'fr' ? 'en' : 'fr';
}

export function formatRate(amount: number, unit: Unit, lang: Lang, unitLabels: Record<Unit, string>): string {
  const price = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 3, // 0,075 € reste 0,075 € (pas d'arrondi)
  }).format(amount);
  return `${price} / ${unitLabels[unit]}`;
}
