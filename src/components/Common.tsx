import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Info,
  Landmark,
  MapPin,
  Mountain,
  Star,
  Sun,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isSafeUrl } from '../lib/store';
import type { TourPackage } from '../types';

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);
  const valid = Boolean(src && isSafeUrl(src) && !failed);

  if (!valid) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E8F1FB] via-[#F5F8FC] to-[#FBF3E0] text-[#12306B] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-7 h-7 text-[#2B6CB0] mb-1.5" strokeWidth={1.6} />
        <span className="text-xs font-medium text-[#12306B]/80 line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function CategoryIcon({ name, className = 'w-6 h-6' }: { name: string; className?: string }) {
  switch (name) {
    case 'Trees':
      return <Trees className={className} />;
    case 'Compass':
      return <Compass className={className} />;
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
      const withComma = Number(intPart).toLocaleString('en-US');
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
            setDisplay(value);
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
      <h2 className="font-display text-[28px] md:text-[32px] font-bold leading-tight text-shine-dark">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2.5 text-[15px] md:text-base text-[#64748B] leading-relaxed">{subtitle}</p>
      )}
      <div
        className={`mt-4 h-[3px] w-14 rounded-full bg-[#C8921F] ${isCenter ? 'mx-auto' : ''}`}
        aria-hidden="true"
      />
    </div>
  );
}

export function PackageCard({ pkg }: { pkg: TourPackage }) {
  return (
    <article className="group card-surface overflow-hidden flex flex-col h-full">
      <Link to={`/packages/${pkg.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#F5F8FC]">
        <SafeImage
          src={pkg.coverImage}
          alt={pkg.title}
          fallbackTitle={pkg.title}
          className="w-full h-full object-cover card-image-zoom"
        />
        <span className="absolute top-3 left-3 bg-[#12306B] text-white text-xs font-semibold px-3 py-1.5 rounded-[8px] shadow-sm tabular-nums whitespace-nowrap">
          {pkg.days} Days / {pkg.nights} Nights
        </span>
      </Link>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-2">
          <span className="truncate">{pkg.destinationName} · {pkg.categoryName}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] shrink-0 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-[#C8921F] text-[#C8921F]" />
            {pkg.rating.toFixed(1)}
          </span>
        </div>

        <Link to={`/packages/${pkg.slug}`}>
          <h3 className="font-display text-[19px] font-semibold text-[#12306B] group-hover:text-[#D81B60] transition-colors leading-snug line-clamp-2">
            {pkg.title}
          </h3>
        </Link>

        <p className="mt-2 text-xs text-[#64748B] flex items-center gap-1.5 truncate">
          <MapPin className="w-3.5 h-3.5 text-[#2B6CB0] shrink-0" />
          <span className="truncate">{pkg.route}</span>
        </p>

        <div className="mt-auto pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] text-[#64748B]">Starting from</p>
            <p className="font-display text-xl font-bold text-[#12306B] tabular-nums leading-tight">
              ${pkg.priceFrom.toLocaleString()}
              <span className="text-xs font-normal text-[#64748B] ml-1">/ person</span>
            </p>
          </div>
          <Link
            to={`/plan-trip?package=${encodeURIComponent(pkg.slug)}&destination=${encodeURIComponent(pkg.destinationName)}`}
            className="px-4 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0"
          >
            Get Quote
          </Link>
        </div>
      </div>
    </article>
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

export function SeoHead({ title, description }: { title: string; description: string }) {
  useEffect(() => {
    document.title = title;
    const setMeta = (selector: string, content: string) => {
      let el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
  }, [title, description]);
  return null;
}

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const tone =
          toast.type === 'success'
            ? 'border-[#16A34A]/30 text-[#0F172A]'
            : toast.type === 'error'
              ? 'border-[#DC2626]/30 text-[#0F172A]'
              : 'border-[#2B6CB0]/30 text-[#0F172A]';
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
            className={`flex items-start gap-3 bg-white border ${tone} shadow-[0_8px_24px_rgba(18,48,107,0.14)] rounded-[12px] p-3.5 text-sm`}
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-700"
              aria-label="Dismiss notification"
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
  confirmLabel = 'Delete',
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
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C2250]/50 p-4">
      <div className="bg-white rounded-[16px] shadow-2xl max-w-md w-full p-6">
        <h3 className="font-display text-lg font-bold text-[#12306B]">{title}</h3>
        <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{message}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-[#0F172A] border border-slate-200 rounded-[10px] hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#DC2626] hover:bg-red-700 rounded-[10px] transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] p-6">
          <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.1)] max-w-md w-full p-8 text-center">
            <AlertCircle className="w-10 h-10 text-[#D81B60] mx-auto mb-4" />
            <h1 className="font-display text-xl font-bold text-[#12306B]">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#64748B] break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
