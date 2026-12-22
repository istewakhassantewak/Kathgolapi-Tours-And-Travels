'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, Lock } from 'lucide-react';
import { EmptyState } from '@/components/ui';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminRequest } from '@/lib/api';
import type { AdminUserRow } from '@/lib/types';

export default function AdminUsersPage() {
  const { user: currentUser, isOwner, requestWithReauth, pushToast } = useAdminAuth();
  const [items, setItems] = useState<AdminUserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminRequest<{
        items: AdminUserRow[];
        total: number;
        totalPages: number;
      }>(`/api/admin/users?page=${page}&limit=20`);
      setItems(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load users.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const updateUser = async (id: string, patch: { role?: 'user' | 'admin'; disabled?: boolean }) => {
    try {
      const updated = await requestWithReauth(() =>
        adminRequest<AdminUserRow>(`/api/admin/users/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(patch),
        })
      );
      setItems((prev) => prev.map((u) => (u._id === id ? { ...u, ...updated } : u)));
      pushToast('success', 'User account updated.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not update user.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#12306B]">Users</h1>
          <p className="text-base sm:text-sm text-[#64748B] mt-0.5">
            Registered traveler and staff accounts ({total.toLocaleString('en-IN')} total).
          </p>
        </div>
        {isOwner && (
          <Link
            href="/team"
            className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 bg-[#12306B] hover:bg-[#0C2250] text-white text-xs font-semibold rounded-[10px] shrink-0"
          >
            Manage Team & Invites
          </Link>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-[#DC2626] rounded-[12px] p-4 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.06)] overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#2B6CB0]" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No users yet" description="Registered traveler accounts will appear here." />
          </div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-slate-100">
              {items.map((u) => {
                const isSelf = currentUser?.email === u.email;
                const isRowOwner = u.role === 'owner';
                const canChangeRole = isOwner && !isRowOwner && !isSelf;
                const canToggleDisable = !isRowOwner && !isSelf && (isOwner || u.role === 'user');
                return (
                  <div key={u._id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-base text-[#12306B] break-words">
                          {u.displayName || 'Unnamed User'}{' '}
                          {isSelf && (
                            <span className="ml-1 inline-block text-[11px] font-semibold bg-[#E8F1FB] text-[#2B6CB0] px-1.5 py-0.5 rounded align-middle">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-[#64748B] break-all mt-0.5">{u.email}</p>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-[6px] text-xs font-semibold ${
                          u.emailVerified
                            ? 'bg-green-50 text-[#16A34A]'
                            : 'bg-[#FBF3E0] text-[#9A6E12]'
                        }`}
                      >
                        {u.emailVerified ? 'Verified' : 'Pending'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
                      <div>
                        <span className="block text-[11px] font-semibold text-[#64748B] mb-1">Role</span>
                        {canChangeRole ? (
                          <select
                            aria-label={`Role for ${u.email}`}
                            value={u.role}
                            onChange={(e) =>
                              void updateUser(u._id, { role: e.target.value as 'user' | 'admin' })
                            }
                            className="w-full min-h-[44px] px-3 py-2 text-base font-semibold border border-slate-200 rounded-[10px] bg-white text-[#12306B]"
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 min-h-[44px] px-3 py-2 rounded-[10px] text-xs font-semibold capitalize ${
                              isRowOwner ? 'bg-[#FBF3E0] text-[#9A6E12]' : 'bg-[#F5F8FC] text-[#12306B]'
                            }`}
                          >
                            {isRowOwner && <Lock className="w-3.5 h-3.5" />}
                            {u.role}
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="block text-[11px] font-semibold text-[#64748B] mb-1">
                          Account Status
                        </span>
                        {canToggleDisable ? (
                          <button
                            type="button"
                            onClick={() => void updateUser(u._id, { disabled: !u.disabled })}
                            className={`w-full min-h-[44px] px-3 py-2 rounded-[10px] text-sm font-semibold ${
                              u.disabled
                                ? 'bg-red-50 text-[#DC2626] hover:bg-red-100'
                                : 'bg-green-50 text-[#16A34A] hover:bg-green-100'
                            }`}
                          >
                            {u.disabled ? 'Disabled' : 'Active'}
                          </button>
                        ) : (
                          <span className="inline-flex items-center min-h-[44px] px-3 py-2 rounded-[10px] bg-[#F5F8FC] text-xs font-semibold text-[#64748B]">
                            {isRowOwner ? 'Protected' : u.disabled ? 'Disabled' : 'Active'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F8FC] border-b border-slate-200 text-xs font-semibold text-[#12306B]">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Verified</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Account Status</th>
                    <th className="px-5 py-3.5">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((u) => {
                    const isSelf = currentUser?.email === u.email;
                    const isRowOwner = u.role === 'owner';
                    const canChangeRole = isOwner && !isRowOwner && !isSelf;
                    const canToggleDisable = !isRowOwner && !isSelf && (isOwner || u.role === 'user');
                    return (
                      <tr key={u._id} className="hover:bg-[#F5F8FC]/60">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#12306B]">
                            {u.displayName || 'Unnamed User'}{' '}
                            {isSelf && (
                              <span className="ml-1 text-[10px] font-semibold bg-[#E8F1FB] text-[#2B6CB0] px-1.5 py-0.5 rounded">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#64748B]">{u.email}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                              u.emailVerified
                                ? 'bg-green-50 text-[#16A34A]'
                                : 'bg-[#FBF3E0] text-[#9A6E12]'
                            }`}
                          >
                            {u.emailVerified ? 'Verified' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          {canChangeRole ? (
                            <select
                              aria-label={`Role for ${u.email}`}
                              value={u.role}
                              onChange={(e) =>
                                void updateUser(u._id, { role: e.target.value as 'user' | 'admin' })
                              }
                              className="min-h-[40px] px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-[8px] bg-white text-[#12306B]"
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[11px] font-semibold capitalize ${
                                isRowOwner ? 'bg-[#FBF3E0] text-[#9A6E12]' : 'bg-[#E8F1FB] text-[#12306B]'
                              }`}
                            >
                              {isRowOwner && <Lock className="w-3 h-3" />}
                              {u.role}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          {canToggleDisable ? (
                            <button
                              type="button"
                              onClick={() => void updateUser(u._id, { disabled: !u.disabled })}
                              className={`min-h-[40px] px-3 py-1.5 rounded-[8px] text-xs font-semibold ${
                                u.disabled
                                  ? 'bg-red-50 text-[#DC2626] hover:bg-red-100'
                                  : 'bg-green-50 text-[#16A34A] hover:bg-green-100'
                              }`}
                            >
                              {u.disabled ? 'Disabled' : 'Active'}
                            </button>
                          ) : (
                            <span className="text-xs text-[#64748B]">
                              {isRowOwner ? 'Protected' : u.disabled ? 'Disabled' : 'Active'}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#64748B] whitespace-nowrap">
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })
                            : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {totalPages > 1 && (
          <div className="px-4 sm:px-5 py-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[44px] px-4 py-2 border border-slate-200 rounded-[8px] disabled:opacity-40 text-[#12306B] font-semibold"
            >
              Previous
            </button>
            <span className="tabular-nums text-sm sm:text-xs">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[44px] px-4 py-2 border border-slate-200 rounded-[8px] disabled:opacity-40 text-[#12306B] font-semibold"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
