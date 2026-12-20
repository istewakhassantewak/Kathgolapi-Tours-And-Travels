import { useEffect, useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { ConfirmModal, SeoHead } from '../../components/Common';
import { useApp } from '../../context/AppContext';
import { fetchAllLeads, removeDocument, updateLeadStatus } from '../../lib/store';
import type { Lead, LeadStatus } from '../../types';

export function AdminLeadsPage() {
  const { pushToast } = useApp();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchAllLeads();
      setLeads(data);
    } catch {
      pushToast('error', 'Failed to load leads.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (q) {
        const hay = `${l.fullName} ${l.email} ${l.phone} ${l.destination} ${l.packageTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, search, statusFilter]);

  const handleStatus = async (id: string, status: LeadStatus) => {
    try {
      await updateLeadStatus(id, status);
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      pushToast('success', 'Lead status updated.');
    } catch {
      pushToast('error', 'Could not update status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeDocument('leads', deleteTarget.id);
      setLeads((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      pushToast('success', 'Lead deleted.');
    } catch {
      pushToast('error', 'Failed to delete lead.');
    } finally {
      setDeleteTarget(null);
    }
  };

  const exportCsv = () => {
    const headers = ['Full Name', 'Email', 'Phone', 'Destination', 'Package', 'Travelers', 'Budget', 'Status', 'Message'];
    const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((l) =>
      [l.fullName, l.email, l.phone, l.destination, l.packageTitle, l.travelers, l.budget, l.status, l.message]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kathgolapi-leads.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <SeoHead title="Leads & Enquiries – Kathgolapi Admin" description="Manage incoming customer quotes." />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#12306B]">Leads & Enquiries</h2>
          <p className="text-sm text-[#64748B]">Track every quote request and update follow-up status.</p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-xs font-semibold rounded-[10px]"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-[16px] border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, destination..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
            />
          </div>
          <div className="inline-flex p-1 bg-[#F5F8FC] rounded-[10px] self-start">
            {(['all', 'new', 'contacted', 'closed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] capitalize ${
                  statusFilter === st ? 'bg-[#12306B] text-white' : 'text-[#64748B]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">Loading leads...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">No enquiries match your current filter.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8FC] text-xs font-semibold text-[#12306B]">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Trip Details</th>
                  <th className="px-5 py-3">Message</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#F5F8FC]/60">
                    <td className="px-5 py-3.5 align-top">
                      <p className="font-semibold text-[#0F172A]">{lead.fullName}</p>
                      <p className="text-xs text-[#64748B]">{lead.email}</p>
                      <p className="text-xs text-[#64748B]">{lead.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 align-top text-xs">
                      <p className="font-semibold text-[#12306B]">{lead.packageTitle || lead.destination || 'Custom Trip'}</p>
                      <p className="text-[#64748B] mt-0.5 tabular-nums">
                        {lead.travelers} travelers {lead.budget ? `· ${lead.budget}` : ''}
                      </p>
                      {lead.travelDate && <p className="text-[#64748B]">{lead.travelDate}</p>}
                    </td>
                    <td className="px-5 py-3.5 align-top text-xs text-[#64748B] max-w-xs">
                      <p className="line-clamp-3">{lead.message || '—'}</p>
                    </td>
                    <td className="px-5 py-3.5 align-top">
                      <select
                        value={lead.status}
                        onChange={(e) => void handleStatus(lead.id, e.target.value as LeadStatus)}
                        className="text-xs font-semibold px-2.5 py-1.5 rounded-[8px] border border-slate-200 bg-white"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5 align-top text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(lead)}
                        className="p-2 text-slate-400 hover:text-[#DC2626] rounded-[8px] hover:bg-red-50"
                        aria-label={`Delete lead from ${lead.fullName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Enquiry"
        message={`Permanently remove the enquiry from ${deleteTarget?.fullName || ''}?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
