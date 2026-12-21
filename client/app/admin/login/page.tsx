'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function AdminLoginPage() {
  const router = useRouter();
  const {
    firebaseReady,
    authReady,
    user,
    isAdmin,
    loginWithEmail,
    loginWithGoogle,
    resetPassword,
    logout,
    pushToast,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (authReady && user && isAdmin) {
      router.replace('/admin');
    }
  }, [authReady, user, isAdmin, router]);

  const checkAdminProfile = async (
    action: () => Promise<{ role: string; emailVerified: boolean } | null>
  ) => {
    const profile = await action();
    if (!profile || profile.role !== 'admin') {
      await logout();
      setError('This account is not an admin account, so you were signed out.');
      return;
    }
    if (!profile.emailVerified) {
      await logout();
      setError('Please verify your admin email address before signing in.');
      return;
    }
    pushToast('success', 'Signed in to Admin Panel.');
    router.replace('/admin');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!firebaseReady) {
      setError('Firebase client settings are not configured yet.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your admin email.');
      return;
    }

    setSubmitting(true);
    try {
      if (forgotMode) {
        await resetPassword(email);
        setInfo('Password reset link sent to your email.');
      } else {
        await checkAdminProfile(() => loginWithEmail(email, password));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('invalid-credential') || msg.includes('wrong-password') || msg.includes('user-not-found')) {
        setError('Invalid admin email or password.');
      } else {
        setError(msg || 'Sign-in failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setInfo('');
    if (!firebaseReady) {
      setError('Firebase client settings are not configured yet.');
      return;
    }
    setSubmitting(true);
    try {
      await checkAdminProfile(() => loginWithGoogle());
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(msg.includes('popup-closed-by-user') ? 'Google sign-in was cancelled.' : msg || 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  return (
    <div className="min-h-screen bg-[#0C2250] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[16px] shadow-2xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-[12px] bg-[#E8F1FB] text-[#12306B] flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60]">
            Kathgolapi Tours and Travels
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#12306B]">
            {forgotMode ? 'Reset Admin Password' : 'Admin Sign In'}
          </h1>
          <p className="mt-1.5 text-xs text-[#64748B]">
            Restricted access. Admin roles are verified on the server. Signing in with a non-admin account will sign you out across all open browser tabs.
          </p>
        </div>

        {!firebaseReady && (
          <div className="mb-4 flex items-start gap-2 bg-[#FBF3E0] border border-[#C8921F]/40 rounded-[10px] p-3 text-xs text-[#0F172A]">
            <AlertCircle className="w-4 h-4 text-[#C8921F] shrink-0 mt-0.5" />
            <span>Configure Firebase client environment variables to enable admin login.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="adm-email" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Admin Email
            </label>
            <input
              id="adm-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@kathgolapitoursandtravels.com"
              className={inputClass}
            />
          </div>

          {!forgotMode && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="adm-pass" className="text-xs font-semibold text-[#12306B]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setError('');
                    setInfo('');
                  }}
                  className="text-xs font-medium text-[#2B6CB0] hover:text-[#D81B60]"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="adm-pass"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className={inputClass}
              />
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-[#DC2626] flex items-start gap-1.5" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </p>
          )}
          {info && (
            <p className="text-xs font-medium text-[#16A34A] flex items-start gap-1.5" role="status">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{info}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !firebaseReady}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-2.5 bg-[#12306B] hover:bg-[#0C2250] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {forgotMode ? 'Send Reset Link' : 'Sign In as Admin'}
          </button>
        </form>

        {forgotMode ? (
          <button
            type="button"
            onClick={() => {
              setForgotMode(false);
              setError('');
              setInfo('');
            }}
            className="mt-4 w-full min-h-[44px] text-center text-xs font-semibold text-[#2B6CB0] hover:text-[#D81B60]"
          >
            &larr; Back to Admin Sign In
          </button>
        ) : (
          <>
            <div className="my-4 flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-[#64748B]">or</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
            <button
              type="button"
              onClick={() => void handleGoogle()}
              disabled={submitting || !firebaseReady}
              className="w-full min-h-[48px] py-2.5 border border-slate-200 hover:bg-[#F5F8FC] disabled:opacity-60 text-sm font-semibold text-[#12306B] rounded-[10px]"
            >
              Continue with Google
            </button>
          </>
        )}

        <p className="mt-6 text-center text-xs text-[#64748B]">
          <Link href="/" className="hover:text-[#12306B]">
            &larr; Return to website
          </Link>
        </p>
      </div>
    </div>
  );
}
