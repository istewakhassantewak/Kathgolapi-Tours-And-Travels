import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.kathgolapitoursandtravels.com').replace(/\/+$/, '');
const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

export const revalidate = 3600;

interface SitemapEntry {
  slug: string;
  updatedAt?: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/packages',
    '/air-ticket',
    '/hotel-booking',
    '/services',
    '/visa',
    '/destinations',
    '/themes',
    '/operators',
    '/blogs',
    '/plan-trip',
    '/about',
    '/contact',
    '/terms',
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === '' ? 'daily' : 'weekly',
    priority: path === '' ? 1.0 : 0.8,
  }));

  try {
    const res = await fetch(`${API_URL}/api/public/sitemap-data`, { next: { revalidate: 3600 } });
    if (!res.ok) return staticRoutes;
    const data = (await res.json()) as {
      packages?: SitemapEntry[];
      services?: SitemapEntry[];
      visaServices?: SitemapEntry[];
      destinations?: SitemapEntry[];
      themes?: SitemapEntry[];
      operators?: SitemapEntry[];
      blogs?: SitemapEntry[];
    };

    const mapEntries = (items: SitemapEntry[] | undefined, prefix: string, priority: number): MetadataRoute.Sitemap =>
      (items || []).map((item) => ({
        url: `${SITE_URL}${prefix}/${item.slug}`,
        lastModified: item.updatedAt ? new Date(item.updatedAt) : undefined,
        changeFrequency: 'weekly',
        priority,
      }));

    return [
      ...staticRoutes,
      ...mapEntries(data.packages, '/packages', 0.9),
      ...mapEntries(data.services, '/services', 0.9),
      ...mapEntries(data.visaServices, '/visa', 0.9),
      ...mapEntries(data.destinations, '/destinations', 0.85),
      ...mapEntries(data.themes, '/themes', 0.75),
      ...mapEntries(data.operators, '/operators', 0.7),
      ...mapEntries(data.blogs, '/blogs', 0.8),
    ];
  } catch {
    return staticRoutes;
  }
}
