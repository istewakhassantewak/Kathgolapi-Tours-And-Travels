'use client';

import React, { useEffect } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { assetUrl, isSafeUrl } from '@/lib/api';

export function SafeNextImage({
  src,
  alt,
  className = '',
  sizes: _sizes,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
}) {
  const resolved = assetUrl(src);
  if (!resolved || !isSafeUrl(resolved)) {
    return <div className={`bg-[#E8F1FB] ${className}`} aria-hidden="true" />;
  }
  return <img src={resolved} alt={alt} className={`object-cover ${className}`} />;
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
    <div className="text-center py-12 px-6 bg-[#F5F8FC] border border-dashed border-slate-300 rounded-[16px]">
      <h3 className="font-display text-base font-bold text-[#12306B]">{title}</h3>
      <p className="mt-1.5 text-sm text-[#64748B] max-w-md mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useAdminAuth();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style =
          toast.type === 'success'
            ? 'bg-[#0C2250] border-[#16A34A] text-white'
            : toast.type === 'error'
              ? 'bg-[#7F1D1D] border-[#DC2626] text-white'
              : 'bg-[#12306B] border-[#2B6CB0] text-white';
        const Icon =
          toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? XCircle : Info;
        return (
          <div
            key={toast.id}
            className={`flex items-start gap-2.5 px-4 py-3 rounded-[12px] border-l-4 shadow-xl text-sm ${style}`}
          >
            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss message"
              className="opacity-70 hover:opacity-100 shrink-0"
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
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0C2250]/55 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="bg-white rounded-[16px] shadow-2xl max-w-md w-full p-6 space-y-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <h2 id="confirm-modal-title" className="font-display text-lg font-bold text-[#12306B]">
          {title}
        </h2>
        <p className="text-sm text-[#64748B] leading-relaxed">{message}</p>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 text-sm font-medium border border-slate-200 rounded-[10px] text-[#0F172A] hover:bg-slate-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] px-4 py-2 text-sm font-semibold rounded-[10px] bg-[#DC2626] hover:bg-[#B91C1C] text-white"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
