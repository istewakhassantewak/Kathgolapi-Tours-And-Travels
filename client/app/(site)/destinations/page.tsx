import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState, SafeNextImage, SectionTitle } from '@/components/ui';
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
  const res = await serverApiGet<{ items: Destination[] }>('/api/public/destinations', 60);
  const items = res?.items || [];

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Explore" title="Destinations" />
        {items.length === 0 ? (
          <EmptyState
            title="New destinations coming soon"
            description="We are adding more places to explore across Bangladesh and abroad. Ask our team if you already have a destination in mind."
            action={
              <Link
                href="/plan-trip"
                className="inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
              >
                Plan a Custom Trip
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((dest) => (
              <Link key={dest._id} href={`/destinations/${dest.slug}`} className="group card-surface overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-[#F5F8FC]">
                  <SafeNextImage src={dest.image?.thumbUrl || dest.image?.url} alt={dest.name} className="w-full h-full" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-[#2B6CB0]">
                    {[dest.country, dest.scope === 'domestic' ? 'Bangladesh' : 'International'].filter(Boolean).join(' · ')}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#12306B] group-hover:text-[#D81B60]">{dest.name}</h2>
                  {dest.tagline && <p className="mt-1.5 text-xs text-[#64748B] flex-1">{dest.tagline}</p>}
                  {dest.startingPrice > 0 && (
                    <p className="mt-3 pt-3 border-t border-slate-100 text-xs font-semibold text-[#12306B] tabular-nums">
                      From ৳{Math.round(dest.startingPrice).toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
