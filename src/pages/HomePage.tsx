import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  ChevronDown,
  Clock,
  Headphones,
  MapPin,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  AnimatedNumber,
  CategoryIcon,
  PackageCard,
  SafeImage,
  SectionTitle,
  SeoHead,
  SkeletonCard,
} from '../components/Common';
import { useApp } from '../context/AppContext';
import { MONTHS_LIST } from '../data/seedData';
import type { TravelScope } from '../types';

export function HomePage() {
  const { catalog, catalogLoading, isAdmin } = useApp();
  const navigate = useNavigate();

  const [searchDestination, setSearchDestination] = useState('');
  const [searchDuration, setSearchDuration] = useState('');
  const [pkgTab, setPkgTab] = useState<TravelScope>('domestic');
  const [destTab, setDestTab] = useState<TravelScope>('domestic');
  const [selectedMonth, setSelectedMonth] = useState('November');
  const [openFaqId, setOpenFaqId] = useState<string>('');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchDestination.trim()) params.set('q', searchDestination.trim());
    if (searchDuration) params.set('duration', searchDuration);
    navigate(`/packages${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const tabPackages = useMemo(
    () => catalog.packages.filter((p) => p.scope === pkgTab).slice(0, 4),
    [catalog.packages, pkgTab]
  );

  const tabDestinations = useMemo(
    () => catalog.destinations.filter((d) => d.scope === destTab).slice(0, 4),
    [catalog.destinations, destTab]
  );

  const monthlyDestinations = useMemo(
    () => catalog.destinations.filter((d) => d.bestMonths.includes(selectedMonth)).slice(0, 4),
    [catalog.destinations, selectedMonth]
  );

  const trustItems = [
    {
      icon: ShieldCheck,
      title: 'Verified Operators',
      desc: 'Every partner is license-checked and guest reviewed.',
    },
    {
      icon: BadgeCheck,
      title: 'Transparent Pricing',
      desc: 'Clear inclusions and zero surprise resort charges.',
    },
    {
      icon: Clock,
      title: 'Fast Custom Quotes',
      desc: 'Tailored itineraries sent within a few business hours.',
    },
    {
      icon: Headphones,
      title: 'Dedicated Trip Support',
      desc: 'Direct coordinator assistance from planning to return.',
    },
  ];

  return (
    <>
      <SeoHead
        title="Kathgolapi Tours and Travels – Curated Holiday Packages"
        description="Explore curated domestic and international tour packages, top destinations, verified tour operators, and custom trip planning with Kathgolapi Tours and Travels."
      />

      {/* 1. Hero with overlapping floating search bar */}
      <section className="relative bg-[#0C2250] pb-20 md:pb-24">
        <div className="relative h-[470px] md:h-[520px] w-full overflow-hidden bg-gradient-to-br from-[#0C2250] via-[#12306B] to-[#1D4E89]">
          {catalog.settings.heroImage ? (
            <>
              <SafeImage
                src={catalog.settings.heroImage}
                alt={catalog.settings.brandName}
                className="w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#0C2250]/90 via-[#12306B]/70 to-[#0C2250]/25"
                aria-hidden="true"
              />
            </>
          ) : (
            <div
              className="absolute inset-0 bg-[radial-gradient(circle_at_75%_30%,rgba(56,189,248,0.22),transparent_50%),radial-gradient(circle_at_20%_80%,rgba(216,27,96,0.16),transparent_45%)]"
              aria-hidden="true"
            />
          )}
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="max-w-2xl">
                <p className="inline-block text-xs font-semibold uppercase tracking-[0.16em] text-shine mb-3">
                  {catalog.settings.brandName}
                </p>
                <h1 className="font-display text-[36px] sm:text-[42px] lg:text-[48px] font-bold leading-[1.15] text-shine">
                  {catalog.settings.heroTitle || 'Your Next Journey Starts Here'}
                </h1>
                {catalog.settings.heroSubtitle && (
                  <p className="mt-4 text-base md:text-lg text-slate-100 leading-relaxed max-w-xl">
                    {catalog.settings.heroSubtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Floating Search Bar */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 md:-mt-14 relative z-10">
          <form
            onSubmit={handleHeroSearch}
            className="bg-white rounded-[16px] shadow-[0_12px_36px_rgba(18,48,107,0.18)] p-3 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
          >
            <div className="md:col-span-6 relative">
              <label htmlFor="hero-dest" className="block text-[11px] font-semibold text-[#64748B] px-3 mb-0.5">
                Where would you like to go?
              </label>
              <div className="flex items-center px-3">
                <MapPin className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                <input
                  id="hero-dest"
                  type="text"
                  value={searchDestination}
                  onChange={(e) => setSearchDestination(e.target.value)}
                  placeholder="Search a destination or package..."
                  className="w-full py-1.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-4 md:border-l md:border-slate-200 md:pl-3">
              <label htmlFor="hero-dur" className="block text-[11px] font-semibold text-[#64748B] px-3 md:px-0 mb-0.5">
                Duration
              </label>
              <div className="flex items-center px-3 md:px-0">
                <Calendar className="w-4 h-4 text-[#2B6CB0] shrink-0 mr-2" />
                <select
                  id="hero-dur"
                  value={searchDuration}
                  onChange={(e) => setSearchDuration(e.target.value)}
                  className="w-full py-1.5 text-sm text-[#0F172A] bg-transparent focus:outline-none"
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
                className="w-full h-12 inline-flex items-center justify-center gap-2 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 2. Trust Badges */}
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
                  <h3 className="font-display text-sm font-semibold text-[#12306B]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Stats Counters (editable from Admin, hidden when empty) */}
      {catalog.settings.stats.length > 0 && (
        <section className="bg-[#F5F8FC] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {catalog.settings.stats.map((stat, idx) => (
                <div
                  key={`${stat.label}-${idx}`}
                  className="bg-white rounded-[16px] p-6 text-center shadow-[0_4px_20px_rgba(18,48,107,0.06)]"
                >
                  <p className="font-display text-3xl md:text-4xl font-bold text-shine-dark tabular-nums">
                    <AnimatedNumber value={stat.value} delayMs={idx * 180} />
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A]">{stat.label}</p>
                  {stat.detail && <p className="mt-0.5 text-xs text-[#64748B]">{stat.detail}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Popular Packages (Domestic / International tabs) */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <SectionTitle
              eyebrow="Handpicked Itineraries"
              title="Popular Tour Packages"
              subtitle="Well-paced holidays with verified stays, scenic routes, and transparent pricing."
            />
            <div className="inline-flex p-1 bg-[#F5F8FC] rounded-[10px] self-start md:self-auto mb-10 md:mb-10">
              {(['domestic', 'international'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPkgTab(tab)}
                  className={`px-5 py-2 text-sm font-semibold rounded-[8px] capitalize transition-colors whitespace-nowrap ${
                    pkgTab === tab
                      ? 'bg-[#12306B] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#12306B]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {catalogLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : tabPackages.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {tabPackages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
              <div className="mt-10 text-center">
                <Link
                  to={`/packages?scope=${pkgTab}`}
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#12306B] text-[#12306B] hover:bg-[#12306B] hover:text-white text-sm font-semibold rounded-[10px] transition-colors"
                >
                  View All {pkgTab === 'domestic' ? 'Domestic' : 'International'} Packages
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </>
          ) : (
            <div className="bg-[#F5F8FC] rounded-[16px] border border-slate-100 p-10 text-center">
              <h3 className="font-display text-lg font-bold text-[#12306B]">
                No {pkgTab} tour packages published yet
              </h3>
              <p className="mt-2 text-sm text-[#64748B] max-w-md mx-auto">
                Our team is preparing upcoming departures. Request a custom itinerary or sign in to publish packages.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to={isAdmin ? '/admin/packages' : '/plan-trip'}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors"
                >
                  {isAdmin ? 'Open Admin Panel' : 'Request a Custom Quote'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Featured Tour Operators */}
      {catalog.operators.length > 0 && (
      <section className="py-16 md:py-20 bg-[#F5F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Trusted Network"
            title="Featured Tour Operators"
            subtitle="Experienced local specialists vetted for service quality, licensing, and fast responses."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {catalog.operators.slice(0, 4).map((op) => (
              <Link
                key={op.id}
                to={`/operators/${op.slug}`}
                className="group card-surface p-6 flex flex-col h-full"
              >
                <div className="flex items-center gap-3.5 mb-4">
                  <SafeImage
                    src={op.logo}
                    alt={op.name}
                    className="w-12 h-12 rounded-[10px] object-cover border border-slate-100 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors truncate">
                      {op.name}
                    </h3>
                    <p className="text-xs text-[#64748B] truncate">{op.location}</p>
                  </div>
                </div>
                <p className="text-xs font-semibold text-[#2B6CB0] mb-2">{op.specialty}</p>
                <p className="text-xs text-[#64748B] leading-relaxed line-clamp-3 flex-1">
                  {op.bio}
                </p>
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#C8921F] text-[#C8921F]" />
                    {op.rating.toFixed(1)}
                  </span>
                  <span className="text-[#64748B] tabular-nums">{op.toursCompleted}+ tours</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 6. Top Destinations (Domestic / International tabs) */}
      {catalog.destinations.length > 0 && (
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <SectionTitle
              eyebrow="Where to Go"
              title="Top Destinations"
              subtitle="Explore coastal escapes, highland valleys, and iconic heritage cities."
            />
            <div className="inline-flex p-1 bg-[#F5F8FC] rounded-[10px] self-start md:self-auto mb-10">
              {(['domestic', 'international'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDestTab(tab)}
                  className={`px-5 py-2 text-sm font-semibold rounded-[8px] capitalize transition-colors whitespace-nowrap ${
                    destTab === tab
                      ? 'bg-[#12306B] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#12306B]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {tabDestinations.map((dest) => (
              <Link
                key={dest.id}
                to={`/destinations/${dest.slug}`}
                className="group relative rounded-[16px] overflow-hidden aspect-[3/4] block shadow-[0_4px_20px_rgba(18,48,107,0.1)]"
              >
                <SafeImage
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover card-image-zoom"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/90 via-[#0C2250]/25 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-xs text-[#FBF3E0] font-medium mb-1">{dest.country}</p>
                  <h3 className="font-display text-xl font-bold leading-tight">{dest.name}</h3>
                  <p className="mt-1.5 text-xs text-slate-200 tabular-nums">
                    Packages from ${dest.startingPrice.toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 7. Holidays by Travel Theme */}
      {catalog.categories.length > 0 && (
      <section className="py-16 md:py-20 bg-[#F5F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Travel Styles"
            title="Holidays by Travel Theme"
            subtitle="Pick the mood that fits your trip—from wildlife trails to peaceful coastlines."
            align="center"
          />

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {catalog.categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                to={`/themes/${cat.slug}`}
                className="group card-surface p-5 text-center flex flex-col items-center"
              >
                <div className="w-14 h-14 rounded-full bg-[#E8F1FB] group-hover:bg-[#D81B60] text-[#2B6CB0] group-hover:text-white flex items-center justify-center transition-colors mb-3.5">
                  <CategoryIcon name={cat.iconName} className="w-6 h-6" />
                </div>
                <h3 className="font-display text-sm font-semibold text-[#12306B] group-hover:text-[#D81B60] transition-colors">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-[11px] text-[#64748B] line-clamp-2">{cat.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 8. Places to Visit by Month */}
      {catalog.destinations.length > 0 && (
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Best Season Guide"
            title="Places to Visit by Month"
            subtitle="Select your travel month to see destinations with ideal skies and weather."
          />

          <div className="flex flex-wrap gap-2 mb-8">
            {MONTHS_LIST.map((month) => (
              <button
                key={month}
                type="button"
                onClick={() => setSelectedMonth(month)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap ${
                  selectedMonth === month
                    ? 'bg-[#D81B60] text-white'
                    : 'bg-[#F5F8FC] text-[#12306B] hover:bg-[#E8F1FB]'
                }`}
              >
                {month}
              </button>
            ))}
          </div>

          {monthlyDestinations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {monthlyDestinations.map((dest) => (
                <Link
                  key={dest.id}
                  to={`/destinations/${dest.slug}`}
                  className="group card-surface overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#F5F8FC]">
                    <SafeImage
                      src={dest.image}
                      alt={dest.name}
                      className="w-full h-full object-cover card-image-zoom"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#2B6CB0] font-medium">{dest.country} · Ideal in {selectedMonth}</p>
                    <h3 className="mt-1 font-display text-base font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors">
                      {dest.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#64748B] line-clamp-2">{dest.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="bg-[#F5F8FC] rounded-[16px] p-8 text-center">
              <p className="text-sm text-[#64748B]">
                No featured destinations are pinned for {selectedMonth} yet. Ask our specialists for seasonal suggestions.
              </p>
              <Link
                to="/plan-trip"
                className="inline-block mt-4 px-5 py-2.5 bg-[#12306B] text-white text-xs font-semibold rounded-[10px]"
              >
                Plan for {selectedMonth}
              </Link>
            </div>
          )}
        </div>
      </section>
      )}

      {/* 9. Promo Banners */}
      {catalog.banners.length > 0 && (
      <section className="py-12 bg-[#F5F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {catalog.banners.slice(0, 2).map((ban) => (
            <div
              key={ban.id}
              className="group relative rounded-[16px] overflow-hidden min-h-[260px] flex items-end shadow-[0_4px_20px_rgba(18,48,107,0.12)]"
            >
              <SafeImage
                src={ban.image}
                alt={ban.title}
                className="absolute inset-0 w-full h-full object-cover card-image-zoom"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/90 via-[#12306B]/60 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 p-7 text-white max-w-lg">
                {ban.badge && (
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FBF3E0] mb-1.5">
                    {ban.badge}
                  </p>
                )}
                <h3 className="font-display text-2xl font-bold leading-tight">{ban.title}</h3>
                <p className="mt-2 text-sm text-slate-200 leading-relaxed">{ban.subtitle}</p>
                <Link
                  to={ban.ctaHref || '/packages'}
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-xs font-semibold rounded-[10px] transition-colors"
                >
                  {ban.ctaLabel || 'Explore Now'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* 10. Travel Leads CTA */}
      <section className="py-14 bg-[#12306B] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-shine mb-2">
              Personalized Planning
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold leading-tight text-shine">
              Prefer a tailor-made trip built around your schedule?
            </h2>
            <p className="mt-2 text-sm text-slate-200 leading-relaxed">
              Share your travel dates, preferred destinations, and group size. Our specialists will compare verified stays and send a transparent quote at no cost.
            </p>
          </div>
          <Link
            to="/plan-trip"
            className="px-7 py-3.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0"
          >
            Request Free Quote
          </Link>
        </div>
      </section>

      {/* 11. Latest Blog Posts */}
      {catalog.blogs.length > 0 && (
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <SectionTitle
              eyebrow="Travel Journal"
              title="Latest Travel Guides"
              subtitle="Practical tips, seasonal breakdowns, and route ideas from our destination team."
            />
            <Link
              to="/blogs"
              className="text-sm font-semibold text-[#2B6CB0] hover:text-[#D81B60] mb-10 whitespace-nowrap"
            >
              Read all articles →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {catalog.blogs.slice(0, 4).map((post) => (
              <Link
                key={post.id}
                to={`/blogs/${post.slug}`}
                className="group card-surface overflow-hidden flex flex-col h-full"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#F5F8FC]">
                  <SafeImage
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover card-image-zoom"
                  />
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs text-[#64748B] mb-2">
                    {post.category} · {post.readMinutes} min read
                  </p>
                  <h3 className="font-display text-base font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors leading-snug line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#64748B] leading-relaxed line-clamp-3 flex-1">
                    {post.excerpt}
                  </p>
                  <p className="mt-4 text-xs font-medium text-[#12306B]">{post.publishedAt}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 12. FAQ Accordion */}
      {catalog.faqs.length > 0 && (
      <section className="py-16 md:py-20 bg-[#F5F8FC]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Common Questions"
            title="Frequently Asked Questions"
            subtitle="Everything you need to know before booking with Kathgolapi Tours and Travels."
            align="center"
          />

          <div className="space-y-3">
            {catalog.faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-white rounded-[14px] shadow-[0_4px_16px_rgba(18,48,107,0.06)] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
                  >
                    <span className="font-display text-[15px] font-semibold text-[#12306B]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#2B6CB0] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#64748B] leading-relaxed border-t border-slate-100 pt-3">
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
