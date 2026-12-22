'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Loader2, LogOut, MonitorSmartphone, Trash2 } from 'lucide-react';
import { PasswordInput, PasswordStrengthMeter } from '@/components/PasswordStrength';
import { ConfirmModal } from '@/components/ui';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminRequest } from '@/lib/api';
import { changeAdminPassword, formatFirebaseAuthError } from '@/lib/firebase';
import { evaluatePassword, MIN_PASSWORD_LENGTH } from '@/lib/password';
import type { AdminSessionSummary } from '@/lib/types';

export default function SecurityPage() {
  const router = useRouter();
  const { user, logoutAll, clearLocalSession, pushToast } = useAdminAuth();

  const [sessions, setSessions] = useState<AdminSessionSummary[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [error, setError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [pwError, setPwError] = useState('');
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);

  const loadSessions = useCallback(async () => {
    setLoadingSessions(true);
    setError('');
    try {
      const res = await adminRequest<{ items: AdminSessionSummary[] }>('/api/admin/auth/sessions');
      setSessions(res.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load active sessions.');
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setPwError('');

    const check = evaluatePassword(newPassword, user.email);
    if (!check.isValid) {
      setPwError(check.error);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }
    if (currentPassword === newPassword) {
      setPwError('New password must be different from your current password.');
      return;
    }

    setSavingPassword(true);
    try {
      await changeAdminPassword(user.email, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      pushToast('success', 'Password changed. Please sign in again.');
      await logoutAll().catch(() => clearLocalSession());
      router.replace('/login');
    } catch (err) {
      setPwError(formatFirebaseAuthError(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRevokeSession = async (id: string) => {
    try {
      const res = await adminRequest<{ ok: boolean; currentRevoked: boolean }>(
        `/api/admin/auth/sessions/${id}`,
        { method: 'DELETE' }
      );
      if (res.currentRevoked) {
        clearLocalSession();
        router.replace('/login');
        return;
      }
      pushToast('success', 'Session signed out.');
      void loadSessions();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not sign out session.');
    }
  };

  const handleLogoutAll = async () => {
    setConfirmLogoutAll(false);
    try {
      await logoutAll();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not sign out all sessions.');
    } finally {
      router.replace('/login');
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#12306B]">Security</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Change your password, review active sessions, or sign out everywhere.
        </p>
      </div>

      {/* Change Password */}
      <section className="bg-white rounded-[16px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-[#2B6CB0]" />
          <h2 className="font-display text-lg font-bold text-[#12306B]">Change Password</h2>
        </div>
        <p className="text-xs text-[#64748B]">
          After changing your password, you will be signed out of all devices and asked to sign in again.
        </p>
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="sec-cur" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Current Password
            </label>
            <input
              id="sec-cur"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sec-new" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              New Password (min {MIN_PASSWORD_LENGTH} characters)
            </label>
            <PasswordInput
              id="sec-new"
              required
              minLength={MIN_PASSWORD_LENGTH}
              autoComplete="new-password"
              value={newPassword}
              onChange={setNewPassword}
              placeholder="At least 12 characters"
              disabled={savingPassword}
            />
          </div>
          <div>
            <label htmlFor="sec-confirm" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Confirm New Password
            </label>
            <PasswordInput
              id="sec-confirm"
              required
              minLength={MIN_PASSWORD_LENGTH}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Repeat your new password"
              disabled={savingPassword}
            />
          </div>
          <div className="sm:col-span-2">
            <PasswordStrengthMeter password={newPassword} email={user?.email} />
          </div>
          {pwError && (
            <p className="sm:col-span-2 text-xs font-medium text-[#DC2626]" role="alert">
              {pwError}
            </p>
          )}
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingPassword}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
            >
              {savingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </button>
          </div>
        </form>
      </section>

      {/* Active Sessions */}
      <section className="bg-white rounded-[16px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MonitorSmartphone className="w-5 h-5 text-[#2B6CB0]" />
            <h2 className="font-display text-lg font-bold text-[#12306B]">Active Sessions</h2>
          </div>
          <button
            type="button"
            onClick={() => setConfirmLogoutAll(true)}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 border border-red-200 text-[#DC2626] hover:bg-red-50 text-xs font-semibold rounded-[10px]"
          >
            <LogOut className="w-4 h-4" /> Sign Out Everywhere
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-[#DC2626] rounded-[10px] p-3 text-xs">
            {error}
          </div>
        )}

        {loadingSessions ? (
          <div className="py-8 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-[#2B6CB0]" />
          </div>
        ) : sessions.length === 0 ? (
          <p className="text-sm text-[#64748B]">No active sessions found.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {sessions.map((s) => (
              <div key={s.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-[#12306B] truncate max-w-md">
                      {s.userAgent || 'Browser session'}
                    </p>
                    {s.isCurrent && (
                      <span className="px-2 py-0.5 rounded-[6px] bg-green-50 text-[#16A34A] text-[11px] font-semibold">
                        This device
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B]">
                    IP: {s.ip || 'Unknown'} • Last active:{' '}
                    {s.lastActivityAt ? new Date(s.lastActivityAt).toLocaleString() : '—'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRevokeSession(s.id)}
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] text-xs font-medium text-[#12306B] rounded-[8px] shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {s.isCurrent ? 'Sign Out' : 'Remove'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={confirmLogoutAll}
        title="Sign out everywhere?"
        message="This will end all active admin sessions on every browser and device. You will need to sign in again."
        confirmLabel="Sign Out Everywhere"
        onCancel={() => setConfirmLogoutAll(false)}
        onConfirm={() => void handleLogoutAll()}
      />
    </div>
  );
}
