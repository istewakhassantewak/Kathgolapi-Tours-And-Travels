'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, Phone, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import type { SiteSettings } from '@/lib/types';

function cleanTel(raw: string): string {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/[^\d]/g, '');
  if (!digits) return '';
  return hasPlus ? `+${digits}` : digits;
}

function cleanWa(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

function getPageLabel(pathname: string): string {
  if (typeof document !== 'undefined' && document.title) {
    const cleaned = document.title
      .replace(/\s*[|–-]\s*Kathgolapi Tours and Travels.*$/i, '')
      .trim();
    if (cleaned) return cleaned;
  }
  if (!pathname || pathname === '/') return 'Home Page';
  const last = pathname.split('/').filter(Boolean).pop() || '';
  return last.replace(/-/g, ' ');
}

export function FloatingContactButtons({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { dict } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [openMenu, setOpenMenu] = useState<'phone' | 'whatsapp' | null>(null);
  const [waMessage, setWaMessage] = useState('Assalamu Alaikum! I would like to ask about a trip.');

  const phoneNumbers = [settings.contactPhone, settings.contactPhone2]
    .map((n) => (n || '').trim())
    .filter((n, i, arr) => n && cleanTel(n) && arr.indexOf(n) === i);

  const waNumbers = [settings.whatsappNumber, settings.whatsappNumber2]
    .map((n) => (n || '').trim())
    .filter((n, i, arr) => n && cleanWa(n) && arr.indexOf(n) === i);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const label = getPageLabel(pathname);
      const text =
        pathname && pathname !== '/'
          ? `Assalamu Alaikum! I would like to enquire about: ${label} (${pathname})`
          : 'Assalamu Alaikum! I would like to enquire about Kathgolapi Tours and Travels services.';
      setWaMessage(text);
    }, 60);
    setOpenMenu(null);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [openMenu]);

  if (phoneNumbers.length === 0 && waNumbers.length === 0) {
    return null;
  }

  const encodedMsg = encodeURIComponent(waMessage);

  return (
    <div
      ref={containerRef}
      className="fixed z-40 bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] flex flex-col items-end gap-2.5"
      aria-label="Quick contact"
    >
      {openMenu === 'phone' && phoneNumbers.length > 1 && (
        <div
          role="dialog"
          aria-label={dict.floating.callAria}
          className="mb-1 w-60 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-[14px] shadow-[0_12px_32px_rgba(18,48,107,0.2)] p-2"
        >
          <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-slate-100 mb-1">
            <span className="text-xs font-bold text-[#12306B]">{dict.floating.callLabel}</span>
            <button
              type="button"
              onClick={() => setOpenMenu(null)}
              aria-label={dict.common.close}
              className="p-1 text-slate-400 hover:text-[#12306B] rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {phoneNumbers.map((num, idx) => (
            <a
              key={num}
              href={`tel:${cleanTel(num)}`}
              onClick={() => setOpenMenu(null)}
              className="flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-[10px] hover:bg-[#F5F8FC] text-sm font-medium text-[#12306B] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#2B6CB0] shrink-0" />
              <span className="truncate">
                {num}
                <span className="block text-[11px] font-normal text-[#64748B]">
                  {dict.floating.callLabel} {idx + 1}
                </span>
              </span>
            </a>
          ))}
        </div>
      )}

      {openMenu === 'whatsapp' && waNumbers.length > 1 && (
        <div
          role="dialog"
          aria-label={dict.floating.whatsAppAria}
          className="mb-1 w-60 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-[14px] shadow-[0_12px_32px_rgba(18,48,107,0.2)] p-2"
        >
          <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-slate-100 mb-1">
            <span className="text-xs font-bold text-[#12306B]">{dict.floating.whatsAppLabel}</span>
            <button
              type="button"
              onClick={() => setOpenMenu(null)}
              aria-label={dict.common.close}
              className="p-1 text-slate-400 hover:text-[#12306B] rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {waNumbers.map((num, idx) => (
            <a
              key={num}
              href={`https://wa.me/${cleanWa(num)}?text=${encodedMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpenMenu(null)}
              className="flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-[10px] hover:bg-[#F0FDF4] text-sm font-medium text-[#12306B] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span className="truncate">
                {num}
                <span className="block text-[11px] font-normal text-[#64748B]">
                  {dict.floating.whatsAppLabel} {idx + 1}
                </span>
              </span>
            </a>
          ))}
        </div>
      )}

      {phoneNumbers.length === 1 && (
        <a
          href={`tel:${cleanTel(phoneNumbers[0])}`}
          aria-label={`${dict.floating.callAria} ${phoneNumbers[0]}`}
          title={`${dict.floating.callAria} ${phoneNumbers[0]}`}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#12306B] hover:bg-[#0C2250] text-white shadow-[0_8px_22px_rgba(18,48,107,0.35)] flex items-center justify-center transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12306B]"
        >
          <Phone className="w-5 h-5 sm:w-6 sm:h-6" />
        </a>
      )}

      {phoneNumbers.length > 1 && (
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'phone' ? null : 'phone'))}
          aria-label={dict.floating.callAria}
          aria-expanded={openMenu === 'phone'}
          title={dict.floating.callAria}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#12306B] hover:bg-[#0C2250] text-white shadow-[0_8px_22px_rgba(18,48,107,0.35)] flex items-center justify-center transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12306B]"
        >
          <Phone className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      )}

      {waNumbers.length === 1 && (
        <a
          href={`https://wa.me/${cleanWa(waNumbers[0])}?text=${encodedMsg}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${dict.floating.whatsAppAria} ${waNumbers[0]}`}
          title={dict.floating.whatsAppAria}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-[0_8px_22px_rgba(22,163,74,0.38)] flex items-center justify-center transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
        >
          <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
        </a>
      )}

      {waNumbers.length > 1 && (
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'whatsapp' ? null : 'whatsapp'))}
          aria-label={dict.floating.whatsAppAria}
          aria-expanded={openMenu === 'whatsapp'}
          title={dict.floating.whatsAppAria}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-[0_8px_22px_rgba(22,163,74,0.38)] flex items-center justify-center transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
        >
          <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      )}
    </div>
  );
}
