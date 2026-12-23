import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, Check } from 'lucide-react';
import { PackageCard } from '@/components/PackageCard';
import { SafeNextImage, SectionTitle } from '@/components/ui';
import { assetUrl, SITE_URL } from '@/lib/api';
import { getDictionary, pickLang, pickLangList } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { serverApiGet, serverMetadataGet } from '@/lib/server-api';
import type { Destination } from '@/lib/types';

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const dest = await serverMetadataGet<Destination>(`/api/public/destinations/${encodeURIComponent(slug)}`, 60);
  if (!dest) return { title: 'Destination Not Found' };
  const description = dest.tagline || dest.description.slice(0, 155);
  return buildPageMetadata({
    title: dest.name,
    description,
    path: `/destinations/${dest.slug}`,
    image: dest.image?.url ? assetUrl(dest.image.url) : undefined,
  });
}

export default async function DestinationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [lang, dest] = await Promise.all([
    getServerLang(),
    serverApiGet<Destination>(`/api/public/destinations/${encodeURIComponent(slug)}`, 60),
  ]);
  if (!dest) notFound();

  const dict = getDictionary(lang);
  const name = pickLang(lang, dest.name, dest.nameBn);
  const country = pickLang(lang, dest.country, dest.countryBn);
  const tagline = pickLang(lang, dest.tagline, dest.taglineBn);
  const description = pickLang(lang, dest.description, dest.descriptionBn);
  const highlights = pickLangList(lang, dest.highlights, dest.highlightsBn);
  const bestMonths = pickLangList(lang, dest.bestMonths, dest.bestMonthsBn);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristDestination',
        name: dest.name,
        description: dest.tagline || dest.description,
        url: `${SITE_URL}/destinations/${dest.slug}`,
        ...(dest.image?.url ? { image: [assetUrl(dest.image.url)] } : {}),
        ...(dest.country ? { address: { '@type': 'PostalAddress', addressCountry: dest.country } } : {}),
      },
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Destinations', path: '/destinations' },
        { name: dest.name, path: `/destinations/${dest.slug}` },
      ]),
    ],
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <div className="relative h-[300px] sm:h-[340px] md:h-[400px] bg-[#12306B] overflow-hidden">
        {dest.image?.url && <SafeNextImage src={dest.image.url} alt={name} className="w-full h-full" sizes="100vw" priority disableZoom />}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/90 via-[#12306B]/45 to-transparent" />
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-10 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FBF3E0] mb-1">
              {[country, dest.scope === 'domestic' ? dict.home.bangladeshTab : dict.home.intlTab].filter(Boolean).join(' · ')}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold">{name}</h1>
            {tagline && <p className="mt-2 text-sm text-slate-200 max-w-2xl">{tagline}</p>}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-[16px] p-5 sm:p-6 md:p-8 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
            <h2 className="font-display text-xl font-bold text-[#12306B] mb-3">{name}</h2>
            <p className="text-base sm:text-sm text-[#0F172A] leading-relaxed">{description}</p>
            {highlights.length > 0 && (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {highlights.map((h) => (
                  <p key={h} className="flex items-start gap-2 text-base sm:text-sm text-[#0F172A]">
                    <Check className="w-4 h-4 text-[#16A34A] mt-1 sm:mt-0.5 shrink-0" /> {h}
                  </p>
                ))}
              </div>
            )}
          </div>
          <div className="bg-white rounded-[16px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)] flex flex-col justify-between gap-4">
            <div className="space-y-4">
              {bestMonths.length > 0 && (
                <div>
                  <h3 className="font-display text-base font-bold text-[#12306B] flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-[#2B6CB0]" /> {dict.destinations.bestMonths}
                  </h3>
                  <p className="text-base sm:text-sm text-[#64748B]">{bestMonths.join(' · ')}</p>
                </div>
              )}
            </div>
            <Link href={`/plan-trip?destination=${encodeURIComponent(dest.name)}`} className="min-h-[48px] flex items-center justify-center text-center px-5 py-3 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]">
              {dict.nav.planTrip}
            </Link>
          </div>
        </div>

        {(dest.packages || []).length > 0 && (
          <section>
            <SectionTitle eyebrow={dict.nav.packages} title={dict.destinations.relatedPackages} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(dest.packages || []).map((pkg) => <PackageCard key={pkg._id} pkg={pkg} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
