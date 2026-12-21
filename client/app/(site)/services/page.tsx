import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Briefcase, GraduationCap, Landmark, Plane } from 'lucide-react';
import { EmptyState, SafeNextImage, SectionTitle } from '@/components/ui';
import { formatBDT, SERVICE_TYPE_LABELS } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { ServiceItem, ServiceType } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Services',
  description:
    'Domestic and international air tickets, Hajj and Umrah packages, tour packages, and travel support from Kathgolapi Tours and Travels in Dhaka.',
  path: '/services',
});

function ServiceTypeIcon({ type }: { type: ServiceType }) {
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

export default async function ServicesPage() {
  const res = await serverApiGet<{ items: ServiceItem[] }>('/api/public/services', 60);
  const services = (Array.isArray(res?.items) ? res.items : []).filter(
    (s) => s.type !== 'student-visa' && s.slug !== 'student-visa'
  );

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="What We Offer"
          title="Our Services"
          subtitle="Dedicated support for air tickets, Hajj, Umrah, student visas, and custom travel planning."
        />

        {services.length === 0 ? (
          <EmptyState
            title="No services published yet"
            description="We are updating our service list. Tell us what you need and our team will assist you directly."
            action={
              <Link
                href="/plan-trip"
                className="inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
              >
                Send an Enquiry
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <Link
                key={service._id}
                href={`/services/${service.slug}`}
                className="group card-surface overflow-hidden flex flex-col h-full"
              >
                <div className="aspect-[16/10] relative bg-[#E8F1FB]">
                  {service.coverImage?.url ? (
                    <SafeNextImage
                      src={service.coverImage.thumbUrl || service.coverImage.url}
                      alt={service.title}
                      className="w-full h-full"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#2B6CB0]">
                      <ServiceTypeIcon type={service.type} />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-[#12306B] text-white text-xs font-semibold px-3 py-1.5 rounded-[8px] shadow-sm">
                    <ServiceTypeIcon type={service.type} />
                    {SERVICE_TYPE_LABELS[service.type] || 'Service'}
                  </span>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <h2 className="font-display text-xl font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors">
                    {service.title}
                  </h2>
                  {service.summary && (
                    <p className="mt-2 text-sm text-[#64748B] line-clamp-3 flex-1 leading-relaxed">
                      {service.summary}
                    </p>
                  )}

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    {typeof service.priceFrom === 'number' && service.priceFrom > 0 ? (
                      <div>
                        <p className="text-[11px] text-[#64748B]">Starting from</p>
                        <p className="font-display text-lg font-bold text-[#12306B] tabular-nums">
                          {formatBDT(service.priceFrom)}
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-[#64748B]">Custom quote</span>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D81B60] whitespace-nowrap">
                      View Details
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
