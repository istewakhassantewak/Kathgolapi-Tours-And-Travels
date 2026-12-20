'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Download, Eye, Loader2, Search, Trash2, X } from 'lucide-react';
import { ConfirmModal, EmptyState } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import type { Lead, LeadStatus } from '@/lib/types';

function csvCell(v: unknown): string {
  const s = String(v ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export default function AdminLeadsPage() {
  const { getIdToken, pushToast } = useAuth();
  const [items, setItems] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = await getIdToken(false);
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (statusFilter) params.set('status', statusFilter);
      if (query.trim()) params.set('q', query.trim());
      const res = await apiRequest<{
        items: Lead[];
        total: number;
        totalPages: number;
      }>(`/api/admin/leads?${params.toString()}`, {}, token);
      setItems(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken, page, query, statusFilter]);

  useEffect(() => {
    void loadLeads();
  }, [loadLeads]);

  const handleStatusChange = async (leadId: string, status: LeadStatus) => {
    try {
      const token = await getIdToken(false);
      await apiRequest(
        `/api/admin/leads/${leadId}`,
        { method: 'PATCH', body: JSON.stringify({ status }) },
        token
      );
      setItems((prev) => prev.map((l) => (l._id === leadId ? { ...l, status } : l)));
      if (activeLead?._id === leadId) setActiveLead({ ...activeLead, status });
      pushToast('success', 'Enquiry status updated.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not update status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const token = await getIdToken(false);
      await apiRequest(`/api/admin/leads/${deleteTarget._id}`, { method: 'DELETE' }, token);
      pushToast('success', 'Enquiry deleted.');
      setDeleteTarget(null);
      if (activeLead?._id === deleteTarget._id) setActiveLead(null);
      void loadLeads();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delete failed.');
      setDeleteTarget(null);
    }
  };

  const exportCsv = () => {
    const header = [
      'Date',
      'Full Name',
      'Email',
      'Phone',
      'Destination',
      'Package',
      'Travel Date',
      'Duration',
      'Travelers',
      'Budget',
      'Status',
      'Message',
    ];
    const rows = items.map((l) =>
      [
        l.createdAt ? new Date(l.createdAt).toISOString() : '',
        l.fullName,
        l.email,
        l.phone,
        l.destination,
        l.packageTitle,
        l.travelDate,
        l.duration,
        l.travelers,
        l.budget,
        l.status,
        l.message,
      ]
        .map(csvCell)
        .join(',')
    );
    const blob = new Blob([[header.map(csvCell).join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kathgolapi-enquiries-page-${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#12306B]">Enquiries (Leads)</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Track, respond to, and manage trip quote requests from travelers.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={items.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#12306B] hover:bg-[#0C2250] disabled:opacity-50 text-white text-sm font-semibold rounded-[10px]"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-[14px] p-4 shadow-[0_4px_20px_rgba(18,48,107,0.06)] flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, destination..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F5F8FC] border border-slate-200 rounded-[10px]"
          />
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-[10px]"
          >
            <option value="">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="closed">Closed</option>
          </select>
          <span className="text-xs text-[#64748B] tabular-nums">{total} total</span>
        </div>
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
              title="No enquiries found"
              description="Customer enquiries submitted on the website will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F8FC] border-b border-slate-200 text-xs font-semibold text-[#12306B]">
                <tr>
                  <th className="px-5 py-3.5">Traveler</th>
                  <th className="px-5 py-3.5">Trip / Package</th>
                  <th className="px-5 py-3.5">Travelers</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((lead) => (
                  <tr key={lead._id} className="hover:bg-[#F5F8FC]/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#12306B]">{lead.fullName}</p>
                      <p className="text-xs text-[#64748B]">{lead.email}</p>
                      <p className="text-xs text-[#64748B]">{lead.phone}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#0F172A]">
                        {lead.packageTitle || lead.destination || 'General Enquiry'}
                      </p>
                      {lead.travelDate && (
                        <p className="text-xs text-[#64748B]">Date: {lead.travelDate}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums">{lead.travelers}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={lead.status}
                        onChange={(e) => void handleStatusChange(lead._id, e.target.value as LeadStatus)}
                        className="px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-[8px] bg-white text-[#12306B]"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#64748B] whitespace-nowrap">
                      {lead.createdAt
                        ? new Date(lead.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setActiveLead(lead)}
                        className="p-2 rounded-[8px] text-[#2B6CB0] hover:bg-[#E8F1FB] mr-1"
                        aria-label="View enquiry"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(lead)}
                        className="p-2 rounded-[8px] text-[#DC2626] hover:bg-red-50"
                        aria-label="Delete enquiry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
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

      {activeLead && (
        <div className="fixed inset-0 z-50 bg-[#0C2250]/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-[16px] shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#12306B]">{activeLead.fullName}</h2>
                <p className="text-xs text-[#64748B]">{activeLead.email} · {activeLead.phone}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLead(null)}
                className="p-1 text-slate-400 hover:text-[#12306B]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm bg-[#F5F8FC] rounded-[12px] p-4">
              <div>
                <p className="text-[11px] text-[#64748B]">Destination</p>
                <p className="font-medium">{activeLead.destination || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Package</p>
                <p className="font-medium">{activeLead.packageTitle || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Travel Date</p>
                <p className="font-medium">{activeLead.travelDate || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Duration</p>
                <p className="font-medium">{activeLead.duration || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Travelers</p>
                <p className="font-medium tabular-nums">{activeLead.travelers}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Budget</p>
                <p className="font-medium">{activeLead.budget || '—'}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#12306B] mb-1">Message</p>
              <p className="text-sm text-[#0F172A] leading-relaxed whitespace-pre-line">
                {activeLead.message || 'No additional message provided.'}
              </p>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Enquiry?"
        message="This will permanently remove this customer enquiry."
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
