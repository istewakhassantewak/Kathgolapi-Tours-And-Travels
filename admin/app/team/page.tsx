'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Loader2, Lock, MailPlus, ShieldAlert, Trash2, UserX } from 'lucide-react';
import { ConfirmModal, EmptyState } from '@/components/ui';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminRequest } from '@/lib/api';
import type { AdminInviteSummary, AdminUserRow } from '@/lib/types';

export default function TeamPage() {
  const { user, isOwner, requestWithReauth, pushToast } = useAdminAuth();
  const [invites, setInvites] = useState<AdminInviteSummary[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [oneTimeLink, setOneTimeLink] = useState('');
  const [copied, setCopied] = useState(false);

  const [removeTarget, setRemoveTarget] = useState<AdminUserRow | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<AdminInviteSummary | null>(null);

  const loadTeam = useCallback(async () => {
    if (!isOwner) return;
    setLoading(true);
    setError('');
    try {
      const [invRes, usrRes] = await Promise.all([
        adminRequest<{ items: AdminInviteSummary[] }>('/api/admin/invites'),
        adminRequest<{ items: AdminUserRow[] }>('/api/admin/users?page=1&limit=50'),
      ]);
      setInvites(invRes.items || []);
      const staff = (usrRes.items || []).filter((u) => u.role === 'owner' || u.role === 'admin');
      setUsers(staff);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load team details.');
    } finally {
      setLoading(false);
    }
  }, [isOwner]);

  useEffect(() => {
    void loadTeam();
  }, [loadTeam]);

  if (!isOwner) {
    return (
      <div className="bg-white rounded-[16px] p-8 shadow-[0_4px_20px_rgba(18,48,107,0.06)] max-w-lg text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-[#D81B60] mx-auto" />
        <h1 className="font-display text-xl font-bold text-[#12306B]">Owner Only</h1>
        <p className="text-sm text-[#64748B]">
          Only the owner account can invite, manage, or remove admins.
        </p>
      </div>
    );
  }

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    setOneTimeLink('');
    setCopied(false);
    try {
      const res = await requestWithReauth(() =>
        adminRequest<{ ok: boolean; emailSent: boolean; inviteUrl?: string }>('/api/admin/invites', {
          method: 'POST',
          body: JSON.stringify({ email: inviteEmail.trim() }),
        })
      );
      setInviteEmail('');
      if (res.emailSent) {
        pushToast('success', 'Invite email sent.');
      } else if (res.inviteUrl) {
        setOneTimeLink(res.inviteUrl);
        pushToast('info', 'Email server is not set up. Copy the one-time invite link below.');
      } else {
        pushToast('success', 'Invite created.');
      }
      void loadTeam();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not send invite.');
    } finally {
      setInviting(false);
    }
  };

  const handleCopy = async () => {
    if (!oneTimeLink) return;
    try {
      await navigator.clipboard.writeText(oneTimeLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      pushToast('error', 'Could not copy automatically. Please copy the link manually.');
    }
  };

  const handleRevokeInvite = async () => {
    if (!revokeTarget) return;
    const id = revokeTarget.id;
    setRevokeTarget(null);
    try {
      await requestWithReauth(() =>
        adminRequest(`/api/admin/invites/${id}/revoke`, { method: 'POST' })
      );
      pushToast('success', 'Invite revoked.');
      void loadTeam();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not revoke invite.');
    }
  };

  const handleDemote = async (target: AdminUserRow) => {
    try {
      await requestWithReauth(() =>
        adminRequest(`/api/admin/users/${target._id}`, {
          method: 'PATCH',
          body: JSON.stringify({ role: 'user' }),
        })
      );
      pushToast('success', `${target.email} demoted to regular user.`);
      void loadTeam();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not update role.');
    }
  };

  const handleToggleDisable = async (target: AdminUserRow) => {
    const nextDisabled = !target.disabled;
    try {
      await requestWithReauth(() =>
        adminRequest(`/api/admin/users/${target._id}`, {
          method: 'PATCH',
          body: JSON.stringify({ disabled: nextDisabled }),
        })
      );
      pushToast('success', nextDisabled ? 'Admin disabled and signed out.' : 'Admin re-enabled.');
      void loadTeam();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not update account.');
    }
  };

  const handleDeleteUser = async () => {
    if (!removeTarget) return;
    const id = removeTarget._id;
    setRemoveTarget(null);
    try {
      await requestWithReauth(() =>
        adminRequest(`/api/admin/users/${id}`, { method: 'DELETE' })
      );
      pushToast('success', 'Admin account removed.');
      void loadTeam();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not remove account.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#12306B]">Team</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Invite new admins and manage who can access this admin panel. Only the owner can see this page.
        </p>
      </div>

      {/* Invite form */}
      <section className="bg-white rounded-[16px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-4">
        <div className="flex items-center gap-2.5">
          <MailPlus className="w-5 h-5 text-[#2B6CB0]" />
          <h2 className="font-display text-lg font-bold text-[#12306B]">Invite an Admin</h2>
        </div>
        <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            required
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="admin@example.com"
            aria-label="Invite email address"
            className="flex-1 min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
          />
          <button
            type="submit"
            disabled={inviting}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] shrink-0"
          >
            {inviting && <Loader2 className="w-4 h-4 animate-spin" />}
            Send Invite
          </button>
        </form>
        <p className="text-xs text-[#64748B]">
          Invite links work once and expire after 48 hours.
        </p>

        {oneTimeLink && (
          <div className="bg-[#FBF3E0] border border-[#C8921F]/40 rounded-[12px] p-4 space-y-2">
            <p className="text-xs font-semibold text-[#9A6E12]">
              One-time invite link (copy now — it will not be shown again)
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={oneTimeLink}
                className="flex-1 min-h-[40px] px-3 py-2 text-xs bg-white border border-[#C8921F]/40 rounded-[8px] font-mono text-[#0F172A]"
              />
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#12306B] hover:bg-[#0C2250] text-white text-xs font-semibold rounded-[8px] shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Link'}
              </button>
            </div>
          </div>
        )}
      </section>

      {error && (
        <div className="bg-red-50 border border-red-200 text-[#DC2626] rounded-[12px] p-4 text-sm">
          {error}
        </div>
      )}

      {/* Owner & Admins */}
      <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.06)] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-display text-lg font-bold text-[#12306B]">Owner & Admins</h2>
        </div>
        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#2B6CB0]" />
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {users.map((row) => {
              const locked = row.role === 'owner' || row.firebaseUid === user?.firebaseUid;
              return (
                <div key={row._id} className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-[#12306B] text-sm">{row.displayName || row.email}</p>
                      <span
                        className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold capitalize ${
                          row.role === 'owner'
                            ? 'bg-[#FBF3E0] text-[#9A6E12]'
                            : 'bg-[#E8F1FB] text-[#12306B]'
                        }`}
                      >
                        {row.role}
                      </span>
                      {row.disabled && (
                        <span className="px-2 py-0.5 rounded-[6px] bg-red-50 text-[#DC2626] text-[11px] font-semibold">
                          Disabled
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#64748B] break-all">{row.email}</p>
                  </div>
                  {locked ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B] shrink-0">
                      <Lock className="w-3.5 h-3.5" /> Protected
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleDemote(row)}
                        className="min-h-[38px] px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#12306B] rounded-[8px]"
                      >
                        Demote to User
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleDisable(row)}
                        className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 border border-amber-200 hover:bg-amber-50 text-xs font-semibold text-[#9A6E12] rounded-[8px]"
                      >
                        <UserX className="w-3.5 h-3.5" />
                        {row.disabled ? 'Enable' : 'Disable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRemoveTarget(row)}
                        className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 border border-red-200 hover:bg-red-50 text-xs font-semibold text-[#DC2626] rounded-[8px]"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Invites */}
      <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.06)] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-display text-lg font-bold text-[#12306B]">Admin Invites</h2>
        </div>
        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-[#2B6CB0]" />
          </div>
        ) : invites.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No invites yet" description="Use the form above to invite a new admin." />
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {invites.map((inv) => {
              const badge =
                inv.status === 'pending'
                  ? 'bg-[#E8F1FB] text-[#12306B]'
                  : inv.status === 'used'
                    ? 'bg-green-50 text-[#16A34A]'
                    : inv.status === 'revoked'
                      ? 'bg-red-50 text-[#DC2626]'
                      : 'bg-slate-100 text-[#64748B]';
              return (
                <div key={inv.id} className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-[#12306B] break-all">{inv.email}</p>
                      <span className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold capitalize ${badge}`}>
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B]">
                      Delivery: {inv.emailSent ? 'Email' : 'Manual link'} • Expires:{' '}
                      {inv.expiresAt ? new Date(inv.expiresAt).toLocaleString() : '—'}
                    </p>
                  </div>
                  {inv.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => setRevokeTarget(inv)}
                      className="min-h-[38px] px-3 py-1.5 border border-red-200 hover:bg-red-50 text-xs font-semibold text-[#DC2626] rounded-[8px] shrink-0"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(revokeTarget)}
        title="Revoke invite?"
        message={`The invite link for ${revokeTarget?.email || ''} will stop working immediately.`}
        confirmLabel="Revoke"
        onCancel={() => setRevokeTarget(null)}
        onConfirm={() => void handleRevokeInvite()}
      />

      <ConfirmModal
        open={Boolean(removeTarget)}
        title="Remove admin account?"
        message={`This will sign out and remove ${removeTarget?.email || ''} from the database.`}
        confirmLabel="Remove"
        onCancel={() => setRemoveTarget(null)}
        onConfirm={() => void handleDeleteUser()}
      />
    </div>
  );
}
