import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/Common';
import { useApp } from '../../context/AppContext';
import { fetchAllLeads, updateLeadStatus } from '../../lib/store';
import type { Lead, LeadStatus } from '../../types';

export function AdminDashboard() {
  const { catalog, pushToast } = useApp();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);

  const loadLeads = async () => {
    setLoadingLeads(true);
    try {
      const list = await fetchAllLeads();
      setLeads(list);
    } catch {
      setLeads([]);
    } finally {
      setLoadingLeads(false);
    }
  };

  useEffect(() => {
    void loadLeads();
  }, []);

  const handleStatusChange = async (id: string, status: LeadStatus) => {
    try {
      await updateLeadStatus(id, status);
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      pushToast('success', `Lead marked as ${status}.`);
    } catch {
      pushToast('error', 'Could not update lead status.');
    }
  };

  const metrics = [
    { label: 'Tour Packages', value: catalog.packages.length, to: '/admin/packages' },
    { label: 'Destinations', value: catalog.destinations.length, to: '/admin/destinations' },
    { label: 'Travel Themes', value: catalog.categories.length, to: '/admin/categories' },
    { label: 'Tour Operators', value: catalog.operators.length, to: '/admin/operators' },
    { label: 'Blog Posts', value: catalog.blogs.length, to: '/admin/blogs' },
    { label: 'Banners', value: catalog.banners.length, to: '/admin/banners' },
    { label: 'FAQs', value: catalog.faqs.length, to: '/admin/faqs' },
    { label: 'Enquiries / Leads', value: leads.length, to: '/admin/leads' },
    { label: 'Open New Leads', value: leads.filter((l) => l.status === 'new').length, to: '/admin/leads' },
  ];

  return (
    <div className="space-y-8 max-w-7xl">
      <SeoHead title="Admin Dashboard – Kathgolapi" description="Manage catalog metrics and recent enquiries." />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#12306B]">Dashboard Overview</h2>
          <p className="text-sm text-[#64748B]">
            Every item on the public website comes strictly from the records you publish here.
          </p>
        </div>
        <Link
          to="/admin/packages"
          className="inline-flex items-center justify-center px-4 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-xs font-semibold rounded-[10px] whitespace-nowrap"
        >
          + Add Tour Package
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((m) => (
          <Link
            key={m.label}
            to={m.to}
            className="bg-white rounded-[14px] border border-slate-200 p-5 hover:border-[#2B6CB0] transition-colors"
          >
            <p className="text-xs font-medium text-[#64748B]">{m.label}</p>
            <p className="mt-1.5 font-display text-3xl font-bold text-[#12306B] tabular-nums">
              {m.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Latest Leads Table */}
      <section className="bg-white rounded-[16px] border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-[#12306B]">Latest Leads & Enquiries</h3>
          <Link to="/admin/leads" className="text-xs font-semibold text-[#2B6CB0] hover:text-[#D81B60]">
            View all →
          </Link>
        </div>

        <div className="overflow-x-auto">
          {loadingLeads ? (
            <div className="p-8 text-center text-sm text-[#64748B]">Loading enquiries...</div>
          ) : leads.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              No customer enquiries received yet. Enquiries submitted via Plan My Trip appear here.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8FC] text-xs font-semibold text-[#12306B]">
                <tr>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Destination / Tour</th>
                  <th className="px-6 py-3">Travelers</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.slice(0, 6).map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#F5F8FC]/60">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-[#0F172A]">{lead.fullName}</p>
                      <p className="text-xs text-[#64748B]">{lead.email}</p>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#0F172A]">
                      {lead.packageTitle || lead.destination || 'Custom Trip'}
                    </td>
                    <td className="px-6 py-3.5 text-xs tabular-nums">{lead.travelers}</td>
                    <td className="px-6 py-3.5">
                      <select
                        value={lead.status}
                        onChange={(e) => void handleStatusChange(lead.id, e.target.value as LeadStatus)}
                        className="text-xs font-semibold px-2.5 py-1.5 rounded-[8px] border border-slate-200 bg-white focus:outline-none focus:border-[#2B6CB0]"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
