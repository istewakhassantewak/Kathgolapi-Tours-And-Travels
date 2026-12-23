'use client';

import Link from 'next/link';
import { RefreshCw, WifiOff } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function RouteError({
  reset,
  title,
  description,
}: {
  reset: () => void;
  title?: string;
  description?: string;
}) {
  const { dict } = useLanguage();
  return (
    <div className="min-h-[60vh] bg-[#F5F8FC] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-[16px] shadow-[0_8px_30px_rgba(18,48,107,0.08)] border border-slate-100 p-6 sm:p-8 text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#E8F1FB] text-[#2B6CB0] flex items-center justify-center mb-4">
          <WifiOff className="w-6 h-6" />
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-[#12306B]">
          {title || dict.common.errorTitle}
        </h1>
        <p className="mt-2.5 text-sm text-[#64748B] leading-relaxed">
          {description || dict.common.errorSubtitle}
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            {dict.common.tryAgain}
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-[#12306B] text-sm font-semibold rounded-[10px] transition-colors"
          >
            {dict.common.goToHome}
          </Link>
        </div>
      </div>
    </div>
  );
}
