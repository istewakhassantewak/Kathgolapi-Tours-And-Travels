'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Download, Eye, Loader2, Search, Trash2, X } from 'lucide-react';
import { ConfirmModal, EmptyState } from '@/components/ui';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminDownloadBlob, adminRequest, SERVICE_TYPE_LABELS } from '@/lib/api';
import type { Lead, LeadStatus } from '@/lib/types';

const DETAIL_LABELS: Record<string, string> = {
  scope: 'Type',
  from: 'From',
  fromCode: 'From Code',
  to: 'To',
  toCode: 'To Code',
  tripType: 'Trip Type',
  departureDate: 'Departure Date',
  returnDate: 'Return Date',
  destination: 'City / Destination',
  checkIn: 'Check-in Date',
  checkOut: 'Check-out Date',
  rooms: 'Rooms',
  hotelCategory: 'Hotel Category',
  adults: 'Adults',
  children: 'Children',
  infants: 'Infants',
  cabinClass: 'Cabin Class',
  preferredAirline: 'Preferred Airline',
  travelMonth: 'Travel Month',
  pilgrims: 'Pilgrims',
  hotelPreference: 'Hotel Preference',
  roomSharing: 'Room Sharing',
  preferredCountry: 'Preferred Country',
  lastEducation: 'Last Education',
  passingYear: 'Passing Year',
  englishTestScore: 'English Test Score',
  intake: 'Intake',
  destinationCountry: 'Destination Country',
  visaType: 'Visa Type',
  expectedTravelDate: 'Expected Travel Date',
  passportAvailable: 'Passport Available',
  travelerType: 'Travel Style',
};

const VALUE_LABELS: Record<string, string> = {
  domestic: 'Domestic',
  international: 'International',
  'one-way': 'One-way',
  'round-trip': 'Round-trip',
  economy: 'Economy',
  'premium-economy': 'Premium Economy',
  business: 'Business',
  first: 'First Class',
  any: 'Any',
  '3-star': '3 Star',
  '4-star': '4 Star',
  '5-star': '5 Star',
  individual: 'Individual',
  couple: 'Couple',
  group: 'Group',
};

export default function AdminLeadsPage() {
  const { requestWithReauth, pushToast } = useAdminAuth();
  const [items, setItems] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (statusFilter) params.set('status', statusFilter);
      if (serviceTypeFilter) params.set('serviceType', serviceTypeFilter);
      if (query.trim()) params.set('q', query.trim());
      const res = await adminRequest<{
        items: Lead[];
        total: number;
        totalPages: number;
      }>(`/api/admin/leads?${params.toString()}`);
      setItems(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [page, query, serviceTypeFilter, statusFilter]);

  useEffect(() => {
    void loadLeads();
  }, [loadLeads]);

  useEffect(() => {
    if (!activeLead) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveLead(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLead]);

  const handleStatusChange = async (leadId: string, status: LeadStatus) => {
    try {
      await adminRequest(`/api/admin/leads/${leadId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setItems((prev) => prev.map((l) => (l._id === leadId ? { ...l, status } : l)));
      if (activeLead?._id === leadId) setActiveLead({ ...activeLead, status });
      pushToast('success', 'Enquiry status updated.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not update status.');
    }
  };

  const openLeadDetail = (lead: Lead) => {
    setActiveLead(lead);
    setNotesDraft(lead.internalNotes || '');
  };

  const handleSaveNotes = async () => {
    if (!activeLead) return;
    setSavingNotes(true);
    try {
      const updated = await adminRequest<Lead>(`/api/admin/leads/${activeLead._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ internalNotes: notesDraft }),
      });
      setItems((prev) =>
        prev.map((l) =>
          l._id === activeLead._id
            ? { ...l, internalNotes: updated.internalNotes ?? notesDraft }
            : l
        )
      );
      setActiveLead({ ...activeLead, internalNotes: updated.internalNotes ?? notesDraft });
      pushToast('success', 'Internal notes saved.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not save notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await requestWithReauth(() =>
        adminRequest(`/api/admin/leads/${deleteTarget._id}`, { method: 'DELETE' })
      );
      pushToast('success', 'Enquiry deleted.');
      setDeleteTarget(null);
      if (activeLead?._id === deleteTarget._id) setActiveLead(null);
      void loadLeads();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delete failed.');
      setDeleteTarget(null);
    }
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (serviceTypeFilter) params.set('serviceType', serviceTypeFilter);
      if (query.trim()) params.set('q', query.trim());
      const blob = await requestWithReauth(() =>
        adminDownloadBlob(`/api/admin/leads/export?${params.toString()}`)
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kathgolapi-enquiries.csv';
      a.click();
      URL.revokeObjectURL(url);
      pushToast('success', 'Enquiries exported.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not export enquiries.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#12306B]">Enquiries (Leads)</h1>
          <p className="text-base sm:text-sm text-[#64748B] mt-0.5">
            Track, respond to, and manage trip enquiries from travelers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void exportCsv()}
          disabled={items.length === 0 || exporting}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#12306B] hover:bg-[#0C2250] disabled:opacity-50 text-white text-sm font-semibold rounded-[10px] shrink-0"
        >
          {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-[14px] p-3.5 sm:p-4 shadow-[0_4px_20px_rgba(18,48,107,0.06)] flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, phone, email, city, country..."
            aria-label="Search enquiries"
            className="w-full min-h-[44px] pl-9 pr-3 py-2 text-base sm:text-sm bg-[#F5F8FC] border border-slate-200 rounded-[10px]"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
          <select
            value={serviceTypeFilter}
            onChange={(e) => {
              setServiceTypeFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by service type"
            className="min-h-[44px] flex-1 sm:flex-none px-3 py-2 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px]"
          >
            <option value="">All Service Types</option>
            <option value="tour">Tour Package</option>
            <option value="air-ticket">Air Ticket</option>
            <option value="hotel">Hotel Booking</option>
            <option value="umrah">Umrah</option>
            <option value="visa">Visa Processing</option>
            <option value="student-visa">Student Visa (Legacy)</option>
            <option value="other">Other Service</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="min-h-[44px] flex-1 sm:flex-none px-3 py-2 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px]"
          >
            <option value="">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="closed">Closed</option>
          </select>
          <span className="text-xs text-[#64748B] tabular-nums whitespace-nowrap">{total.toLocaleString('en-IN')} total</span>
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
              title={query.trim() || statusFilter ? 'No matching enquiries' : 'No enquiries yet'}
              description={
                query.trim() || statusFilter
                  ? 'Try a different search word or switch the status filter back to All Statuses.'
                  : 'When travelers submit a trip request on the website, it will show up here.'
              }
            />
          </div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-slate-100">
              {items.map((lead) => (
                <div key={lead._id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#12306B] text-base">{lead.fullName}</p>
                      {lead.phone && <p className="text-xs text-[#64748B]">{lead.phone}</p>}
                      {lead.email && <p className="text-xs text-[#64748B] break-all">{lead.email}</p>}
                      {(lead.city || lead.country) && (
                        <p className="text-xs text-[#64748B]">
                          {[lead.city, lead.country || lead.countryCode].filter(Boolean).join(', ')}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded-[6px] text-[11px] font-semibold bg-[#E8F1FB] text-[#12306B]">
                      {SERVICE_TYPE_LABELS[lead.serviceType || 'tour'] || 'Tour'}
                    </span>
                  </div>
                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div className="col-span-2">
                      <dt className="text-[#64748B]">Request</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {lead.details?.from && lead.details?.to
                          ? `${lead.details.from} → ${lead.details.to}`
                          : lead.details?.destination
                            ? lead.details.destination
                            : lead.serviceTitle || lead.packageTitle || lead.destination || 'General Enquiry'}
                        {lead.details?.checkIn || lead.details?.departureDate || lead.travelDate
                          ? ` · ${lead.details?.checkIn || lead.details?.departureDate || lead.travelDate}`
                          : ''}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Location</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {[lead.city, lead.country || lead.countryCode].filter(Boolean).join(', ') || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Received</dt>
                      <dd className="text-[#0F172A]">
                        {lead.createdAt
                          ? new Date(lead.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : '—'}
                      </dd>
                    </div>
                  </dl>
                  <div>
                    <select
                      aria-label={`Status for ${lead.fullName}`}
                      value={lead.status}
                      onChange={(e) => void handleStatusChange(lead._id, e.target.value as LeadStatus)}
                      className="w-full min-h-[44px] px-3 py-2 text-sm font-semibold border border-slate-200 rounded-[10px] bg-white text-[#12306B]"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openLeadDetail(lead)}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-[10px] border border-slate-200 text-xs font-semibold text-[#12306B] hover:bg-[#E8F1FB]"
                    >
                      <Eye className="w-4 h-4 text-[#2B6CB0]" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(lead)}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-[10px] border border-red-200 text-xs font-semibold text-[#DC2626] hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F8FC] border-b border-slate-200 text-xs font-semibold text-[#12306B]">
                  <tr>
                    <th className="px-5 py-3.5">Traveler</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Service / Package</th>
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
                        {lead.phone && <p className="text-xs text-[#64748B]">{lead.phone}</p>}
                        {lead.email && <p className="text-xs text-[#64748B]">{lead.email}</p>}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#0F172A]">
                        {[lead.city, lead.country || lead.countryCode].filter(Boolean).join(', ') || '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-block mb-1 px-2 py-0.5 rounded-[6px] text-[10px] font-semibold bg-[#E8F1FB] text-[#12306B]">
                          {SERVICE_TYPE_LABELS[lead.serviceType || 'tour'] || 'Tour'}
                        </span>
                        <p className="font-medium text-[#0F172A]">
                          {lead.details?.from && lead.details?.to
                            ? `${lead.details.from} → ${lead.details.to}`
                            : lead.details?.destination
                              ? lead.details.destination
                              : lead.serviceTitle || lead.packageTitle || lead.destination || 'General Enquiry'}
                        </p>
                        {(lead.details?.checkIn || lead.details?.departureDate || lead.travelDate) && (
                          <p className="text-xs text-[#64748B]">
                            Date: {lead.details?.checkIn || lead.details?.departureDate || lead.travelDate}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={lead.status}
                          onChange={(e) => void handleStatusChange(lead._id, e.target.value as LeadStatus)}
                          aria-label={`Status for ${lead.fullName}`}
                          className="min-h-[40px] px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-[8px] bg-white text-[#12306B]"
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
                          onClick={() => openLeadDetail(lead)}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-[8px] text-[#2B6CB0] hover:bg-[#E8F1FB] mr-1"
                          aria-label="View enquiry"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(lead)}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-[8px] text-[#DC2626] hover:bg-red-50"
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
          </>
        )}

        {totalPages > 1 && (
          <div className="px-4 sm:px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-[#64748B]">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[44px] px-3.5 py-1.5 border border-slate-200 rounded-[8px] disabled:opacity-40 text-[#12306B]"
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
              className="min-h-[44px] px-3.5 py-1.5 border border-slate-200 rounded-[8px] disabled:opacity-40 text-[#12306B]"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {activeLead && (
        <div
          className="fixed inset-0 z-50 bg-[#0C2250]/55 flex items-center justify-center p-2 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveLead(null);
          }}
        >
          <div
            className="bg-white rounded-[16px] shadow-2xl max-w-lg w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-6 space-y-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-modal-title"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <span className="inline-block mb-1 px-2 py-0.5 rounded-[6px] text-[11px] font-semibold bg-[#E8F1FB] text-[#12306B]">
                  {SERVICE_TYPE_LABELS[activeLead.serviceType || 'tour'] || 'Tour'}
                </span>
                <h2 id="lead-modal-title" className="font-display text-lg font-bold text-[#12306B]">{activeLead.fullName}</h2>
                <p className="text-xs text-[#64748B] break-all">
                  {[activeLead.phone, activeLead.email].filter(Boolean).join(' · ') || 'No contact provided'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLead(null)}
                className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-[10px] text-slate-400 hover:text-[#12306B] hover:bg-slate-100 shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 text-sm bg-[#F5F8FC] rounded-[12px] p-4">
              <div>
                <p className="text-[11px] text-[#64748B]">City</p>
                <p className="font-medium">{activeLead.city || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Country</p>
                <p className="font-medium">{activeLead.country || activeLead.countryCode || '—'}</p>
              </div>
              {activeLead.serviceTitle && (
                <div className="min-[360px]:col-span-2">
                  <p className="text-[11px] text-[#64748B]">Service</p>
                  <p className="font-medium">{activeLead.serviceTitle}</p>
                </div>
              )}
              {activeLead.packageTitle && (
                <div className="min-[360px]:col-span-2">
                  <p className="text-[11px] text-[#64748B]">Package</p>
                  <p className="font-medium">{activeLead.packageTitle}</p>
                </div>
              )}
              {activeLead.destination && (
                <div>
                  <p className="text-[11px] text-[#64748B]">Destination</p>
                  <p className="font-medium">{activeLead.destination}</p>
                </div>
              )}
              {activeLead.travelDate && (
                <div>
                  <p className="text-[11px] text-[#64748B]">Travel Date</p>
                  <p className="font-medium">{activeLead.travelDate}</p>
                </div>
              )}
              {activeLead.duration && (
                <div>
                  <p className="text-[11px] text-[#64748B]">Duration</p>
                  <p className="font-medium">{activeLead.duration}</p>
                </div>
              )}
              {activeLead.travelers > 1 ||
              activeLead.serviceType === 'air-ticket' ||
              activeLead.serviceType === 'hotel' ||
              activeLead.message ? (
                <div>
                  <p className="text-[11px] text-[#64748B]">Travelers</p>
                  <p className="font-medium tabular-nums">{(activeLead.travelers || 1).toLocaleString('en-IN')}</p>
                </div>
              ) : null}
              {activeLead.details &&
                Object.entries(activeLead.details)
                  .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
                  .map(([k, v]) => {
                    const strVal = String(v);
                    return (
                      <div key={k}>
                        <p className="text-[11px] text-[#64748B]">{DETAIL_LABELS[k] || k}</p>
                        <p className="font-medium break-words">
                          {VALUE_LABELS[strVal] || strVal}
                        </p>
                      </div>
                    );
                  })}
            </div>
            {activeLead.message && (
              <div>
                <p className="text-xs font-semibold text-[#12306B] mb-1">Message (legacy)</p>
                <p className="text-base sm:text-sm text-[#0F172A] leading-relaxed whitespace-pre-line">
                  {activeLead.message}
                </p>
              </div>
            )}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <label htmlFor="lead-internal-notes" className="block text-xs font-semibold text-[#12306B]">
                Internal Staff Notes (private)
              </label>
              <textarea
                id="lead-internal-notes"
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Add follow-up status, call summary, or staff notes..."
                className="w-full min-h-[84px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
              />
              <button
                type="button"
                disabled={savingNotes}
                onClick={() => void handleSaveNotes()}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#12306B] hover:bg-[#0C2250] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
              >
                {savingNotes && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Notes
              </button>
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
