import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { SectionTitle } from '@/components/ui';
import { DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { SiteSettings } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'About Us',
  description:
    'Learn about Kathgolapi Tours and Travels in Bashundhara R/A, Dhaka — offering air ticketing, student visa consultancy, tour packages, and Hajj & Umrah packages.',
  path: '/about',
});

export default async function AboutPage() {
  const settings = (await serverApiGet<SiteSettings>('/api/public/settings', 60)) || EMPTY_SETTINGS;
  const address = settings.contactAddress || DEFAULT_OFFICE_ADDRESS;

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="About"
          title={settings.brandName || 'Kathgolapi Tours and Travels'}
          subtitle="Clear details, thoughtful itineraries, and dependable support for every journey."
        />

        <div className="bg-white rounded-[16px] p-5 sm:p-6 md:p-10 shadow-[0_4px_20px_rgba(18,48,107,0.08)] space-y-6">
          {settings.aboutText ? (
            <div className="text-base sm:text-[15px] text-[#0F172A] leading-relaxed whitespace-pre-line">
              {settings.aboutText}
            </div>
          ) : (
            <p className="text-base sm:text-sm text-[#64748B] leading-relaxed">
              We help travelers plan smooth, honest trips across Bangladesh and abroad. Visit our Dhaka office or send us a message to start planning your next journey.
            </p>
          )}

          <div className="pt-6 border-t border-slate-100 flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#D81B60] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold text-[#12306B]">Our Office</h2>
              <p className="mt-1 text-base sm:text-sm text-[#64748B] leading-relaxed">{address}</p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/packages"
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px] transition-colors"
            >
              Browse Packages
            </Link>
            <Link
              href="/contact"
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 border border-[#12306B]/20 text-[#12306B] hover:border-[#D81B60] hover:text-[#D81B60] text-sm font-semibold rounded-[10px] transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
