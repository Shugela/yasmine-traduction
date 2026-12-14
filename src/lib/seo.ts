import { localizePath, type Lang, type RouteKey, type Unit } from './i18n';

export function alternates(route: RouteKey, site: URL): { fr: string; en: string; xDefault: string } {
  const fr = new URL(localizePath(route, 'fr'), site).href;
  return { fr, en: new URL(localizePath(route, 'en'), site).href, xDefault: fr };
}

interface BusinessLd {
  name: string;
  email: string;
  phone: string;
  phoneHref: string;
}

const UNIT_TEXT: Record<Unit, Record<Lang, string>> = {
  word: { fr: 'mot', en: 'word' },
  minute: { fr: 'minute', en: 'minute' },
};

/** Données structurées schema.org de l'activité (services, tarifs, langues, contact). */
export function jsonLd(
  business: BusinessLd,
  services: { name: string; amount: number; unit: Unit }[],
  lang: Lang,
  site: URL,
): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: business.name,
    email: business.email,
    telephone: business.phoneHref.replace(/^tel:/, ''),
    url: new URL(localizePath('home', lang), site).href,
    image: new URL('/og-image.png', site).href,
    areaServed: 'Worldwide',
    knowsLanguage: ['fr', 'en'],
    makesOffer: services.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.name },
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: s.amount,
        priceCurrency: 'EUR',
        unitText: UNIT_TEXT[s.unit][lang],
      },
    })),
  };
}
