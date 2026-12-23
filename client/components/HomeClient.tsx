'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  MapPin,
  Plane,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AirlinesGrid } from '@/components/AirlinesGrid';
import { PackageCard } from '@/components/PackageCard';
import { AnimatedNumber, EmptyState, SafeNextImage, SectionTitle } from '@/components/ui';
import { useLanguage } from '@/context/LanguageContext';
import { isSafeUrl } from '@/lib/api';
import {
  getMonthLabel,
  getVisaTypeLabel,
  pickLang,
} from '@/lib/i18n';
import type { Airline, HeroSlide, HomePayload, TravelScope } from '@/lib/types';

type ScopeTab = 'all' | TravelScope;

export function HomeClient({ data, airlines = [] }: { data: HomePayload; airlines?: Airline[] }) {
  const router = useRouter();
  const { lang, dict } = useLanguage();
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
  const [pkgTab, setPkgTab] = useState<ScopeTab>('all');
  const [destTab, setDestTab] = useState<ScopeTab>('all');
  const [activeMonthIdx, setActiveMonthIdx] = useState(0);
  const [monthPaused, setMonthPaused] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [openFaqId, setOpenFaqId] = useState(data.faqs[0]?._id || '');

  const monthStripRef = useRef<HTMLDivElement>(null);
  const monthBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const heroTouchStartX = useRef<number | null>(null);
  const monthTouchStartX = useRef<number | null>(null);

  const brandName =
    pickLang(lang, data.settings.brandName, data.settings.brandNameBn) ||
    'Kathgolapi Tours and Travels';

  const heroSlides = useMemo<HeroSlide[]>(() => {
    const configured = (data.settings.heroSlides || []).filter(
      (s) => Boolean(s?.image?.url?.trim() || s?.title?.trim() || s?.titleBn?.trim())
    );
    if (configured.length > 0) return configured;
    return [
      {
        image: data.settings.heroImage || { url: '', publicId: '' },
        title: data.settings.heroTitle || '',
        titleBn: data.settings.heroTitleBn || '',
        subtitle: data.settings.heroSubtitle || '',
        subtitleBn: data.settings.heroSubtitleBn || '',
        ctaLabel: '',
        ctaLabelBn: '',
        ctaHref: '',
      },
    ];
  }, [data.settings]);

  const monthCount = data.monthlyGuides.length;
  const safeHeroIdx = heroSlides.length > 0 ? heroIdx % heroSlides.length : 0;
  const safeMonthIdx = monthCount > 0 ? activeMonthIdx % monthCount : 0;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (heroSlides.length <= 1 || heroPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length, heroPaused, prefersReducedMotion]);

  useEffect(() => {
    if (monthCount <= 1 || monthPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveMonthIdx((prev) => (prev + 1) % monthCount);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [monthCount, monthPaused, prefersReducedMotion]);

  useEffect(() => {
    const strip = monthStripRef.current;
    const btn = monthBtnRefs.current[safeMonthIdx];
    if (!strip || !btn) return;
    const targetLeft = btn.offsetLeft - strip.clientWidth / 2 + btn.offsetWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [safeMonthIdx, prefersReducedMotion]);

  const goHero = useCallback(
    (delta: number) => {
      if (heroSlides.length <= 1) return;
      setHeroIdx((prev) => (prev + delta + heroSlides.length) % heroSlides.length);
    },
    [heroSlides.length]
  );

  const goMonth = useCallback(
    (delta: number) => {
      if (monthCount <= 1) return;
      setMonthPaused(true);
      setActiveMonthIdx((prev) => (prev + delta + monthCount) % monthCount);
    },
    [monthCount]
  );

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    heroTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    if (heroTouchStartX.current === null || heroSlides.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? heroTouchStartX.current;
    const diff = endX - heroTouchStartX.current;
    heroTouchStartX.current = null;
    if (Math.abs(diff) >= 45) {
      goHero(diff < 0 ? 1 : -1);
    }
  };

  const handleMonthTouchStart = (e: React.TouchEvent) => {
    monthTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleMonthTouchEnd = (e: React.TouchEvent) => {
    if (monthTouchStartX.current === null || monthCount <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? monthTouchStartX.current;
    const diff = endX - monthTouchStartX.current;
    monthTouchStartX.current = null;
    if (Math.abs(diff) >= 45) {
      goMonth(diff < 0 ? 1 : -1);
    }
  };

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

  const allPackages = useMemo(() => {
    const seen = new Set<string>();
    return [...data.domesticPackages, ...data.internationalPackages].filter((pkg) => {
      if (seen.has(pkg._id)) return false;
      seen.add(pkg._id);
      return true;
    });
  }, [data.domesticPackages, data.internationalPackages]);

  const allDestinations = useMemo(() => {
    const seen = new Set<string>();
    return [...data.domesticDestinations, ...data.internationalDestinations].filter((dest) => {
      if (seen.has(dest._id)) return false;
      seen.add(dest._id);
      return true;
    });
  }, [data.domesticDestinations, data.internationalDestinations]);

  const tabPackages =
    pkgTab === 'all'
      ? allPackages
      : pkgTab === 'domestic'
        ? data.domesticPackages
        : data.internationalPackages;

  const tabDestinations =
    destTab === 'all'
      ? allDestinations
      : destTab === 'domestic'
        ? data.domesticDestinations
        : data.internationalDestinations;

  const selectedGuide = data.monthlyGuides[safeMonthIdx] || null;
  const activeHero = heroSlides[safeHeroIdx] || heroSlides[0];
  const heroTitle =
    pickLang(lang, activeHero?.title, activeHero?.titleBn) || dict.home.heroDefaultTitle;
  const heroSubtitle = pickLang(lang, activeHero?.subtitle, activeHero?.subtitleBn);
  const heroCtaLabel = pickLang(lang, activeHero?.ctaLabel, activeHero?.ctaLabelBn);
  const heroCtaHref = (activeHero?.ctaHref || '').trim();
  const hasHeroCta = Boolean(heroCtaLabel && heroCtaHref && isSafeUrl(heroCtaHref));

  const trustItems = [
    { icon: ShieldCheck, title: dict.home.trust.trustedTitle, desc: dict.home.trust.trustedDesc },
    { icon: BadgeCheck, title: dict.home.trust.clearTitle, desc: dict.home.trust.clearDesc },
    { icon: Clock, title: dict.home.trust.fastTitle, desc: dict.home.trust.fastDesc },
    { icon: Headphones, title: dict.home.trust.supportTitle, desc: dict.home.trust.supportDesc },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative bg-white">
        <div
          className="relative min-h-[320px] sm:min-h-[400px] md:aspect-[16/9] md:min-h-0 md:max-h-[480px] lg:max-h-[580px] xl:max-h-[640px] w-full overflow-hidden flex items-center bg-[#0C2250]"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          onFocus={() => setHeroPaused(true)}
          onBlur={() => setHeroPaused(false)}
          onTouchStart={handleHeroTouchStart}
          onTouchEnd={handleHeroTouchEnd}
        >
          {heroSlides.map((slide, idx) => {
            const isActive = idx === safeHeroIdx;
            const slideAlt = pickLang(lang, slide.title, slide.titleBn) || brandName;
            return (
              <div
                key={slide._id || `hero-slide-${idx}`}
                className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${
                  isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                aria-hidden={!isActive}
              >
                {slide.image?.url ? (
                  <SafeNextImage
                    src={slide.image.url}
                    alt={slideAlt}
                    className="w-full h-full"
                    imgClassName="object-cover object-center"
                    sizes="100vw"
                    priority={idx === 0}
                    disableZoom
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0C2250] via-[#12306B] to-[#2B6CB0]" />
                )}
              </div>
            );
          })}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0C2250]/85 via-[#12306B]/55 to-[#0C2250]/20"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/65 via-transparent to-[#0C2250]/20"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-10 pb-24 sm:pt-14 sm:pb-28 lg:pt-16 lg:pb-32">
            <div key={`hero-copy-${safeHeroIdx}`} className="max-w-2xl">
              <p className="inline-block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#FBF3E0] mb-2.5 sm:mb-3 drop-shadow-[0_1px_6px_rgba(12,34,80,0.5)]">
                {brandName}
              </p>
              <h1 className="font-display text-[26px] min-[400px]:text-[30px] sm:text-[40px] lg:text-[48px] font-bold leading-[1.12] tracking-tight text-white drop-shadow-[0_2px_14px_rgba(12,34,80,0.45)] text-balance">
                {heroTitle}
              </h1>
              {heroSubtitle && (
                <p className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg text-slate-100 leading-relaxed max-w-xl drop-shadow-[0_1px_8px_rgba(12,34,80,0.4)]">
                  {heroSubtitle}
                </p>
              )}
              {hasHeroCta && (
                <div className="mt-5">
                  {heroCtaHref.startsWith('/') ? (
                    <Link
                      href={heroCtaHref}
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] shadow-md transition-colors"
                    >
                      {heroCtaLabel}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <a
                      href={heroCtaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] shadow-md transition-colors"
                    >
                      {heroCtaLabel}
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {heroSlides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goHero(-1)}
                aria-label={dict.home.carouselPrev}
                className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#0C2250]/55 hover:bg-[#0C2250]/85 text-white border border-white/25 backdrop-blur-sm absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => goHero(1)}
                aria-label={dict.home.carouselNext}
                className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#0C2250]/55 hover:bg-[#0C2250]/85 text-white border border-white/25 backdrop-blur-sm absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <div
                className="absolute bottom-16 sm:bottom-20 lg:bottom-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2"
                role="tablist"
                aria-label="Hero slides"
              >
                {heroSlides.map((slide, idx) => {
                  const active = idx === safeHeroIdx;
                  return (
                    <button
                      key={slide._id || `hero-dot-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`${dict.home.carouselGoTo} ${idx + 1}`}
                      onClick={() => setHeroIdx(idx)}
                      className={`h-2.5 rounded-full transition-all ${
                        active
                          ? 'w-7 bg-[#D81B60]'
                          : 'w-2.5 bg-white/70 hover:bg-white'
                      }`}
                    />
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Floating Search / Air Ticket Quick Request Box */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 lg:-mt-20 relative z-10 pb-8 sm:pb-10">
          <div className="bg-white rounded-[16px] shadow-[0_12px_36px_rgba(18,48,107,0.2)] overflow-hidden">
            <div className="flex border-b border-slate-100 px-2.5 sm:px-3 pt-2.5 gap-1.5 overflow-x-auto" role="tablist" aria-label={dict.home.searchAria}>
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
                {dict.home.searchTabs.tours}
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
                {dict.home.searchTabs.airTicket}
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
                {dict.home.searchTabs.hotel}
              </button>
            </div>

            {heroTab === 'packages' ? (
              <form
                onSubmit={handleSearch}
                className="p-3 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
              >
                <div className="md:col-span-6 min-w-0">
                  <label htmlFor="home-search-dest" className="block text-xs font-semibold text-[#64748B] px-3 mb-0.5">
                    {dict.home.searchDestinationLabel}
                  </label>
                  <div className="flex items-center px-3 min-h-[44px]">
                    <MapPin className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                    <input
                      id="home-search-dest"
                      type="text"
                      value={searchDestination}
                      onChange={(e) => setSearchDestination(e.target.value)}
                      placeholder={dict.home.searchPlaceholder}
                      className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="md:col-span-4 min-w-0 border-t border-slate-100 pt-2 md:border-t-0 md:pt-0 md:border-l md:border-slate-200 md:pl-3">
                  <label htmlFor="home-search-dur" className="block text-xs font-semibold text-[#64748B] px-3 md:px-0 mb-0.5">
                    {dict.home.searchDurationLabel}
                  </label>
                  <div className="flex items-center px-3 md:px-0 min-h-[44px]">
                    <Calendar className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                    <select
                      id="home-search-dur"
                      value={searchDuration}
                      onChange={(e) => setSearchDuration(e.target.value)}
                      className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] bg-transparent focus:outline-none"
                    >
                      <option value="">{dict.home.durationAny}</option>
                      <option value="1-3">{dict.home.duration1to3}</option>
                      <option value="4-6">{dict.home.duration4to6}</option>
                      <option value="7-9">{dict.home.duration7to9}</option>
                      <option value="10+">{dict.home.duration10Plus}</option>
                    </select>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
                  >
                    <Search className="w-4 h-4 shrink-0" />
                    {dict.home.searchButton}
                  </button>
                </div>
              </form>
            ) : heroTab === 'air-ticket' ? (
              <form onSubmit={handleAirTicketRequest} className="p-3 sm:p-4 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                  <div className="lg:col-span-3 min-w-0">
                    <label htmlFor="home-air-from" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      {dict.common.from}
                    </label>
                    <div className="flex items-center px-2.5 min-h-[44px] border border-slate-200 rounded-[10px]">
                      <Plane className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                      <input
                        id="home-air-from"
                        type="text"
                        value={airFrom}
                        onChange={(e) => setAirFrom(e.target.value)}
                        placeholder={dict.home.airFromPlaceholder}
                        className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-3 min-w-0">
                    <label htmlFor="home-air-to" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      {dict.common.to}
                    </label>
                    <div className="flex items-center px-2.5 min-h-[44px] border border-slate-200 rounded-[10px]">
                      <MapPin className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                      <input
                        id="home-air-to"
                        type="text"
                        value={airTo}
                        onChange={(e) => setAirTo(e.target.value)}
                        placeholder={dict.home.airToPlaceholder}
                        className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-2 min-w-0">
                    <label htmlFor="home-air-date" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      {dict.home.airDateLabel}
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
                      {dict.home.airPassengersLabel}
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
                      {dict.home.airRequestBtn}
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-[#64748B] px-1">
                  {dict.home.airEnquiryNote}
                </p>
              </form>
            ) : (
              <form onSubmit={handleHotelRequest} className="p-3 sm:p-4 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                  <div className="lg:col-span-4 min-w-0">
                    <label htmlFor="home-hotel-dest" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      {dict.form.hotelDestination}
                    </label>
                    <div className="flex items-center px-2.5 min-h-[44px] border border-slate-200 rounded-[10px]">
                      <Building2 className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                      <input
                        id="home-hotel-dest"
                        type="text"
                        value={hotelDest}
                        onChange={(e) => setHotelDest(e.target.value)}
                        placeholder={dict.home.hotelDestPlaceholder}
                        className="w-full min-w-0 py-2 text-base sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-2 min-w-0">
                    <label htmlFor="home-hotel-in" className="block text-xs font-semibold text-[#64748B] px-1 mb-0.5">
                      {dict.home.hotelCheckInLabel}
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
                      {dict.home.hotelCheckOutLabel}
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
                      {dict.home.hotelRoomsLabel}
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
                      {dict.home.hotelRequestBtn}
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-[#64748B] px-1">
                  {dict.home.hotelEnquiryNote}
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
                {dict.home.flightCardEyebrow}
              </span>
              <h2 className="font-display text-2xl font-bold text-[#12306B]">
                {dict.home.flightCardTitle}
              </h2>
              <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                {dict.home.flightCardDesc}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/air-ticket?scope=domestic"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-white border border-slate-200 hover:border-[#2B6CB0] text-xs font-semibold text-[#12306B] rounded-[10px] transition-colors"
                >
                  {dict.home.flightCardDomestic}
                  <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                </Link>
                <Link
                  href="/air-ticket?scope=international"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-white border border-slate-200 hover:border-[#2B6CB0] text-xs font-semibold text-[#12306B] rounded-[10px] transition-colors"
                >
                  {dict.home.flightCardIntl}
                  <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                </Link>
              </div>
            </div>
            <div>
              <Link
                href="/air-ticket"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors"
              >
                {dict.home.flightCardBtn}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Hotel Booking Section */}
          <div className="bg-[#F5F8FC] border border-slate-200/80 rounded-[16px] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2B6CB0] mb-2">
                <Building2 className="w-4 h-4" />
                {dict.home.hotelCardEyebrow}
              </span>
              <h2 className="font-display text-2xl font-bold text-[#12306B]">
                {dict.home.hotelCardTitle}
              </h2>
              <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                {dict.home.hotelCardDesc}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/hotel-booking?scope=domestic"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-white border border-slate-200 hover:border-[#2B6CB0] text-xs font-semibold text-[#12306B] rounded-[10px] transition-colors"
                >
                  {dict.home.hotelCardDomestic}
                  <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                </Link>
                <Link
                  href="/hotel-booking?scope=international"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-white border border-slate-200 hover:border-[#2B6CB0] text-xs font-semibold text-[#12306B] rounded-[10px] transition-colors"
                >
                  {dict.home.hotelCardIntl}
                  <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                </Link>
              </div>
            </div>
            <div>
              <Link
                href="/hotel-booking"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors"
              >
                {dict.home.hotelCardBtn}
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
                eyebrow={dict.home.servicesEyebrow}
                title={dict.home.servicesTitle}
                subtitle={dict.home.servicesSubtitle}
              />
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B6CB0] hover:text-[#D81B60] shrink-0 mb-6 sm:mb-10"
              >
                {dict.home.allServices}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {data.services
                .filter((s) => s.type !== 'student-visa' && s.slug !== 'student-visa')
                .map((service) => {
                  const sTitle = pickLang(lang, service.title, service.titleBn);
                  const sSummary = pickLang(lang, service.summary, service.summaryBn);
                  return (
                    <Link
                      key={service._id}
                      href={`/services/${service.slug}`}
                      className="group card-surface overflow-hidden flex flex-col"
                    >
                      {service.coverImage?.url && (
                        <div className="aspect-[16/10] bg-[#E8F1FB]">
                          <SafeNextImage
                            src={service.coverImage.thumbUrl || service.coverImage.url}
                            alt={sTitle}
                            className="w-full h-full"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="font-display text-base font-bold text-[#12306B] group-hover:text-[#D81B60]">
                          {sTitle}
                        </h3>
                        {sSummary && (
                          <p className="mt-1.5 text-xs text-[#64748B] line-clamp-2 flex-1">
                            {sSummary}
                          </p>
                        )}
                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#12306B]">
                            {dict.home.askForDetails}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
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
                eyebrow={dict.home.visaEyebrow}
                title={dict.home.visaTitle}
                subtitle={dict.home.visaSubtitle}
              />
              <Link
                href="/visa"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B6CB0] hover:text-[#D81B60] shrink-0 mb-6 sm:mb-10"
              >
                {dict.home.allVisaServices}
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
              {data.visaServices.map((visa) => {
                const vCountry = pickLang(lang, visa.country, visa.countryBn);
                const vTitle =
                  visa.visaType === 'student' && visa.country === 'Any'
                    ? dict.home.studentVisaConsultancy
                    : vCountry;
                const vSummary = pickLang(lang, visa.summary, visa.summaryBn);
                return (
                  <Link
                    key={visa._id}
                    href={`/visa/${visa.slug}`}
                    className="group card-surface overflow-hidden flex flex-col"
                  >
                    {visa.image?.url && (
                      <div className="aspect-[16/10] bg-[#E8F1FB]">
                        <SafeNextImage
                          src={visa.image.thumbUrl || visa.image.url}
                          alt={vTitle}
                          className="w-full h-full"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col">
                      <span className="text-[11px] font-semibold text-[#2B6CB0] uppercase tracking-wider mb-1">
                        {getVisaTypeLabel(lang, visa.visaType)}
                      </span>
                      <h3 className="font-display text-base font-bold text-[#12306B] group-hover:text-[#D81B60]">
                        {vTitle}
                      </h3>
                      {vSummary && (
                        <p className="mt-1.5 text-xs text-[#64748B] line-clamp-2 flex-1">
                          {vSummary}
                        </p>
                      )}
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#12306B]">
                          {dict.home.askForDetails}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#D81B60]" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Popular Packages */}
      <section className="py-14 sm:py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-0">
            <SectionTitle
              eyebrow={dict.home.packagesEyebrow}
              title={dict.home.packagesTitle}
              subtitle={dict.home.packagesSubtitle}
            />
            <div className="inline-flex w-full sm:w-auto p-1 bg-[#F5F8FC] rounded-[10px] self-start mb-4 md:mb-10" role="tablist" aria-label={dict.packages.tabsAria}>
              {(['all', 'domestic', 'international'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={pkgTab === tab}
                  onClick={() => setPkgTab(tab)}
                  className={`flex-1 sm:flex-none min-h-[44px] px-4 sm:px-5 py-2 text-sm font-semibold rounded-[8px] whitespace-nowrap transition-colors ${
                    pkgTab === tab ? 'bg-[#12306B] text-white' : 'text-[#64748B] hover:text-[#12306B]'
                  }`}
                >
                  {tab === 'all'
                    ? dict.enums.scope.all
                    : tab === 'domestic'
                      ? dict.enums.scope.domestic
                      : dict.enums.scope.international}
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
                  href={pkgTab === 'all' ? '/packages' : `/packages?scope=${pkgTab}`}
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#12306B] text-[#12306B] hover:bg-[#12306B] hover:text-white text-sm font-semibold rounded-[10px] transition-colors"
                >
                  {dict.home.viewAllPackages}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </>
          ) : (
            <EmptyState
              title={
                pkgTab === 'all'
                  ? dict.home.packagesEmpty
                  : pkgTab === 'domestic'
                    ? dict.home.emptyPkgDomesticTitle
                    : dict.home.emptyPkgIntlTitle
              }
              description={dict.home.emptyPkgDesc}
              action={
                <Link
                  href="/plan-trip"
                  className="inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
                >
                  {dict.home.planCustomTrip}
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* Top Destinations (hidden when both empty) */}
      {(data.domesticDestinations.length > 0 || data.internationalDestinations.length > 0) && (
        <section className="py-16 bg-[#F5F8FC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-0">
              <SectionTitle eyebrow={dict.home.destinationsEyebrow} title={dict.home.destinationsTitle} />
              <div className="inline-flex w-full sm:w-auto p-1 bg-white rounded-[10px] self-start mb-4 md:mb-10" role="tablist" aria-label={dict.home.destinationsTitle}>
                {(['all', 'domestic', 'international'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={destTab === tab}
                    onClick={() => setDestTab(tab)}
                    className={`flex-1 sm:flex-none min-h-[44px] px-4 sm:px-5 py-2 text-sm font-semibold rounded-[8px] whitespace-nowrap transition-colors ${
                      destTab === tab ? 'bg-[#12306B] text-white' : 'text-[#64748B] hover:text-[#12306B]'
                    }`}
                  >
                    {tab === 'all'
                      ? dict.enums.scope.all
                      : tab === 'domestic'
                        ? dict.enums.scope.domestic
                        : dict.enums.scope.international}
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
                {tabDestinations.map((dest) => {
                  const dName = pickLang(lang, dest.name, dest.nameBn);
                  const dCountry = pickLang(lang, dest.country, dest.countryBn);
                  return (
                    <Link
                      key={dest._id}
                      href={`/destinations/${dest.slug}`}
                      className="group relative rounded-[16px] overflow-hidden aspect-[4/3] sm:aspect-[3/4] block shadow-[0_4px_20px_rgba(18,48,107,0.1)]"
                    >
                      <SafeNextImage src={dest.image?.url} alt={dName} className="w-full h-full" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/90 via-[#0C2250]/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                        <p className="text-xs text-[#FBF3E0]">{dCountry}</p>
                        <h3 className="font-display text-xl font-bold">{dName}</h3>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title={
                  destTab === 'all'
                    ? dict.destinations.emptyTitle
                    : destTab === 'domestic'
                      ? dict.home.emptyDestDomesticTitle
                      : dict.home.emptyDestIntlTitle
                }
                description={dict.home.emptyDestDesc}
              />
            )}
          </div>
        </section>
      )}

      {/* Places to Visit by Month Carousel (hidden when empty) */}
      {data.monthlyGuides.length > 0 && (
        <section
          className="py-16 bg-white"
          onMouseEnter={() => setMonthPaused(true)}
          onMouseLeave={() => setMonthPaused(false)}
          onFocus={() => setMonthPaused(true)}
          onBlur={() => setMonthPaused(false)}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
              <SectionTitle eyebrow={dict.home.monthlyEyebrow} title={dict.home.monthlyTitle} />
              {monthCount > 1 && (
                <div className="inline-flex items-center gap-2 self-start sm:self-auto mb-5 sm:mb-10">
                  <button
                    type="button"
                    onClick={() => goMonth(-1)}
                    aria-label={dict.common.previous}
                    className="w-10 h-10 rounded-[10px] border border-slate-200 bg-white hover:border-[#12306B] hover:bg-[#F5F8FC] text-[#12306B] inline-flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goMonth(1)}
                    aria-label={dict.common.next}
                    className="w-10 h-10 rounded-[10px] border border-slate-200 bg-white hover:border-[#12306B] hover:bg-[#F5F8FC] text-[#12306B] inline-flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <div
                ref={monthStripRef}
                role="tablist"
                aria-label={dict.home.monthlyTitle}
                className="flex gap-2 overflow-x-auto pb-2 mb-4 scroll-smooth"
              >
                {data.monthlyGuides.map((g, idx) => {
                  const active = idx === safeMonthIdx;
                  return (
                    <button
                      key={g._id}
                      ref={(el) => {
                        monthBtnRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setMonthPaused(true);
                        setActiveMonthIdx(idx);
                      }}
                      className={`min-h-[42px] px-4 py-2 text-xs font-semibold rounded-[8px] whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-[#D81B60] text-white shadow-sm'
                          : 'bg-[#F5F8FC] text-[#12306B] hover:bg-[#E8F1FB]'
                      }`}
                    >
                      {getMonthLabel(lang, g.month)}
                    </button>
                  );
                })}
              </div>

              {selectedGuide && (
                <div
                  key={selectedGuide._id}
                  onTouchStart={handleMonthTouchStart}
                  onTouchEnd={handleMonthTouchEnd}
                  className="bg-[#F5F8FC] border border-slate-100 rounded-[16px] p-5 sm:p-6 md:p-7 transition-all duration-300"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#12306B]">
                        {getMonthLabel(lang, selectedGuide.month)}
                      </h3>
                      <p className="mt-2 text-base sm:text-sm text-[#0F172A] leading-relaxed">
                        {pickLang(lang, selectedGuide.summary, selectedGuide.summaryBn)}
                      </p>
                      {pickLang(lang, selectedGuide.tips, selectedGuide.tipsBn) && (
                        <p className="mt-2 text-sm sm:text-xs text-[#64748B]">
                          {pickLang(lang, selectedGuide.tips, selectedGuide.tipsBn)}
                        </p>
                      )}
                    </div>
                    {monthCount > 1 && (
                      <span className="shrink-0 text-xs font-semibold text-[#64748B] tabular-nums">
                        {safeMonthIdx + 1} / {monthCount}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {monthCount > 1 && (
                <div className="mt-4 flex items-center justify-center gap-1.5 flex-wrap">
                  {data.monthlyGuides.map((g, idx) => {
                    const active = idx === safeMonthIdx;
                    return (
                      <button
                        key={`dot-${g._id}`}
                        type="button"
                        aria-label={`${getMonthLabel(lang, g.month)}`}
                        aria-current={active ? 'true' : undefined}
                        onClick={() => {
                          setMonthPaused(true);
                          setActiveMonthIdx(idx);
                        }}
                        className={`h-2 rounded-full transition-all ${
                          active
                            ? 'w-6 bg-[#D81B60]'
                            : 'w-2 bg-slate-300 hover:bg-[#2B6CB0]'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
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
            {data.banners.map((ban) => {
              const bTitle = pickLang(lang, ban.title, ban.titleBn);
              const bBadge = pickLang(lang, ban.badge, ban.badgeBn);
              const bSubtitle = pickLang(lang, ban.subtitle, ban.subtitleBn);
              const bCta = pickLang(lang, ban.ctaLabel, ban.ctaLabelBn) || dict.common.learnMore;
              return (
                <div key={ban._id} className="group relative rounded-[16px] overflow-hidden min-h-[260px] sm:min-h-[280px] flex items-end bg-[#12306B]">
                  {ban.image?.url && (
                    <div className="absolute inset-0 w-full h-full overflow-hidden" aria-hidden="true">
                      <SafeNextImage
                        src={ban.image.url}
                        alt={bTitle}
                        className="w-full h-full"
                        sizes={data.banners.length === 1 ? '100vw' : '(max-width: 1024px) 100vw, 50vw'}
                        disableZoom
                      />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/90 via-[#12306B]/55 to-[#0C2250]/15" />
                  <div className="relative z-10 p-5 sm:p-7 text-white max-w-xl">
                    {bBadge && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FBF3E0] mb-1">{bBadge}</p>}
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-balance">{bTitle}</h3>
                    {bSubtitle && <p className="mt-2 text-sm sm:text-base text-slate-100">{bSubtitle}</p>}
                    {ban.ctaHref && (
                      <Link href={ban.ctaHref} className="mt-4 min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-xs font-semibold rounded-[10px]">
                        {bCta}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Travel Leads CTA */}
      <section className="py-12 sm:py-14 bg-[#12306B] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-shine">{dict.home.ctaTitle}</h2>
            <p className="mt-2 text-base sm:text-sm text-slate-200">
              {dict.home.ctaSubtitle}
            </p>
          </div>
          <Link href="/plan-trip" className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] whitespace-nowrap">
            {dict.home.ctaButton}
          </Link>
        </div>
      </section>

      {/* Latest Blogs (hidden when empty) */}
      {data.blogs.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionTitle eyebrow={dict.home.blogsEyebrow} title={dict.home.blogsTitle} />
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
              {data.blogs.map((post) => {
                const pTitle = pickLang(lang, post.title, post.titleBn);
                const pCat = pickLang(lang, post.category, post.categoryBn);
                const pExcerpt = pickLang(lang, post.excerpt, post.excerptBn);
                return (
                  <Link key={post._id} href={`/blogs/${post.slug}`} className="group card-surface overflow-hidden flex flex-col">
                    <div className="aspect-[16/10] bg-[#F5F8FC]">
                      <SafeNextImage src={post.coverImage?.url} alt={pTitle} className="w-full h-full" />
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <p className="text-xs text-[#64748B] mb-2">{pCat} · {post.readMinutes} {dict.common.minRead}</p>
                      <h3 className="font-display text-base font-bold text-[#12306B] group-hover:text-[#D81B60] line-clamp-2">{pTitle}</h3>
                      <p className="mt-2 text-xs text-[#64748B] line-clamp-3 flex-1">{pExcerpt}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Accordion (hidden when empty) */}
      {data.faqs.length > 0 && (
        <section className="py-16 bg-[#F5F8FC]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionTitle eyebrow={dict.home.faqsEyebrow} title={dict.home.faqsTitle} align="center" />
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
                      <span className="font-display text-base sm:text-[15px] font-semibold text-[#12306B]">{pickLang(lang, faq.question, faq.questionBn)}</span>
                      <ChevronDown className={`w-5 h-5 text-[#2B6CB0] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-slate-100 text-base sm:text-sm text-[#64748B] leading-relaxed">
                        {pickLang(lang, faq.answer, faq.answerBn)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Airlines We Assist With (hidden when empty) */}
      {airlines.length > 0 && (
        <section className="py-14 sm:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-6 sm:mb-8">
              <SectionTitle
                eyebrow={dict.home.flightCardEyebrow}
                title={dict.airTicket.airlinesTitle}
              />
              <Link
                href="/air-ticket"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B6CB0] hover:text-[#D81B60] shrink-0 mb-2 sm:mb-10 transition-colors"
              >
                {dict.home.flightCardBtn}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <AirlinesGrid airlines={airlines} linkToAirTicket />
          </div>
        </section>
      )}
    </>
  );
}
