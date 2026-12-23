'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Info,
  Landmark,
  Mountain,
  Sun,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { assetUrl, isSafeUrl } from '@/lib/api';

function isServerUploadUrl(url: string): boolean {
  return /\/uploads\//.test(url);
}

export function BrandLogo({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
}: {
  src?: string | null;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
}) {
  const initialSrc =
    src && isSafeUrl(src) ? assetUrl(src) : '/logo-header.png';
  const [imgSrc, setImgSrc] = useState(initialSrc);

  useEffect(() => {
    setImgSrc(initialSrc);
  }, [initialSrc]);

  return (
    <Image
      src={imgSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      priority={priority}
      unoptimized={isServerUploadUrl(imgSrc)}
      onError={() => {
        if (imgSrc !== '/logo-header.png') {
          setImgSrc('/logo-header.png');
        }
      }}
    />
  );
}

export function SafeNextImage({
  src,
  alt,
  className = '',
  imgClassName = 'object-cover',
  sizes = '(max-width: 768px) 100vw, 33vw',
  priority = false,
  disableZoom = false,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  disableZoom?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const hasPositionClass = /\b(absolute|fixed|sticky|relative)\b/.test(className);
  const positionClass = hasPositionClass ? '' : 'relative';

  if (!src || !isSafeUrl(src) || failed) {
    return (
      <div
        className={`${positionClass} flex flex-col items-center justify-center bg-[#E8F1FB] text-[#12306B] p-4 text-center ${className}`.trim()}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-7 h-7 text-[#2B6CB0] mb-1.5" strokeWidth={1.6} />
        <span className="text-xs font-medium text-[#12306B]/80 line-clamp-2">{alt}</span>
      </div>
    );
  }

  const resolvedSrc = assetUrl(src);

  return (
    <div className={`${positionClass} overflow-hidden ${className}`.trim()}>
      <Image
        src={resolvedSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={isServerUploadUrl(resolvedSrc)}
        onError={() => setFailed(true)}
        className={`${imgClassName}${disableZoom ? '' : ' card-image-zoom'}`}
      />
    </div>
  );
}

export function CategoryIcon({ name, className = 'w-6 h-6' }: { name: string; className?: string }) {
  switch (name) {
    case 'Trees':
      return <Trees className={className} />;
    case 'Waves':
      return <Waves className={className} />;
    case 'Mountain':
      return <Mountain className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'Sun':
      return <Sun className={className} />;
    default:
      return <Compass className={className} />;
  }
}

export function AnimatedNumber({
  value,
  delayMs = 0,
  durationMs = 1700,
  className = '',
}: {
  value: string;
  delayMs?: number;
  durationMs?: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const [ref, setRef] = useState<HTMLSpanElement | null>(null);

  useEffect(() => {
    const match = String(value || '').match(/^([^0-9-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
    if (!match || !ref) {
      setDisplay(value);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const prefix = match[1] || '';
    const numStr = match[2] || '0';
    const suffix = match[3] || '';
    const target = Number(numStr.replace(/,/g, ''));
    const hasComma = numStr.includes(',');
    const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;

    if (!Number.isFinite(target)) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    let timerId = 0;
    let started = false;

    const format = (current: number) => {
      const fixed = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
      if (!hasComma) return `${prefix}${fixed}${suffix}`;
      const [intPart, decPart] = fixed.split('.');
      const withComma = Number(intPart).toLocaleString('en-IN');
      return `${prefix}${withComma}${decPart !== undefined ? `.${decPart}` : ''}${suffix}`;
    };

    const runAnimation = () => {
      if (started) return;
      started = true;
      setDisplay(format(0));
      timerId = window.setTimeout(() => {
        const startTime = performance.now();
        const step = (now: number) => {
          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / durationMs);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(format(target * eased));
          if (progress < 1) {
            rafId = window.requestAnimationFrame(step);
          } else {
            setDisplay(hasComma ? format(target) : value);
          }
        };
        rafId = window.requestAnimationFrame(step);
      }, delayMs);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(ref);

    return () => {
      observer.disconnect();
      if (timerId) window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, delayMs, durationMs, ref]);

  return (
    <span ref={setRef} className={className}>
      {display}
    </span>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  subtitle,
  align = 'left',
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}) {
  const isCenter = align === 'center';
  return (
    <div className={isCenter ? 'text-center max-w-2xl mx-auto mb-10' : 'max-w-2xl mb-10'}>
      <p className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-shine-pink mb-2">
        {eyebrow}
      </p>
      <h2 className="font-display text-[26px] sm:text-[28px] md:text-[32px] font-bold leading-tight text-shine-dark">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2.5 text-base text-[#64748B] leading-relaxed">{subtitle}</p>
      )}
      <div
        className={`mt-4 h-[3px] w-14 rounded-full bg-[#C8921F] ${isCenter ? 'mx-auto' : ''}`}
        aria-hidden="true"
      />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-[#F5F8FC] border border-slate-200 rounded-[16px] p-6 sm:p-10 text-center">
      <h3 className="font-display text-lg font-bold text-[#12306B]">{title}</h3>
      <p className="mt-2 text-base sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-[16px] overflow-hidden bg-white shadow-[0_4px_20px_rgba(18,48,107,0.06)] animate-pulse">
      <div className="aspect-[4/3] bg-slate-200" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-28 bg-slate-200 rounded" />
        <div className="h-5 w-4/5 bg-slate-200 rounded" />
        <div className="h-3 w-2/3 bg-slate-200 rounded" />
        <div className="pt-4 flex items-center justify-between">
          <div className="h-6 w-20 bg-slate-200 rounded" />
          <div className="h-9 w-24 bg-slate-200 rounded-[10px]" />
        </div>
      </div>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useAuth();
  const { dict } = useLanguage();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-[calc(72px+0.75rem)] sm:top-auto sm:bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] right-[max(1rem,env(safe-area-inset-right))] sm:right-auto z-50 flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? AlertCircle : Info;
        const iconColor =
          toast.type === 'success'
            ? 'text-[#16A34A]'
            : toast.type === 'error'
              ? 'text-[#DC2626]'
              : 'text-[#2B6CB0]';
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 bg-white border border-slate-200 shadow-[0_8px_24px_rgba(18,48,107,0.14)] rounded-[12px] p-3.5 text-sm text-[#0F172A]"
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="min-w-[44px] min-h-[44px] -my-2.5 -mr-2.5 inline-flex items-center justify-center rounded-[8px] text-slate-400 hover:text-slate-700"
              aria-label={dict.common.dismiss}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { dict } = useLanguage();
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C2250]/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="bg-white rounded-[16px] shadow-2xl max-w-md w-full p-5 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <h3 id="confirm-modal-title" className="font-display text-lg font-bold text-[#12306B]">{title}</h3>
        <p className="mt-2 text-base sm:text-sm text-[#64748B] leading-relaxed">{message}</p>
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#0F172A] border border-slate-200 rounded-[10px] hover:bg-slate-50"
          >
            {dict.common.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-[#DC2626] hover:bg-red-700 rounded-[10px]"
          >
            {confirmLabel || dict.common.delete}
          </button>
        </div>
      </div>
    </div>
  );
}
