'use client';

import Link from 'next/link';
import { Plane } from 'lucide-react';
import { SafeNextImage } from '@/components/ui';
import { useLanguage } from '@/context/LanguageContext';
import { getScopeLabel } from '@/lib/i18n';
import type { Airline } from '@/lib/types';

export function AirlinesGrid({
  airlines,
  linkToAirTicket = false,
}: {
  airlines: Airline[];
  linkToAirTicket?: boolean;
}) {
  const { lang, dict } = useLanguage();

  if (!airlines.length) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-4 sm:gap-5">
      {airlines.map((airline) => {
        const imageSrc = airline.logo?.url || airline.logo?.thumbUrl || '';
        const scopeLabel =
          airline.scope === 'both' || !airline.scope
            ? dict.airTicket.scopeBoth
            : getScopeLabel(lang, airline.scope);

        const cardBody = (
          <>
            <div className="relative w-full aspect-[16/10] bg-[#E8F1FB] overflow-hidden">
              {imageSrc ? (
                <SafeNextImage
                  src={imageSrc}
                  alt={airline.name}
                  className="w-full h-full"
                  imgClassName="object-cover"
                  sizes="(max-width: 640px) 48vw, (max-width: 1024px) 30vw, 280px"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#E8F1FB] to-[#D5E6FA] text-[#2B6CB0]">
                  <Plane className="w-8 h-8" strokeWidth={1.6} />
                </div>
              )}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0C2250]/20 to-transparent"
                aria-hidden="true"
              />
            </div>
            <div className="px-3.5 py-3 sm:px-4 sm:py-3.5 flex items-center justify-between gap-2 bg-white">
              <div className="min-w-0 text-left">
                <span className="block text-sm font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors leading-snug line-clamp-1">
                  {airline.name}
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-[#64748B] leading-snug">
                  {scopeLabel}
                </span>
              </div>
              <span
                className="w-7 h-7 rounded-full bg-[#E8F1FB] group-hover:bg-[#FCE4EC] text-[#2B6CB0] group-hover:text-[#D81B60] inline-flex items-center justify-center shrink-0 transition-colors"
                aria-hidden="true"
              >
                <Plane className="w-3.5 h-3.5" />
              </span>
            </div>
          </>
        );

        const cardClass =
          'group bg-white rounded-[16px] overflow-hidden border border-slate-200/80 shadow-[0_4px_18px_rgba(18,48,107,0.06)] hover:shadow-[0_14px_30px_rgba(18,48,107,0.14)] hover:-translate-y-1 hover:border-[#2B6CB0]/35 transition-all duration-250 flex flex-col h-full';

        if (linkToAirTicket) {
          return (
            <Link
              key={airline._id}
              href="/air-ticket"
              className={cardClass}
              aria-label={airline.name}
            >
              {cardBody}
            </Link>
          );
        }

        return (
          <div key={airline._id} className={cardClass}>
            {cardBody}
          </div>
        );
      })}
    </div>
  );
}
