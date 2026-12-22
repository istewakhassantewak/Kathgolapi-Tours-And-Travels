'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Calendar,
  ChevronDown,
  Clock,
  Headphones,
  MapPin,
  Plane,
  Search,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { PackageCard } from '@/components/PackageCard';
import { AnimatedNumber, CategoryIcon, EmptyState, SafeNextImage, SectionTitle } from '@/components/ui';
import { SERVICE_TYPE_LABELS, VISA_TYPE_LABELS } from '@/lib/api';
import type { HomePayload, TravelScope } from '@/lib/types';

export function HomeClient({ data }: { data: HomePayload }) {
  const router = useRouter();
  const [heroTab, setHeroTab] = useState<'packages' | 'air-ticket' | 'hotel'>('packages');
  const [searchDestination, setSearchDestination] = useState('');
  const [searchDuration, setSearchDuration] = useState('');
  const [airFrom, setAirFrom] = useState('');
  const [airTo, setAirTo] = useState('');
  const [airDate, setAirDate] = useState('');
  const [airPassengers, setAirPassengers] = useState(1);
  const [hotelDest, setHotelDest] = useState('');
  const [hotelCheckIn, setHotelCheckIn] = useState('');
  const [hotelCheckOut, setHotelCheckOut] = useState('');
  const [hotelRooms, setHotelRooms] = useState(1);
  const [pkgTab, setPkgTab] = useState<TravelScope>('domestic');
  const [destTab, setDestTab] = useState<TravelScope>('domestic');
  const [activeMonth, setActiveMonth] = useState(data.monthlyGuides[0]?.month || '');
  const [openFaqId, setOpenFaqId] = useState(data.faqs[0]?._id || '');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchDestination.trim()) params.set('q', searchDestination.trim());
    if (searchDuration) params.set('duration', searchDuration);
    router.push(`/packages${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleAirTicketRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (airFrom.trim()) params.set('from', airFrom.trim());
    if (airTo.trim()) params.set('to', airTo.trim());
    if (airDate) params.set('date', airDate);
    if (airPassengers >= 1) params.set('adults', String(airPassengers));
    const qs = params.toString();
    router.push(`/air-ticket${qs ? `?${qs}` : ''}`);
  };

  const handleHotelRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (hotelDest.trim()) params.set('destination', hotelDest.trim());
    if (hotelCheckIn) params.set('checkIn', hotelCheckIn);
    if (hotelCheckOut) params.set('checkOut', hotelCheckOut);
    if (hotelRooms >= 1) params.set('rooms', String(hotelRooms));
    const qs = params.toString();
    router.push(`/hotel-booking${qs ? `?${qs}` : ''}`);
  };

  const tabPackages =
    pkgTab === 'domestic' ? data.domesticPackages : data.internationalPackages;
  const tabDestinations =
    destTab === 'domestic' ? data.domesticDestinations : data.internationalDestinations;
  const selectedGuide = data.monthlyGuides.find((g) => g.month === activeMonth);

  const trustItems = [
    { icon: ShieldCheck, title: 'Trusted Operators', desc: 'Every partner is checked before we list them.' },
    { icon: BadgeCheck, title: 'Clear Details', desc: 'See what is included before you book.' },
    { icon: Clock, title: 'Fast Replies', desc: 'Custom trip plans built for your dates.' },
    { icon: Headphones, title: 'Full Support', desc: 'Real help from planning until you return.' },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative bg-[#0C2250] pb-10 sm:pb-14">
        <div className="relative min-h-[400px] sm:min-h-[460px] md:min-h-[520px] lg:min-h-[560px] w-full overflow-hidden flex items-center">
          {data.settings.heroImage?.url ? (
            <div className="absolute inset-0 w-full h-full overflow-hidden" aria-hidden="true">
              <SafeNextImage
                src={data.settings.heroImage.url}
                alt={data.settings.heroTitle || data.settings.brandName}
                className="w-full h-full"
                imgClassName="object-cover object-center"
                sizes="100vw"
                priority
                disableZoom
              />
            </div>
          ) : (
            <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#0C2250] via-[#12306B] to-[#2B6CB0]" />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0C2250]/90 via-[#12306B]/68 to-[#0C2250]/35 sm:via-[#12306B]/60 sm:to-[#0C2250]/25"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/75 via-transparent to-[#0C2250]/25"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-12 pb-24 sm:pt-16 sm:pb-28 lg:py-20 lg:pb-28">
            <div className="max-w-2xl">
              <p className="inline-block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#FBF3E0] mb-3 drop-shadow-[0_1px_6px_rgba(12,34,80,0.5)]">
                {data.settings.brandName || 'Kathgolapi Tours and Travels'}
              </p>
              <h1 className="font-display text-[28px] min-[400px]:text-[32px] sm:text-[42px] lg:text-[50px] font-bold leading-[1.12] tracking-tight text-white drop-shadow-[0_2px_14px_rgba(12,34,80,0.45)] text-balance">
                {data.settings.heroTitle || 'Plan Your Next Journey With Confidence'}
              </h1>
              {data.settings.heroSubtitle && (
                <p className="mt-4 text-sm sm:text-base md:text-lg text-slate-100 leading-relaxed max-w-xl drop-shadow-[0_1px_8px_rgba(12,34,80,0.4)]">
                  {data.settings.heroSubtitle}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Floating Search / Air Ticket Quick Request Box */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 sm:-mt-16 relative z-10">
          <div className="bg-white rounded-[16px] shadow-[0_12px_36px_rgba(18,48,107,0.2)] overflow-hidden">
            <div className="flex border-b border-slate-100 px-2.5 sm:px-3 pt-2.5 gap-1.5 overflow-x-auto" role="tablist" aria-label="Search options">
              <button
                type="button"
                role="tab"
                aria-selected={heroTab === 'packages'}
                onClick={() => setHeroTab('packages')}
                className={`min-h-[42px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-t-[10px] border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  heroTab === 'packages'
                    ? 'border-[#D81B60] text-[#12306B] bg-[#F5F8FC]/60'
                    : 'border-transparent text-[#64748B] hover:text-[#12306B]'
                }`}
              >
                <Search className="w-4 h-4 shrink-0" />
                Tour Packages
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={heroTab === 'air-ticket'}
                onClick={() => setHeroTab('air-ticket')}
                className={`min-h-[42px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-t-[10px] border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  heroTab === 'air-ticket'
                    ? 'border-[#D81B60] text-[#12306B] bg-[#F5F8FC]/60'
                    : 'border-transparent text-[#64748B] hover:text-[#12306B]'
                }`}
              >
                <Plane className="w-4 h-4 shrink-0" />
                Air Ticket
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={heroTab === 'hotel'}
                onClick={() => setHeroTab('hotel')}
                className={`min-h-[42px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-t-[10px] border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  heroTab === 'hotel'
                    ? 'border-[#D81B60] text-[#12306B] bg-[#F5F8FC]/60'
                    : 'border-transparent text-[#64748B] hover:text-[#12306B]'
                }`}
              >
                <Building2 className="w-4 h-4 shrink-0" />
                Hotel Booking
              </button>
            </div>

            {heroTab === 'packages' ? (
              <form
                onSubmit={handleSearch}
                className="p-3 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
              >
                <div className="md:col-span-6 min-w-0">
                  <label htmlFor="home-search-dest" className="block text-xs font-semibold text-[#64748B] px-3 mb-0.5">
                    Destination
                  </label>
                  <div className="flex items-center px-3 min-h-[44px]">
                    <MapPin className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                    <input
                      id="home-search-dest"
                      type="text"
                      value={searchDestination}
                      onChange={(e) => setSearchDestination(e.target.value)}
                      placeholder="Search destination or package"
                      className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="md:col-span-4 min-w-0 border-t border-slate-100 pt-2 md:border-t-0 md:pt-0 md:border-l md:border-slate-200 md:pl-3">
                  <label htmlFor="home-search-dur" className="block text-xs font-semibold text-[#64748B] px-3 md:px-0 mb-0.5">
                    Duration
                  </label>
                  <div className="flex items-center px-3 md:px-0 min-h-[44px]">
                    <Calendar className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                    <select
                      id="home-search-dur"
                      value={searchDuration}
                      onChange={(e) => setSearchDuration(e.target.value)}
                      className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] bg-transparent focus:outline-none"
                    >
                      <option value="">Any duration</option>
                      <option value="1-3">1–3 nights</option>
                      <option value="4-6">4–6 nights</option>
                      <option value="7-9">7–9 nights</option>
                      <option value="10+">10+ nights</option>
                    </select>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
                  >
                    <Search className="w-4 h-4 shrink-0" />
                    Search
                  </button>
                </div>
              </form>
            ) : heroTab === 'air-ticket' ? (
              <form onSubmit={handleAirTicketRequest} className="p-3 sm:p-4 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                  <div className="lg:col-span-3 min-w-0">
                    <label htmlFor="home-air-from" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      From
                    </label>
                    <div className="flex items-center px-2.5 min-h-[44px] border border-slate-200 rounded-[10px]">
                      <Plane className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                      <input
                        id="home-air-from"
                        type="text"
                        value={airFrom}
                        onChange={(e) => setAirFrom(e.target.value)}
                        placeholder="e.g., Dhaka (DAC)"
                        className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-3 min-w-0">
                    <label htmlFor="home-air-to" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      To
                    </label>
                    <div className="flex items-center px-2.5 min-h-[44px] border border-slate-200 rounded-[10px]">
                      <MapPin className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                      <input
                        id="home-air-to"
                        type="text"
                        value={airTo}
                        onChange={(e) => setAirTo(e.target.value)}
                        placeholder="e.g., Dubai (DXB)"
                        className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-2 min-w-0">
                    <label htmlFor="home-air-date" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      Date
                    </label>
                    <input
                      id="home-air-date"
                      type="date"
                      value={airDate}
                      onChange={(e) => setAirDate(e.target.value)}
                      className="w-full min-w-0 min-h-[44px] px-2.5 py-2 text-base sm:text-sm text-[#0F172A] border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
                    />
                  </div>

                  <div className="lg:col-span-2 min-w-0">
                    <label htmlFor="home-air-pax" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      Passengers
                    </label>
                    <div className="flex items-center px-2.5 min-h-[44px] border border-slate-200 rounded-[10px]">
                      <Users className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                      <input
                        id="home-air-pax"
                        type="number"
                        min={1}
                        max={99}
                        value={airPassengers}
                        onChange={(e) => setAirPassengers(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] tabular-nums focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-2">
                    <button
                      type="submit"
                      className="w-full min-h-[46px] inline-flex items-center justify-center gap-1.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
                    >
                      Request Ticket
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-[#64748B] px-1">
                  Enquiry only — our desk confirms live seat availability and options.
                </p>
              </form>
            ) : (
              <form onSubmit={handleHotelRequest} className="p-3 sm:p-4 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                  <div className="lg:col-span-4 min-w-0">
                    <label htmlFor="home-hotel-dest" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      City or Destination
                    </label>
                    <div className="flex items-center px-2.5 min-h-[44px] border border-slate-200 rounded-[10px]">
                      <Building2 className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                      <input
                        id="home-hotel-dest"
                        type="text"
                        value={hotelDest}
                        onChange={(e) => setHotelDest(e.target.value)}
                        placeholder="e.g., Cox's Bazar or Dubai"
                        className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-2 min-w-0">
                    <label htmlFor="home-hotel-in" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      Check-in
                    </label>
                    <input
                      id="home-hotel-in"
                      type="date"
                      value={hotelCheckIn}
                      onChange={(e) => setHotelCheckIn(e.target.value)}
                      className="w-full min-w-0 min-h-[44px] px-2.5 py-2 text-base sm:text-sm text-[#0F172A] border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
                    />
                  </div>

                  <div className="lg:col-span-2 min-w-0">
                    <label htmlFor="home-hotel-out" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      Check-out
                    </label>
                    <input
                      id="home-hotel-out"
                      type="date"
                      value={hotelCheckOut}
                      onChange={(e) => setHotelCheckOut(e.target.value)}
                      className="w-full min-w-0 min-h-[44px] px-2.5 py-2 text-base sm:text-sm text-[#0F172A] border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
                    />
                  </div>

                  <div className="lg:col-span-2 min-w-0">
                    <label htmlFor="home-hotel-rooms" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      Rooms
                    </label>
                    <input
                      id="home-hotel-rooms"
                      type="number"
                      min={1}
                      max={50}
                      value={hotelRooms}
                      onChange={(e) => setHotelRooms(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full min-w-0 min-h-[44px] px-2.5 py-2 text-base sm:text-sm text-[#0F172A] border border-slate-200 rounded-[10px] tabular-nums focus:outline-none focus:border-[#2B6CB0]"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-2">
                    <button
                      type="submit"
                      className="w-full min-h-[46px] inline-flex items-center justify-center gap-1.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
                    >
                      Request Hotel
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-[#64748B] px-1">
                  Enquiry only — our desk shares available hotel options shortly.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="bg-white border-b border-slate-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-[10px] bg-[#E8F1FB] text-[#2B6CB0] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#12306B]">{item.title}</h3>
                  <p className="mt-1 text-xs text-[#64748B]">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Stats (hidden when empty) */}
      {data.stats.length > 0 && (
        <section className="bg-[#F5F8FC] py-12">
          <div
            className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-4 sm:gap-6 ${
              data.stats.length === 1
                ? 'grid-cols-1 max-w-md'
                : data.stats.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl'
                  : data.stats.length === 3
                    ? 'grid-cols-1 sm:grid-cols-3'
                    : 'grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {data.stats.map((stat, idx) => (
              <div key={stat._id} className="bg-white rounded-[16px] p-5 sm:p-6 text-center shadow-[0_4px_20px_rgba(18,48,107,0.06)]">
                <p className="font-display text-2xl sm:text-3xl font-bold text-shine-dark tabular-nums">
                  <AnimatedNumber value={stat.value} delayMs={idx * 180} />
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0F172A]">{stat.label}</p>
                {stat.detail && <p className="mt-0.5 text-xs text-[#64748B]">{stat.detail}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Air Ticketing & Hotel Booking Sections */}
      <section className="py-12 sm:py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Air Ticketing Section */}
          <div className="bg-[#F5F8FC] border border-slate-200/80 rounded-[16px] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2B6CB0] mb-2">
                <Plane className="w-4 h-4" />
                Air Ticketing
              </span>
              <h2 className="font-display text-2xl font-bold text-[#12306B]">
                Domestic & International Flights
              </h2>
              <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                Send an enquiry for one-way or round-trip flights across Bangladesh and major international destinations. Choose your cabin class and preferred airline.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/air-ticket?scope=domestic"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-white border border-slate-200 hover:border-[#2B6CB0] text-xs font-semibold text-[#12306B] rounded-[10px] transition-colors"
                >
                  Domestic Flights
                  <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                </Link>
                <Link
                  href="/air-ticket?scope=international"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-white border border-slate-200 hover:border-[#2B6CB0] text-xs font-semibold text-[#12306B] rounded-[10px] transition-colors"
                >
                  International Flights
                  <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                </Link>
              </div>
            </div>
            <div>
              <Link
                href="/air-ticket"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px] transition-colors"
              >
                Request Air Ticket
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Hotel Booking Section */}
          <div className="bg-[#F5F8FC] border border-slate-200/80 rounded-[16px] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2B6CB0] mb-2">
                <Building2 className="w-4 h-4" />
                Hotel Booking
              </span>
              <h2 className="font-display text-2xl font-bold text-[#12306B]">
                Comfortable Stays Anywhere
              </h2>
              <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                Share your destination, check-in and check-out dates, rooms, guests, and preferred hotel category (Any, 3, 4, or 5 Star).
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/hotel-booking?scope=domestic"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-white border border-slate-200 hover:border-[#2B6CB0] text-xs font-semibold text-[#12306B] rounded-[10px] transition-colors"
                >
                  Bangladesh Hotels
                  <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                </Link>
                <Link
                  href="/hotel-booking?scope=international"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-white border border-slate-200 hover:border-[#2B6CB0] text-xs font-semibold text-[#12306B] rounded-[10px] transition-colors"
                >
                  International Hotels
                  <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                </Link>
              </div>
            </div>
            <div>
              <Link
                href="/hotel-booking"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors"
              >
                Request Hotel Booking
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Our Services (hidden when empty) */}
      {data.services?.filter((s) => s.type !== 'student-visa' && s.slug !== 'student-visa').length > 0 && (
        <section className="py-14 sm:py-16 bg-white border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
              <SectionTitle
                eyebrow="Services"
                title="Our Services"
                subtitle="Air tickets, Hajj, Umrah, tour packages, and complete travel assistance."
              />
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B6CB0] hover:text-[#D81B60] shrink-0 mb-6 sm:mb-10"
              >
                All Services
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {data.services
                .filter((s) => s.type !== 'student-visa' && s.slug !== 'student-visa')
                .map((service) => (
                <Link
                  key={service._id}
                  href={`/services/${service.slug}`}
                  className="group card-surface overflow-hidden flex flex-col"
                >
                  {service.coverImage?.url && (
                    <div className="aspect-[16/10] bg-[#E8F1FB]">
                      <SafeNextImage
                        src={service.coverImage.thumbUrl || service.coverImage.url}
                        alt={service.title}
                        className="w-full h-full"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-[11px] font-semibold text-[#2B6CB0] uppercase tracking-wider mb-1">
                      {SERVICE_TYPE_LABELS[service.type] || 'Service'}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#12306B] group-hover:text-[#D81B60]">
                      {service.title}
                    </h3>
                    {service.summary && (
                      <p className="mt-1.5 text-xs text-[#64748B] line-clamp-2 flex-1">
                        {service.summary}
                      </p>
                    )}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#12306B]">
                        Ask for details
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Visa Processing (hidden when empty) */}
      {data.visaServices && data.visaServices.length > 0 && (
        <section className="py-14 sm:py-16 bg-[#F5F8FC] border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
              <SectionTitle
                eyebrow="Visa Assistance"
                title="Visa Processing"
                subtitle="Support for student visas and international visa applications."
              />
              <Link
                href="/visa"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B6CB0] hover:text-[#D81B60] shrink-0 mb-6 sm:mb-10"
              >
                All Visa Services
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div
              className={`grid gap-6 ${
                data.visaServices.length === 1
                  ? 'grid-cols-1 max-w-sm'
                  : data.visaServices.length === 2
                    ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl'
                    : data.visaServices.length === 3
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {data.visaServices.map((visa) => (
                <Link
                  key={visa._id}
                  href={`/visa/${visa.slug}`}
                  className="group card-surface overflow-hidden flex flex-col"
                >
                  {visa.image?.url && (
                    <div className="aspect-[16/10] bg-[#E8F1FB]">
                      <SafeNextImage
                        src={visa.image.thumbUrl || visa.image.url}
                        alt={visa.visaType === 'student' && visa.country === 'Any' ? 'Student Visa Consultancy' : visa.country}
                        className="w-full h-full"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-[11px] font-semibold text-[#2B6CB0] uppercase tracking-wider mb-1">
                      {VISA_TYPE_LABELS[visa.visaType] || visa.visaType}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#12306B] group-hover:text-[#D81B60]">
                      {visa.visaType === 'student' && visa.country === 'Any'
                        ? 'Student Visa Consultancy'
                        : visa.country}
                    </h3>
                    {visa.summary && (
                      <p className="mt-1.5 text-xs text-[#64748B] line-clamp-2 flex-1">
                        {visa.summary}
                      </p>
                    )}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#12306B]">
                        Ask for details
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <p className="mt-5 text-xs text-[#64748B]">
              Visa approval depends on the embassy or authority and is not guaranteed.
            </p>
          </div>
        </section>
      )}

      {/* Popular Packages */}
      <section className="py-14 sm:py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-0">
            <SectionTitle
              eyebrow="Tour Packages"
              title="Popular Packages"
              subtitle="Handpicked trips across Bangladesh and abroad."
            />
            <div className="inline-flex w-full sm:w-auto p-1 bg-[#F5F8FC] rounded-[10px] self-start mb-4 md:mb-10">
              {(['domestic', 'international'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPkgTab(tab)}
                  className={`flex-1 sm:flex-none min-h-[44px] px-4 sm:px-5 py-2 text-sm font-semibold rounded-[8px] whitespace-nowrap ${
                    pkgTab === tab ? 'bg-[#12306B] text-white' : 'text-[#64748B]'
                  }`}
                >
                  {tab === 'domestic' ? 'Bangladesh' : 'International'}
                </button>
              ))}
            </div>
          </div>

          {tabPackages.length > 0 ? (
            <>
              <div
                className={`grid gap-6 ${
                  tabPackages.length === 1
                    ? 'grid-cols-1 max-w-sm'
                    : tabPackages.length === 2
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : tabPackages.length === 3
                        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {tabPackages.map((pkg) => (
                  <PackageCard key={pkg._id} pkg={pkg} />
                ))}
              </div>
              <div className="mt-10 text-center">
                <Link
                  href={`/packages?scope=${pkgTab}`}
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#12306B] text-[#12306B] hover:bg-[#12306B] hover:text-white text-sm font-semibold rounded-[10px] transition-colors"
                >
                  View All Packages
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </>
          ) : (
            <EmptyState
              title={`No ${pkgTab === 'domestic' ? 'Bangladesh' : 'international'} packages yet`}
              description="We are preparing new tours right now. Tell us where you want to go and we will build a custom plan for you."
              action={
                <Link
                  href="/plan-trip"
                  className="inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
                >
                  Plan a Custom Trip
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* Featured Tour Operators (hidden when empty) */}
      {data.operators.length > 0 && (
        <section className="py-16 bg-[#F5F8FC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionTitle eyebrow="Trusted Partners" title="Featured Tour Operators" />
            <div
              className={`grid gap-6 ${
                data.operators.length === 1
                  ? 'grid-cols-1 max-w-lg'
                  : data.operators.length === 2
                    ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl'
                    : data.operators.length === 3
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {data.operators.map((op) => (
                <Link key={op._id} href={`/operators/${op.slug}`} className="group card-surface p-6 flex flex-col">
                  <div className="flex items-center gap-3 mb-3">
                    <SafeNextImage src={op.logo?.url} alt={op.name} className="w-12 h-12 rounded-[10px] shrink-0" sizes="48px" />
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-[#12306B] group-hover:text-[#D81B60] truncate">
                        {op.name}
                      </h3>
                      <p className="text-xs text-[#64748B] truncate">{op.location}</p>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[#2B6CB0] mb-1.5">{op.specialty}</p>
                  <p className="text-xs text-[#64748B] line-clamp-3 flex-1">{op.bio}</p>
                  {op.rating > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs tabular-nums">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                        <Star className="w-3.5 h-3.5 fill-[#C8921F] text-[#C8921F]" />
                        {op.rating.toFixed(1)}
                      </span>
                      <span className="text-[#64748B]">{op.toursCompleted.toLocaleString('en-IN')} tours</span>
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Top Destinations (hidden when both empty) */}
      {(data.domesticDestinations.length > 0 || data.internationalDestinations.length > 0) && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-0">
              <SectionTitle eyebrow="Explore" title="Top Destinations" />
              <div className="inline-flex w-full sm:w-auto p-1 bg-[#F5F8FC] rounded-[10px] self-start mb-4 md:mb-10">
                {(['domestic', 'international'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setDestTab(tab)}
                    className={`flex-1 sm:flex-none min-h-[44px] px-4 sm:px-5 py-2 text-sm font-semibold rounded-[8px] whitespace-nowrap ${
                      destTab === tab ? 'bg-[#12306B] text-white' : 'text-[#64748B]'
                    }`}
                  >
                    {tab === 'domestic' ? 'Bangladesh' : 'International'}
                  </button>
                ))}
              </div>
            </div>
            {tabDestinations.length > 0 ? (
              <div
                className={`grid gap-5 sm:gap-6 ${
                  tabDestinations.length === 1
                    ? 'grid-cols-1 max-w-sm'
                    : tabDestinations.length === 2
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : tabDestinations.length === 3
                        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {tabDestinations.map((dest) => (
                  <Link
                    key={dest._id}
                    href={`/destinations/${dest.slug}`}
                    className="group relative rounded-[16px] overflow-hidden aspect-[4/3] sm:aspect-[3/4] block shadow-[0_4px_20px_rgba(18,48,107,0.1)]"
                  >
                    <SafeNextImage src={dest.image?.url} alt={dest.name} className="w-full h-full" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/90 via-[#0C2250]/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <p className="text-xs text-[#FBF3E0]">{dest.country}</p>
                      <h3 className="font-display text-xl font-bold">{dest.name}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                title={`No ${destTab === 'domestic' ? 'Bangladesh' : 'international'} places yet`}
                description="We are adding more destinations soon. Check back shortly or ask our team for trip ideas."
              />
            )}
          </div>
        </section>
      )}

      {/* Holidays by Travel Theme (hidden when empty) */}
      {data.themes.length > 0 && (
        <section className="py-16 bg-[#F5F8FC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionTitle eyebrow="Travel Styles" title="Holidays by Travel Theme" align="center" />
            <div
              className={`grid gap-4 ${
                data.themes.length === 5
                  ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                  : data.themes.length <= 4
                    ? 'grid-cols-2 sm:grid-cols-4'
                    : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6'
              }`}
            >
              {data.themes.map((cat) => (
                <Link key={cat._id} href={`/themes/${cat.slug}`} className="group card-surface p-5 text-center flex flex-col items-center">
                  <div className="w-14 h-14 rounded-full bg-[#E8F1FB] group-hover:bg-[#D81B60] text-[#2B6CB0] group-hover:text-white flex items-center justify-center transition-colors mb-3">
                    <CategoryIcon name={cat.iconName} className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[#12306B] group-hover:text-[#D81B60]">
                    {cat.name}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Places to Visit by Month (hidden when empty) */}
      {data.monthlyGuides.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionTitle eyebrow="Best Season" title="Places to Visit by Month" />
            <div className="flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0 mb-5 sm:mb-6">
              {data.monthlyGuides.map((g) => (
                <button
                  key={g._id}
                  type="button"
                  onClick={() => setActiveMonth(g.month)}
                  className={`min-h-[44px] px-4 py-2 text-xs font-semibold rounded-[8px] whitespace-nowrap shrink-0 transition-colors ${
                    activeMonth === g.month ? 'bg-[#D81B60] text-white' : 'bg-[#F5F8FC] text-[#12306B] hover:bg-[#E8F1FB]'
                  }`}
                >
                  {g.month}
                </button>
              ))}
            </div>
            {selectedGuide && (
              <div className="bg-[#F5F8FC] rounded-[16px] p-5 sm:p-6">
                <h3 className="font-display text-lg font-bold text-[#12306B]">{selectedGuide.month}</h3>
                <p className="mt-2 text-base sm:text-sm text-[#0F172A] leading-relaxed">{selectedGuide.summary}</p>
                {selectedGuide.tips && <p className="mt-2 text-sm sm:text-xs text-[#64748B]">{selectedGuide.tips}</p>}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Promo Banners (hidden when empty) */}
      {data.banners.length > 0 && (
        <section className="py-12 bg-[#F5F8FC]">
          <div
            className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-6 ${
              data.banners.length === 1 ? '' : 'lg:grid-cols-2'
            }`}
          >
            {data.banners.map((ban) => (
              <div key={ban._id} className="group relative rounded-[16px] overflow-hidden min-h-[260px] sm:min-h-[280px] flex items-end bg-[#12306B]">
                {ban.image?.url && (
                  <div className="absolute inset-0 w-full h-full overflow-hidden" aria-hidden="true">
                    <SafeNextImage
                      src={ban.image.url}
                      alt={ban.title}
                      className="w-full h-full"
                      sizes={data.banners.length === 1 ? '100vw' : '(max-width: 1024px) 100vw, 50vw'}
                      disableZoom
                    />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/90 via-[#12306B]/55 to-[#0C2250]/15" />
                <div className="relative z-10 p-5 sm:p-7 text-white max-w-xl">
                  {ban.badge && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FBF3E0] mb-1">{ban.badge}</p>}
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-balance">{ban.title}</h3>
                  {ban.subtitle && <p className="mt-2 text-sm sm:text-base text-slate-100">{ban.subtitle}</p>}
                  {ban.ctaHref && (
                    <Link href={ban.ctaHref} className="mt-4 min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-xs font-semibold rounded-[10px]">
                      {ban.ctaLabel || 'Learn More'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Travel Leads CTA */}
      <section className="py-12 sm:py-14 bg-[#12306B] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-shine">Need a custom trip plan?</h2>
            <p className="mt-2 text-base sm:text-sm text-slate-200">
              Tell us where you want to go, your dates, and group size. Our travel team will prepare a tailored plan for you.
            </p>
          </div>
          <Link href="/plan-trip" className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] whitespace-nowrap">
            Plan My Trip
          </Link>
        </div>
      </section>

      {/* Latest Blogs (hidden when empty) */}
      {data.blogs.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionTitle eyebrow="Travel Blog" title="Travel Guides & Stories" />
            <div
              className={`grid gap-6 ${
                data.blogs.length === 1
                  ? 'grid-cols-1 max-w-md'
                  : data.blogs.length === 2
                    ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl'
                    : data.blogs.length === 3
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {data.blogs.map((post) => (
                <Link key={post._id} href={`/blogs/${post.slug}`} className="group card-surface overflow-hidden flex flex-col">
                  <div className="aspect-[16/10] bg-[#F5F8FC]">
                    <SafeNextImage src={post.coverImage?.url} alt={post.title} className="w-full h-full" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs text-[#64748B] mb-2">{post.category} · {post.readMinutes} min read</p>
                    <h3 className="font-display text-base font-bold text-[#12306B] group-hover:text-[#D81B60] line-clamp-2">{post.title}</h3>
                    <p className="mt-2 text-xs text-[#64748B] line-clamp-3 flex-1">{post.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Accordion (hidden when empty) */}
      {data.faqs.length > 0 && (
        <section className="py-16 bg-[#F5F8FC]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionTitle eyebrow="FAQ" title="Frequently Asked Questions" align="center" />
            <div className="space-y-3">
              {data.faqs.map((faq) => {
                const isOpen = openFaqId === faq._id;
                return (
                  <div key={faq._id} className="bg-white rounded-[14px] shadow-[0_4px_16px_rgba(18,48,107,0.06)] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq._id)}
                      aria-expanded={isOpen}
                      className="w-full min-h-[52px] px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4"
                    >
                      <span className="font-display text-base sm:text-[15px] font-semibold text-[#12306B]">{faq.question}</span>
                      <ChevronDown className={`w-5 h-5 text-[#2B6CB0] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-slate-100 text-base sm:text-sm text-[#64748B] leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
