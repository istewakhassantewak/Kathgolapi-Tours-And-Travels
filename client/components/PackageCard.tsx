'use client';

import Link from 'next/link';
import { Heart, MapPin, Star, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getPackageDestinationLabel } from '@/lib/api';
import { getPackageTypeLabel, getTravelerTypeLabel, pickLang } from '@/lib/i18n';
import type { TourPackage } from '@/lib/types';
import { SafeNextImage } from './ui';

export function PackageCard({ pkg }: { pkg: TourPackage }) {
  const { profile, toggleSavedPackage } = useAuth();
  const { lang, dict } = useLanguage();
  const isSaved = Boolean(profile?.savedPackages?.includes(pkg.slug));
  const title = pickLang(lang, pkg.title, pkg.titleBn);
  const route = pickLang(lang, pkg.route, pkg.routeBn);
  const destLabel = getPackageDestinationLabel(pkg, lang);
  const showTypeBadge = pkg.packageType && pkg.packageType !== 'tour';

  return (
    <article className="group card-surface overflow-hidden flex flex-col h-full">
      <div className="relative">
        <Link href={`/packages/${pkg.slug}`} className="block aspect-[4/3] bg-[#F5F8FC]">
          <SafeNextImage
            src={pkg.coverImage?.thumbUrl || pkg.coverImage?.url}
            alt={title}
            className="w-full h-full"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </Link>
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 max-w-[calc(100%-4.5rem)]">
          <span className="bg-[#12306B] text-white text-xs font-semibold px-3 py-1.5 rounded-[8px] shadow-sm tabular-nums">
            {pkg.days} {dict.common.days} / {pkg.nights} {dict.common.nights}
          </span>
          {showTypeBadge && (
            <span className="bg-[#C8921F] text-white text-xs font-semibold px-2.5 py-1.5 rounded-[8px] shadow-sm">
              {getPackageTypeLabel(lang, pkg.packageType || 'tour')}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => void toggleSavedPackage(pkg.slug)}
          aria-label={isSaved ? dict.packages.removeSaved : dict.packages.savePackage}
          className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white/95 flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
        >
          <Heart
            className={`w-5 h-5 ${isSaved ? 'fill-[#D81B60] text-[#D81B60]' : 'text-[#12306B]'}`}
          />
        </button>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-2">
          <span className="truncate">
            {[destLabel, pkg.categoryName].filter(Boolean).join(' · ')}
          </span>
          {pkg.rating > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-[#C8921F] text-[#C8921F]" />
              {pkg.rating.toFixed(1)}
            </span>
          )}
        </div>

        <Link href={`/packages/${pkg.slug}`}>
          <h3 className="font-display text-[19px] font-semibold text-[#12306B] group-hover:text-[#D81B60] transition-colors leading-snug line-clamp-2">
            {title}
          </h3>
        </Link>

        {route && (
          <p className="mt-2 text-xs text-[#64748B] flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#2B6CB0] shrink-0" />
            <span className="truncate">{route}</span>
          </p>
        )}

        {pkg.travelerTypes && pkg.travelerTypes.length > 0 && (
          <p className="mt-1.5 text-xs text-[#12306B] flex items-center gap-1.5 flex-wrap">
            <Users className="w-3.5 h-3.5 text-[#D81B60] shrink-0" />
            <span>
              {pkg.travelerTypes
                .map((type) => getTravelerTypeLabel(lang, type))
                .filter(Boolean)
                .join(' / ')}
            </span>
          </p>
        )}

        <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-[#64748B]">{dict.home.askForDetails}</p>
          <Link
            href={`/plan-trip?package=${encodeURIComponent(pkg.slug)}&destination=${encodeURIComponent(getPackageDestinationLabel(pkg, 'en'))}`}
            className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap"
          >
            {dict.common.sendEnquiry}
          </Link>
        </div>
      </div>
    </article>
  );
}
