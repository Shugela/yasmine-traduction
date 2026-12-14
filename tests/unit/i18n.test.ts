import { describe, expect, it } from 'vitest';
import { formatRate, localizePath } from '../../src/lib/i18n';

const n = (s: string) => s.replace(/\s/g, ' ');

describe('localizePath', () => {
  it('maps every route to its fixed FR and EN path', () => {
    expect(localizePath('legal', 'fr')).toBe('/mentions-legales/');
    expect(localizePath('legal', 'en')).toBe('/en/legal-mentions/');
    expect(localizePath('home', 'en')).toBe('/en/');
    expect(localizePath('home', 'fr')).toBe('/');
    expect(localizePath('services', 'en')).toBe('/en/services/');
    expect(localizePath('contact', 'fr')).toBe('/contact/');
    expect(localizePath('thanks', 'fr')).toBe('/contact/merci/');
    expect(localizePath('thanks', 'en')).toBe('/en/contact/thanks/');
  });
});

describe('formatRate', () => {
  it('formats the current rates per language', () => {
    expect(n(formatRate(0.08, 'word', 'fr', { word: 'mot', minute: 'minute' }))).toBe('0,08 € / mot');
    expect(n(formatRate(10, 'minute', 'en', { word: 'word', minute: 'minute' }))).toBe('€10.00 / minute');
  });
  it('formats unusual values Yasmine might type', () => {
    expect(n(formatRate(12.5, 'word', 'fr', { word: 'mot', minute: 'minute' }))).toBe('12,50 € / mot');
    expect(n(formatRate(1, 'word', 'en', { word: 'word', minute: 'minute' }))).toBe('€1.00 / word');
  });
  it('keeps a third decimal instead of rounding the price', () => {
    expect(n(formatRate(0.075, 'word', 'fr', { word: 'mot', minute: 'minute' }))).toBe('0,075 € / mot');
    expect(n(formatRate(0.085, 'word', 'en', { word: 'word', minute: 'minute' }))).toBe('€0.085 / word');
  });
});
