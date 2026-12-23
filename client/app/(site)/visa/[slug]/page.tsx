import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, FileCheck2, FileText, Info } from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { SafeNextImage } from '@/components/ui';
import { assetUrl, SITE_URL, VISA_TYPE_LABELS } from '@/lib/api';
import { getDictionary, getVisaTypeLabel, pickLang, pickLangList, type Lang } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { serverApiGet, serverMetadataGet } from '@/lib/server-api';
import type { VisaService } from '@/lib/types';

export const revalidate = 60;

function getDisplayTitle(item: VisaService, lang: Lang): string {
  const dict = getDictionary(lang);
  if (item.visaType === 'student' && item.country === 'Any') {
    return dict.home.studentVisaConsultancy;
  }
  const country = pickLang(lang, item.country, item.countryBn);
  const typeLabel = getVisaTypeLabel(lang, item.visaType);
  return `${country} — ${typeLabel}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await serverMetadataGet<VisaService>(`/api/public/visa/${encodeURIComponent(slug)}`, 60);
  if (!item) return { title: 'Visa Service Not Found' };
  const title = getDisplayTitle(item, 'en');
  const description = item.summary || `${title} assistance by Kathgolapi Tours and Travels.`;
  return buildPageMetadata({
    title,
    description,
    path: `/visa/${item.slug}`,
    image: item.image?.url ? assetUrl(item.image.url) : undefined,
  });
}

export default async function VisaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [lang, item] = await Promise.all([
    getServerLang(),
    serverApiGet<VisaService>(`/api/public/visa/${encodeURIComponent(slug)}`, 60),
  ]);
  if (!item) notFound();

  const dict = getDictionary(lang);
  const title = getDisplayTitle(item, lang);
  const enTitle = getDisplayTitle(item, 'en');
  const processingTime = pickLang(lang, item.processingTime, item.processingTimeBn);
  const summary = pickLang(lang, item.summary, item.summaryBn);
  const requiredDocuments = pickLangList(lang, item.requiredDocuments, item.requiredDocumentsBn);
  const notes = pickLang(lang, item.notes, item.notesBn);
  const hasProcessing = Boolean(processingTime.trim());

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: enTitle,
        serviceType: VISA_TYPE_LABELS[item.visaType] || 'Visa Consultancy',
        description: item.summary || `${enTitle} assistance by Kathgolapi Tours and Travels.`,
        url: `${SITE_URL}/visa/${item.slug}`,
        ...(item.image?.url ? { image: [assetUrl(item.image.url)] } : {}),
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: { '@type': 'Country', name: 'Bangladesh' },
      },
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Visa Processing', path: '/visa' },
        { name: enTitle, path: `/visa/${item.slug}` },
      ]),
    ],
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/visa"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2B6CB0] hover:text-[#D81B60] mb-5"
        >
          <ArrowLeft className="w-4 h-4" /> {dict.home.allVisaServices}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 min-w-0 space-y-6">
            <div className="bg-white rounded-[16px] overflow-hidden shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
              {item.image?.url && (
                <div className="aspect-[16/9] relative bg-[#E8F1FB]">
                  <SafeNextImage
                    src={item.image.url}
                    alt={title}
                    className="w-full h-full"
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    priority
                    disableZoom
                  />
                </div>
              )}

              <div className="p-6 md:p-8 space-y-4">
                <span className="inline-flex items-center gap-1.5 bg-[#E8F1FB] text-[#12306B] text-xs font-semibold px-3 py-1.5 rounded-[8px]">
                  <FileCheck2 className="w-4 h-4" />
                  {getVisaTypeLabel(lang, item.visaType)}
                </span>

                <h1 className="font-display text-2xl md:text-3xl font-bold text-[#12306B]">
                  {title}
                </h1>

                {hasProcessing && (
                  <div className="flex flex-wrap gap-4 pt-2">
                    <div className="inline-flex items-center gap-2 bg-[#F5F8FC] border border-slate-200 rounded-[10px] px-3.5 py-2 text-sm">
                      <Clock className="w-4 h-4 text-[#2B6CB0]" />
                      <span className="text-[#64748B]">{dict.visa.processingTime}:</span>
                      <span className="font-semibold text-[#12306B]">{processingTime}</span>
                    </div>
                  </div>
                )}

                {summary && (
                  <p className="text-base sm:text-[15px] text-[#0F172A] leading-relaxed">
                    {summary}
                  </p>
                )}

                <div className="flex items-start gap-2.5 bg-[#E8F1FB] border border-[#2B6CB0]/20 text-[#12306B] rounded-[12px] p-4 text-xs sm:text-sm">
                  <Info className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                  <p>{dict.home.visaDisclaimer}</p>
                </div>
              </div>
            </div>

            {requiredDocuments.length > 0 && (
              <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
                <h2 className="font-display text-xl font-bold text-[#12306B] mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#2B6CB0]" />
                  {dict.visa.documentsTitle}
                </h2>
                <ul className="space-y-2.5 text-base sm:text-sm text-[#0F172A]">
                  {requiredDocuments.map((doc) => (
                    <li key={doc} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D81B60] mt-2 shrink-0" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {notes && (
              <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
                <h2 className="font-display text-lg font-bold text-[#12306B] mb-2">
                  {dict.visa.notesTitle}
                </h2>
                <p className="text-base sm:text-sm text-[#0F172A] leading-relaxed whitespace-pre-line">
                  {notes}
                </p>
              </section>
            )}
          </div>

          <aside
            id="enquiry-form"
            className="lg:col-span-4 min-w-0 lg:sticky lg:top-24 scroll-mt-24 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.1)] p-5 sm:p-6"
          >
            <h2 className="font-display text-lg font-bold text-[#12306B] mb-1">
              {dict.visa.enquireTitle}
            </h2>
            <p className="text-xs text-[#64748B] mb-4">
              {dict.visa.enquireSubtitle}
            </p>
            <EnquiryForm
              compact
              defaultServiceType="visa"
              defaultServiceTitle={enTitle}
              defaultServiceSlug={item.slug}
              defaultDetails={{
                destinationCountry: item.country === 'Any' ? '' : item.country,
                visaType: item.visaType,
              }}
              source={`visa-${item.slug}`}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
