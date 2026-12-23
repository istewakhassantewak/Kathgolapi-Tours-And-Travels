'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import { PasswordInput, PasswordStrengthMeter } from '@/components/PasswordStrength';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translateValidationMessage } from '@/lib/i18n';
import { evaluatePassword } from '@/lib/password';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const { dict, lang } = useLanguage();
  const oobCode = (searchParams.get('oobCode') || '').trim();
  const { firebaseReady, verifyResetCode, confirmResetPassword } = useAuth();

  const [checking, setChecking] = useState(Boolean(oobCode));
  const [codeValid, setCodeValid] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!oobCode) {
      setChecking(false);
      setCodeValid(false);
      return;
    }
    if (!firebaseReady) {
      setChecking(false);
      setError(dict.auth.resetUnavailable);
      return;
    }

    let cancelled = false;
    setChecking(true);
    setError('');
    verifyResetCode(oobCode)
      .then((accountEmail) => {
        if (cancelled) return;
        setEmail(accountEmail || '');
        setCodeValid(true);
      })
      .catch(() => {
        if (cancelled) return;
        setCodeValid(false);
        setError(dict.auth.invalidResetLink);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [oobCode, firebaseReady, verifyResetCode, dict.auth.resetUnavailable, dict.auth.invalidResetLink]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const check = evaluatePassword(password, email);
    if (!check.isValid) {
      setError(translateValidationMessage(lang, check.error));
      return;
    }
    if (password !== confirmPassword) {
      setError(dict.auth.passwordsDoNotMatch);
      return;
    }

    setSubmitting(true);
    try {
      await confirmResetPassword(oobCode, password);
      setDone(true);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setError(dict.auth.resetFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.10)] p-6 sm:p-8">
        <div className="text-center mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60]">
            {dict.auth.accountSecurityEyebrow}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#12306B]">
            {dict.auth.resetTitle}
          </h1>
          {email && codeValid && !done && (
            <p className="mt-1.5 text-sm text-[#64748B]">
              {dict.auth.setNewPasswordFor} {email}
            </p>
          )}
        </div>

        {checking ? (
          <div className="py-10 flex flex-col items-center gap-3 text-sm text-[#64748B]">
            <Loader2 className="w-6 h-6 animate-spin text-[#12306B]" />
            <span>{dict.auth.checkingResetLink}</span>
          </div>
        ) : done ? (
          <div className="space-y-4 text-center">
            <div className="rounded-[12px] bg-green-50 border border-green-200 p-4 text-sm text-[#16A34A] flex flex-col items-center gap-2">
              <CheckCircle2 className="w-6 h-6" />
              <p className="font-semibold">{dict.auth.resetSuccess}</p>
            </div>
            <Link
              href="/login"
              className="w-full min-h-[48px] inline-flex items-center justify-center px-4 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
            >
              {dict.auth.goToSignIn}
            </Link>
          </div>
        ) : !oobCode || !codeValid ? (
          <div className="space-y-4 text-center">
            <div className="rounded-[12px] bg-[#FBF3E0] border border-[#C8921F]/40 p-4 text-sm text-[#0F172A] flex flex-col items-center gap-2">
              <AlertCircle className="w-6 h-6 text-[#C8921F]" />
              <p className="font-semibold">{dict.auth.resetLinkNeeded}</p>
              <p className="text-xs text-[#64748B]">
                {error || dict.auth.resetLinkFallback}
              </p>
            </div>
            <Link
              href="/forgot-password"
              className="w-full min-h-[48px] inline-flex items-center justify-center px-4 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px]"
            >
              {dict.auth.requestNewResetLink}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="reset-password" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                {dict.auth.newPassword} *
              </label>
              <PasswordInput
                id="reset-password"
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                placeholder={dict.auth.atLeast12Placeholder}
                required
                disabled={submitting}
              />
              <PasswordStrengthMeter password={password} email={email} />
            </div>

            <div>
              <label htmlFor="reset-confirm" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                {dict.auth.confirmPassword} *
              </label>
              <PasswordInput
                id="reset-confirm"
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
                placeholder={dict.auth.confirmNewPasswordPlaceholder}
                required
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
              disabled={submitting}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              {dict.auth.saveNewPassword}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs font-semibold">
          <Link href="/login" className="text-[#2B6CB0] hover:text-[#D81B60]">
            &larr; {dict.auth.backToSignIn}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center bg-[#F5F8FC]">
          <Loader2 className="w-6 h-6 animate-spin text-[#12306B]" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
