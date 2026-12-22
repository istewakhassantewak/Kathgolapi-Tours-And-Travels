import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.kathgolapitoursandtravels.com').replace(/\/+$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api',
          '/api/',
          '/account',
          '/account/',
          '/login',
          '/login/',
          '/register',
          '/register/',
          '/forgot-password',
          '/forgot-password/',
          '/reset-password',
          '/reset-password/',
          '/verify-email',
          '/verify-email/',
        ],
      },
    ],
    host: SITE_URL,
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
