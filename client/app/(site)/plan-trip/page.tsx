import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { SectionTitle } from '@/components/ui';
import { apiGet, DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS } from '@/lib/api';
import type { SiteSettings, TourPackage } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Plan My Trip',
  description: 'Request a custom tour quote from Kathgolapi Tours and Travels.',
};

export default async function PlanTripPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string; destination?: string }>;
}) {
  const sp = await searchParams;
  const packageSlug = sp.package?.trim() || '';
  const destinationParam = sp.destination?.trim() || '';

  const [settingsRes, pkg] = await Promise.all([
    apiGet<SiteSettings>('/api/public/settings', 60),
    packageSlug ? apiGet<TourPackage>(`/api/public/packages/${encodeURIComponent(packageSlug)}`, 60) : Promise.resolve(null),
  ]);

  const settings = settingsRes || EMPTY_SETTINGS;
  const address = settings.contactAddress || DEFAULT_OFFICE_ADDRESS;
  const defaultDestination = destinationParam || pkg?.destinationName || '';
  const defaultPackageTitle = pkg?.title || '';

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Custom Quote"
          title="Plan My Trip"
          subtitle="Share your travel dates, destination, and preferences. Our team will reply with a tailored plan."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 bg-white rounded-[16px] p-6 md:p-8 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
            <EnquiryForm
              defaultDestination={defaultDestination}
              defaultPackageTitle={defaultPackageTitle}
              defaultPackageSlug={pkg?.slug || packageSlug}
              source="plan-trip"
            />
          </div>

          <aside className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)] space-y-5">
            <h2 className="font-display text-lg font-bold text-[#12306B]">Reach Our Office</h2>
            <div className="space-y-4 text-sm text-[#0F172A]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D81B60] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#12306B] mb-0.5">Office Address</p>
                  <p className="text-[#64748B] leading-relaxed">{address}</p>
                </div>
              </div>
              {settings.contactPhone && (
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#12306B] mb-0.5">Phone</p>
                    <a href={`tel:${settings.contactPhone}`} className="text-[#64748B] hover:text-[#12306B]">
                      {settings.contactPhone}
                    </a>
                  </div>
                </div>
              )}
              {settings.contactEmail && (
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#12306B] mb-0.5">Email</p>
                    <a href={`mailto:${settings.contactEmail}`} className="text-[#64748B] hover:text-[#12306B]">
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>
              )}
              {settings.officeHours && (
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#2B6CB0] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#12306B] mb-0.5">Office Hours</p>
                    <p className="text-[#64748B]">{settings.officeHours}</p>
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
