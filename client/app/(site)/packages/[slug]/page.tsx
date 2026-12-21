import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, Clock, MapPin, ShieldCheck, Star, X } from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { SafeNextImage } from '@/components/ui';
import { apiGet, assetUrl, sanitizeDisplayHtml, SITE_URL } from '@/lib/api';
import type { TourPackage } from '@/lib/types';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await apiGet<TourPackage>(`/api/public/packages/${encodeURIComponent(slug)}`, 60);
  if (!pkg) return { title: 'Package Not Found' };
  return {
    title: pkg.title,
    description: pkg.summary || `${pkg.days} Days / ${pkg.nights} Nights tour package.`,
    openGraph: {
      title: pkg.title,
      description: pkg.summary,
      images: pkg.coverImage?.url ? [assetUrl(pkg.coverImage.url)] : undefined,
    },
  };
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pkg = await apiGet<TourPackage>(`/api/public/packages/${encodeURIComponent(slug)}`, 60);
  if (!pkg) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: pkg.title,
    description: pkg.summary,
    url: `${SITE_URL}/packages/${pkg.slug}`,
    ...(pkg.coverImage?.url ? { image: [assetUrl(pkg.coverImage.url)] } : {}),
    offers: {
      '@type': 'Offer',
      price: pkg.priceFrom,
      priceCurrency: 'BDT',
    },
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-[16px] overflow-hidden shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
              <div className="aspect-[16/9] relative bg-[#F5F8FC]">
                <SafeNextImage src={pkg.coverImage?.url} alt={pkg.title} className="w-full h-full" sizes="(max-width: 1024px) 100vw, 66vw" priority />
                <span className="absolute top-4 left-4 bg-[#12306B] text-white text-xs font-semibold px-3.5 py-1.5 rounded-[8px] tabular-nums">
                  {pkg.days} Days / {pkg.nights} Nights
                </span>
              </div>

              {pkg.gallery?.length > 0 && (
                <div className="p-4 grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {pkg.gallery.map((img, i) => (
                    <div key={`${img.path || img.publicId || img.url}-${i}`} className="aspect-[4/3] rounded-[10px] overflow-hidden bg-[#F5F8FC]">
                      <SafeNextImage src={img.thumbUrl || img.url} alt={`${pkg.title} photo ${i + 1}`} className="w-full h-full" sizes="180px" />
                    </div>
                  ))}
                </div>
              )}

              <div className="p-6 md:p-8">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B] mb-2">
                  <span className="capitalize">{pkg.scope}</span>
                  {pkg.categoryName && <><span>·</span><span>{pkg.categoryName}</span></>}
                  {pkg.rating > 0 && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#C8921F] text-[#C8921F]" />
                        {pkg.rating.toFixed(1)}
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
                {pkg.summary && <p className="mt-4 text-[15px] text-[#0F172A] leading-relaxed">{pkg.summary}</p>}
                {pkg.overviewHtml && (
                  <div
                    className="mt-5 rich-content text-sm text-[#0F172A]"
                    dangerouslySetInnerHTML={{ __html: sanitizeDisplayHtml(pkg.overviewHtml) }}
                  />
                )}
                <div className="mt-5 pt-5 border-t border-slate-100 flex flex-wrap gap-6 text-sm text-[#64748B]">
                  <span className="inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#2B6CB0]" /> {pkg.days} Days / {pkg.nights} Nights
                  </span>
                  {pkg.operatorName && (
                    <Link href={`/operators/${pkg.operatorSlug}`} className="inline-flex items-center gap-2 text-[#12306B] font-medium hover:text-[#D81B60]">
                      <ShieldCheck className="w-4 h-4 text-[#16A34A]" /> {pkg.operatorName}
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {pkg.itinerary?.length > 0 && (
              <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-6 md:p-8">
                <h2 className="font-display text-xl font-bold text-[#12306B] mb-5">Day-Wise Itinerary</h2>
                <div className="space-y-5">
                  {pkg.itinerary.map((step) => (
                    <div key={step.day} className="flex gap-4">
                      <div className="w-14 h-9 rounded-[8px] bg-[#E8F1FB] text-[#12306B] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        Day {step.day}
                      </div>
                      <div>
                        <h3 className="font-display text-base font-semibold text-[#12306B]">{step.title}</h3>
                        <p className="mt-1 text-sm text-[#64748B] leading-relaxed">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(pkg.inclusions?.length > 0 || pkg.exclusions?.length > 0) && (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pkg.inclusions?.length > 0 && (
                  <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-6">
                    <h2 className="font-display text-lg font-bold text-[#12306B] mb-4">Inclusions</h2>
                    <ul className="space-y-2.5 text-sm">
                      {pkg.inclusions.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {pkg.exclusions?.length > 0 && (
                  <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-6">
                    <h2 className="font-display text-lg font-bold text-[#12306B] mb-4">Exclusions</h2>
                    <ul className="space-y-2.5 text-sm text-[#64748B]">
                      {pkg.exclusions.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <X className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.1)] p-6">
            <div className="pb-4 mb-5 border-b border-slate-100">
              <p className="text-xs text-[#64748B]">Starting from</p>
              <p className="font-display text-3xl font-bold text-[#12306B] tabular-nums">
                ৳{Math.round(pkg.priceFrom).toLocaleString('en-IN')}
              </p>
            </div>
            <h2 className="font-display text-base font-bold text-[#12306B] mb-4">Get a Quote</h2>
            <EnquiryForm
              compact
              defaultDestination={pkg.destinationName}
              defaultPackageTitle={pkg.title}
              defaultPackageSlug={pkg.slug}
              source="package-detail"
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
