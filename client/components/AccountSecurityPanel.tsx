'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { PasswordInput, PasswordStrengthMeter } from '@/components/PasswordStrength';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translateValidationMessage, type Dictionary } from '@/lib/i18n';
import { evaluatePassword } from '@/lib/password';

function friendlySecurityError(err: unknown, dict: Dictionary, lang: 'en' | 'bn'): string {
  const raw = err instanceof Error ? err.message : '';
  if (
    raw.includes('auth/wrong-password') ||
    raw.includes('auth/invalid-credential') ||
    raw.includes('auth/invalid-login-credentials')
  ) {
    return dict.auth.wrongCurrentPw;
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return dict.auth.googleCancelledPw;
  }
  if (raw.includes('auth/requires-recent-login')) {
    return dict.auth.requiresRecentLogin;
  }
  if (raw.includes('auth/provider-already-linked')) {
    return dict.auth.providerAlreadyLinked;
  }
  if (raw.includes('auth/credential-already-in-use')) {
    return dict.auth.credentialInUse;
  }
  if (raw.includes('auth/weak-password')) {
    return dict.auth.weakPwError;
  }
  if (raw.includes('auth/too-many-requests')) {
    return dict.auth.tooManyAttempts;
  }
  return raw ? translateValidationMessage(lang, raw) : dict.auth.securityUpdateFailed;
}

export function AccountSecurityPanel() {
  const router = useRouter();
  const { lang, dict } = useLanguage();
  const {
    user,
    profile,
    linkedProviders,
    setPasswordForGoogleUser,
    changePassword,
    logoutEverywhere,
    pushToast,
  } = useAuth();

  const hasPassword = linkedProviders.includes('password');
  const hasGoogle = linkedProviders.includes('google.com');
  const accountEmail = profile?.email || user?.email || '';

  // Set password (for Google-only users)
  const [setNewPassword, setSetNewPassword] = useState('');
  const [setConfirmPassword, setSetConfirmPassword] = useState('');
  const [settingPassword, setSettingPassword] = useState(false);
  const [setError, setSetError] = useState('');
  const [setSuccess, setSetSuccess] = useState('');

  // Change password (for users who already have a password)
  const [currentPassword, setCurrentPassword] = useState('');
  const [changeNewPassword, setChangeNewPassword] = useState('');
  const [changeConfirmPassword, setChangeConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [changeError, setChangeError] = useState('');
  const [changeSuccess, setChangeSuccess] = useState('');

  // Sign out everywhere
  const [confirmSignOutAll, setConfirmSignOutAll] = useState(false);
  const [signingOutAll, setSigningOutAll] = useState(false);
  const [signOutError, setSignOutError] = useState('');

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSetError('');
    setSetSuccess('');

    const check = evaluatePassword(setNewPassword, accountEmail);
    if (!check.isValid) {
      setSetError(translateValidationMessage(lang, check.error));
      return;
    }
    if (setNewPassword !== setConfirmPassword) {
      setSetError(dict.auth.passwordsDoNotMatch);
      return;
    }

    setSettingPassword(true);
    try {
      await setPasswordForGoogleUser(setNewPassword);
      setSetNewPassword('');
      setSetConfirmPassword('');
      setSetSuccess(dict.auth.setPasswordSuccess);
      pushToast('success', dict.auth.pwAddedToast);
    } catch (err) {
      setSetError(friendlySecurityError(err, dict, lang));
    } finally {
      setSettingPassword(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangeError('');
    setChangeSuccess('');

    if (!currentPassword) {
      setChangeError(dict.auth.enterCurrentPw);
      return;
    }
    const check = evaluatePassword(changeNewPassword, accountEmail);
    if (!check.isValid) {
      setChangeError(translateValidationMessage(lang, check.error));
      return;
    }
    if (changeNewPassword !== changeConfirmPassword) {
      setChangeError(dict.auth.passwordsDoNotMatch);
      return;
    }
    if (currentPassword === changeNewPassword) {
      setChangeError(dict.auth.pwMustDiffer);
      return;
    }

    setChangingPassword(true);
    try {
      await changePassword(currentPassword, changeNewPassword);
      setCurrentPassword('');
      setChangeNewPassword('');
      setChangeConfirmPassword('');
      setChangeSuccess(dict.auth.changePasswordSuccess);
      pushToast('success', dict.auth.pwUpdatedToast);
    } catch (err) {
      setChangeError(friendlySecurityError(err, dict, lang));
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogoutEverywhere = async () => {
    setSignOutError('');
    setSigningOutAll(true);
    try {
      await logoutEverywhere();
      router.replace('/login');
    } catch (err) {
      setSignOutError(friendlySecurityError(err, dict, lang));
      setSigningOutAll(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Connected sign-in methods */}
      <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
        <h2 className="font-display text-lg font-bold text-[#12306B] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#2B6CB0]" /> {dict.auth.signInMethods}
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          <strong className="text-[#0F172A]">{accountEmail}</strong>
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="border border-slate-200 rounded-[12px] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#12306B]">{dict.auth.methodGoogle}</p>
              <p className="text-xs text-[#64748B] mt-0.5">{dict.auth.googleMethodDesc}</p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-[8px] text-xs font-semibold shrink-0 ${
                hasGoogle ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {hasGoogle ? dict.auth.connected : dict.auth.notConnected}
            </span>
          </div>

          <div className="border border-slate-200 rounded-[12px] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#12306B]">{dict.auth.methodEmailPassword}</p>
              <p className="text-xs text-[#64748B] mt-0.5">{dict.auth.emailMethodDesc}</p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-[8px] text-xs font-semibold shrink-0 ${
                hasPassword ? 'bg-green-50 text-[#16A34A]' : 'bg-[#FBF3E0] text-[#9A6E12]'
              }`}
            >
              {hasPassword ? dict.auth.connected : dict.auth.notSet}
            </span>
          </div>
        </div>
      </section>

      {/* Set password (Google users without password) OR Change password */}
      <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
        <h2 className="font-display text-lg font-bold text-[#12306B] flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#2B6CB0]" />
          {hasPassword ? dict.auth.changePasswordTitle : dict.auth.setPasswordTitle}
        </h2>

        {!hasPassword ? (
          <>
            <p className="mt-1 text-sm text-[#64748B]">
              {dict.auth.setPasswordDesc}
            </p>
            <form onSubmit={handleSetPassword} className="mt-5 space-y-4 max-w-lg" noValidate>
              <div>
                <label htmlFor="sec-set-pw" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  {dict.auth.newPassword} *
                </label>
                <PasswordInput
                  id="sec-set-pw"
                  value={setNewPassword}
                  onChange={setSetNewPassword}
                  autoComplete="new-password"
                  placeholder={dict.auth.ruleLength}
                  required
                  disabled={settingPassword}
                />
                <PasswordStrengthMeter password={setNewPassword} email={accountEmail} />
              </div>

              <div>
                <label htmlFor="sec-set-pw-confirm" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  {dict.auth.confirmPassword} *
                </label>
                <PasswordInput
                  id="sec-set-pw-confirm"
                  value={setConfirmPassword}
                  onChange={setSetConfirmPassword}
                  autoComplete="new-password"
                  placeholder={dict.auth.confirmPassword}
                  required
                  disabled={settingPassword}
                />
              </div>

              {setError && (
                <p className="text-xs font-medium text-[#DC2626] flex items-start gap-1.5" role="alert">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{setError}</span>
                </p>
              )}

              {setSuccess && (
                <p className="text-xs font-medium text-[#16A34A] flex items-start gap-1.5" role="status">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{setSuccess}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={settingPassword}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
              >
                {settingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
                {dict.auth.confirmGoogleSetPw}
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-[#64748B]">
              {dict.auth.enterCurrentPw}
            </p>
            <form onSubmit={handleChangePassword} className="mt-5 space-y-4 max-w-lg" noValidate>
              <div>
                <label htmlFor="sec-cur-pw" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  {dict.auth.currentPassword} *
                </label>
                <PasswordInput
                  id="sec-cur-pw"
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  autoComplete="current-password"
                  placeholder={dict.auth.currentPassword}
                  required
                  disabled={changingPassword}
                />
              </div>

              <div>
                <label htmlFor="sec-new-pw" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  {dict.auth.newPassword} *
                </label>
                <PasswordInput
                  id="sec-new-pw"
                  value={changeNewPassword}
                  onChange={setChangeNewPassword}
                  autoComplete="new-password"
                  placeholder={dict.auth.ruleLength}
                  required
                  disabled={changingPassword}
                />
                <PasswordStrengthMeter password={changeNewPassword} email={accountEmail} />
              </div>

              <div>
                <label htmlFor="sec-new-pw-confirm" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  {dict.auth.confirmPassword} *
                </label>
                <PasswordInput
                  id="sec-new-pw-confirm"
                  value={changeConfirmPassword}
                  onChange={setChangeConfirmPassword}
                  autoComplete="new-password"
                  placeholder={dict.auth.confirmPassword}
                  required
                  disabled={changingPassword}
                />
              </div>

              {changeError && (
                <p className="text-xs font-medium text-[#DC2626] flex items-start gap-1.5" role="alert">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{changeError}</span>
                </p>
              )}

              {changeSuccess && (
                <p className="text-xs font-medium text-[#16A34A] flex items-start gap-1.5" role="status">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{changeSuccess}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={changingPassword}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
              >
                {changingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
                {dict.auth.changePasswordBtn}
              </button>
            </form>
          </>
        )}
      </section>

      {/* Sign out everywhere */}
      <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
        <h2 className="font-display text-lg font-bold text-[#12306B] flex items-center gap-2">
          <LogOut className="w-5 h-5 text-[#DC2626]" /> {dict.auth.signOutEverywhere}
        </h2>
        <p className="mt-1 text-sm text-[#64748B] max-w-xl">
          {dict.auth.sessionsDesc}
        </p>

        {signOutError && (
          <p className="mt-3 text-xs font-medium text-[#DC2626] flex items-start gap-1.5" role="alert">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{signOutError}</span>
          </p>
        )}

        <div className="mt-4">
          {!confirmSignOutAll ? (
            <button
              type="button"
              onClick={() => setConfirmSignOutAll(true)}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 border border-red-200 bg-red-50 hover:bg-red-100 text-[#DC2626] text-sm font-semibold rounded-[10px]"
            >
              <LogOut className="w-4 h-4" /> {dict.auth.signOutEverywhere}
            </button>
          ) : (
            <div className="rounded-[12px] border border-red-200 bg-red-50/70 p-4 max-w-md space-y-3">
              <p className="text-xs font-semibold text-[#991B1B]">
                {dict.auth.confirmSignOutAllPrompt}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={signingOutAll}
                  onClick={() => void handleLogoutEverywhere()}
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold rounded-[8px]"
                >
                  {signingOutAll && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {dict.auth.confirmSignOutAllBtn}
                </button>
                <button
                  type="button"
                  disabled={signingOutAll}
                  onClick={() => setConfirmSignOutAll(false)}
                  className="min-h-[42px] px-4 py-2 bg-white border border-slate-200 text-[#0F172A] text-xs font-semibold rounded-[8px]"
                >
                  {dict.common.cancel}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
