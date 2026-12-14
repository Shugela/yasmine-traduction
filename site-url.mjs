// Domaine du site : SITE_URL (réglée sur Netlify), sinon l'adresse attribuée par Netlify (URL), sinon un défaut local.
export const siteUrl = (env) => env.SITE_URL ?? env.URL ?? 'https://ayasmine-translation.netlify.app';
