# Site AYasmine Translation (Astro) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the "Lexique" mockup to a static, bilingual (FR/EN), SEO-complete Astro site that Yasmine can edit through Sveltia CMS and that is deployed on Netlify.

**Architecture:** Astro static output. One view component per page renders both languages from YAML content collections (validated by Zod). The mockup's CSS is ported almost as is. Its JS is split into small `init()` modules re-run on every `astro:page-load` under `<ClientRouter />`. Everything visible is rendered at build time; JS only adds motion and interactions.

**Tech Stack:** Astro 7.x, TypeScript, Vitest, @astrojs/sitemap, @fontsource-variable/playfair-display, Netlify Forms, Sveltia CMS (GitHub backend, Netlify OAuth), `yaml` (tests only).

**Spec:** `docs/superpowers/specs/2026-12-14-site-astro-design.md`. Reference implementation: `maquettes/04-lexique/` + `maquettes/shared/` (copy and adapt markup, CSS and JS from there).

## Global Constraints

- Charter colours are verbatim from `maquettes/shared/base.css`: bg #E6E4E1, navy #00357A, ink #2C2C2C, sky #CAE2FF, button #1F286C, muted #78828C, photo #C8D1D9, white. Fonts: Playfair Display (titles) + Glacial Indifference (sans).
- Routes are fixed (trailing slash, `build.format: 'directory'`, `trailingSlash: 'always'`). FR has no prefix: `/`, `/services/`, `/contact/`, `/mentions-legales/`, `/contact/merci/`. EN: `/en/`, `/en/services/`, `/en/contact/`, `/en/legal-mentions/`, `/en/contact/thanks/`. Plus a single `/404`.
- `site` in `astro.config.mjs` = `process.env.SITE_URL ?? 'https://ayasmine-translation.netlify.app'`. This is the one place the domain lives.
- Pairs (business data): translation and subtitling = `EN (US) → FR`, `EN (UK) → FR`, `FR → EN (US)`, `FR → EN (UK)`. Post-editing = `EN (US) / EN (UK)`, `& FR`.
- Rates: translation 0.08 €/word, subtitling 10.00 €/minute, post-editing 0.04 €/word. FR displays `0,08 € / mot`, EN displays `€0.08 / word`.
- Email `ayasminetranslation@gmail.com`, phone `(+33) 7 49 45 04 67` (href `tel:+33749450467`), SIRET `919 892 448 00029`.
- Contact types (select values → FR / EN labels): `translation` Devis traduction / Translation quote; `subtitling` Devis sous-titrage / Subtitling quote; `postediting` Devis post-édition / Post-editing quote; `other` Collaboration / autre / Collaboration / other.
- Home logo: `logo-full-fr.png` (AYASMINE TRADUCTION) on FR pages, `logo-full.png` on EN pages.
- No analytics, no cookies, no UI framework. `prefers-reduced-motion` disables all transforms, cascades and delays.
- Missing content stays as visible placeholders in square brackets `[…]` and is listed in `CONTENUS-A-FOURNIR.md`.
- Local git only. Commit after each task. Never push or create a remote.

## Review Focus

1. **JS disabled:** every text, image and the form must be visible. Reveal styles are gated on `html.js`. The form posts natively to the thanks page. Pinned in Task 9 dist tests (no `data-i18n`, texts present) and Task 6 (form `action`).
2. **FR/EN switch on contact with `?type=subtitling`:** the switch keeps the query string and the type stays preselected. Pinned in Task 8.
3. **Back/forward and repeated navigation under ClientRouter:** observers and listeners must not stack up. After home → services → home, there must be exactly one gloss popup per gloss word and the thumbs spy must still work. Pinned in Task 8 browser check.
4. **Yasmine edits a rate to an unusual value (12.5, 1):** it must format as `12,50 € / mot` and `€1.00 / word`. A required text left empty must fail the build with a readable Zod error rather than rendering blank. Pinned in Task 2 tests.
5. **Unknown `?type=` value:** nothing is preselected and the placeholder "Choisir…" stays. Pinned in Task 6.

---

### Task 1: Scaffold the project

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `src/styles/tokens.css`, `src/styles/fonts.css`, `src/assets/` (copy of `maquettes/assets/*.png|jpg`), `public/fonts/GlacialIndifference-{Regular,Bold}.woff`, `public/cgu.pdf`, `public/favicon.svg` (AY monogram in navy).

- [ ] **Step 1:** `git init` in the project root. Add `.gitignore` entries: `node_modules`, `dist`, `.astro`, `.DS_Store`, `.netlify`.
- [ ] **Step 2:** Create the Astro project by hand (no template) and install the dependencies: `astro`, `@astrojs/sitemap`, `@astrojs/check`, `typescript`, `@fontsource-variable/playfair-display`, and as dev dependencies `vitest` and `yaml`.
  - Scripts: `dev`, `build` (`astro check && astro build`), `preview`, `test` (`vitest run tests/unit`), `test:dist` (`vitest run tests/dist`).
- [ ] **Step 3:** Fill `astro.config.mjs` with `site` (see Global Constraints), `trailingSlash: 'always'`, `build: { format: 'directory' }` and `integrations: [sitemap()]`.
  - Do not use Astro's `i18n` option: the slugs differ per language, so routing is handled by our own route map (Task 2).
  - Hreflang lives in the `<head>`, so the sitemap does not need it. This is a deliberate deviation from the spec line about the sitemap with i18n.
- [ ] **Step 4:** Port the `:root` tokens and the reduced-motion block from `maquettes/shared/base.css` into `tokens.css`. Remove the Google Fonts `@import`.
  - `fonts.css` imports `@fontsource-variable/playfair-display` (normal and italic, `wght` axis).
  - It also declares `@font-face` for Glacial from `/fonts/…`, with `font-display: swap`.
- [ ] **Step 5:** Add a temporary `src/pages/index.astro` that prints "ok". Run `npm run build`. Expected: `dist/index.html` exists and the build exits with code 0.
- [ ] **Step 6:** Commit with message `chore: scaffold Astro project`.

### Task 2: Content collections, i18n helpers, gloss

**Files:**
- Create: `src/content.config.ts`, `src/content/{site,home,services,contact,legal}/{fr,en}.yaml`, `src/content/business/info.yaml`, `src/lib/i18n.ts`, `src/lib/gloss.ts`
- Test: `tests/unit/i18n.test.ts`, `tests/unit/gloss.test.ts`

**Interfaces (Produces):**
- `type Lang = 'fr' | 'en'`, `LANGS: Lang[]`, `type RouteKey = 'home' | 'services' | 'contact' | 'legal' | 'thanks'`
- `localizePath(route: RouteKey, lang: Lang): string` returns the paths listed in Global Constraints.
- `formatRate(amount: number, unit: 'word' | 'minute', lang: Lang, unitLabels: { word: string; minute: string }): string`
- `getPage<C extends 'site'|'home'|'services'|'contact'|'legal'>(c: C, lang: Lang)`: `getEntry(c, lang)`, throws if missing.
- `getBusiness()`: `getEntry('business', 'info')`.
- `glossify(text: string, entries: { word: string; eq: string; gram: string }[]): string` returns escaped HTML. Each first occurrence of an entry word becomes `<span class="gloss" tabindex="0" data-eq="…" data-gram="…">word</span>`. Longest entries are matched first and case is preserved.
- Content keys: one key per string currently in `maquettes/shared/i18n.js` and in `main.js` section 1. Group them by page. The `lx.*.gram/phon/eq` headword triples become `{ gram, phon, eq }` objects.
  - The gloss list comes from `main.js` lines 108–129 and moves into `home.gloss`.
  - `business/info.yaml` holds name, email, phone, phoneHref, siret, `cgu: /cgu.pdf`, `photo: ''`, `rates: { translation: { amount: 0.08, unit: word }, subtitling: { amount: 10, unit: minute }, postediting: { amount: 0.04, unit: word } }`, and `pairs` (see Global Constraints).
  - `services/{lang}.yaml` holds `units: { word, minute }` (`mot` / `minute`, `word` / `minute`).

- [ ] **Step 1: Write failing tests**

```ts
// tests/unit/i18n.test.ts
expect(localizePath('legal','fr')).toBe('/mentions-legales/');
expect(localizePath('legal','en')).toBe('/en/legal-mentions/');
expect(localizePath('home','en')).toBe('/en/');
expect(localizePath('thanks','fr')).toBe('/contact/merci/');
const n = (s: string) => s.replace(/\s/g, ' ');
expect(n(formatRate(0.08,'word','fr',{word:'mot',minute:'minute'}))).toBe('0,08 € / mot');
expect(n(formatRate(10,'minute','en',{word:'word',minute:'minute'}))).toBe('€10.00 / minute');
expect(n(formatRate(12.5,'word','fr',{word:'mot',minute:'minute'}))).toBe('12,50 € / mot');
expect(n(formatRate(1,'word','en',{word:'word',minute:'minute'}))).toBe('€1.00 / word');
// tests/unit/gloss.test.ts
const e = [{word:'research skills',eq:'compétences de recherche',gram:'n.f. pl.'},{word:'precision',eq:'précision',gram:'n.f.'}];
expect(glossify('great research skills & precision <b>', e)).toBe(
 'great <span class="gloss" tabindex="0" data-eq="compétences de recherche" data-gram="n.f. pl.">research skills</span> &amp; <span class="gloss" tabindex="0" data-eq="précision" data-gram="n.f.">precision</span> &lt;b&gt;');
expect(glossify('precision, precision', e).match(/class="gloss"/g)).toHaveLength(1);
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL (modules not found).
- [ ] **Step 3:** Implement `i18n.ts` and `gloss.ts`.
  - `formatRate` uses `Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 })`.
  - `gloss.ts` escapes the text first, then wraps the matches.
- [ ] **Step 4:** Write `content.config.ts`. Use one collection per folder, each with `glob({ pattern: '*.yaml', base: './src/content/<name>' })` and a strict Zod schema (`z.string().min(1)` for every visible string, `z.enum(['word','minute'])` for units).
  - Then write all YAML files, with the texts copied verbatim from the mockup.
  - Mentions-légales placeholders stay `[…]`.
- [ ] **Step 5:** Run `npm test` and `npx astro sync && npx astro check`. Expected: PASS, 0 errors.
- [ ] **Step 6:** Empty `home/fr.yaml` → `hero.tagline` temporarily and run `npx astro build`. Expected: the build fails with a Zod message naming `tagline`. Then restore the value.
- [ ] **Step 7:** Commit with message `feat: content collections and i18n helpers`.

### Task 3: Layout shell and SEO head

**Files:**
- Create: `src/layouts/Base.astro`, `src/components/{Masthead,Thumbs,Colophon,Headword}.astro`, `src/lib/seo.ts`, `src/styles/lexique.css` (the port of `maquettes/04-lexique/style.css`), `public/og-image.png` (1200×630: FR logo centered on #E6E4E1)
- Test: `tests/unit/seo.test.ts`

**Interfaces:**
- Consumes: `localizePath`, `getPage('site', lang)`, `getBusiness()`.
- Produces:
  - `Base.astro` props: `{ lang: Lang; route: RouteKey; title: string; description: string; noindex?: boolean; thumbs: string[] }`, plus a default slot.
  - `alternates(route: RouteKey, site: URL): { fr: string; en: string; xDefault: string }` (x-default = FR).
  - `jsonLd(business, services: {name: string; amount: number; unit: string}[], lang: Lang, site: URL): object`, a `ProfessionalService` with `name`, `email`, `telephone`, `url`, `knowsLanguage: ['fr','en']`, and `makesOffer` holding one `Offer` per service with `priceSpecification` (`price`, `priceCurrency: 'EUR'`, `unitText`).
  - `Headword.astro` props: `{ tag: 'h1'|'h2'; id: string; word: string; gram: string; phon: string; eq: string; otherLabel: string; size?: 'xl'|'sm' }`. It renders the mockup's headword markup (first letter ink, rest navy).
  - `Masthead.astro` props: `{ lang; route }`. The FR/EN links point to `localizePath(route, other)` and carry `data-lang-switch`.

- [ ] **Step 1:** Write failing tests:
  - `alternates('services', new URL('https://x.app'))` deep-equals `{ fr: 'https://x.app/services/', en: 'https://x.app/en/services/', xDefault: 'https://x.app/services/' }`.
  - `jsonLd(...)['@type'] === 'ProfessionalService'`.
  - `makesOffer` has length 3, and the first offer has `priceSpecification.price === 0.08`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement `seo.ts`.
- [ ] **Step 4:** Build `Base.astro`. The `<head>` contains, in this order:
  - charset and viewport
  - `<title>` and meta description
  - canonical (`new URL(Astro.url.pathname, Astro.site)`)
  - 3 `<link rel="alternate" hreflang>` (`fr`, `en`, `x-default`)
  - OG/Twitter tags (`og:locale` `fr_FR`/`en_GB`, `og:image` absolute `/og-image.png`)
  - favicon
  - the JSON-LD script (`set:html={JSON.stringify(...)}`)
  - `<ClientRouter />`
  - `<html lang>`, plus an inline script that adds `js` to `<html>`

  The body holds the skip link, Masthead (`transition:persist="mast"`), Thumbs (`transition:persist="thumbs"`), `<main id="main">` with the slot, and Colophon.
- [ ] **Step 5:** Port the CSS:
  - Copy `style.css`, keeping only the `@import` of `tokens.css` and `fonts.css`.
  - Keep the subgrid block for services.
  - Drop the rules for `.no-vt`, `.is-leaving` and `file:` (ClientRouter replaces them).
- [ ] **Step 6:** Run `npm test` and `npm run build`. Expected: PASS.
- [ ] **Step 7:** Commit with message `feat: layout shell and SEO head`.

### Task 4: Home page + client script lifecycle

**Files:**
- Create: `src/views/HomeView.astro`, `src/pages/index.astro`, `src/pages/en/index.astro`, `src/scripts/{lifecycle,reveal,spy,gloss-pop,menu}.ts`

**Interfaces:**
- `lifecycle.ts`: `onPage(init: () => (void | (() => void))): void`. It runs `init` on every `astro:page-load` and calls the returned cleanup on `astro:before-swap`.
- Each of `reveal.ts`, `spy.ts`, `gloss-pop.ts` and `menu.ts` exports `init(): () => void`. Their logic is ported from `main.js`: section 5 (parent-observing reveal), section 6, section 2 popup placement only (`placePop`; the wrapping is now build-time `glossify`), and section 7.
- `HomeView.astro` props: `{ lang: Lang }`.

- [ ] **Step 1:** Port the markup of `maquettes/04-lexique/index.html` (hero, about, trusted) into `HomeView.astro`.
  - Replace every `data-i18n` with content values.
  - The about text goes through `glossify(text, home.gloss)` and is rendered with `set:html`.
  - Pairs and the logo come from the business data and `lang`.
  - Images use `<Image>` from `astro:assets` with explicit `widths`.
  - Add a visually hidden `<h1>`: FR « AYasmine Translation — traductrice anglais-français, sous-titrage et post-édition », EN « AYasmine Translation — English-French translator, subtitling and post-editing ». The logo becomes `<p class="tp__logo">` with alt text.
- [ ] **Step 2:** Wire the scripts with one `<script>` in `Base.astro` that imports the modules and calls `onPage` for each.
- [ ] **Step 3:** Run `npm run build && npx astro preview`. Capture `/` and `/en/` at 1440×900 and 390×844 with the CDP screenshot script, and compare them with the mockup captures.
  - Expected: same layout, FR logo on `/`, EN logo on `/en/`, zero console errors, `scrollWidth === innerWidth`.
- [ ] **Step 4:** Commit with message `feat: home page`.

### Task 5: Services page

**Files:**
- Create: `src/views/ServicesView.astro`, `src/components/ServiceCard.astro`, `src/pages/services.astro`, `src/pages/en/services.astro`

**Interfaces:**
- `ServiceCard.astro` props: `{ key: 'translation'|'subtitling'|'postediting'; lang: Lang; name: string; gram: string; phon: string; eq: string; pairs: string[]; rate: string; labels: { other: string; pairs: string; rate: string; ex: string; cta: string } }`
- The CTA href is `localizePath('contact', lang) + '?type=' + key`.

- [ ] **Step 1:** Port the markup of `services.html` with the cards (subgrid CSS from Task 3), the `*` note and the "voir aussi" link.
- [ ] **Step 2:** Build and capture `/services/` at 1440, 1024 and 390, and `/en/services/` at 1440.
  - Expected: the 4 pairs lines on translation and subtitling; `& FR` on the second line of post-editing; the three « Tarif » rows on the same y (±1 px, checked with `getBoundingClientRect().top` of `.senses--svc > li:nth-child(2)` in all 3 cards); prices exactly as in Global Constraints.
- [ ] **Step 3:** Commit with message `feat: services page`.

### Task 6: Contact page, Netlify form, thanks pages

**Files:**
- Create: `src/views/ContactView.astro`, `src/views/ThanksView.astro`, `src/pages/contact/index.astro`, `src/pages/contact/merci.astro`, `src/pages/en/contact/index.astro`, `src/pages/en/contact/thanks.astro`, `src/scripts/contact.ts`
- Test: `tests/unit/contact.test.ts`

**Interfaces:**
- Form: `<form name="contact" method="POST" action={localizePath('thanks', lang)} data-netlify="true" netlify-honeypot="bot-field">`. It contains:
  - hidden `form-name=contact`
  - hidden `subject`
  - a visually hidden `bot-field`
  - the fields `name`, `email`, `type` (placeholder option `value=""` labelled « Choisir… » / « Choose… », plus the 4 values) and `message`
  - each field `required`
- `contact.ts` exports:
  - `pickType(search: string, allowed: string[]): string | null`
  - `buildSubject(typeLabel: string, name: string): string`, returning `` `[Site] ${typeLabel} — ${name}` ``
  - `init(): () => void`

  On submit, `init` sets `subject`, POSTs `new URLSearchParams(new FormData(form))` to `/` with `fetch`, and shows the mockup's sent message on `res.ok`. On a network error it falls back to `form.submit()`.
- Thanks pages have `noindex`.

- [ ] **Step 1:** Write failing tests:
  - `pickType('?type=subtitling', ['translation','subtitling','postediting','other']) === 'subtitling'`
  - `pickType('?type=hack', allowed) === null`
  - `pickType('', allowed) === null`
  - `buildSubject('Devis sous-titrage','Ana') === '[Site] Devis sous-titrage — Ana'`
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement `contact.ts` and the views by porting the markup of `contact.html`.
- [ ] **Step 4:** Run `npm test` and build. Capture `/contact/?type=subtitling` (expected: « Devis sous-titrage » selected) and `/contact/?type=hack` (expected: « Choisir… »).
- [ ] **Step 5:** Commit with message `feat: contact form with Netlify Forms`.

### Task 7: Legal page, CGU, 404

**Files:**
- Create: `src/views/LegalView.astro`, `src/pages/mentions-legales.astro`, `src/pages/en/legal-mentions.astro`, `src/pages/404.astro`

- [ ] **Step 1:** Port `mentions-legales.html`.
  - The sections come from the `legal.sections` YAML (`{ heading, body }[]`).
  - The colophon's CGU link is `href={business.cgu}` with `target="_blank" rel="noopener"`, so it opens the PDF in the browser.
  - The bilingual 404 page uses the mockup headword style (« Page introuvable / Page not found ») with links to `/` and `/en/`.
- [ ] **Step 2:** Build and check that `dist/cgu.pdf` exists, `dist/404.html` exists, and the legal pages render the `[…]` placeholders.
- [ ] **Step 3:** Commit with message `feat: legal page, CGU link, 404`.

### Task 8: Transitions and FR/EN cascade switch

**Files:**
- Create: `src/scripts/lang-switch.ts`, `src/components/LangInvite.astro`
- Modify: `src/layouts/Base.astro`, `src/styles/lexique.css`

**Interfaces:**
- `lang-switch.ts` exports `init(): () => void`. On click of `[data-lang-switch]`:
  - unless reduced motion is on, it runs the word-cascade-out from `main.js` section 4 (`wrapWords` + `.lx-out`) on visible text in `main`;
  - after 360 ms it calls `navigate(href + location.search)` from `astro:transitions/client`;
  - it sets `sessionStorage['ay-turn'] = '1'`.

  On `astro:page-load`, if the flag is set, it removes it and runs the cascade-in (`.lx-in`), then unwraps after 1000 ms.
- `LangInvite.astro` is a small dismissible banner. It is shown by inline JS only when `navigator.language` starts with `en`, the page is FR, and `localStorage['ay-invite']` is not `'0'`. Its text is « English version → » and it links to the EN equivalent.
- The page transition is a ClientRouter fade/slide on `main` (`transition:animate` with a custom 350 ms animation using `--ay-ease`). Masthead and thumbs persist.

- [ ] **Step 1:** Implement both, plus the CSS for `.lx-out`, `.lx-in` and `.lang-invite`.
- [ ] **Step 2:** Run a browser check with the CDP script on `astro preview`:
  - `/contact/?type=subtitling` → click EN → URL is `/en/contact/?type=subtitling` and « Subtitling quote » is selected.
  - Home → services → home (back) → `document.querySelectorAll('.gloss__pop').length` equals the number of `.gloss` elements, and scrolling to `#trusted` sets `[data-current]` on the T tab.
  - With `prefers-reduced-motion: reduce` emulated, clicking EN navigates in under 100 ms with no `.w` spans created.
  - The console has zero errors throughout.
- [ ] **Step 3:** Commit with message `feat: page transitions and cascading language switch`.

### Task 9: SEO completion and dist tests

**Files:**
- Create: `public/robots.txt` (`Sitemap: <site>/sitemap-index.xml`, `Disallow: /admin/`)
- Test: `tests/dist/pages.test.ts`
- Modify: `astro.config.mjs` (sitemap `filter` excluding `/admin/`, `/contact/merci/`, `/en/contact/thanks/`, `/404/`)

- [ ] **Step 1:** Write `tests/dist/pages.test.ts`. It reads `dist/**/index.html` for the 8 indexable routes. For each route it asserts:
  - exactly one `<h1`, a `<title>`, `meta name="description"`, `link rel="canonical"` equal to `site + route`, and three `hreflang` links (`fr`, `en`, `x-default`);
  - no `data-i18n` attribute;
  - the HTML contains a route-specific string (`Paires de langues`, `Language pairs`, `Devis sous-titrage`, `Subtitling quote`, `Master Traduction`, `Masters in Translation`, `Mentions légales`, `Legal mentions`).

  It also asserts that `dist/sitemap-0.xml` lists exactly those 8 URLs, and that `dist/contact/index.html` contains `data-netlify="true"` and `name="bot-field"`.
- [ ] **Step 2:** Run `npm run build && npm run test:dist`. Expected: PASS. Fix the sitemap filter or head until it is green.
- [ ] **Step 3:** Commit with message `feat: robots, sitemap filter, dist SEO tests`.

### Task 10: Sveltia CMS admin

**Files:**
- Create: `public/admin/index.html`, `public/admin/config.yml`
- Test: `tests/unit/cms-config.test.ts`

**Interfaces:**
- `index.html` loads `https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js` and has `<meta name="robots" content="noindex">`.
- `config.yml`:
  - `backend: { name: github, repo: OWNER/REPO, branch: main }`, with a comment marking `OWNER/REPO` as set at deploy;
  - `media_folder: public/uploads`, `public_folder: /uploads`;
  - `i18n: { structure: multiple_files, locales: [fr, en], default_locale: fr }`.

  Collections, all labelled in French:
  - « Textes du site »: one file entry each for `site`, `home`, `services`, `contact` and `legal`. Use the per-locale file path syntax that the current Sveltia README documents for file collections. Check the README on unpkg first; if file collections cannot do per-locale paths, give each file entry an explicit `fr` and `en` file instead.
  - « Infos & tarifs »: `business/info.yaml`, non-i18n, with number widgets for the rates, list widgets for the pairs, a file widget for `cgu` and an image widget for `photo`.

- [ ] **Step 1:** Write a failing test. It parses `config.yml` with `yaml`. For every file entry and locale, the resolved YAML file must exist, and every field `name` path declared in the config must exist in that YAML (recursing into `object` and `list` fields).
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (config missing).
- [ ] **Step 3:** Write the config by reading the Sveltia README before choosing the path syntax.
- [ ] **Step 4:** Run `npm test`. Expected: PASS. Run `npm run build` and check that `dist/admin/index.html` exists.
- [ ] **Step 5:** Commit with message `feat: Sveltia CMS admin`.

### Task 11: HD hero image, handover docs

**Files:**
- Create: `src/assets/books-hd.jpg`, `CREDITS.md`, `CONTENUS-A-FOURNIR.md`, `README.md`
- Modify: `src/views/HomeView.astro` (use `books-hd.jpg`)

- [ ] **Step 1:** Find a free-licence photo on Unsplash or Pexels: flying or open books, warm amber light, dark background, at least 1600 px wide, portrait or croppable to the mockup ratio.
  - Download it, then record the author, URL and licence in `CREDITS.md`.
  - If nothing fits, keep `books.jpg` and say so in `CONTENUS-A-FOURNIR.md`.
- [ ] **Step 2:** Write `CONTENUS-A-FOURNIR.md`, a checklist in French: traductions FR « À propos » + témoignage, photo, nom complet + adresse (mentions), PDF CGU, domaine, hébergeur (Netlify, Inc. — adresse à reporter dans les mentions), logo original carte de visite (optionnel).
- [ ] **Step 3:** Write `README.md` in French with 4 parts: dev commands; mise en ligne Netlify pas-à-pas (compte Yasmine, import du dépôt GitHub, variable `SITE_URL`, domaine, activer les notifications du formulaire vers son Gmail, activer l'OAuth GitHub pour l'admin); onboarding de Yasmine sur `/admin/`; où modifier quoi.
- [ ] **Step 4:** Build and capture `/` at 1440×900. Expected: the image is sharp, with no visible upscaling.
- [ ] **Step 5:** Commit with message `docs: handover docs and HD hero image`.

### Task 12: Final verification

- [ ] **Step 1:** Run `npm test && npm run build && npm run test:dist`. Expected: all green.
- [ ] **Step 2:** Capture all 8 pages at 1440, 1024 and 390 in their language and review them against the mockup captures. Expected: same look, no horizontal overflow, zero console errors.
- [ ] **Step 3:** Run Lighthouse (`npx lighthouse` with `CHROME_PATH` set to the Playwright Chromium) on `astro preview` for `/` and `/en/services/`. Expected: SEO ≥ 95, accessibility ≥ 95, best practices ≥ 95.
- [ ] **Step 4:** Build with JS disabled in the CDP check and capture `/`. Expected: all texts visible.
- [ ] **Step 5:** Commit any fixes with message `fix: final verification adjustments`.
