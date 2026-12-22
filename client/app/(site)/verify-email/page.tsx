'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2, MailCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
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
      setCodeError('Email verification is temporarily unavailable.');
      return;
    }
    let cancelled = false;
    setCheckingCode(true);
    setCodeError('');
    verifyEmailCode(oobCode)
      .then(() => {
        if (!cancelled) {
          setCodeVerified(true);
          pushToast('success', 'Your email is now verified.');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCodeError('This verification link is invalid or has expired. You can request a new email below.');
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingCode(false);
      });
    return () => {
      cancelled = true;
    };
  }, [oobCode, firebaseReady, verifyEmailCode, pushToast]);

  const handleResend = async () => {
    setMessage('');
    setCodeError('');
    setSending(true);
    try {
      await resendVerification();
      setCooldown(60);
      setMessage('A new verification email has been sent. Please check your inbox and spam folder.');
      pushToast('success', 'Verification email sent.');
    } catch {
      setCodeError('Could not send the verification email right now. Please wait a minute and try again.');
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
        pushToast('success', 'Your email is verified!');
      } else {
        setMessage('Your email is not verified yet. Please click the link inside the email we sent you.');
      }
    } catch {
      setCodeError('Could not check your email status. Please try again.');
    } finally {
      setCheckingStatus(false);
    }
  };

  const isVerified = codeVerified || Boolean(profile?.emailVerified || user?.emailVerified);

  return (
    <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.10)] p-6 sm:p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60]">
          Email Verification
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#12306B]">
          Verify Your Email
        </h1>

        {checkingCode || !authReady ? (
          <div className="py-10 flex flex-col items-center gap-3 text-sm text-[#64748B]">
            <Loader2 className="w-6 h-6 animate-spin text-[#12306B]" />
            <span>Checking your email verification link...</span>
          </div>
        ) : isVerified ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-[12px] bg-green-50 border border-green-200 p-5 flex flex-col items-center gap-2 text-[#16A34A]">
              <CheckCircle2 className="w-8 h-8" />
              <p className="font-semibold text-base">Email verified!</p>
              <p className="text-xs text-[#15803D]">
                Your account is ready. Enquiries linked to your email will now appear in your account.
              </p>
            </div>
            <Link
              href={user ? '/account' : '/login'}
              className="w-full min-h-[48px] inline-flex items-center justify-center px-4 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
            >
              {user ? 'Go to My Account' : 'Sign In'}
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
              Sign in to resend your verification email or check your verification status.
            </p>
            <Link
              href="/login"
              className="w-full min-h-[48px] inline-flex items-center justify-center px-4 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px]"
            >
              Go to Sign In
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-4 text-left">
            <div className="rounded-[12px] bg-[#FBF3E0] border border-[#C8921F]/40 p-4 flex items-start gap-3">
              <MailCheck className="w-5 h-5 text-[#C8921F] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[#0F172A]">
                <p className="font-semibold">Check your email inbox</p>
                <p className="text-[#64748B] mt-0.5">
                  We sent a verification link to <strong className="text-[#0F172A]">{user.email}</strong>. Click it to verify your email and see all enquiries sent with this address.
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
              I verified my email
            </button>

            <button
              type="button"
              disabled={sending || cooldown > 0}
              onClick={() => void handleResend()}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-2.5 border border-slate-200 hover:bg-[#F5F8FC] disabled:opacity-60 text-sm font-semibold text-[#12306B] rounded-[10px]"
            >
              {sending && <Loader2 className="w-4 h-4 animate-spin" />}
              {cooldown > 0 ? `Resend email in ${cooldown}s` : 'Resend verification email'}
            </button>

            <p className="pt-2 text-center text-xs">
              <Link href="/account" className="text-[#2B6CB0] font-semibold hover:text-[#D81B60]">
                Continue to My Account &rarr;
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
