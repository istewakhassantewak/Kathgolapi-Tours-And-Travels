'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2, UserCheck } from 'lucide-react';
import { adminRequest } from '@/lib/api';
import { formatFirebaseAuthError, signInWithEmailGetIdToken } from '@/lib/firebase';

interface InviteInspectResult {
  ok: boolean;
  email: string;
  role: 'admin';
  expiresAt: string;
  hasFirebaseAccount: boolean;
  emailVerified: boolean;
  emailSent: boolean;
  error?: string;
}

function AcceptInviteContent() {
  const searchParams = useSearchParams();
  const token = (searchParams.get('token') || '').trim();

  const [loading, setLoading] = useState(true);
  const [inspectError, setInspectError] = useState('');
  const [invite, setInvite] = useState<InviteInspectResult | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [done, setDone] = useState<{ email: string; requiresEmailVerification: boolean } | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) {
      setInspectError('Invite link is missing a token.');
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const res = await adminRequest<InviteInspectResult>('/api/admin/auth/invite/inspect', {
          method: 'POST',
          body: JSON.stringify({ token }),
        });
        if (!active) return;
        setInvite(res);
      } catch (err) {
        if (!active) return;
        setInspectError(err instanceof Error ? err.message : 'This invite link is invalid or expired.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invite) return;
    setFormError('');

    if (!invite.hasFirebaseAccount) {
      if (password.length < 8) {
        setFormError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (invite.hasFirebaseAccount) {
        let idToken: string;
        try {
          idToken = await signInWithEmailGetIdToken(invite.email, password);
        } catch (err) {
          throw new Error(formatFirebaseAuthError(err));
        }
        const res = await adminRequest<{ ok: boolean; email: string; requiresEmailVerification: boolean }>(
          '/api/admin/auth/invite/accept',
          {
            method: 'POST',
            body: JSON.stringify({
              token,
              displayName: displayName.trim() || undefined,
              idToken,
            }),
          }
        );
        setDone({ email: res.email, requiresEmailVerification: Boolean(res.requiresEmailVerification) });
      } else {
        const res = await adminRequest<{ ok: boolean; email: string; requiresEmailVerification: boolean }>(
          '/api/admin/auth/invite/accept',
          {
            method: 'POST',
            body: JSON.stringify({
              token,
              displayName: displayName.trim() || undefined,
              password,
            }),
          }
        );
        setDone({ email: res.email, requiresEmailVerification: Boolean(res.requiresEmailVerification) });
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not accept invite.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A1B42] via-[#12306B] to-[#1E5499] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[20px] shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-[12px] bg-[#E8F1FB] text-[#12306B] flex items-center justify-center">
            <UserCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#12306B]">
            Accept Admin Invite
          </h1>
        </div>

        {loading ? (
          <div className="py-10 flex flex-col items-center gap-2 text-[#64748B]">
            <Loader2 className="w-6 h-6 animate-spin text-[#2B6CB0]" />
            <p className="text-sm">Checking invite link...</p>
          </div>
        ) : inspectError ? (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-[12px] p-4 flex items-start gap-2.5 text-sm text-[#DC2626]">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{inspectError}</span>
            </div>
            <Link
              href="/login"
              className="block w-full text-center min-h-[44px] leading-[44px] bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px]"
            >
              Go to Sign In
            </Link>
          </div>
        ) : done ? (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-[12px] p-4 text-sm text-[#166534] space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Admin access ready</span>
              </div>
              <p className="text-xs leading-relaxed">
                Your admin access for <span className="font-semibold">{done.email}</span> is now active.
              </p>
            </div>
            {done.requiresEmailVerification && (
              <div className="bg-[#FBF3E0] border border-[#C8921F]/40 rounded-[12px] p-4 text-xs text-[#9A6E12] leading-relaxed">
                Because this invite link was shared manually, please verify your email address before signing in to the admin panel. Ask the owner if you need help verifying.
              </div>
            )}
            <Link
              href="/login"
              className="block w-full text-center min-h-[44px] leading-[44px] bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
            >
              Continue to Sign In
            </Link>
          </div>
        ) : invite ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-[#F5F8FC] border border-slate-200 rounded-[12px] p-3.5 text-xs space-y-1">
              <p className="text-[#64748B]">Invited email</p>
              <p className="font-semibold text-[#12306B] break-all">{invite.email}</p>
              <p className="text-[#64748B] pt-1">
                {invite.hasFirebaseAccount
                  ? 'An account already exists for this email. Enter your existing password to accept this invite.'
                  : 'Create a password to finish setting up your admin account.'}
              </p>
            </div>

            {!invite.hasFirebaseAccount && (
              <div>
                <label htmlFor="invite-name" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  Full Name
                </label>
                <input
                  id="invite-name"
                  type="text"
                  maxLength={120}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
                />
              </div>
            )}

            <div>
              <label htmlFor="invite-password" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                {invite.hasFirebaseAccount ? 'Your Existing Password' : 'New Password (min 8 characters)'}
              </label>
              <input
                id="invite-password"
                type="password"
                required
                minLength={invite.hasFirebaseAccount ? 1 : 8}
                autoComplete={invite.hasFirebaseAccount ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={invite.hasFirebaseAccount ? 'Enter existing password' : 'Create a strong password'}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
              />
            </div>

            {!invite.hasFirebaseAccount && (
              <div>
                <label htmlFor="invite-confirm" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                  Confirm Password
                </label>
                <input
                  id="invite-confirm"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
                />
              </div>
            )}

            {formError && (
              <p className="text-xs font-medium text-[#DC2626] bg-red-50 border border-red-200 rounded-[10px] p-3" role="alert">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Accept Invite
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-[#12306B]" />
        </div>
      }
    >
      <AcceptInviteContent />
    </Suspense>
  );
}
