import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { siteUrl } from '../../site-url.mjs';

// Vérifie le site compilé (lancer `npm run build` avant).
const SITE = siteUrl(process.env);
const ROUTES: [string, string][] = [
  ['/', 'Master Traduction'],
  ['/en/', 'Masters in Translation'],
  ['/services/', 'Paires de langues'],
  ['/en/services/', 'Language pairs'],
  ['/contact/', 'Devis sous-titrage'],
  ['/en/contact/', 'Subtitling quote'],
  ['/mentions-legales/', 'Mentions légales'],
  ['/en/legal-mentions/', 'Legal mentions'],
];
const read = (route: string) => readFileSync(`dist${route}index.html`, 'utf8');

describe.each(ROUTES)('%s', (route, marker) => {
  const html = read(route);
  it('has exactly one h1, a title and a description', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(/<title>[^<]+<\/title>/);
    expect(html).toMatch(/<meta name="description" content="[^"]+"/);
  });
  it('has a canonical equal to its own URL', () => {
    expect(html).toContain(`<link rel="canonical" href="${SITE}${route}">`);
  });
  it('has fr, en and x-default hreflang links', () => {
    for (const l of ['fr', 'en', 'x-default']) expect(html).toMatch(new RegExp(`<link rel="alternate" hreflang="${l}" href="${SITE}/`));
  });
  it('renders its texts in the HTML (no client-side injection)', () => {
    expect(html).not.toContain('data-i18n');
    expect(html).toContain(marker);
  });
  it('links "About me" in the header to the about section of its home page', () => {
    const en = route.startsWith('/en/');
    const nav = html.match(/<nav class="mast__nav"[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(nav).toMatch(new RegExp(`<a href="${en ? '/en/' : '/'}#about"[^>]*>${en ? 'About me' : 'À propos'}</a>`));
  });
  it('gives each active index letter a hover label equal to its accessible name', () => {
    const tabs = [...html.matchAll(/<a class="tab" href="[^"]*" aria-label="([^"]+)"[^>]*>[A-Z]<span class="tab__label" aria-hidden="true">([^<]+)<\/span><\/a>/g)];
    expect(tabs).toHaveLength(5);
    expect(html.match(/class="tab__label"/g)).toHaveLength(5);
    const text = (s: string) => s.replace(/&#39;/g, "'");
    for (const [, name, label] of tabs) expect(text(label)).toBe(text(name));
  });
});

describe('sitemap', () => {
  it('lists exactly the 8 indexable pages', () => {
    const xml = readFileSync('dist/sitemap-0.xml', 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
    expect(locs).toEqual(ROUTES.map(([r]) => SITE + r).sort());
  });
  it('is announced in robots.txt', () => {
    const robots = readFileSync('dist/robots.txt', 'utf8');
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
    expect(robots).toContain('Disallow: /admin/');
  });
});

describe('contact form', () => {
  it('is detectable by Netlify Forms and has a honeypot', () => {
    const html = read('/contact/');
    expect(html).toContain('data-netlify="true"');
    expect(html).toContain('name="bot-field"');
    expect(html).toContain('action="/contact/merci/"');
  });
  it('thank-you pages are not indexed', () => {
    for (const r of ['/contact/merci/', '/en/contact/thanks/']) {
      expect(existsSync(`dist${r}index.html`)).toBe(true);
      expect(read(r)).toContain('<meta name="robots" content="noindex">');
    }
  });
});

describe('admin uploads', () => {
  const home = read('/');
  it('shows the portrait chosen in the admin instead of the placeholder', () => {
    expect(home).toMatch(/<div class="about__photo about__photo--set">\s*<img /);
  });
  it('links the terms of sale to a PDF that exists in the built site', () => {
    const href = home.match(/<a href="([^"]+\.pdf)"/i)?.[1] ?? '';
    expect(href).not.toBe('');
    expect(existsSync(`dist${href}`)).toBe(true);
  });
});
