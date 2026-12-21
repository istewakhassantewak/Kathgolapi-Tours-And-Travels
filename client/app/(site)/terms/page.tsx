import type { Metadata } from 'next';
import { SectionTitle } from '@/components/ui';
import { DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { SiteSettings } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms & Conditions',
  description:
    'Booking and service terms and conditions for Kathgolapi Tours and Travels in Dhaka, Bangladesh.',
  path: '/terms',
});

export default async function TermsPage() {
  const settings = (await serverApiGet<SiteSettings>('/api/public/settings', 60)) || EMPTY_SETTINGS;
  const address = settings.contactAddress || DEFAULT_OFFICE_ADDRESS;

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Policies"
          title="Terms & Conditions"
          subtitle="Please review our booking and service terms before confirming a trip."
        />

        <div className="bg-white rounded-[16px] p-5 sm:p-6 md:p-10 shadow-[0_4px_20px_rgba(18,48,107,0.08)] space-y-6">
          {settings.termsText ? (
            <div className="text-base sm:text-[15px] text-[#0F172A] leading-relaxed whitespace-pre-line">
              {settings.termsText}
            </div>
          ) : (
            <p className="text-base sm:text-sm text-[#64748B] leading-relaxed">
              Our full booking terms are being updated right now. Please contact our office if you have any questions before confirming a trip.
            </p>
          )}

          <div className="pt-6 border-t border-slate-100 text-xs text-[#64748B]">
            {settings.brandName || 'Kathgolapi Tours and Travels'} · {address}
          </div>
        </div>
      </div>
    </div>
  );
}
