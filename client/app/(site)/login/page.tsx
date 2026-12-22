'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, LogIn } from 'lucide-react';
import { PasswordInput } from '@/components/PasswordStrength';
import { useAuth } from '@/context/AuthContext';

function friendlyLoginError(err: unknown): string {
  const raw = err instanceof Error ? err.message : '';
  if (
    raw.includes('auth/invalid-credential') ||
    raw.includes('auth/wrong-password') ||
    raw.includes('auth/user-not-found') ||
    raw.includes('auth/invalid-login-credentials')
  ) {
    return 'Email or password is incorrect. Please try again.';
  }
  if (raw.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in was cancelled.';
  }
  if (raw.includes('auth/account-exists-with-different-credential')) {
    return 'This email already has an account with another sign-in method. Please sign in the way you joined first.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (raw.includes('auth/user-disabled')) {
    return 'This account has been disabled. Please contact our office.';
  }
  return 'Could not sign you in right now. Please try again.';
}

export default function LoginPage() {
  const router = useRouter();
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
      setError('Sign-in is temporarily unavailable. Please try again later or contact our office.');
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      pushToast('success', 'Welcome back!');
      router.replace('/account');
    } catch (err) {
      setError(friendlyLoginError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    if (!firebaseReady) {
      setError('Sign-in is temporarily unavailable. Please try again later or contact our office.');
      return;
    }
    setSubmitting(true);
    try {
      await loginWithGoogle();
      pushToast('success', 'Signed in with Google.');
      router.replace('/account');
    } catch (err) {
      setError(friendlyLoginError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  return (
    <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.10)] p-6 sm:p-8">
        <div className="text-center mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60]">
            Traveler Account
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#12306B]">Sign In</h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Save tour packages and track your trip enquiries.
          </p>
        </div>

        {!firebaseReady && (
          <div className="mb-5 flex items-start gap-2.5 bg-[#FBF3E0] border border-[#C8921F]/30 text-[#0F172A] rounded-[10px] p-3 text-xs">
            <AlertCircle className="w-4 h-4 text-[#C8921F] shrink-0 mt-0.5" />
            <span>Account sign-in is temporarily unavailable. You can still browse tours or send us a trip request anytime.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="auth-password" className="text-xs font-semibold text-[#12306B]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#2B6CB0] hover:text-[#D81B60]"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="auth-password"
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              placeholder="Enter your password"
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
            Sign In
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs text-[#64748B]">or</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={() => void handleGoogle()}
          disabled={submitting || !firebaseReady}
          className="w-full min-h-[48px] py-2.5 px-4 border border-slate-200 hover:bg-[#F5F8FC] disabled:opacity-60 text-sm font-semibold text-[#12306B] rounded-[10px] transition-colors"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          New here?{' '}
          <Link href="/register" className="text-[#D81B60] font-semibold hover:text-[#B0124D]">
            Create an account
          </Link>
        </p>

        <p className="mt-3 text-center text-xs text-[#64748B]">
          Need help?{' '}
          <Link href="/contact" className="text-[#2B6CB0] font-medium hover:text-[#D81B60]">
            Contact us
          </Link>
        </p>
      </div>
    </div>
  );
}
