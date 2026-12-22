import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, Headphones, Plane, ShieldCheck } from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { SafeNextImage } from '@/components/ui';
import { SITE_URL } from '@/lib/api';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { Airline, PopularRoute, TravelScope } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Air Ticketing',
  description:
    'Request domestic Bangladesh and international air tickets with Kathgolapi Tours and Travels. Enquiry only — our desk confirms live seats and options.',
  path: '/air-ticket',
});

export default async function AirTicketPage({
  searchParams,
}: {
  searchParams: Promise<{
    scope?: string;
    tripType?: string;
    from?: string;
    to?: string;
    date?: string;
    returnDate?: string;
    adults?: string;
    children?: string;
    infants?: string;
    passengers?: string;
    cabinClass?: string;
  }>;
}) {
  const sp = await searchParams;
  const [airlinesRes, routesRes] = await Promise.all([
    serverApiGet<{ items: Airline[] }>('/api/public/airlines', 60),
    serverApiGet<{ items: PopularRoute[] }>('/api/public/popular-routes', 60),
  ]);

  const airlines = airlinesRes?.items || [];
  const popularRoutes = routesRes?.items || [];

  const scope: TravelScope = sp.scope === 'domestic' ? 'domestic' : 'international';
  const tripType = sp.tripType === 'round-trip' ? 'round-trip' : 'one-way';
  const parsedAdults = Number(sp.adults || sp.passengers);
  const adults =
    Number.isFinite(parsedAdults) && parsedAdults >= 1
      ? Math.min(99, Math.round(parsedAdults))
      : 1;
  const parsedChildren = Number(sp.children);
  const children =
    Number.isFinite(parsedChildren) && parsedChildren >= 0
      ? Math.min(99, Math.round(parsedChildren))
      : 0;
  const parsedInfants = Number(sp.infants);
  const infants =
    Number.isFinite(parsedInfants) && parsedInfants >= 0
      ? Math.min(adults, Math.round(parsedInfants))
      : 0;
  const cabinClass =
    sp.cabinClass === 'premium-economy' ||
    sp.cabinClass === 'business' ||
    sp.cabinClass === 'first'
      ? sp.cabinClass
      : 'economy';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: 'Air Ticketing',
        serviceType: 'Domestic and International Air Ticketing',
        description:
          'Domestic Bangladesh and international flight ticket enquiry service by Kathgolapi Tours and Travels.',
        url: `${SITE_URL}/air-ticket`,
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: { '@type': 'Country', name: 'Bangladesh' },
      },
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Air Ticket', path: '/air-ticket' },
      ]),
    ],
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 bg-[#E8F1FB] text-[#12306B] text-xs font-semibold px-3 py-1.5 rounded-[8px] mb-3">
            <Plane className="w-4 h-4 text-[#2B6CB0]" />
            Domestic & International Flights
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#12306B]">
            Air Ticket Enquiry
          </h1>
          <p className="mt-3 text-base sm:text-sm text-[#64748B] leading-relaxed">
            Choose Domestic or International, enter your flight plan, and share your contact details.
            This is an enquiry only — our team will call or message you with available options.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
            <h2 className="font-display text-xl font-bold text-[#12306B] mb-1">
              Flight Request Form
            </h2>
            <p className="text-xs text-[#64748B] mb-5">
              Domestic routes cover all 8 Bangladesh airports. International routes let you search major airports worldwide.
            </p>
            <EnquiryForm
              defaultServiceType="air-ticket"
              defaultServiceTitle="Air Ticketing"
              defaultDetails={{
                scope,
                tripType,
                from: sp.from?.trim() || undefined,
                to: sp.to?.trim() || undefined,
                departureDate: sp.date?.trim() || undefined,
                returnDate: sp.returnDate?.trim() || undefined,
                adults,
                children,
                infants,
                cabinClass,
              }}
              airlines={airlines}
              source="air-ticket-page"
            />
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#12306B]">How It Works</h2>
              <ul className="space-y-3 text-sm text-[#0F172A]">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                  <span>Pick Domestic or International and select your airports and dates.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                  <span>Send your request in less than a minute — no online payment required.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                  <span>Our travel desk replies with seat availability and airline options.</span>
                </li>
              </ul>
              <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs text-[#64748B]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#2B6CB0] shrink-0" />
                  <span>Reliable booking support from our Dhaka desk.</span>
                </div>
                <div className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-[#2B6CB0] shrink-0" />
                  <span>Need help with dates or transit? Reach out any time.</span>
                </div>
              </div>
            </div>

            <div className="bg-[#12306B] text-white rounded-[16px] p-5 sm:p-6 space-y-3">
              <h3 className="font-display text-base font-bold">Also need a hotel stay?</h3>
              <p className="text-xs text-slate-200 leading-relaxed">
                Send a quick domestic or international hotel enquiry alongside your flight.
              </p>
              <Link
                href="/hotel-booking"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FBF3E0] hover:text-white"
              >
                Go to Hotel Booking
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>
        </div>

        {popularRoutes.length > 0 && (
          <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
            <div className="mb-5">
              <h2 className="font-display text-xl font-bold text-[#12306B]">Popular Routes</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Select a route to jump straight to the enquiry form.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {popularRoutes.map((route) => {
                const params = new URLSearchParams();
                params.set('scope', route.scope === 'domestic' ? 'domestic' : 'international');
                params.set('from', route.from);
                params.set('to', route.to);
                return (
                  <Link
                    key={route._id}
                    href={`/air-ticket?${params.toString()}`}
                    className="group border border-slate-200 hover:border-[#2B6CB0] hover:bg-[#F5F8FC] rounded-[12px] p-4 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#12306B] flex items-center gap-1.5 flex-wrap">
                        <span>{route.from}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#D81B60] shrink-0" />
                        <span>{route.to}</span>
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {route.scope === 'domestic' ? 'Domestic' : 'International'}
                      </p>
                    </div>
                    <Plane className="w-4 h-4 text-[#2B6CB0] group-hover:text-[#D81B60] shrink-0" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {airlines.length > 0 && (
          <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 sm:p-6 md:p-8">
            <h2 className="font-display text-xl font-bold text-[#12306B] mb-5">
              Airlines We Assist With
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
              {airlines.map((airline) => (
                <div
                  key={airline._id}
                  className="border border-slate-200 bg-[#F5F8FC] rounded-[12px] p-3.5 flex flex-col items-center justify-center text-center gap-2 min-h-[82px]"
                >
                  {airline.logo?.url && (
                    <SafeNextImage
                      src={airline.logo.thumbUrl || airline.logo.url}
                      alt={airline.name}
                      className="w-12 h-10 bg-transparent"
                      imgClassName="object-contain"
                      sizes="64px"
                      disableZoom
                    />
                  )}
                  <span className="text-xs font-semibold text-[#12306B]">{airline.name}</span>
                  <span className="text-[10px] text-[#64748B] capitalize">
                    {airline.scope === 'both' || !airline.scope
                      ? 'Domestic & Intl'
                      : airline.scope}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
