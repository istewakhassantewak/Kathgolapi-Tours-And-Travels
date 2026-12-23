import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  FileText,
  GraduationCap,
  Landmark,
  Plane,
} from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { SafeNextImage } from '@/components/ui';
import { assetUrl, sanitizeDisplayHtml, SERVICE_TYPE_LABELS, SITE_URL } from '@/lib/api';
import { getDictionary, getScopeLabel, getServiceTypeLabel, pickLang, pickLangList } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { serverApiGet, serverMetadataGet } from '@/lib/server-api';
import type { ServiceItem, ServiceType } from '@/lib/types';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await serverMetadataGet<ServiceItem>(`/api/public/services/${encodeURIComponent(slug)}`, 60);
  if (!service) return { title: 'Service Not Found' };
  const description =
    service.summary || `${SERVICE_TYPE_LABELS[service.type] || 'Service'} by Kathgolapi Tours and Travels.`;
  return buildPageMetadata({
    title: service.title,
    description,
    path: `/services/${service.slug}`,
    image: service.coverImage?.url ? assetUrl(service.coverImage.url) : undefined,
  });
}

function TypeBadgeIcon({ type }: { type: ServiceType }) {
  switch (type) {
    case 'air-ticket':
      return <Plane className="w-4 h-4" />;
    case 'hajj':
    case 'umrah':
      return <Landmark className="w-4 h-4" />;
    case 'student-visa':
      return <GraduationCap className="w-4 h-4" />;
    default:
      return <Briefcase className="w-4 h-4" />;
  }
}

export default async function ServiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    from?: string;
    to?: string;
    date?: string;
    passengers?: string;
  }>;
}) {
  const { slug } = await params;
  if (slug.toLowerCase() === 'student-visa') {
    redirect('/visa/student-visa-consultancy');
  }
  const [lang, sp, service] = await Promise.all([
    getServerLang(),
    searchParams,
    serverApiGet<ServiceItem>(`/api/public/services/${encodeURIComponent(slug)}`, 60),
  ]);
  if (!service) notFound();
  if (service.type === 'student-visa') {
    redirect('/visa/student-visa-consultancy');
  }

  const dict = getDictionary(lang);
  const title = pickLang(lang, service.title, service.titleBn);
  const summary = pickLang(lang, service.summary, service.summaryBn);
  const contentHtml = pickLang(lang, service.contentHtml, service.contentHtmlBn);
  const features = pickLangList(lang, service.features, service.featuresBn);
  const requiredDocuments = pickLangList(lang, service.requiredDocuments, service.requiredDocumentsBn);

  const parsedPassengers = Number(sp.passengers);
  const adults =
    Number.isFinite(parsedPassengers) && parsedPassengers >= 1
      ? Math.min(99, Math.round(parsedPassengers))
      : undefined;

  const isAirTicket = service.type === 'air-ticket';
  const popularRoutes = isAirTicket ? service.popularRoutes || [] : [];
  const airlines = isAirTicket ? service.airlines || [] : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: service.title,
        serviceType: SERVICE_TYPE_LABELS[service.type] || 'Travel Service',
        description:
          service.summary ||
          `${SERVICE_TYPE_LABELS[service.type] || 'Service'} by Kathgolapi Tours and Travels.`,
        url: `${SITE_URL}/services/${service.slug}`,
        ...(service.coverImage?.url ? { image: [assetUrl(service.coverImage.url)] } : {}),
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: { '@type': 'Country', name: 'Bangladesh' },
      },
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Services', path: '/services' },
        { name: service.title, path: `/services/${service.slug}` },
      ]),
    ],
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2B6CB0] hover:text-[#D81B60] mb-5"
        >
          <ArrowLeft className="w-4 h-4" /> {dict.home.allServices}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 min-w-0 space-y-8">
            <div className="bg-white rounded-[16px] overflow-hidden shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
              {service.coverImage?.url && (
                <div className="aspect-[16/9] relative bg-[#E8F1FB]">
                  <SafeNextImage
                    src={service.coverImage.url}
                    alt={title}
                    className="w-full h-full"
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    priority
                    disableZoom
                  />
                </div>
              )}

              <div className="p-6 md:p-8">
                <span className="inline-flex items-center gap-1.5 bg-[#E8F1FB] text-[#12306B] text-xs font-semibold px-3 py-1.5 rounded-[8px] mb-3">
                  <TypeBadgeIcon type={service.type} />
                  {getServiceTypeLabel(lang, service.type)}
                </span>

                <h1 className="font-display text-2xl md:text-3xl font-bold text-[#12306B]">
                  {title}
                </h1>

                {summary && (
                  <p className="mt-4 text-base sm:text-[15px] text-[#0F172A] leading-relaxed">
                    {summary}
                  </p>
                )}

                {contentHtml && (
                  <div
                    className="mt-5 rich-content text-base sm:text-sm text-[#0F172A]"
                    dangerouslySetInnerHTML={{ __html: sanitizeDisplayHtml(contentHtml) }}
                  />
                )}
              </div>
            </div>

            {features.length > 0 && (
              <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
                <h2 className="font-display text-xl font-bold text-[#12306B] mb-4">
                  {dict.services.featuresTitle}
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-base sm:text-sm text-[#0F172A]">
                  {features.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#16A34A] mt-1 sm:mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {requiredDocuments.length > 0 && (
              <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
                <h2 className="font-display text-xl font-bold text-[#12306B] mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#2B6CB0]" />
                  {dict.services.documentsTitle}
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

            {isAirTicket && popularRoutes.length > 0 && (
              <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
                <div className="mb-5">
                  <h2 className="font-display text-xl font-bold text-[#12306B]">{dict.airTicket.popularRoutesTitle}</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    {dict.home.routesSubtitle}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {popularRoutes.map((route) => {
                    const params = new URLSearchParams();
                    params.set('from', route.from);
                    params.set('to', route.to);
                    if (sp.date) params.set('date', sp.date);
                    if (adults) params.set('passengers', String(adults));
                    return (
                      <Link
                        key={route._id}
                        href={`/services/${service.slug}?${params.toString()}#enquiry-form`}
                        className="group border border-slate-200 hover:border-[#2B6CB0] hover:bg-[#F5F8FC] rounded-[12px] p-4 flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-[#12306B] flex items-center gap-1.5 flex-wrap">
                            <span>{pickLang(lang, route.from, route.fromBn)}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#D81B60] shrink-0" />
                            <span>{pickLang(lang, route.to, route.toBn)}</span>
                          </p>
                          <p className="mt-1 text-xs text-[#64748B]">
                            {getScopeLabel(lang, route.scope)}
                          </p>
                        </div>
                        <Plane className="w-4 h-4 text-[#2B6CB0] group-hover:text-[#D81B60] shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {isAirTicket && airlines.length > 0 && (
              <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
                <h2 className="font-display text-xl font-bold text-[#12306B] mb-5">
                  {dict.form.preferredAirline}
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {airlines.map((airline) => (
                    <span
                      key={airline._id}
                      className="inline-flex items-center px-3.5 py-2 border border-slate-200 bg-[#F5F8FC] rounded-[10px] text-sm font-medium text-[#12306B]"
                    >
                      {airline.name}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside
            id="enquiry-form"
            className="lg:col-span-4 min-w-0 lg:sticky lg:top-24 scroll-mt-24 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.1)] p-5 sm:p-6"
          >
            <h2 className="font-display text-lg font-bold text-[#12306B] mb-1">
              {isAirTicket ? dict.home.flightCardBtn : dict.common.sendEnquiry}
            </h2>
            <p className="text-xs text-[#64748B] mb-4">
              {isAirTicket
                ? dict.form.airTicketEnquiryNote
                : dict.services.enquireSubtitle}
            </p>
            {isAirTicket && (
              <Link
                href="/air-ticket"
                className="mb-4 w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#E8F1FB] hover:bg-[#DCE9F8] text-[#12306B] text-xs font-semibold rounded-[10px] transition-colors"
              >
                {dict.airTicket.pageTitle}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
            <EnquiryForm
              compact
              defaultServiceType={service.type}
              defaultServiceTitle={title}
              defaultServiceSlug={service.slug}
              defaultDetails={{
                from: sp.from?.trim() || undefined,
                to: sp.to?.trim() || undefined,
                departureDate: sp.date?.trim() || undefined,
                adults,
              }}
              airlines={airlines}
              source={`service-${service.slug}`}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
