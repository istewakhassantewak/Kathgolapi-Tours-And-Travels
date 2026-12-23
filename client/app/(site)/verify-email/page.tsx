'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2, MailCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const { dict } = useLanguage();
  const oobCode = (searchParams.get('oobCode') || '').trim();
  const { firebaseReady, authReady, user, profile, resendVerification, verifyEmailCode, refreshProfile, pushToast } =
    useAuth();

  const [checkingCode, setCheckingCode] = useState(Boolean(oobCode));
  const [codeVerified, setCodeVerified] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [sending, setSending] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!oobCode) {
      setCheckingCode(false);
      return;
    }
    if (!firebaseReady) {
      setCheckingCode(false);
      setCodeError(dict.auth.verifyUnavailable);
      return;
    }
    let cancelled = false;
    setCheckingCode(true);
    setCodeError('');
    verifyEmailCode(oobCode)
      .then(() => {
        if (!cancelled) {
          setCodeVerified(true);
          pushToast('success', dict.auth.emailVerifiedToast);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCodeError(dict.auth.verifyLinkInvalid);
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingCode(false);
      });
    return () => {
      cancelled = true;
    };
  }, [oobCode, firebaseReady, verifyEmailCode, pushToast, dict.auth.verifyUnavailable, dict.auth.emailVerifiedToast, dict.auth.verifyLinkInvalid]);

  const handleResend = async () => {
    setMessage('');
    setCodeError('');
    setSending(true);
    try {
      await resendVerification();
      setCooldown(60);
      setMessage(dict.auth.verificationSent);
      pushToast('success', dict.auth.verificationSent);
    } catch {
      setCodeError(dict.auth.verifySendFailed);
    } finally {
      setSending(false);
    }
  };

  const handleCheckVerified = async () => {
    setMessage('');
    setCodeError('');
    setCheckingStatus(true);
    try {
      const updated = await refreshProfile();
      if (updated?.emailVerified) {
        setCodeVerified(true);
        pushToast('success', dict.auth.emailVerifiedToast);
      } else {
        setMessage(dict.auth.verifyNotYet);
      }
    } catch {
      setCodeError(dict.auth.verifyCheckFailed);
    } finally {
      setCheckingStatus(false);
    }
  };

  const isVerified = codeVerified || Boolean(profile?.emailVerified || user?.emailVerified);

  return (
    <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.10)] p-6 sm:p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60]">
          {dict.auth.emailVerificationEyebrow}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#12306B]">
          {dict.auth.verifyTitle}
        </h1>

        {checkingCode || !authReady ? (
          <div className="py-10 flex flex-col items-center gap-3 text-sm text-[#64748B]">
            <Loader2 className="w-6 h-6 animate-spin text-[#12306B]" />
            <span>{dict.auth.checkingVerifyLink}</span>
          </div>
        ) : isVerified ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-[12px] bg-green-50 border border-green-200 p-5 flex flex-col items-center gap-2 text-[#16A34A]">
              <CheckCircle2 className="w-8 h-8" />
              <p className="font-semibold text-base">{dict.auth.emailVerifiedTitle}</p>
              <p className="text-xs text-[#15803D]">
                {dict.auth.emailVerifiedDesc}
              </p>
            </div>
            <Link
              href={user ? '/account' : '/login'}
              className="w-full min-h-[48px] inline-flex items-center justify-center px-4 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
            >
              {user ? dict.auth.goToMyAccount : dict.auth.loginTitle}
            </Link>
          </div>
        ) : !user ? (
          <div className="mt-6 space-y-4">
            {codeError && (
              <p className="text-xs font-medium text-[#DC2626] flex items-start gap-1.5 text-left" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{codeError}</span>
              </p>
            )}
            <p className="text-sm text-[#64748B] leading-relaxed">
              {dict.auth.signInToVerify}
            </p>
            <Link
              href="/login"
              className="w-full min-h-[48px] inline-flex items-center justify-center px-4 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px]"
            >
              {dict.auth.goToSignIn}
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-4 text-left">
            <div className="rounded-[12px] bg-[#FBF3E0] border border-[#C8921F]/40 p-4 flex items-start gap-3">
              <MailCheck className="w-5 h-5 text-[#C8921F] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[#0F172A]">
                <p className="font-semibold">{dict.auth.checkInboxTitle}</p>
                <p className="text-[#64748B] mt-0.5">
                  {dict.auth.checkInboxDescPrefix} <strong className="text-[#0F172A]">{user.email}</strong>. {dict.auth.checkInboxDescSuffix}
                </p>
              </div>
            </div>

            {message && (
              <p className="text-xs font-medium text-[#12306B] bg-[#E8F1FB] border border-[#2B6CB0]/20 rounded-[10px] p-3" role="status">
                {message}
              </p>
            )}

            {codeError && (
              <p className="text-xs font-medium text-[#DC2626] flex items-start gap-1.5" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{codeError}</span>
              </p>
            )}

            <button
              type="button"
              disabled={checkingStatus}
              onClick={() => void handleCheckVerified()}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
            >
              {checkingStatus ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              {dict.auth.iHaveVerified}
            </button>

            <button
              type="button"
              disabled={sending || cooldown > 0}
              onClick={() => void handleResend()}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-2.5 border border-slate-200 hover:bg-[#F5F8FC] disabled:opacity-60 text-sm font-semibold text-[#12306B] rounded-[10px]"
            >
              {sending && <Loader2 className="w-4 h-4 animate-spin" />}
              {cooldown > 0 ? `${dict.auth.resendInPrefix} ${cooldown}${dict.auth.secondsShort}` : dict.auth.resendVerification}
            </button>

            <p className="pt-2 text-center text-xs">
              <Link href="/account" className="text-[#2B6CB0] font-semibold hover:text-[#D81B60]">
                {dict.auth.continueToMyAccount} &rarr;
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center bg-[#F5F8FC]">
          <Loader2 className="w-6 h-6 animate-spin text-[#12306B]" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
