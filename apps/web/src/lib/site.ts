/**
 * Site identity comes from the environment only, never hardcoded in pages.
 */
export const site = {
  name: process.env.SITE_NAME ?? 'Shadiwaly',
  domain: process.env.SITE_DOMAIN ?? 'shadiwaly.com',
  url: process.env.APP_URL ?? 'http://127.0.0.1:3100',
};
