'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, FileCheck2, Search } from 'lucide-react';
import { EmptyState, SafeNextImage } from '@/components/ui';
import { useLanguage } from '@/context/LanguageContext';
import { ISO_COUNTRIES } from '@/lib/countries';
import { getVisaTypeLabel, pickLang } from '@/lib/i18n';
import type { VisaService } from '@/lib/types';

export function VisaClient({
  items,
  countries,
}: {
  items: VisaService[];
  countries: string[];
}) {
  const { lang, dict } = useLanguage();
  const [countryFilter, setCountryFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const countryOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const c of ISO_COUNTRIES) {
      seen.set(c.name.toLowerCase(), c.name);
    }
    for (const c of countries) {
      const trimmed = c.trim();
      if (!trimmed || trimmed.toLowerCase() === 'any') continue;
      if (!seen.has(trimmed.toLowerCase())) {
        seen.set(trimmed.toLowerCase(), trimmed);
      }
    }
    return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
  }, [countries]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (countryFilter && item.country.toLowerCase() !== countryFilter.toLowerCase()) return false;
      if (typeFilter && item.visaType !== typeFilter) return false;
      if (q) {
        const hay = `${item.country} ${item.countryBn || ''} ${item.visaType} ${item.summary} ${item.summaryBn || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, countryFilter, typeFilter, searchQuery]);

  const reset = () => {
    setCountryFilter('');
    setTypeFilter('');
    setSearchQuery('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[16px] p-4 sm:p-5 shadow-[0_4px_20px_rgba(18,48,107,0.06)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="lg:col-span-5 min-w-0">
          <label htmlFor="visa-search" className="block text-xs font-semibold text-[#12306B] mb-1">
            {dict.common.search}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="visa-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={dict.visa.searchPlaceholder}
              className="w-full min-w-0 min-h-[44px] pl-9 pr-3 py-2 text-base sm:text-sm border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
            />
          </div>
        </div>
        <div className="lg:col-span-3 min-w-0">
          <label htmlFor="visa-country" className="block text-xs font-semibold text-[#12306B] mb-1">
            {dict.form.country}
          </label>
          <select
            id="visa-country"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="w-full min-w-0 min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-200 rounded-[10px] bg-white"
          >
            <option value="">{dict.visa.allCountries}</option>
            <option value="Any">{lang === 'bn' ? 'যেকোনো' : 'Any'}</option>
            {countryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-3 min-w-0">
          <label htmlFor="visa-type" className="block text-xs font-semibold text-[#12306B] mb-1">
            {dict.visa.allTypes}
          </label>
          <select
            id="visa-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full min-w-0 min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-200 rounded-[10px] bg-white"
          >
            <option value="">{dict.visa.allTypes}</option>
            <option value="tourist">{getVisaTypeLabel(lang, 'tourist')}</option>
            <option value="business">{getVisaTypeLabel(lang, 'business')}</option>
            <option value="student">{getVisaTypeLabel(lang, 'student')}</option>
            <option value="work">{getVisaTypeLabel(lang, 'work')}</option>
            <option value="medical">{getVisaTypeLabel(lang, 'medical')}</option>
            <option value="umrah">{getVisaTypeLabel(lang, 'umrah')}</option>
            <option value="other">{getVisaTypeLabel(lang, 'other')}</option>
          </select>
        </div>
        <div className="lg:col-span-1 min-w-0">
          <button
            type="button"
            onClick={reset}
            className="w-full min-h-[44px] px-3 py-2 text-xs font-semibold text-[#D81B60] border border-pink-100 hover:bg-pink-50 rounded-[10px]"
          >
            {dict.common.reset}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={items.length === 0 ? dict.visa.emptyPublishedTitle : dict.visa.emptyTitle}
          description={
            items.length === 0
              ? dict.visa.emptyPublishedDesc
              : dict.visa.emptyDesc
          }
          action={
            items.length === 0 ? (
              <Link
                href="/plan-trip?serviceType=visa"
                className="inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
              >
                {dict.visa.askAboutVisa}
              </Link>
            ) : (
              <button
                type="button"
                onClick={reset}
                className="inline-block px-5 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px]"
              >
                {dict.packages.clearFilters}
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const countryLabel = pickLang(lang, item.country, item.countryBn);
            const title =
              item.visaType === 'student' && item.country === 'Any'
                ? dict.home.studentVisaConsultancy
                : countryLabel;
            const summary = pickLang(lang, item.summary, item.summaryBn);
            const processing = pickLang(lang, item.processingTime, item.processingTimeBn);
            return (
              <Link
                key={item._id}
                href={`/visa/${item.slug}`}
                className="group card-surface overflow-hidden flex flex-col h-full"
              >
                <div className="aspect-[16/10] relative bg-[#E8F1FB]">
                  {item.image?.url ? (
                    <SafeNextImage
                      src={item.image.thumbUrl || item.image.url}
                      alt={`${title} ${getVisaTypeLabel(lang, item.visaType)}`}
                      className="w-full h-full"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#2B6CB0]">
                      <FileCheck2 className="w-10 h-10" />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 bg-[#12306B] text-white text-xs font-semibold px-3 py-1.5 rounded-[8px] shadow-sm">
                    {getVisaTypeLabel(lang, item.visaType)}
                  </span>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <h2 className="font-display text-xl font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors">
                    {title}
                  </h2>
                  {summary && (
                    <p className="mt-2 text-sm text-[#64748B] line-clamp-3 flex-1 leading-relaxed">
                      {summary}
                    </p>
                  )}

                  {processing && (
                    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#2B6CB0]" />
                        {processing}
                      </span>
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#D81B60]">
                    <span>{dict.visa.viewDetailsApply}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
