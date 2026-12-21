import type { Metadata } from 'next';
import Link from 'next/link';
import { CategoryIcon, EmptyState, SafeNextImage, SectionTitle } from '@/components/ui';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { Theme } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Tour Themes',
  description:
    'Explore travel experiences by style including beach holidays, religious trips, and family tours with Kathgolapi Tours and Travels.',
  path: '/themes',
});

export default async function ThemesPage() {
  const res = await serverApiGet<{ items: Theme[] }>('/api/public/themes', 60);
  const themes = res?.items || [];

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Browse by Style"
          title="Tour Themes"
          subtitle="Choose the kind of journey that fits your pace, interests, and group."
        />

        {themes.length === 0 ? (
          <EmptyState
            title="Travel themes coming soon"
            description="We are organizing trips by style like beach, hills, family, and honeymoon. Ask our team to plan any kind of trip today."
            action={
              <Link
                href="/plan-trip"
                className="inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors"
              >
                Plan My Trip
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {themes.map((theme) => (
              <Link
                key={theme._id}
                href={`/themes/${theme.slug}`}
                className="group card-surface overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-[#E8F1FB]">
                  <SafeNextImage
                    src={theme.image?.url}
                    alt={theme.name}
                    className="w-full h-full"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute top-3 left-3 w-10 h-10 rounded-[10px] bg-white/95 text-[#12306B] flex items-center justify-center shadow-sm">
                    <CategoryIcon name={theme.iconName} className="w-5 h-5" />
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h2 className="font-display text-lg font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors">
                    {theme.name}
                  </h2>
                  {theme.description && (
                    <p className="mt-2 text-sm text-[#64748B] leading-relaxed line-clamp-3">
                      {theme.description}
                    </p>
                  )}
                  <span className="mt-auto pt-4 text-xs font-semibold text-[#2B6CB0] group-hover:text-[#D81B60] transition-colors">
                    View packages &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
