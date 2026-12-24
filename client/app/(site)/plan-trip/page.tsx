import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { SectionTitle } from '@/components/ui';
import { DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS, getPackageDestinationLabel } from '@/lib/api';
import { getDictionary, pickLang } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { Airline, LeadServiceType, SiteSettings, TourPackage } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Plan My Trip',
  description:
    'Send an enquiry for tour packages, air tickets, Umrah, or visa consultancy from Kathgolapi Tours and Travels in Dhaka.',
  path: '/plan-trip',
});

const ALLOWED_SERVICE_TYPES: LeadServiceType[] = [
  'tour',
  'air-ticket',
  'hajj',
  'umrah',
  'visa',
  'student-visa',
  'other',
];

export default async function PlanTripPage({
  searchParams,
}: {
  searchParams: Promise<{
    package?: string;
    destination?: string;
    serviceType?: string;
    service?: string;
    from?: string;
    to?: string;
    date?: string;
    passengers?: string;
  }>;
}) {
  const sp = await searchParams;
  const packageSlug = sp.package?.trim() || '';
  const destinationParam = sp.destination?.trim() || '';
  const requestedType = sp.serviceType?.trim() as LeadServiceType | undefined;
  const defaultServiceType: LeadServiceType =
    requestedType && ALLOWED_SERVICE_TYPES.includes(requestedType)
      ? requestedType
      : 'tour';

  const [lang, settingsRes, pkg, airlinesRes] = await Promise.all([
    getServerLang(),
    serverApiGet<SiteSettings>('/api/public/settings', 60),
    packageSlug ? serverApiGet<TourPackage>(`/api/public/packages/${encodeURIComponent(packageSlug)}`, 60) : Promise.resolve(null),
    defaultServiceType === 'air-ticket'
      ? serverApiGet<{ items: Airline[] }>('/api/public/airlines', 60)
      : Promise.resolve(null),
  ]);

  const dict = getDictionary(lang);
  const airlines = Array.isArray(airlinesRes?.items) ? airlinesRes.items : [];
  const settings = settingsRes || EMPTY_SETTINGS;
  const address = pickLang(lang, settings.contactAddress || DEFAULT_OFFICE_ADDRESS, settings.contactAddressBn);
  const officeHours = pickLang(lang, settings.officeHours, settings.officeHoursBn);
  const defaultDestination =
    destinationParam || (pkg ? getPackageDestinationLabel(pkg, 'en') : '');
  const defaultPackageTitle = pkg ? pickLang(lang, pkg.title, pkg.titleBn) : '';
  const pkgServiceType: LeadServiceType =
    pkg?.packageType === 'hajj' || pkg?.packageType === 'umrah'
      ? pkg.packageType
      : defaultServiceType;

  const parsedPassengers = Number(sp.passengers);
  const adults =
    Number.isFinite(parsedPassengers) && parsedPassengers >= 1
      ? Math.min(99, Math.round(parsedPassengers))
      : undefined;

  const wa1 = settings.whatsappNumber ? settings.whatsappNumber.replace(/[^\d]/g, '') : '';
  const wa2 = settings.whatsappNumber2 ? settings.whatsappNumber2.replace(/[^\d]/g, '') : '';

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow={dict.planTrip.eyebrow}
          title={dict.planTrip.pageTitle}
          subtitle={dict.planTrip.pageSubtitle}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 bg-white rounded-[16px] p-6 md:p-8 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
            <EnquiryForm
              defaultDestination={defaultDestination}
              defaultPackageTitle={defaultPackageTitle}
              defaultPackageSlug={pkg?.slug || packageSlug}
              defaultServiceType={pkgServiceType}
              defaultServiceSlug={sp.service?.trim() || ''}
              defaultDetails={{
                from: sp.from?.trim() || undefined,
                to: sp.to?.trim() || undefined,
                departureDate: sp.date?.trim() || undefined,
                adults,
              }}
              airlines={airlines}
              availableTravelerTypes={pkg?.travelerTypes}
              source="plan-trip"
            />
          </div>

          <aside className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)] space-y-5">
            <h2 className="font-display text-lg font-bold text-[#12306B]">
              {dict.planTrip.officeHelpTitle}
            </h2>
            <div className="space-y-4 text-sm text-[#0F172A]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D81B60] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#12306B] mb-0.5">
                    {dict.contact.addressLabel}
                  </p>
                  <p className="text-[#64748B] leading-relaxed">{address}</p>
                </div>
              </div>
              {(settings.contactPhone || settings.contactPhone2) && (
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#12306B] mb-0.5">
                      {dict.contact.phoneLabel}
                    </p>
                    {settings.contactPhone && (
                      <a href={`tel:${settings.contactPhone}`} className="block text-[#64748B] hover:text-[#12306B]">
                        {settings.contactPhone}
                      </a>
                    )}
                    {settings.contactPhone2 && (
                      <a href={`tel:${settings.contactPhone2}`} className="block text-[#64748B] hover:text-[#12306B]">
                        {settings.contactPhone2}
                      </a>
                    )}
                  </div>
                </div>
              )}
              {(wa1 || wa2) && (
                <div className="flex items-start gap-3">
                  <MessageCircle className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#12306B] mb-0.5">
                      {dict.contact.whatsAppLabel}
                    </p>
                    {wa1 && (
                      <a
                        href={`https://wa.me/${wa1}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[#64748B] hover:text-[#16A34A]"
                      >
                        {settings.whatsappNumber}
                      </a>
                    )}
                    {wa2 && (
                      <a
                        href={`https://wa.me/${wa2}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[#64748B] hover:text-[#16A34A]"
                      >
                        {settings.whatsappNumber2}
                      </a>
                    )}
                  </div>
                </div>
              )}
              {settings.contactEmail && (
                <div className="flex items-start gap-3 min-w-0">
                  <Mail className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#12306B] mb-0.5">
                      {dict.contact.emailLabel}
                    </p>
                    <a href={`mailto:${settings.contactEmail}`} className="text-[#64748B] hover:text-[#12306B] break-all">
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>
              )}
              {officeHours && (
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#12306B] mb-0.5">
                      {dict.contact.hoursLabel}
                    </p>
                    <p className="text-[#64748B]">{officeHours}</p>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
