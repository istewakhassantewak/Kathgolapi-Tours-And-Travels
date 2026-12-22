'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import { formatFirebaseAuthError, sendAdminPasswordReset } from '@/lib/firebase';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await sendAdminPasswordReset(email);
      setSent(true);
    } catch (err) {
      // Avoid revealing whether an email exists if possible, while still showing network errors
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/user-not-found') {
        setSent(true);
      } else {
        setError(formatFirebaseAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A1B42] via-[#12306B] to-[#1E5499] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[20px] shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-[12px] bg-[#E8F1FB] text-[#12306B] flex items-center justify-center">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#12306B]">
            Reset Password
          </h1>
          <p className="text-sm text-[#64748B]">
            Enter your admin email address and we will send a password reset link.
          </p>
        </div>

        {sent ? (
          <div className="bg-green-50 border border-green-200 rounded-[12px] p-4 text-sm text-[#166534] space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Check your email</span>
            </div>
            <p className="text-xs leading-relaxed">
              If an admin account exists for <span className="font-semibold">{email}</span>, a reset link has been sent. After resetting your password, all open admin sessions will be signed out automatically.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                Email Address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@kathgolapitoursandtravels.com"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-[#DC2626] bg-red-50 border border-red-200 rounded-[10px] p-3" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Send Reset Link
            </button>
          </form>
        )}

        <div className="pt-2 border-t border-slate-100">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B6CB0] hover:text-[#D81B60]">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
