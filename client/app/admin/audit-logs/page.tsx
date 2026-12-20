'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { EmptyState } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import type { AuditLogEntry } from '@/lib/types';

export default function AdminAuditLogsPage() {
  const { getIdToken } = useAuth();
  const [items, setItems] = useState<AuditLogEntry[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = await getIdToken(false);
      const res = await apiRequest<{
        items: AuditLogEntry[];
        totalPages: number;
      }>(`/api/admin/audit-logs?page=${page}&limit=30`, {}, token);
      setItems(res.items || []);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load audit log.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken, page]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#12306B]">Audit Log</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          History of create, update, delete, and upload actions taken by admins.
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
          <div className="overflow-x-auto">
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
        )}

        {totalPages > 1 && (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 border border-slate-200 rounded-[8px] disabled:opacity-40 text-[#12306B]"
            >
              Previous
            </button>
            <span className="tabular-nums">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 border border-slate-200 rounded-[8px] disabled:opacity-40 text-[#12306B]"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
