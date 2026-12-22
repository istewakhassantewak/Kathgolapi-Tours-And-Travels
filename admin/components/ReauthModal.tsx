'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, ShieldCheck, X } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';

export function ReauthModal() {
  const { reauthOpen, user, submitReauth, cancelReauth } = useAdminAuth();
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (reauthOpen) {
      setPassword('');
      setError('');
    }
  }, [reauthOpen]);

  useEffect(() => {
    if (!reauthOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancelReauth();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reauthOpen, cancelReauth]);

  if (!reauthOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setError('');
    setSubmitting(true);
    try {
      await submitReauth(password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Incorrect password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#0C2250]/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) cancelReauth();
      }}
    >
      <div
        className="bg-white rounded-[16px] shadow-2xl max-w-md w-full p-6 space-y-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reauth-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[10px] bg-[#E8F1FB] text-[#12306B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="reauth-title" className="font-display text-lg font-bold text-[#12306B]">
                Confirm Your Password
              </h2>
              <p className="text-xs text-[#64748B] truncate max-w-[240px]">
                {user?.email || ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={cancelReauth}
            aria-label="Close"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-[8px] text-slate-400 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#64748B]">
          For safety, please enter your password again to continue this action.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reauth-password" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Password
            </label>
            <input
              id="reauth-password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#DC2626]" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={cancelReauth}
              className="min-h-[44px] px-4 py-2 text-sm font-medium border border-slate-200 rounded-[10px] text-[#0F172A] hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm & Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
