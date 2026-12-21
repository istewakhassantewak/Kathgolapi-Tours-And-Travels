import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, Clock, Globe2, MapPin, ShieldCheck, Star, Tag, Wallet, X } from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { SafeNextImage } from '@/components/ui';
import {
  assetUrl,
  formatBDT,
  formatNumber,
  getPackageDestinationLabel,
  PACKAGE_TYPE_LABELS,
  sanitizeDisplayHtml,
  SITE_URL,
} from '@/lib/api';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { serverApiGet, serverMetadataGet } from '@/lib/server-api';
import type { TourPackage } from '@/lib/types';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await serverMetadataGet<TourPackage>(`/api/public/packages/${encodeURIComponent(slug)}`, 60);
  if (!pkg) return { title: 'Package Not Found' };
  const description = pkg.summary || `${pkg.days} Days / ${pkg.nights} Nights tour package from Kathgolapi Tours and Travels.`;
  return buildPageMetadata({
    title: pkg.title,
    description,
    path: `/packages/${pkg.slug}`,
    image: pkg.coverImage?.url ? assetUrl(pkg.coverImage.url) : undefined,
  });
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pkg = await serverApiGet<TourPackage>(`/api/public/packages/${encodeURIComponent(slug)}`, 60);
  if (!pkg) notFound();
  const destLabel = getPackageDestinationLabel(pkg);
  const showTypeBadge = pkg.packageType && pkg.packageType !== 'tour';
  const enquiryType = pkg.packageType === 'hajj' || pkg.packageType === 'umrah' ? pkg.packageType : 'tour';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristTrip',
        name: pkg.title,
        description: pkg.summary || `${pkg.days} Days / ${pkg.nights} Nights tour package.`,
        url: `${SITE_URL}/packages/${pkg.slug}`,
        ...(pkg.coverImage?.url ? { image: [assetUrl(pkg.coverImage.url)] } : {}),
        provider: { '@id': `${SITE_URL}/#organization` },
        ...(pkg.priceFrom > 0
          ? {
              offers: {
                '@type': 'Offer',
                price: pkg.priceFrom,
                priceCurrency: 'BDT',
                url: `${SITE_URL}/packages/${pkg.slug}`,
              },
            }
          : {}),
      },
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Tour Packages', path: '/packages' },
        { name: pkg.title, path: `/packages/${pkg.slug}` },
      ]),
    ],
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 min-w-0 space-y-8">
            <div className="bg-white rounded-[16px] overflow-hidden shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
              <div className="aspect-[16/9] relative bg-[#F5F8FC]">
                <SafeNextImage src={pkg.coverImage?.url} alt={pkg.title} className="w-full h-full" sizes="(max-width: 1024px) 100vw, 66vw" priority disableZoom />
                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                  <span className="bg-[#12306B] text-white text-xs font-semibold px-3.5 py-1.5 rounded-[8px] tabular-nums">
                    {pkg.days} Days / {pkg.nights} Nights
                  </span>
                  {showTypeBadge && (
                    <span className="bg-[#C8921F] text-white text-xs font-semibold px-3 py-1.5 rounded-[8px]">
                      {PACKAGE_TYPE_LABELS[pkg.packageType || 'tour'] || pkg.packageType}
                    </span>
                  )}
                </div>
              </div>

              {pkg.gallery?.length > 0 && (
                <div className="p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  {pkg.gallery.map((img, i) => (
                    <div key={`${img.path || img.publicId || img.url}-${i}`} className="aspect-[4/3] rounded-[10px] overflow-hidden bg-[#F5F8FC]">
                      <SafeNextImage src={img.thumbUrl || img.url} alt={`${pkg.title} photo ${i + 1}`} className="w-full h-full" sizes="(max-width: 640px) 50vw, 180px" />
                    </div>
                  ))}
                </div>
              )}

              <div className="p-6 md:p-8">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B] mb-2">
                  <span>{pkg.scope === 'domestic' ? 'Inside Bangladesh' : 'International'}</span>
                  {pkg.categoryName && <><span>·</span><span>{pkg.categoryName}</span></>}
                  {pkg.rating > 0 && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#C8921F] text-[#C8921F]" />
                        {pkg.rating.toFixed(1)}
                        {pkg.reviewCount > 0 ? ` (${formatNumber(pkg.reviewCount)} reviews)` : ''}
                      </span>
                    </>
                  )}
                </div>
                <h1 className="font-display text-2xl md:text-3xl font-bold text-[#12306B]">{pkg.title}</h1>
                {pkg.route && (
                  <p className="mt-2.5 text-sm text-[#2B6CB0] font-medium flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 shrink-0" /> {pkg.route}
                  </p>
                )}

                {/* Quick Facts Box */}
                <div className="mt-6 bg-[#F5F8FC] border border-slate-200/80 rounded-[14px] p-4 sm:p-5">
                  <h2 className="font-display text-sm font-bold text-[#12306B] mb-3">Quick Facts</h2>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-start gap-2.5">
                      <Clock className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                      <div>
                        <dt className="text-[11px] font-medium text-[#64748B]">Trip Length</dt>
                        <dd className="font-semibold text-[#0F172A] tabular-nums">
                          {pkg.days} Days / {pkg.nights} Nights
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Wallet className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                      <div>
                        <dt className="text-[11px] font-medium text-[#64748B]">Starting Price</dt>
                        <dd className="font-semibold text-[#0F172A] tabular-nums">
                          {formatBDT(pkg.priceFrom)} / person
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Globe2 className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                      <div>
                        <dt className="text-[11px] font-medium text-[#64748B]">Trip Type</dt>
                        <dd className="font-semibold text-[#0F172A]">
                          {pkg.scope === 'domestic' ? 'Inside Bangladesh' : 'International'}
                        </dd>
                      </div>
                    </div>
                    {destLabel && (
                      <div className="flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                        <div>
                          <dt className="text-[11px] font-medium text-[#64748B]">Destination</dt>
                          <dd className="font-semibold text-[#0F172A]">{destLabel}</dd>
                        </div>
                      </div>
                    )}
                    {pkg.categoryName && (
                      <div className="flex items-start gap-2.5">
                        <Tag className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                        <div>
                          <dt className="text-[11px] font-medium text-[#64748B]">Travel Style</dt>
                          <dd className="font-semibold text-[#0F172A]">{pkg.categoryName}</dd>
                        </div>
                      </div>
                    )}
                    {pkg.operatorName && (
                      <div className="flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                        <div>
                          <dt className="text-[11px] font-medium text-[#64748B]">Tour Operator</dt>
                          <dd>
                            <Link
                              href={`/operators/${pkg.operatorSlug}`}
                              className="font-semibold text-[#12306B] hover:text-[#D81B60]"
                            >
                              {pkg.operatorName}
                            </Link>
                          </dd>
                        </div>
                      </div>
                    )}
                  </dl>
                </div>

                {(pkg.summary || pkg.overviewHtml) && (
                  <div className="mt-6">
                    <h2 className="font-display text-lg font-bold text-[#12306B] mb-2">Overview</h2>
                    {pkg.summary && <p className="text-base sm:text-[15px] text-[#0F172A] leading-relaxed">{pkg.summary}</p>}
                    {pkg.overviewHtml && (
                      <div
                        className="mt-4 rich-content text-base sm:text-sm text-[#0F172A]"
                        dangerouslySetInnerHTML={{ __html: sanitizeDisplayHtml(pkg.overviewHtml) }}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>

            {pkg.itinerary?.length > 0 && (
              <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
                <h2 className="font-display text-xl font-bold text-[#12306B] mb-5">Day-by-Day Plan</h2>
                <div className="space-y-5">
                  {pkg.itinerary.map((step) => (
                    <div key={step.day} className="flex flex-col min-[360px]:flex-row gap-2.5 sm:gap-4">
                      <div className="w-14 h-9 rounded-[8px] bg-[#E8F1FB] text-[#12306B] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        Day {step.day}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold text-[#12306B]">{step.title}</h3>
                        <p className="mt-1 text-base sm:text-sm text-[#64748B] leading-relaxed">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(pkg.inclusions?.length > 0 || pkg.exclusions?.length > 0) && (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pkg.inclusions?.length > 0 && (
                  <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6">
                    <h2 className="font-display text-lg font-bold text-[#12306B] mb-4">What&apos;s Included</h2>
                    <ul className="space-y-2.5 text-base sm:text-sm">
                      {pkg.inclusions.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#16A34A] mt-1 sm:mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {pkg.exclusions?.length > 0 && (
                  <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6">
                    <h2 className="font-display text-lg font-bold text-[#12306B] mb-4">What&apos;s Not Included</h2>
                    <ul className="space-y-2.5 text-base sm:text-sm text-[#64748B]">
                      {pkg.exclusions.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <X className="w-4 h-4 text-[#DC2626] mt-1 sm:mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}
          </div>

          <aside className="lg:col-span-4 min-w-0 lg:sticky lg:top-24 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.1)] p-5 sm:p-6">
            <div className="pb-4 mb-5 border-b border-slate-100">
              <p className="text-xs text-[#64748B]">Starting from (per person)</p>
              <p className="font-display text-3xl font-bold text-[#12306B] tabular-nums">
                {formatBDT(pkg.priceFrom)}
              </p>
            </div>
            <h2 className="font-display text-base font-bold text-[#12306B] mb-4">Ask About This Trip</h2>
            <EnquiryForm
              compact
              defaultDestination={destLabel}
              defaultPackageTitle={pkg.title}
              defaultPackageSlug={pkg.slug}
              defaultServiceType={enquiryType}
              source="package-detail"
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
