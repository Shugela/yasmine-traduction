// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Le domaine vit ici et nulle part ailleurs (variable SITE_URL sur Netlify).
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://ayasmine-translation.netlify.app',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
});
