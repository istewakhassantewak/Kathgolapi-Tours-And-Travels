import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Check } from 'lucide-react';
import { PackageCard, SafeImage, SectionTitle, SeoHead } from '../components/Common';
import { useApp } from '../context/AppContext';

export function DestinationsPage() {
  const { catalog } = useApp();
  const [tab, setTab] = useState<'all' | 'domestic' | 'international'>('all');

  const items = catalog.destinations.filter((d) => tab === 'all' || d.scope === tab);

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <SeoHead
        title="Destinations – Kathgolapi Tours and Travels"
        description="Explore top domestic and international travel destinations with seasonal guides and curated tour packages."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <SectionTitle
            eyebrow="Top Places"
            title="Destinations We Cover"
            subtitle="Discover where to travel next with best-season guidance and local operator support."
          />
          <div className="inline-flex p-1 bg-white rounded-[10px] shadow-sm mb-10 self-start">
            {(['all', 'domestic', 'international'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-4 py-2 text-xs font-semibold rounded-[8px] capitalize transition-colors ${
                  tab === key ? 'bg-[#12306B] text-white' : 'text-[#64748B] hover:text-[#12306B]'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-[16px] p-12 text-center shadow-[0_4px_20px_rgba(18,48,107,0.06)]">
            <h2 className="font-display text-lg font-bold text-[#12306B]">No destinations published yet</h2>
            <p className="mt-2 text-sm text-[#64748B]">
              Published domestic and international destinations will appear here automatically.
            </p>
            <Link
              to="/plan-trip"
              className="mt-5 inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
            >
              Request a Custom Trip
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((dest) => (
              <Link
                key={dest.id}
                to={`/destinations/${dest.slug}`}
                className="group card-surface overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover card-image-zoom"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-[#2B6CB0] font-medium capitalize">
                    {dest.country} · {dest.scope}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors">
                    {dest.name}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed flex-1">{dest.tagline}</p>
                  <p className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-[#12306B] tabular-nums">
                    From ${dest.startingPrice.toLocaleString()} / person
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DestinationDetailPage() {
  const { slug } = useParams();
  const { catalog } = useApp();
  const dest = catalog.destinations.find((d) => d.slug === slug);

  if (!dest) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#12306B]">Destination not found</h1>
        <Link to="/destinations" className="mt-5 inline-block px-5 py-2.5 bg-[#12306B] text-white text-sm font-semibold rounded-[10px]">
          All Destinations
        </Link>
      </div>
    );
  }

  const related = catalog.packages.filter((p) => p.destinationSlug === dest.slug);

  return (
    <div className="bg-[#F5F8FC] min-h-screen pb-16">
      <SeoHead title={`${dest.name} Travel Guide – Kathgolapi Tours and Travels`} description={dest.tagline} />
      <div className="relative h-[340px] md:h-[400px] overflow-hidden">
        <SafeImage src={dest.image} alt={dest.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/90 via-[#12306B]/45 to-transparent" />
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-10 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FBF3E0] mb-1">
              {dest.country} · {dest.scope}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold">{dest.name}</h1>
            <p className="mt-2 text-sm md:text-base text-slate-200 max-w-2xl">{dest.tagline}</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-[16px] p-6 md:p-8 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
            <h2 className="font-display text-xl font-bold text-[#12306B] mb-3">Overview</h2>
            <p className="text-sm md:text-[15px] text-[#0F172A] leading-relaxed">{dest.description}</p>
            <h3 className="font-display text-base font-bold text-[#12306B] mt-6 mb-3">Key Highlights</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {dest.highlights.map((h) => (
                <p key={h} className="flex items-center gap-2 text-sm text-[#0F172A]">
                  <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                  {h}
                </p>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)] flex flex-col justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#12306B] flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-[#2B6CB0]" />
                Best Months to Visit
              </h3>
              <p className="text-sm text-[#64748B] leading-relaxed">
                {dest.bestMonths.join(' · ')}
              </p>
              <div className="mt-6 pt-5 border-t border-slate-100">
                <p className="text-xs text-[#64748B]">Packages starting from</p>
                <p className="font-display text-2xl font-bold text-[#12306B] tabular-nums">
                  ${dest.startingPrice.toLocaleString()}
                </p>
              </div>
            </div>
            <Link
              to={`/plan-trip?destination=${encodeURIComponent(dest.name)}`}
              className="mt-6 block w-full text-center px-5 py-3 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors"
            >
              Plan My {dest.name} Trip
            </Link>
          </div>
        </div>

        <section>
          <SectionTitle
            eyebrow="Available Tours"
            title={`Packages for ${dest.name}`}
          />
          {related.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#64748B]">No ready packages listed yet. Request a custom itinerary anytime.</p>
          )}
        </section>
      </div>
    </div>
  );
}
