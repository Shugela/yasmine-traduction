import { describe, expect, it } from 'vitest';
import { alternates, jsonLd } from '../../src/lib/seo';

const site = new URL('https://x.app');
const business = {
  name: 'AYasmine Translation',
  email: 'a@b.c',
  phone: '(+33) 7 49 45 04 67',
  phoneHref: 'tel:+33749450467',
};
const services = [
  { name: 'Traduction', amount: 0.08, unit: 'word' as const },
  { name: 'Sous-titrage', amount: 10, unit: 'minute' as const },
  { name: 'Post-édition', amount: 0.04, unit: 'word' as const },
];

describe('alternates', () => {
  it('gives FR, EN and x-default (= FR) absolute URLs', () => {
    expect(alternates('services', site)).toEqual({
      fr: 'https://x.app/services/',
      en: 'https://x.app/en/services/',
      xDefault: 'https://x.app/services/',
    });
  });
});

describe('jsonLd', () => {
  const ld = jsonLd(business, services, 'fr', site) as Record<string, any>;
  it('is a ProfessionalService with contact data', () => {
    expect(ld['@type']).toBe('ProfessionalService');
    expect(ld.email).toBe('a@b.c');
    expect(ld.telephone).toBe('+33749450467');
    expect(ld.url).toBe('https://x.app/');
    expect(ld.knowsLanguage).toEqual(['fr', 'en']);
  });
  it('lists one offer per service with its price', () => {
    expect(ld.makesOffer).toHaveLength(3);
    expect(ld.makesOffer[0].priceSpecification.price).toBe(0.08);
    expect(ld.makesOffer[0].priceSpecification.priceCurrency).toBe('EUR');
    expect(ld.makesOffer[1].itemOffered.name).toBe('Sous-titrage');
  });
});
