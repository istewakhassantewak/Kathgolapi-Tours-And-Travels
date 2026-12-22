'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const NEUTRAL_RESET_MESSAGE =
  'If an account exists for this email, we have sent a password reset link. Please check your inbox and spam folder.';

export default function ForgotPasswordPage() {
  const { firebaseReady, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSent(false);

    if (!firebaseReady) {
      setError('Password reset is temporarily unavailable. Please try again later.');
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(cleanEmail);
      setSent(true);
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      if (raw.includes('auth/invalid-email')) {
        setError('Please enter a valid email address.');
      } else if (raw.includes('auth/too-many-requests')) {
        setError('Too many requests. Please wait a few minutes and try again.');
      } else {
        // Keep response neutral even if lookup fails.
        setSent(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.10)] p-6 sm:p-8">
        <div className="text-center mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60]">
            Account Help
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#12306B]">
            Forgot Password
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Enter your email address and we will send you a link to set a new password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#DC2626] flex items-start gap-1.5" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </p>
          )}

          {sent && (
            <div
              className="rounded-[10px] bg-green-50 border border-green-200 p-3.5 text-xs font-medium text-[#16A34A] flex items-start gap-2"
              role="status"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{NEUTRAL_RESET_MESSAGE}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !firebaseReady}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] transition-colors"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            Send Reset Link
          </button>
        </form>

        <p className="mt-6 text-center text-xs font-semibold">
          <Link href="/login" className="text-[#2B6CB0] hover:text-[#D81B60]">
            &larr; Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
