import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Building2, Check, Headphones, ShieldCheck } from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { SITE_URL } from '@/lib/api';
import { getDictionary } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import type { HotelCategory, TravelScope } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Hotel Booking',
  description:
    'Send a domestic or international hotel stay enquiry with Kathgolapi Tours and Travels. Enquiry only — our team shares available hotel options.',
  path: '/hotel-booking',
});

export default async function HotelBookingPage({
  searchParams,
}: {
  searchParams: Promise<{
    scope?: string;
    destination?: string;
    checkIn?: string;
    checkOut?: string;
    rooms?: string;
    adults?: string;
    children?: string;
    category?: string;
  }>;
}) {
  const [sp, lang] = await Promise.all([searchParams, getServerLang()]);
  const dict = getDictionary(lang);
  const scope: TravelScope = sp.scope === 'international' ? 'international' : 'domestic';
  const parsedRooms = Number(sp.rooms);
  const rooms =
    Number.isFinite(parsedRooms) && parsedRooms >= 1
      ? Math.min(50, Math.round(parsedRooms))
      : 1;
  const parsedAdults = Number(sp.adults);
  const adults =
    Number.isFinite(parsedAdults) && parsedAdults >= 1
      ? Math.min(99, Math.round(parsedAdults))
      : 2;
  const parsedChildren = Number(sp.children);
  const children =
    Number.isFinite(parsedChildren) && parsedChildren >= 0
      ? Math.min(99, Math.round(parsedChildren))
      : 0;
  const hotelCategory: HotelCategory =
    sp.category === '3-star' || sp.category === '4-star' || sp.category === '5-star'
      ? sp.category
      : 'any';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: 'Hotel Booking',
        serviceType: 'Domestic and International Hotel Booking Assistance',
        description:
          'Domestic Bangladesh and international hotel booking enquiry service by Kathgolapi Tours and Travels.',
        url: `${SITE_URL}/hotel-booking`,
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: { '@type': 'Country', name: 'Bangladesh' },
      },
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Hotel Booking', path: '/hotel-booking' },
      ]),
    ],
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 bg-[#E8F1FB] text-[#12306B] text-xs font-semibold px-3 py-1.5 rounded-[8px] mb-3">
            <Building2 className="w-4 h-4 text-[#2B6CB0]" />
            {dict.hotel.eyebrow}
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#12306B]">
            {dict.hotel.pageTitle}
          </h1>
          <p className="mt-3 text-base sm:text-sm text-[#64748B] leading-relaxed">
            {dict.hotel.pageSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
            <h2 className="font-display text-xl font-bold text-[#12306B] mb-1">
              {dict.hotel.formTitle}
            </h2>
            <p className="text-xs text-[#64748B] mb-5">
              {dict.hotel.formSubtitle}
            </p>
            <EnquiryForm
              defaultServiceType="hotel"
              defaultServiceTitle="Hotel Booking"
              defaultDetails={{
                scope,
                destination: sp.destination?.trim() || undefined,
                checkIn: sp.checkIn?.trim() || undefined,
                checkOut: sp.checkOut?.trim() || undefined,
                rooms,
                adults,
                children,
                hotelCategory,
              }}
              source="hotel-booking-page"
            />
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#12306B]">
                {dict.hotel.howItWorksTitle}
              </h2>
              <ul className="space-y-3 text-sm text-[#0F172A]">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                  <span>{dict.hotel.step1}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                  <span>{dict.hotel.step2}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                  <span>{dict.hotel.step3}</span>
                </li>
              </ul>
              <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs text-[#64748B]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#2B6CB0] shrink-0" />
                  <span>{dict.hotel.trustLine1}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-[#2B6CB0] shrink-0" />
                  <span>{dict.hotel.trustLine2}</span>
                </div>
              </div>
            </div>

            <div className="bg-[#12306B] text-white rounded-[16px] p-5 sm:p-6 space-y-3">
              <h3 className="font-display text-base font-bold">{dict.hotel.crossTitle}</h3>
              <p className="text-xs text-slate-200 leading-relaxed">
                {dict.hotel.crossDesc}
              </p>
              <Link
                href="/air-ticket"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FBF3E0] hover:text-white"
              >
                {dict.hotel.crossCta}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
