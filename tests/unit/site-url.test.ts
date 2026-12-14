import { describe, expect, it } from 'vitest';
import { siteUrl } from '../../site-url.mjs';

describe('siteUrl', () => {
  it('prefers the SITE_URL variable set by the captain', () => {
    expect(siteUrl({ SITE_URL: 'https://a.fr', URL: 'https://b.netlify.app' })).toBe('https://a.fr');
  });
  it('falls back to the address Netlify actually assigned', () => {
    expect(siteUrl({ URL: 'https://b.netlify.app' })).toBe('https://b.netlify.app');
  });
  it('has a local default', () => {
    expect(siteUrl({})).toBe('https://ayasmine-translation.netlify.app');
  });
});
