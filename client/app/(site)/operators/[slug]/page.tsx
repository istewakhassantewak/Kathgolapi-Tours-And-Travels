import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BadgeCheck, Clock, MapPin, Star } from 'lucide-react';
import { PackageCard } from '@/components/PackageCard';
import { SafeNextImage, SectionTitle } from '@/components/ui';
import { assetUrl } from '@/lib/api';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { serverApiGet, serverMetadataGet } from '@/lib/server-api';
import type { Operator } from '@/lib/types';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const op = await serverMetadataGet<Operator>(`/api/public/operators/${encodeURIComponent(slug)}`, 60);
  if (!op) return { title: 'Operator Not Found' };
  const description = op.bio?.slice(0, 155) || `${op.name} tour packages and details.`;
  return buildPageMetadata({
    title: op.name,
    description,
    path: `/operators/${op.slug}`,
    image: op.logo?.url ? assetUrl(op.logo.url) : undefined,
  });
}

export default async function OperatorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const op = await serverApiGet<Operator>(`/api/public/operators/${encodeURIComponent(slug)}`, 60);
  if (!op) notFound();

  const packages = op.packages || [];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Tour Operators', path: '/operators' },
    { name: op.name, path: `/operators/${op.slug}` },
  ]);

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="bg-white rounded-[16px] p-6 md:p-8 shadow-[0_4px_20px_rgba(18,48,107,0.08)] flex flex-col md:flex-row gap-6 md:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-5 sm:items-center">
            <div className="w-24 h-24 rounded-[14px] overflow-hidden border border-slate-100 bg-[#F5F8FC] shrink-0">
              <SafeNextImage src={op.logo?.url} alt={op.name} className="w-full h-full" sizes="96px" priority />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-2xl md:text-3xl font-bold text-[#12306B]">
                  {op.name}
                </h1>
                {op.verified && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B6CB0] bg-[#E8F1FB] px-2.5 py-1 rounded-[8px]">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-[#64748B]">
                {op.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#2B6CB0]" /> {op.location}
                  </span>
                )}
                {op.rating > 0 && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] tabular-nums">
                    <Star className="w-4 h-4 fill-[#C8921F] text-[#C8921F]" /> {op.rating.toFixed(1)}
                  </span>
                )}
                {op.responseTime && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#2B6CB0]" /> {op.responseTime}
                  </span>
                )}
              </div>
              {op.specialty && (
                <p className="mt-2 text-xs font-semibold text-[#2B6CB0]">{op.specialty}</p>
              )}
            </div>
          </div>

          <Link
            href="/plan-trip"
            className="min-h-[48px] inline-flex items-center justify-center text-center px-5 py-3 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] whitespace-nowrap"
          >
            Request a Quote
          </Link>
        </div>

        {(op.bio || op.yearsActive > 0 || op.toursCompleted > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {op.bio && (
              <div className="lg:col-span-2 bg-white rounded-[16px] p-5 sm:p-6 md:p-8 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
                <h2 className="font-display text-lg font-bold text-[#12306B] mb-2">About {op.name}</h2>
                <p className="text-base sm:text-sm text-[#0F172A] leading-relaxed whitespace-pre-line">{op.bio}</p>
              </div>
            )}
            {(op.yearsActive > 0 || op.toursCompleted > 0) && (
              <div className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)] grid grid-cols-2 gap-4 content-center">
                {op.yearsActive > 0 && (
                  <div>
                    <p className="font-display text-2xl font-bold text-[#12306B] tabular-nums">{op.yearsActive.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">Years Active</p>
                  </div>
                )}
                {op.toursCompleted > 0 && (
                  <div>
                    <p className="font-display text-2xl font-bold text-[#12306B] tabular-nums">{op.toursCompleted.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">Tours Completed</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {packages.length > 0 && (
          <section>
            <SectionTitle eyebrow="Offered Tours" title={`Packages by ${op.name}`} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
