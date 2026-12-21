import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, Clock, MapPin, Star } from 'lucide-react';
import { EmptyState, SafeNextImage, SectionTitle } from '@/components/ui';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { Operator } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Tour Operators',
  description:
    'Meet tour operators including Kathgolapi Tours and Travels in Bashundhara R/A, Dhaka, Bangladesh.',
  path: '/operators',
});

export default async function OperatorsPage() {
  const res = await serverApiGet<{ items: Operator[] }>('/api/public/operators', 60);
  const operators = res?.items || [];

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Trusted Partners"
          title="Tour Operators"
          subtitle="Connect with experienced local and international tour partners."
        />

        {operators.length === 0 ? (
          <EmptyState
            title="Partner list coming soon"
            description="We work with trusted local and international tour partners. Reach out to our team for any trip you want to plan."
            action={
              <Link
                href="/plan-trip"
                className="inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
              >
                Plan My Trip
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {operators.map((op) => (
              <Link
                key={op._id}
                href={`/operators/${op.slug}`}
                className="group card-surface p-6 flex flex-col"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-[12px] overflow-hidden border border-slate-100 bg-[#F5F8FC] shrink-0">
                    <SafeNextImage
                      src={op.logo?.url}
                      alt={op.name}
                      className="w-full h-full"
                      sizes="64px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-display text-lg font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors truncate">
                        {op.name}
                      </h2>
                      {op.verified && (
                        <BadgeCheck className="w-4 h-4 text-[#2B6CB0] shrink-0" aria-label="Verified operator" />
                      )}
                    </div>
                    {op.location && (
                      <p className="mt-1 text-xs text-[#64748B] flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        {op.location}
                      </p>
                    )}
                    {op.rating > 0 && (
                      <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#C8921F] text-[#C8921F]" />
                        {op.rating.toFixed(1)}
                      </p>
                    )}
                  </div>
                </div>

                {op.specialty && (
                  <p className="mt-4 text-xs font-semibold text-[#2B6CB0]">{op.specialty}</p>
                )}
                {op.bio && (
                  <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed line-clamp-3">
                    {op.bio}
                  </p>
                )}

                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    {op.responseTime ? (
                      <>
                        <Clock className="w-3.5 h-3.5" />
                        {op.responseTime}
                      </>
                    ) : op.yearsActive > 0 ? (
                      `${op.yearsActive} yrs active`
                    ) : (
                      'View profile'
                    )}
                  </span>
                  <span className="font-semibold text-[#D81B60]">Details &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
