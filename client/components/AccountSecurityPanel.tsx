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
import { evaluatePassword } from '@/lib/password';

function friendlySecurityError(err: unknown): string {
  const raw = err instanceof Error ? err.message : '';
  if (
    raw.includes('auth/wrong-password') ||
    raw.includes('auth/invalid-credential') ||
    raw.includes('auth/invalid-login-credentials')
  ) {
    return 'Your current password is incorrect. Please try again.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Google verification was cancelled. No password was added.';
  }
  if (raw.includes('auth/requires-recent-login')) {
    return 'For your safety, please sign out, sign in again, and retry.';
  }
  if (raw.includes('auth/provider-already-linked')) {
    return 'A password is already linked to this account.';
  }
  if (raw.includes('auth/credential-already-in-use')) {
    return 'This email password login is already in use by another account.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Please choose a stronger password that meets all rules below.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return raw || 'Could not update your security settings. Please try again.';
}

export function AccountSecurityPanel() {
  const router = useRouter();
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
      setSetError(check.error);
      return;
    }
    if (setNewPassword !== setConfirmPassword) {
      setSetError('Password and confirm password do not match.');
      return;
    }

    setSettingPassword(true);
    try {
      await setPasswordForGoogleUser(setNewPassword);
      setSetNewPassword('');
      setSetConfirmPassword('');
      setSetSuccess(
        'Password added! Both Google and Email & Password now open this same account.'
      );
      pushToast('success', 'Password added to your account.');
    } catch (err) {
      setSetError(friendlySecurityError(err));
    } finally {
      setSettingPassword(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangeError('');
    setChangeSuccess('');

    if (!currentPassword) {
      setChangeError('Please enter your current password.');
      return;
    }
    const check = evaluatePassword(changeNewPassword, accountEmail);
    if (!check.isValid) {
      setChangeError(check.error);
      return;
    }
    if (changeNewPassword !== changeConfirmPassword) {
      setChangeError('New password and confirm password do not match.');
      return;
    }
    if (currentPassword === changeNewPassword) {
      setChangeError('New password must be different from your current password.');
      return;
    }

    setChangingPassword(true);
    try {
      await changePassword(currentPassword, changeNewPassword);
      setCurrentPassword('');
      setChangeNewPassword('');
      setChangeConfirmPassword('');
      setChangeSuccess('Your password has been updated.');
      pushToast('success', 'Password updated.');
    } catch (err) {
      setChangeError(friendlySecurityError(err));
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
      setSignOutError(friendlySecurityError(err));
      setSigningOutAll(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Connected sign-in methods */}
      <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
        <h2 className="font-display text-lg font-bold text-[#12306B] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#2B6CB0]" /> Sign-in Methods
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Ways you can sign in to <strong className="text-[#0F172A]">{accountEmail}</strong>.
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="border border-slate-200 rounded-[12px] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#12306B]">Google</p>
              <p className="text-xs text-[#64748B] mt-0.5">One-click sign-in with Google</p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-[8px] text-xs font-semibold shrink-0 ${
                hasGoogle ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {hasGoogle ? 'Connected' : 'Not connected'}
            </span>
          </div>

          <div className="border border-slate-200 rounded-[12px] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#12306B]">Email & Password</p>
              <p className="text-xs text-[#64748B] mt-0.5">Sign in with your email and password</p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-[8px] text-xs font-semibold shrink-0 ${
                hasPassword ? 'bg-green-50 text-[#16A34A]' : 'bg-[#FBF3E0] text-[#9A6E12]'
              }`}
            >
              {hasPassword ? 'Connected' : 'Not set'}
            </span>
          </div>
        </div>
      </section>

      {/* Set password (Google users without password) OR Change password */}
      <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
        <h2 className="font-display text-lg font-bold text-[#12306B] flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#2B6CB0]" />
          {hasPassword ? 'Change Password' : 'Set a Password'}
        </h2>

        {!hasPassword ? (
          <>
            <p className="mt-1 text-sm text-[#64748B]">
              You signed in with Google. Add a password so you can also sign in with your email and password. When you submit, we will ask you to confirm with Google once. Both methods will open this same account.
            </p>
            <form onSubmit={handleSetPassword} className="mt-5 space-y-4 max-w-lg" noValidate>
              <div>
                <label htmlFor="sec-set-pw" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  New Password *
                </label>
                <PasswordInput
                  id="sec-set-pw"
                  value={setNewPassword}
                  onChange={setSetNewPassword}
                  autoComplete="new-password"
                  placeholder="At least 12 characters"
                  required
                  disabled={settingPassword}
                />
                <PasswordStrengthMeter password={setNewPassword} email={accountEmail} />
              </div>

              <div>
                <label htmlFor="sec-set-pw-confirm" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  Confirm Password *
                </label>
                <PasswordInput
                  id="sec-set-pw-confirm"
                  value={setConfirmPassword}
                  onChange={setSetConfirmPassword}
                  autoComplete="new-password"
                  placeholder="Type your password again"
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
                Confirm with Google & Set Password
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-[#64748B]">
              Enter your current password first to save a new password.
            </p>
            <form onSubmit={handleChangePassword} className="mt-5 space-y-4 max-w-lg" noValidate>
              <div>
                <label htmlFor="sec-cur-pw" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  Current Password *
                </label>
                <PasswordInput
                  id="sec-cur-pw"
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  autoComplete="current-password"
                  placeholder="Enter your current password"
                  required
                  disabled={changingPassword}
                />
              </div>

              <div>
                <label htmlFor="sec-new-pw" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  New Password *
                </label>
                <PasswordInput
                  id="sec-new-pw"
                  value={changeNewPassword}
                  onChange={setChangeNewPassword}
                  autoComplete="new-password"
                  placeholder="At least 12 characters"
                  required
                  disabled={changingPassword}
                />
                <PasswordStrengthMeter password={changeNewPassword} email={accountEmail} />
              </div>

              <div>
                <label htmlFor="sec-new-pw-confirm" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  Confirm New Password *
                </label>
                <PasswordInput
                  id="sec-new-pw-confirm"
                  value={changeConfirmPassword}
                  onChange={setChangeConfirmPassword}
                  autoComplete="new-password"
                  placeholder="Type your new password again"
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
                Update Password
              </button>
            </form>
          </>
        )}
      </section>

      {/* Sign out everywhere */}
      <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
        <h2 className="font-display text-lg font-bold text-[#12306B] flex items-center gap-2">
          <LogOut className="w-5 h-5 text-[#DC2626]" /> Sign Out Everywhere
        </h2>
        <p className="mt-1 text-sm text-[#64748B] max-w-xl">
          Lost a device or used a shared computer? This signs your account out on all phones, tablets, and browsers.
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
              <LogOut className="w-4 h-4" /> Sign out everywhere
            </button>
          ) : (
            <div className="rounded-[12px] border border-red-200 bg-red-50/70 p-4 max-w-md space-y-3">
              <p className="text-xs font-semibold text-[#991B1B]">
                Are you sure? You will need to sign in again on every device.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={signingOutAll}
                  onClick={() => void handleLogoutEverywhere()}
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold rounded-[8px]"
                >
                  {signingOutAll && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Yes, sign out all devices
                </button>
                <button
                  type="button"
                  disabled={signingOutAll}
                  onClick={() => setConfirmSignOutAll(false)}
                  className="min-h-[42px] px-4 py-2 bg-white border border-slate-200 text-[#0F172A] text-xs font-semibold rounded-[8px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
