// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { siteUrl } from './site-url.mjs';

// Le domaine vit ici et nulle part ailleurs (variable SITE_URL sur Netlify, voir site-url.mjs).
export default defineConfig({
  site: siteUrl(process.env),
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      // Pages exclues : remerciements, 404 et interface d'édition.
      filter: (page) => !/\/(admin|404|contact\/merci|en\/contact\/thanks)\//.test(new URL(page).pathname),
    }),
  ],
});
