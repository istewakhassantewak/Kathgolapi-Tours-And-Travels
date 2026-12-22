import { FloatingContactButtons } from '@/components/FloatingContactButtons';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { assetUrl, DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS, isSafeUrl, SITE_URL } from '@/lib/api';
import { safeJsonLd } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { NavigationPayload } from '@/lib/types';

export const revalidate = 60;

function formatBdPhone(raw: string | undefined): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('+')) return trimmed.replace(/\s+/g, '');
  const digits = trimmed.replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('880')) return `+${digits}`;
  if (digits.startsWith('0')) return `+88${digits}`;
  return digits;
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const nav = await serverApiGet<NavigationPayload>('/api/public/navigation', 60);
  if (!nav) {
    throw new Error('Navigation data could not be loaded.');
  }
  const settings = nav.settings || EMPTY_SETTINGS;
  const counts = nav.counts || { services: 0, visaServices: 0, operators: 0, blogs: 0 };

  const brandName = settings.brandName || 'Kathgolapi Tours and Travels';
  const address = settings.contactAddress || DEFAULT_OFFICE_ADDRESS;
  const phones = Array.from(
    new Set(
      [
        formatBdPhone(settings.contactPhone || '01600412502'),
        formatBdPhone(settings.contactPhone2 || '01600412503'),
      ].filter(Boolean)
    )
  );
  const email = (settings.contactEmail || 'kathgolapitravels@gmail.com').trim();
  const sameAs = [settings.facebookUrl, settings.instagramUrl, settings.tiktokUrl, settings.youtubeUrl]
    .map((u) => (u || '').trim())
    .filter((u) => u && isSafeUrl(u));
  const logoUrl =
    settings.logo?.url && isSafeUrl(settings.logo.url)
      ? assetUrl(settings.logo.url)
      : `${SITE_URL}/logo-header.png`;
  const imageUrl =
    settings.heroImage?.url && isSafeUrl(settings.heroImage.url)
      ? assetUrl(settings.heroImage.url)
      : `${SITE_URL}/opengraph-image`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TravelAgency',
        '@id': `${SITE_URL}/#organization`,
        name: brandName,
        alternateName: [
          'Kathgolapi Tours & Travels',
          'kathgolapitoursandtravels',
          'Kathgolapi Travels',
        ],
        url: SITE_URL,
        logo: logoUrl,
        image: imageUrl,
        description:
          settings.aboutText ||
          'Kathgolapi Tours and Travels offers domestic and international air ticketing, student visa consultancy, tour packages, and Hajj and Umrah packages from Bashundhara R/A, Dhaka.',
        email,
        ...(phones.length > 0 ? { telephone: phones[0] } : {}),
        ...(phones.length > 0
          ? {
              contactPoint: phones.map((tel) => ({
                '@type': 'ContactPoint',
                telephone: tel,
                contactType: 'customer service',
                areaServed: 'BD',
                availableLanguage: ['English', 'Bengali'],
              })),
            }
          : {}),
        address: {
          '@type': 'PostalAddress',
          streetAddress: address,
          addressLocality: 'Dhaka',
          addressRegion: 'Dhaka',
          postalCode: '1229',
          addressCountry: 'BD',
        },
        ...(settings.officeHours ? { openingHours: settings.officeHours } : {}),
        areaServed: [
          { '@type': 'Country', name: 'Bangladesh' },
          { '@type': 'Place', name: 'Worldwide' },
        ],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Travel Services',
          itemListElement: [
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'Air Ticketing (Domestic & International)',
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'Tour Packages (Domestic & International)',
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'Hajj & Umrah Packages',
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'Visa Processing & Student Visa Consultancy',
              },
            },
          ],
        },
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: brandName,
        alternateName: 'kathgolapitoursandtravels',
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: ['en', 'bn'],
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/packages?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <Header settings={settings} counts={counts} />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
      <Footer settings={settings} counts={counts} />
      <FloatingContactButtons settings={settings} />
    </div>
  );
}
