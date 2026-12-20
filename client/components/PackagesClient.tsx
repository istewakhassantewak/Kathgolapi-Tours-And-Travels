'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import { PackageCard } from '@/components/PackageCard';
import { EmptyState, SectionTitle, SkeletonCard } from '@/components/ui';
import { apiRequest } from '@/lib/api';
import type { Theme, TourPackage } from '@/lib/types';

export function PackagesClient({ themes }: { themes: Theme[] }) {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [scope, setScope] = useState(params.get('scope') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [duration, setDuration] = useState(params.get('duration') || '');
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') || '');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<TourPackage[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (q.trim()) qs.set('q', q.trim());
      if (scope) qs.set('scope', scope);
      if (category) qs.set('category', category);
      if (duration) qs.set('duration', duration);
      if (maxPrice) qs.set('maxPrice', maxPrice);
      if (sort) qs.set('sort', sort);
      qs.set('page', String(page));
      qs.set('limit', '9');

      const data = await apiRequest<{
        items: TourPackage[];
        total: number;
        totalPages: number;
      }>(`/api/public/packages?${qs.toString()}`);

      setItems(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load packages.');
    } finally {
      setLoading(false);
    }
  }, [q, scope, category, duration, maxPrice, sort, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const reset = () => {
    setQ('');
    setScope('');
    setCategory('');
    setDuration('');
    setMaxPrice('');
    setSort('');
    setPage(1);
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Explore"
          title="Tour Packages"
          subtitle="Filter live tour packages by destination, duration, price, and travel theme."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#12306B] inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#2B6CB0]" /> Filters
              </h2>
              <button type="button" onClick={reset} className="text-xs font-semibold text-[#D81B60] hover:underline">
                Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1">Search</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={q}
                  onChange={(e) => { setQ(e.target.value); setPage(1); }}
                  placeholder="Destination or title"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1">Scope</label>
              <select value={scope} onChange={(e) => { setScope(e.target.value); setPage(1); }} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-[10px] bg-white">
                <option value="">All trips</option>
                <option value="domestic">Domestic</option>
                <option value="international">International</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1">Duration</label>
              <select value={duration} onChange={(e) => { setDuration(e.target.value); setPage(1); }} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-[10px] bg-white">
                <option value="">Any duration</option>
                <option value="1-3">1–3 nights</option>
                <option value="4-6">4–6 nights</option>
                <option value="7-9">7–9 nights</option>
                <option value="10+">10+ nights</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1">Theme</label>
              <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-[10px] bg-white">
                <option value="">All themes</option>
                {themes.map((t) => (
                  <option key={t._id} value={t.slug}>{t.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1">Max Price (৳ BDT)</label>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                placeholder="Any amount in ৳"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-[10px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1">Sort By</label>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-[10px] bg-white">
                <option value="">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </aside>

          <div className="lg:col-span-9">
            <p className="text-sm text-[#64748B] mb-5 tabular-nums">
              {loading ? 'Loading packages...' : `${total.toLocaleString('en-IN')} package${total === 1 ? '' : 's'} found`}
            </p>

            {error ? (
              <EmptyState title="Unable to load packages" description={error} />
            ) : loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : items.length === 0 ? (
              <EmptyState
                title="No packages found"
                description="Try adjusting your filters, or check back after new packages are published."
              />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {items.map((pkg) => <PackageCard key={pkg._id} pkg={pkg} />)}
                </div>
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setPage(i + 1)}
                        className={`w-10 h-10 rounded-[10px] text-sm font-semibold tabular-nums ${
                          page === i + 1 ? 'bg-[#12306B] text-white' : 'bg-white text-[#12306B] hover:bg-[#E8F1FB]'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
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
