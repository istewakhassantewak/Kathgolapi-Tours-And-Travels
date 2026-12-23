import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState, SafeNextImage, SectionTitle } from '@/components/ui';
import { getDictionary, pickLang } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { Destination } from '@/lib/types';

export const metadata: Metadata = buildPageMetadata({
  title: 'Destinations',
  description:
    'Explore domestic and international destinations including Maldives, Sri Lanka, Dubai, London, Riyadh, Sylhet, and Cox’s Bazar with Kathgolapi Tours and Travels.',
  path: '/destinations',
});

export const revalidate = 60;

export default async function DestinationsPage() {
  const [lang, res] = await Promise.all([
    getServerLang(),
    serverApiGet<{ items: Destination[] }>('/api/public/destinations', 60),
  ]);
  const dict = getDictionary(lang);
  const items = res?.items || [];

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle eyebrow={dict.home.destinationsEyebrow} title={dict.destinations.pageTitle} />
        {items.length === 0 ? (
          <EmptyState
            title={dict.destinations.emptyTitle}
            description={dict.destinations.emptyDesc}
            action={
              <Link
                href="/plan-trip"
                className="inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
              >
                {dict.home.planCustomTrip}
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((dest) => {
              const name = pickLang(lang, dest.name, dest.nameBn);
              const country = pickLang(lang, dest.country, dest.countryBn);
              const tagline = pickLang(lang, dest.tagline, dest.taglineBn);
              return (
                <Link key={dest._id} href={`/destinations/${dest.slug}`} className="group card-surface overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] bg-[#F5F8FC]">
                    <SafeNextImage src={dest.image?.thumbUrl || dest.image?.url} alt={name} className="w-full h-full" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs text-[#2B6CB0]">
                      {[country, dest.scope === 'domestic' ? dict.home.bangladeshTab : dict.home.intlTab].filter(Boolean).join(' · ')}
                    </p>
                    <h2 className="mt-1 font-display text-lg font-bold text-[#12306B] group-hover:text-[#D81B60]">{name}</h2>
                    {tagline && <p className="mt-1.5 text-xs text-[#64748B] flex-1">{tagline}</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
