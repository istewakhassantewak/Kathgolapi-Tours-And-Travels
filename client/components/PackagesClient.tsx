'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import { PackageCard } from '@/components/PackageCard';
import { EmptyState, SectionTitle, SkeletonCard } from '@/components/ui';
import { useLanguage } from '@/context/LanguageContext';
import { apiRequest } from '@/lib/api';
import { getPackageTypeLabel, getScopeLabel, getTravelerTypeLabel } from '@/lib/i18n';
import type { TourPackage } from '@/lib/types';

function normalizeScope(raw: string | null): '' | 'domestic' | 'international' {
  if (raw === 'domestic' || raw === 'international') return raw;
  return '';
}

const SCOPE_TAB_VALUES: Array<'' | 'domestic' | 'international'> = [
  '',
  'domestic',
  'international',
];

export function PackagesClient() {
  const { lang, dict } = useLanguage();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [q, setQ] = useState(params.get('q') || '');
  const [scope, setScope] = useState<'' | 'domestic' | 'international'>(() =>
    normalizeScope(params.get('scope'))
  );
  const [packageType, setPackageType] = useState(params.get('packageType') || '');
  const [travelerType, setTravelerType] = useState(params.get('travelerType') || '');
  const [duration, setDuration] = useState(params.get('duration') || '');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<TourPackage[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Sync scope if URL query changes via external link navigation
  const urlScope = normalizeScope(params.get('scope'));
  useEffect(() => {
    setScope(urlScope);
    setPage(1);
  }, [urlScope]);

  const handleScopeChange = (next: '' | 'domestic' | 'international') => {
    setScope(next);
    setPage(1);
    const qs = new URLSearchParams(params.toString());
    if (next) qs.set('scope', next);
    else qs.delete('scope');
    const queryStr = qs.toString();
    router.replace(queryStr ? `${pathname}?${queryStr}` : pathname, { scroll: false });
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (q.trim()) qs.set('q', q.trim());
      if (scope) qs.set('scope', scope);
      if (packageType) qs.set('packageType', packageType);
      if (travelerType) qs.set('travelerType', travelerType);
      if (duration) qs.set('duration', duration);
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
      setError(err instanceof Error ? err.message : dict.packages.loadErrorTitle);
    } finally {
      setLoading(false);
    }
  }, [q, scope, packageType, travelerType, duration, sort, page, dict.packages.loadErrorTitle]);

  useEffect(() => {
    void load();
  }, [load]);

  const reset = () => {
    setQ('');
    setPackageType('');
    setTravelerType('');
    setDuration('');
    setSort('');
    setPage(1);
    handleScopeChange('');
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-8">
          <SectionTitle
            eyebrow={dict.packages.exploreEyebrow}
            title={dict.packages.pageTitle}
            subtitle={dict.packages.pageSubtitle}
          />

          <div
            role="tablist"
            aria-label={dict.packages.tabsAria}
            className="inline-flex w-full sm:w-auto p-1 bg-white rounded-[12px] shadow-[0_2px_12px_rgba(18,48,107,0.06)] border border-slate-100 self-start md:mb-10"
          >
            {SCOPE_TAB_VALUES.map((tabVal) => {
              const active = scope === tabVal;
              return (
                <button
                  key={tabVal || 'all'}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleScopeChange(tabVal)}
                  className={`flex-1 sm:flex-none min-h-[44px] px-4 sm:px-5 py-2 text-sm font-semibold rounded-[8px] whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#12306B] text-white'
                      : 'text-[#64748B] hover:text-[#12306B]'
                  }`}
                >
                  {getScopeLabel(lang, tabVal || 'all')}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <aside className="lg:col-span-3 min-w-0 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                aria-expanded={filtersOpen}
                className="lg:hidden min-h-[44px] inline-flex items-center gap-2 font-display text-sm font-bold text-[#12306B]"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#2B6CB0]" />
                {filtersOpen ? dict.packages.hideFilters : dict.packages.showFilters}
              </button>
              <h2 className="hidden lg:inline-flex font-display text-sm font-bold text-[#12306B] items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#2B6CB0]" /> {dict.packages.filtersTitle}
              </h2>
              <button
                type="button"
                onClick={reset}
                className="min-h-[44px] lg:min-h-0 px-2 text-xs font-semibold text-[#D81B60] hover:underline"
              >
                {dict.common.reset}
              </button>
            </div>

            <div className={`${filtersOpen ? 'block' : 'hidden'} lg:block space-y-4 mt-4 lg:mt-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100`}>
              <div>
                <label htmlFor="pkg-filter-q" className="block text-xs font-semibold text-[#12306B] mb-1">{dict.common.search}</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="pkg-filter-q"
                    value={q}
                    onChange={(e) => { setQ(e.target.value); setPage(1); }}
                    placeholder={dict.packages.searchPlaceholder}
                    className="w-full min-h-[44px] pl-9 pr-3 py-2 text-base sm:text-sm border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="pkg-filter-scope" className="block text-xs font-semibold text-[#12306B] mb-1">{dict.packages.regionLabel}</label>
                <select
                  id="pkg-filter-scope"
                  value={scope}
                  onChange={(e) => handleScopeChange(normalizeScope(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-200 rounded-[10px] bg-white"
                >
                  <option value="">{dict.packages.allRegions}</option>
                  <option value="domestic">{dict.packages.domesticOption}</option>
                  <option value="international">{dict.common.international}</option>
                </select>
              </div>

              <div>
                <label htmlFor="pkg-filter-type" className="block text-xs font-semibold text-[#12306B] mb-1">{dict.packages.typeLabel}</label>
                <select id="pkg-filter-type" value={packageType} onChange={(e) => { setPackageType(e.target.value); setPage(1); }} className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-200 rounded-[10px] bg-white">
                  <option value="">{dict.packages.allTypes}</option>
                  <option value="tour">{getPackageTypeLabel(lang, 'tour')}</option>
                  <option value="umrah">{getPackageTypeLabel(lang, 'umrah')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="pkg-filter-traveler-type" className="block text-xs font-semibold text-[#12306B] mb-1">{dict.packages.travelStyleLabel}</label>
                <select id="pkg-filter-traveler-type" value={travelerType} onChange={(e) => { setTravelerType(e.target.value); setPage(1); }} className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-200 rounded-[10px] bg-white">
                  <option value="">{dict.packages.allTravelStyles}</option>
                  <option value="individual">{getTravelerTypeLabel(lang, 'individual')}</option>
                  <option value="couple">{getTravelerTypeLabel(lang, 'couple')}</option>
                  <option value="group">{getTravelerTypeLabel(lang, 'group')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="pkg-filter-duration" className="block text-xs font-semibold text-[#12306B] mb-1">{dict.packages.durationLabelFilter}</label>
                <select id="pkg-filter-duration" value={duration} onChange={(e) => { setDuration(e.target.value); setPage(1); }} className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-200 rounded-[10px] bg-white">
                  <option value="">{dict.home.durationAny}</option>
                  <option value="1-3">{dict.home.duration1to3}</option>
                  <option value="4-6">{dict.home.duration4to6}</option>
                  <option value="7-9">{dict.home.duration7to9}</option>
                  <option value="10+">{dict.home.duration10Plus}</option>
                </select>
              </div>

              <div>
                <label htmlFor="pkg-filter-sort" className="block text-xs font-semibold text-[#12306B] mb-1">{dict.packages.sortLabel}</label>
                <select id="pkg-filter-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-200 rounded-[10px] bg-white">
                  <option value="">{dict.packages.sortFeatured}</option>
                  <option value="rating">{dict.packages.sortRating}</option>
                </select>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-9">
            <p className="text-base sm:text-sm text-[#64748B] mb-5 tabular-nums">
              {loading
                ? dict.packages.loadingPackages
                : `${total.toLocaleString('en-IN')} ${total === 1 ? dict.packages.foundSingular : dict.packages.foundPlural}`}
            </p>

            {error ? (
              <EmptyState
                title={dict.packages.loadErrorTitle}
                description={error}
                action={
                  <button
                    type="button"
                    onClick={() => void load()}
                    className="inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
                  >
                    {dict.common.tryAgain}
                  </button>
                }
              />
            ) : loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : items.length === 0 ? (
              <EmptyState
                title={dict.packages.emptyTitle}
                description={dict.packages.emptyDesc}
                action={
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-block px-5 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px]"
                  >
                    {dict.packages.clearFilters}
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {items.map((pkg) => <PackageCard key={pkg._id} pkg={pkg} />)}
                </div>
                {totalPages > 1 && (
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setPage(i + 1)}
                        aria-current={page === i + 1 ? 'page' : undefined}
                        className={`min-w-[44px] min-h-[44px] rounded-[10px] text-sm font-semibold tabular-nums ${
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
