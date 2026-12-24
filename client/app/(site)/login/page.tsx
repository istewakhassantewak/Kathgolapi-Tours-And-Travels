'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, LogIn } from 'lucide-react';
import { PasswordInput } from '@/components/PasswordStrength';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import type { Dictionary } from '@/lib/i18n';

function friendlyLoginError(err: unknown, dict: Dictionary): string {
  const raw = err instanceof Error ? err.message : '';
  if (
    raw.includes('auth/invalid-credential') ||
    raw.includes('auth/wrong-password') ||
    raw.includes('auth/user-not-found') ||
    raw.includes('auth/invalid-login-credentials')
  ) {
    return dict.auth.loginNeutralError;
  }
  if (raw.includes('auth/invalid-email')) {
    return dict.auth.invalidEmailError;
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return dict.auth.googleCancelled;
  }
  if (raw.includes('auth/account-exists-with-different-credential')) {
    return dict.auth.accountExistsDiffCred;
  }
  if (raw.includes('auth/too-many-requests')) {
    return dict.auth.tooManyAttempts;
  }
  if (raw.includes('auth/user-disabled')) {
    return dict.auth.accountDisabled;
  }
  return dict.auth.loginNeutralError;
}

export default function LoginPage() {
  const router = useRouter();
  const { dict } = useLanguage();
  const { firebaseReady, authReady, user, loginWithEmail, loginWithGoogle, pushToast } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authReady && user) {
      router.replace('/account');
    }
  }, [authReady, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!firebaseReady) {
      setError(dict.auth.signInUnavailable);
      return;
    }

    if (!email.trim() || !password) {
      setError(dict.auth.enterEmailAndPassword);
      return;
    }

    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      pushToast('success', dict.auth.welcomeBackToast);
      router.replace('/account');
    } catch (err) {
      setError(friendlyLoginError(err, dict));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    if (!firebaseReady) {
      setError(dict.auth.signInUnavailable);
      return;
    }
    setSubmitting(true);
    try {
      await loginWithGoogle();
      pushToast('success', dict.auth.googleSignedInToast);
      router.replace('/account');
    } catch (err) {
      setError(friendlyLoginError(err, dict));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  if (!authReady || user) {
    return (
      <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
        <Loader2 className="w-7 h-7 animate-spin text-[#12306B]" />
      </div>
    );
  }

  return (
    <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.10)] p-6 sm:p-8">
        <div className="text-center mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60]">
            {dict.auth.travelerAccountEyebrow}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#12306B]">
            {dict.auth.loginTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            {dict.auth.loginSubtitle}
          </p>
        </div>

        {!firebaseReady && (
          <div className="mb-5 flex items-start gap-2.5 bg-[#FBF3E0] border border-[#C8921F]/30 text-[#0F172A] rounded-[10px] p-3 text-xs">
            <AlertCircle className="w-4 h-4 text-[#C8921F] shrink-0 mt-0.5" />
            <span>{dict.auth.signInUnavailableBanner}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              {dict.form.email}
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={dict.form.emailPlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="auth-password" className="text-xs font-semibold text-[#12306B]">
                {dict.auth.password}
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#2B6CB0] hover:text-[#D81B60]"
              >
                {dict.auth.forgotLink}
              </Link>
            </div>
            <PasswordInput
              id="auth-password"
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              placeholder={dict.auth.enterPasswordPlaceholder}
              disabled={submitting}
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#DC2626] flex items-start gap-1.5" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !firebaseReady}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] transition-colors"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            {dict.auth.loginTitle}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs text-[#64748B]">{dict.common.or}</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={() => void handleGoogle()}
          disabled={submitting || !firebaseReady}
          className="w-full min-h-[48px] py-2.5 px-4 border border-slate-200 hover:bg-[#F5F8FC] disabled:opacity-60 text-sm font-semibold text-[#12306B] rounded-[10px] transition-colors"
        >
          {dict.auth.continueWithGoogle}
        </button>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          {dict.auth.noAccount}{' '}
          <Link href="/register" className="text-[#D81B60] font-semibold hover:text-[#B0124D]">
            {dict.auth.createAccountLink}
          </Link>
        </p>

        <p className="mt-3 text-center text-xs text-[#64748B]">
          {dict.auth.needHelp}{' '}
          <Link href="/contact" className="text-[#2B6CB0] font-medium hover:text-[#D81B60]">
            {dict.common.contactUs}
          </Link>
        </p>
      </div>
    </div>
  );
}
