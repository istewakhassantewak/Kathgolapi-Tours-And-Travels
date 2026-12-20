import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState, SafeNextImage, SectionTitle } from '@/components/ui';
import { apiGet } from '@/lib/api';
import type { Destination } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Destinations',
  description: 'Explore domestic and international destinations offered by Kathgolapi Tours and Travels.',
};

export const revalidate = 60;

export default async function DestinationsPage() {
  const res = await apiGet<{ items: Destination[] }>('/api/public/destinations', 60);
  const items = res?.items || [];

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Explore" title="Destinations" />
        {items.length === 0 ? (
          <EmptyState
            title="No destinations published yet"
            description="Destinations added from the admin panel will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((dest) => (
              <Link key={dest._id} href={`/destinations/${dest.slug}`} className="group card-surface overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-[#F5F8FC]">
                  <SafeNextImage src={dest.image?.url} alt={dest.name} className="w-full h-full" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-[#2B6CB0] capitalize">{[dest.country, dest.scope].filter(Boolean).join(' · ')}</p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#12306B] group-hover:text-[#D81B60]">{dest.name}</h2>
                  {dest.tagline && <p className="mt-1.5 text-xs text-[#64748B] flex-1">{dest.tagline}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
