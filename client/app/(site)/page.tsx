import type { Metadata } from 'next';
import { HomeClient } from '@/components/HomeClient';
import { buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { serverApiGet, serverMetadataGet } from '@/lib/server-api';
import type { HomePayload, SiteSettings } from '@/lib/types';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await serverMetadataGet<SiteSettings>('/api/public/settings', 60);
  const brand = settings?.brandName || 'Kathgolapi Tours and Travels';
  const heroTitle = settings?.heroTitle || 'Your Journey, Our Priority';
  const description =
    settings?.aboutText?.trim().slice(0, 160) ||
    'Kathgolapi Tours and Travels in Bashundhara R/A, Dhaka offers domestic and international air tickets, student visa consultancy, tour packages, and Hajj & Umrah packages.';

  return buildPageMetadata({
    title: `${brand} – ${heroTitle}`,
    description,
    path: '/',
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const data = await serverApiGet<HomePayload>('/api/public/home', 60);
  if (!data) {
    throw new Error('Home content could not be loaded.');
  }

  const faqEntries = (data.faqs || []).filter((f) => f.question?.trim() && f.answer?.trim());
  const faqJsonLd =
    faqEntries.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqEntries.map((f) => ({
            '@type': 'Question',
            name: f.question.trim(),
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer.trim(),
            },
          })),
        }
      : null;

  return (
    <>
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
        />
      )}
      <HomeClient data={data} />
    </>
  );
}
