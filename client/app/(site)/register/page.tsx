'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, UserPlus } from 'lucide-react';
import { CountrySelect } from '@/components/CountrySelect';
import { PasswordInput, PasswordStrengthMeter } from '@/components/PasswordStrength';
import { useAuth } from '@/context/AuthContext';
import { DEFAULT_COUNTRY_CODE } from '@/lib/countries';
import { evaluatePassword } from '@/lib/password';

function friendlyRegisterError(err: unknown): string {
  const raw = err instanceof Error ? err.message : '';
  if (raw.includes('auth/email-already-in-use')) {
    return 'We could not create an account with this email. If you already have an account, please sign in or reset your password.';
  }
  if (raw.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Please choose a stronger password that meets all rules below.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in was cancelled.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return raw || 'Could not create your account right now. Please try again.';
}

export default function RegisterPage() {
  const router = useRouter();
  const { firebaseReady, authReady, user, registerWithEmail, loginWithGoogle, pushToast } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [city, setCity] = useState('');
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY_CODE);
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authReady && user && !submitting) {
      router.replace(user.emailVerified ? '/account' : '/verify-email');
    }
  }, [authReady, user, submitting, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!firebaseReady) {
      setError('Registration is temporarily unavailable. Please try again later or contact our office.');
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanCity = city.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2 || cleanName.length > 120) {
      setError('Please enter your full name (2 to 120 characters).');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    const check = evaluatePassword(password, cleanEmail);
    if (!check.isValid) {
      setError(check.error);
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }
    if (cleanCity.length < 2 || cleanCity.length > 80) {
      setError('Please enter your city (2 to 80 characters).');
      return;
    }
    if (!countryCode) {
      setError('Please select your country.');
      return;
    }

    setSubmitting(true);
    try {
      await registerWithEmail({
        name: cleanName,
        email: cleanEmail,
        password,
        city: cleanCity,
        countryCode,
        phone: cleanPhone,
      });
      pushToast('success', 'Account created. Please verify your email.');
      router.replace('/verify-email');
    } catch (err) {
      setError(friendlyRegisterError(err));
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
      setError(friendlyRegisterError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  return (
    <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-lg bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.10)] p-6 sm:p-8">
        <div className="text-center mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60]">
            Traveler Account
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#12306B]">
            Create Account
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Save tour packages and track your trip enquiries in one place.
          </p>
        </div>

        {!firebaseReady && (
          <div className="mb-5 flex items-start gap-2.5 bg-[#FBF3E0] border border-[#C8921F]/30 text-[#0F172A] rounded-[10px] p-3 text-xs">
            <AlertCircle className="w-4 h-4 text-[#C8921F] shrink-0 mt-0.5" />
            <span>Account sign-up is temporarily unavailable. You can still send us a trip request anytime.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Full Name *
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Email Address *
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-city" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                City *
              </label>
              <input
                id="reg-city"
                type="text"
                autoComplete="address-level2"
                required
                minLength={2}
                maxLength={80}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Dhaka"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="reg-country" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                Country *
              </label>
              <CountrySelect
                id="reg-country"
                value={countryCode}
                onChange={setCountryCode}
                disabled={submitting}
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Phone Number <span className="font-normal text-[#64748B]">(Optional)</span>
            </label>
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g., 017XXXXXXXX"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Password *
            </label>
            <PasswordInput
              id="reg-password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              placeholder="At least 12 characters"
              required
              disabled={submitting}
            />
            <PasswordStrengthMeter password={password} email={email} />
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Confirm Password *
            </label>
            <PasswordInput
              id="reg-confirm"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
              placeholder="Type your password again"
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
            disabled={submitting || !firebaseReady}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] transition-colors"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            Create Account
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
          Already have an account?{' '}
          <Link href="/login" className="text-[#2B6CB0] font-semibold hover:text-[#D81B60]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
