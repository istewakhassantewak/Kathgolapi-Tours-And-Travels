import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { PackageCard, SectionTitle, SeoHead, SkeletonCard } from '../components/Common';
import { useApp } from '../context/AppContext';

const PAGE_SIZE = 6;

export function PackagesPage() {
  const { catalog, catalogLoading } = useApp();
  const [params, setParams] = useSearchParams();

  const [queryText, setQueryText] = useState(params.get('q') || '');
  const [scope, setScope] = useState(params.get('scope') || 'all');
  const [category, setCategory] = useState(params.get('category') || 'all');
  const [duration, setDuration] = useState(params.get('duration') || '');
  const [maxPrice, setMaxPrice] = useState(Number(params.get('maxPrice')) || 1500);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return catalog.packages.filter((pkg) => {
      if (scope !== 'all' && pkg.scope !== scope) return false;
      if (category !== 'all' && pkg.categorySlug !== category) return false;
      if (pkg.priceFrom > maxPrice) return false;
      if (duration) {
        if (duration === '1-3' && !(pkg.nights >= 1 && pkg.nights <= 3)) return false;
        if (duration === '4-6' && !(pkg.nights >= 4 && pkg.nights <= 6)) return false;
        if (duration === '7-9' && !(pkg.nights >= 7 && pkg.nights <= 9)) return false;
        if (duration === '10+' && pkg.nights < 10) return false;
      }
      if (q) {
        const hay = `${pkg.title} ${pkg.destinationName} ${pkg.route} ${pkg.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog.packages, queryText, scope, category, duration, maxPrice]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setQueryText('');
    setScope('all');
    setCategory('all');
    setDuration('');
    setMaxPrice(1500);
    setPage(1);
    setParams({});
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <SeoHead
        title="Tour Packages – Kathgolapi Tours and Travels"
        description="Browse domestic and international tour packages filtered by destination, duration, price, and travel theme."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Explore Packages"
          title="Domestic & International Tours"
          subtitle="Filter by destination, nights, budget, or travel theme to find the right itinerary."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-3 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#12306B] inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#2B6CB0]" />
                Filters
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#D81B60] hover:underline"
              >
                Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Search Destination</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={queryText}
                  onChange={(e) => {
                    setQueryText(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search destination or tour..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Trip Scope</label>
              <select
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-[10px] bg-white focus:outline-none focus:border-[#2B6CB0]"
              >
                <option value="all">All Trips</option>
                <option value="domestic">Domestic</option>
                <option value="international">International</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Duration</label>
              <select
                value={duration}
                onChange={(e) => {
                  setDuration(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-[10px] bg-white focus:outline-none focus:border-[#2B6CB0]"
              >
                <option value="">Any duration</option>
                <option value="1-3">1–3 nights</option>
                <option value="4-6">4–6 nights</option>
                <option value="7-9">7–9 nights</option>
                <option value="10+">10+ nights</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Travel Theme</label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-[10px] bg-white focus:outline-none focus:border-[#2B6CB0]"
              >
                <option value="all">All Themes</option>
                {catalog.categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#12306B] mb-1.5">
                <span>Max Price</span>
                <span className="tabular-nums text-[#2B6CB0]">${maxPrice.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={100}
                max={1500}
                step={50}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full accent-[#D81B60]"
              />
            </div>
          </aside>

          {/* Package Results */}
          <div className="lg:col-span-9">
            <div className="flex items-center justify-between mb-5 text-sm text-[#64748B]">
              <p className="tabular-nums">
                Showing <span className="font-semibold text-[#12306B]">{filtered.length}</span> package{filtered.length === 1 ? '' : 's'}
              </p>
            </div>

            {catalogLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : visible.length === 0 ? (
              <div className="bg-white rounded-[16px] p-12 text-center shadow-[0_4px_20px_rgba(18,48,107,0.06)]">
                <h3 className="font-display text-lg font-bold text-[#12306B]">
                  {catalog.packages.length === 0
                    ? 'No tour packages published yet'
                    : 'No packages match those filters'}
                </h3>
                <p className="mt-2 text-sm text-[#64748B]">
                  {catalog.packages.length === 0
                    ? 'Published packages will appear here as soon as they are added.'
                    : 'Try widening your price range or clearing a filter to browse more options.'}
                </p>
                {catalog.packages.length > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 px-5 py-2.5 bg-[#12306B] text-white text-sm font-semibold rounded-[10px]"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {visible.map((pkg) => (
                    <PackageCard key={pkg.id} pkg={pkg} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const n = i + 1;
                      return (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setPage(n)}
                          className={`w-10 h-10 rounded-[10px] text-sm font-semibold transition-colors tabular-nums ${
                            safePage === n
                              ? 'bg-[#12306B] text-white'
                              : 'bg-white text-[#12306B] hover:bg-[#E8F1FB]'
                          }`}
                        >
                          {n}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
