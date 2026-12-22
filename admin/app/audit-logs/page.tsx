'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { EmptyState } from '@/components/ui';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminRequest } from '@/lib/api';

export default function AdminAuditLogsPage() {
  const [items, setItems] = useState<Array<{
    _id: string;
    adminEmail: string;
    action: string;
    resource: string;
    summary: string;
    createdAt: string;
  }>>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { authReady } = useAdminAuth();

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminRequest<{
        items: typeof items;
        totalPages: number;
      }>(`/api/admin/audit-logs?page=${page}&limit=30`);
      setItems(res.items || []);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load audit log.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (authReady) void loadLogs();
  }, [authReady, loadLogs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#12306B]">Audit Log</h1>
        <p className="text-base sm:text-sm text-[#64748B] mt-0.5">
          History of create, update, delete, invite, session, and upload actions taken by admins.
        </p>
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
            <EmptyState
              title="No activity recorded yet"
              description="Admin changes will automatically appear in this log."
            />
          </div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-slate-100">
              {items.map((log) => (
                <div key={log._id} className="p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-2 py-0.5 rounded-[6px] text-[11px] font-semibold uppercase bg-[#E8F1FB] text-[#12306B] shrink-0">
                        {log.action}
                      </span>
                      <span className="text-sm font-semibold text-[#12306B] truncate">
                        {log.resource}
                      </span>
                    </div>
                    <span className="text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#12306B] break-all">{log.adminEmail}</p>
                  <p className="text-sm text-[#64748B] break-words">{log.summary}</p>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F8FC] border-b border-slate-200 text-xs font-semibold text-[#12306B]">
                  <tr>
                    <th className="px-5 py-3.5">Time</th>
                    <th className="px-5 py-3.5">Admin</th>
                    <th className="px-5 py-3.5">Action</th>
                    <th className="px-5 py-3.5">Resource</th>
                    <th className="px-5 py-3.5">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((log) => (
                    <tr key={log._id} className="hover:bg-[#F5F8FC]/60">
                      <td className="px-5 py-3 text-xs text-[#64748B] whitespace-nowrap tabular-nums">
                        {new Date(log.createdAt).toLocaleString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-5 py-3 text-xs font-medium text-[#12306B]">{log.adminEmail}</td>
                      <td className="px-5 py-3">
                        <span className="px-2 py-0.5 rounded-[6px] text-[11px] font-semibold uppercase bg-[#E8F1FB] text-[#12306B]">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-[#0F172A]">{log.resource}</td>
                      <td className="px-5 py-3 text-xs text-[#64748B]">{log.summary}</td>
                    </tr>
                  ))}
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
