'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, UserPlus } from 'lucide-react';
import { CountrySelect } from '@/components/CountrySelect';
import { PasswordInput, PasswordStrengthMeter } from '@/components/PasswordStrength';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { DEFAULT_COUNTRY_CODE } from '@/lib/countries';
import { translateValidationMessage, type Dictionary, type Lang } from '@/lib/i18n';
import { evaluatePassword } from '@/lib/password';

function friendlyRegisterError(err: unknown, dict: Dictionary, lang: Lang): string {
  const raw = err instanceof Error ? err.message : '';
  if (raw.includes('auth/email-already-in-use')) {
    return dict.auth.registerExistsNeutral;
  }
  if (raw.includes('auth/invalid-email')) {
    return dict.auth.invalidEmailError;
  }
  if (raw.includes('auth/weak-password')) {
    return dict.auth.weakPwError;
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return dict.auth.googleCancelled;
  }
  if (raw.includes('auth/too-many-requests')) {
    return dict.auth.tooManyAttempts;
  }
  return raw ? translateValidationMessage(lang, raw) : dict.auth.registerNeutralError;
}

export default function RegisterPage() {
  const router = useRouter();
  const { dict, lang } = useLanguage();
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
      setError(dict.auth.signUpUnavailable);
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanCity = city.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2 || cleanName.length > 120) {
      setError(dict.auth.nameLengthError);
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(dict.auth.invalidEmailError);
      return;
    }
    const check = evaluatePassword(password, cleanEmail);
    if (!check.isValid) {
      setError(translateValidationMessage(lang, check.error));
      return;
    }
    if (password !== confirmPassword) {
      setError(dict.auth.passwordsDoNotMatch);
      return;
    }
    if (cleanCity.length < 2 || cleanCity.length > 80) {
      setError(dict.auth.cityLengthError);
      return;
    }
    if (!countryCode) {
      setError(dict.auth.countryRequiredError);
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
      pushToast('success', dict.auth.accountCreatedToast);
      router.replace('/verify-email');
    } catch (err) {
      setError(friendlyRegisterError(err, dict, lang));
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
      setError(friendlyRegisterError(err, dict, lang));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  if (!authReady || (user && !submitting)) {
    return (
      <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
        <Loader2 className="w-7 h-7 animate-spin text-[#12306B]" />
      </div>
    );
  }

  return (
    <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-lg bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.10)] p-6 sm:p-8">
        <div className="text-center mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60]">
            {dict.auth.travelerAccountEyebrow}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#12306B]">
            {dict.auth.registerTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            {dict.auth.registerSubtitle}
          </p>
        </div>

        {!firebaseReady && (
          <div className="mb-5 flex items-start gap-2.5 bg-[#FBF3E0] border border-[#C8921F]/30 text-[#0F172A] rounded-[10px] p-3 text-xs">
            <AlertCircle className="w-4 h-4 text-[#C8921F] shrink-0 mt-0.5" />
            <span>{dict.auth.signUpUnavailableBanner}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              {dict.form.fullName} *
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
              placeholder={dict.form.fullNamePlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              {dict.form.email} *
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={dict.form.emailPlaceholder}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-city" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                {dict.form.city} *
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
                placeholder={dict.form.cityPlaceholder}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="reg-country" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                {dict.form.country} *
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
              {dict.form.phone} <span className="font-normal text-[#64748B]">({dict.common.optional})</span>
            </label>
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={dict.form.phonePlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              {dict.auth.password} *
            </label>
            <PasswordInput
              id="reg-password"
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
            <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              {dict.auth.confirmPassword} *
            </label>
            <PasswordInput
              id="reg-confirm"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
              placeholder={dict.auth.confirmPasswordPlaceholder}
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
            {dict.auth.registerTitle}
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
          {dict.auth.haveAccount}{' '}
          <Link href="/login" className="text-[#2B6CB0] font-semibold hover:text-[#D81B60]">
            {dict.auth.signInLink}
          </Link>
        </p>
      </div>
    </div>
  );
}
