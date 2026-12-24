'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { GalleryUploader, ImageUploader } from '@/components/admin/ImageUploader';
import { ConfirmModal, EmptyState } from '@/components/ui';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminRequest, getPackageDestinationLabel, normalizeImageAsset, PACKAGE_TYPE_LABELS, slugify } from '@/lib/api';
import type {
  Destination,
  ImageAsset,
  ItineraryDay,
  PackageType,
  TourPackage,
  TravelerType,
} from '@/lib/types';

const TRAVELER_TYPE_OPTIONS: Array<{ value: TravelerType; label: string }> = [
  { value: 'individual', label: 'Individual' },
  { value: 'couple', label: 'Couple' },
  { value: 'group', label: 'Group' },
];

const TRAVELER_TYPE_LABELS: Record<TravelerType, string> = {
  individual: 'Individual',
  couple: 'Couple',
  group: 'Group',
};

interface PackageFormState {
  title: string;
  titleBn: string;
  slug: string;
  route: string;
  routeBn: string;
  scope: 'domestic' | 'international' | '';
  packageType: PackageType;
  travelerTypes: TravelerType[];
  destinationSlug: string;
  destinationName: string;
  destinationNameBn: string;
  destinationSlugs: string[];
  destinationNames: string[];
  destinationNamesBn: string[];
  categorySlug: string;
  categoryName: string;
  operatorSlug: string;
  operatorName: string;
  days: number;
  nights: number;
  rating: number;
  reviewCount: number;
  coverImage: ImageAsset;
  gallery: ImageAsset[];
  summary: string;
  summaryBn: string;
  overviewHtml: string;
  overviewHtmlBn: string;
  itinerary: ItineraryDay[];
  inclusionsText: string;
  inclusionsBnText: string;
  exclusionsText: string;
  exclusionsBnText: string;
  published: boolean;
  featured: boolean;
}

const EMPTY_FORM: PackageFormState = {
  title: '',
  titleBn: '',
  slug: '',
  route: '',
  routeBn: '',
  scope: '',
  packageType: 'tour',
  travelerTypes: [],
  destinationSlug: '',
  destinationName: '',
  destinationNameBn: '',
  destinationSlugs: [],
  destinationNames: [],
  destinationNamesBn: [],
  categorySlug: '',
  categoryName: '',
  operatorSlug: '',
  operatorName: '',
  days: 3,
  nights: 2,
  rating: 0,
  reviewCount: 0,
  coverImage: { url: '', publicId: '', thumbUrl: '', storage: '', path: '' },
  gallery: [],
  summary: '',
  summaryBn: '',
  overviewHtml: '',
  overviewHtmlBn: '',
  itinerary: [],
  inclusionsText: '',
  inclusionsBnText: '',
  exclusionsText: '',
  exclusionsBnText: '',
  published: false,
  featured: false,
};

export default function AdminPackagesPage() {
  const { requestWithReauth, pushToast } = useAdminAuth();
  const [items, setItems] = useState<TourPackage[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('createdAt:desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PackageFormState>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<TourPackage | null>(null);

  const loadRefs = useCallback(async () => {
    try {
      const dRes = await adminRequest<{ items: Destination[] }>('/api/admin/destinations?limit=50');
      setDestinations(dRes.items || []);
    } catch {
      // Optional dropdown
    }
  }, []);

  const loadPackages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sortBy, sortDir] = sort.split(':');
      const params = new URLSearchParams({
        page: String(page),
        limit: '15',
        sortBy: sortBy || 'createdAt',
        sortDir: sortDir || 'desc',
      });
      if (query.trim()) params.set('q', query.trim());
      const res = await adminRequest<{
        items: TourPackage[];
        total: number;
        totalPages: number;
      }>(`/api/admin/packages?${params.toString()}`);
      setItems(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load packages.');
    } finally {
      setLoading(false);
    }
  }, [page, query, sort]);

  useEffect(() => {
    void loadRefs();
  }, [loadRefs]);

  useEffect(() => {
    void loadPackages();
  }, [loadPackages]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (pkg: TourPackage) => {
    setEditingId(pkg._id);
    setForm({
      title: pkg.title || '',
      titleBn: pkg.titleBn || '',
      slug: pkg.slug || '',
      route: pkg.route || '',
      routeBn: pkg.routeBn || '',
      scope: pkg.scope === 'domestic' || pkg.scope === 'international' ? pkg.scope : '',
      packageType: pkg.packageType === 'hajj' ? 'umrah' : (pkg.packageType || 'tour'),
      travelerTypes: Array.isArray(pkg.travelerTypes) ? pkg.travelerTypes : [],
      destinationSlug: pkg.destinationSlug || '',
      destinationName: pkg.destinationName || '',
      destinationNameBn: pkg.destinationNameBn || '',
      destinationSlugs:
        pkg.destinationSlugs && pkg.destinationSlugs.length > 0
          ? pkg.destinationSlugs
          : pkg.destinationSlug
            ? [pkg.destinationSlug]
            : [],
      destinationNames:
        pkg.destinationNames && pkg.destinationNames.length > 0
          ? pkg.destinationNames
          : pkg.destinationName
            ? [pkg.destinationName]
            : [],
      destinationNamesBn:
        pkg.destinationNamesBn && pkg.destinationNamesBn.length > 0
          ? pkg.destinationNamesBn
          : pkg.destinationNameBn
            ? [pkg.destinationNameBn]
            : [],
      categorySlug: pkg.categorySlug || '',
      categoryName: pkg.categoryName || '',
      operatorSlug: pkg.operatorSlug || '',
      operatorName: pkg.operatorName || '',
      days: pkg.days || 1,
      nights: pkg.nights ?? 0,
      rating: pkg.rating ?? 0,
      reviewCount: pkg.reviewCount ?? 0,
      coverImage: normalizeImageAsset(pkg.coverImage),
      gallery: (pkg.gallery || []).map((g) => normalizeImageAsset(g)).filter((g) => g.url),
      summary: pkg.summary || '',
      summaryBn: pkg.summaryBn || '',
      overviewHtml: pkg.overviewHtml || '',
      overviewHtmlBn: pkg.overviewHtmlBn || '',
      itinerary: (pkg.itinerary || []).map((d) => ({
        day: d.day,
        title: d.title,
        titleBn: d.titleBn || '',
        description: d.description || '',
        descriptionBn: d.descriptionBn || '',
      })),
      inclusionsText: (pkg.inclusions || []).join('\n'),
      inclusionsBnText: (pkg.inclusionsBn || []).join('\n'),
      exclusionsText: (pkg.exclusions || []).join('\n'),
      exclusionsBnText: (pkg.exclusionsBn || []).join('\n'),
      published: Boolean(pkg.published),
      featured: Boolean(pkg.featured),
    });
    setSlugTouched(true);
    setFormError('');
    setModalOpen(true);
  };

  const addItineraryDay = () => {
    setForm((prev) => ({
      ...prev,
      itinerary: [
        ...prev.itinerary,
        { day: prev.itinerary.length + 1, title: '', titleBn: '', description: '', descriptionBn: '' },
      ],
    }));
  };

  const updateItineraryDay = (idx: number, patch: Partial<ItineraryDay>) => {
    setForm((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((d, i) => (i === idx ? { ...d, ...patch } : d)),
    }));
  };

  const removeItineraryDay = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      itinerary: prev.itinerary
        .filter((_, i) => i !== idx)
        .map((d, i) => ({ ...d, day: i + 1 })),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (form.scope !== 'domestic' && form.scope !== 'international') {
      setFormError('Please select Domestic or International.');
      return;
    }

    const cleanItinerary = form.itinerary
      .filter((d) => d.title.trim())
      .map((d, idx) => ({
        day: Number(d.day) || idx + 1,
        title: d.title.trim(),
        titleBn: (d.titleBn || '').trim(),
        description: d.description.trim(),
        descriptionBn: (d.descriptionBn || '').trim(),
      }));

    const payload = {
      title: form.title.trim(),
      titleBn: form.titleBn.trim(),
      slug: form.slug.trim(),
      route: form.route.trim(),
      routeBn: form.routeBn.trim(),
      scope: form.scope,
      packageType: form.packageType,
      travelerTypes: form.travelerTypes,
      destinationSlug: form.destinationSlugs[0] || form.destinationSlug.trim(),
      destinationName: form.destinationNames[0] || form.destinationName.trim(),
      destinationNameBn: form.destinationNamesBn[0] || form.destinationNameBn.trim(),
      destinationSlugs: form.destinationSlugs,
      destinationNames: form.destinationNames,
      destinationNamesBn: form.destinationNamesBn,
      categorySlug: form.categorySlug.trim(),
      categoryName: form.categoryName.trim(),
      operatorSlug: form.operatorSlug.trim(),
      operatorName: form.operatorName.trim(),
      days: Number(form.days) || 1,
      nights: Math.max(0, Number(form.nights) || 0),
      rating: Math.min(5, Math.max(0, Number(form.rating) || 0)),
      reviewCount: Math.max(0, Number(form.reviewCount) || 0),
      coverImage: normalizeImageAsset(form.coverImage),
      gallery: form.gallery
        .map((g) => normalizeImageAsset(g))
        .filter((g) => g.url),
      summary: form.summary.trim(),
      summaryBn: form.summaryBn.trim(),
      overviewHtml: form.overviewHtml,
      overviewHtmlBn: form.overviewHtmlBn,
      itinerary: cleanItinerary,
      inclusions: form.inclusionsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      inclusionsBn: form.inclusionsBnText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      exclusions: form.exclusionsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      exclusionsBn: form.exclusionsBnText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      published: Boolean(form.published),
      featured: Boolean(form.featured),
    };

    setSaving(true);
    try {
      await requestWithReauth(() =>
        adminRequest(
          editingId ? `/api/admin/packages/${editingId}` : '/api/admin/packages',
          {
            method: editingId ? 'PUT' : 'POST',
            body: JSON.stringify(payload),
          }
        )
      );
      pushToast('success', editingId ? 'Package updated.' : 'Package created.');
      setModalOpen(false);
      void loadPackages();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save package.';
      setFormError(msg);
      pushToast('error', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await requestWithReauth(() =>
        adminRequest(`/api/admin/packages/${deleteTarget._id}`, { method: 'DELETE' })
      );
      pushToast('success', 'Package deleted.');
      setDeleteTarget(null);
      void loadPackages();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delete failed.');
      setDeleteTarget(null);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#12306B]">Tour Packages</h1>
          <p className="text-base sm:text-sm text-[#64748B] mt-0.5">
            Create and manage tour packages, galleries, and day-by-day itineraries.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Package
        </button>
      </div>

      <div className="bg-white rounded-[14px] p-3.5 sm:p-4 shadow-[0_4px_20px_rgba(18,48,107,0.06)] flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search packages..."
            aria-label="Search packages"
            className="w-full min-h-[44px] pl-9 pr-3 py-2 text-base sm:text-sm bg-[#F5F8FC] border border-slate-200 rounded-[10px]"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort packages"
            className="min-h-[44px] flex-1 sm:flex-none px-3 py-2 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px]"
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="title:asc">Title A–Z</option>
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
              title={query.trim() ? 'No matching packages' : 'No packages yet'}
              description={
                query.trim()
                  ? 'Try a different search word or clear the search box to see all packages.'
                  : 'Click "Add Package" to create your first tour package.'
              }
            />
          </div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-slate-100">
              {items.map((pkg) => (
                <div key={pkg._id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#12306B] text-base leading-snug">{pkg.title}</p>
                      <p className="text-xs text-[#64748B]">{getPackageDestinationLabel(pkg) || pkg.slug}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold shrink-0 ${
                        pkg.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
                      }`}
                    >
                      {pkg.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-[#64748B]">Trip Type</dt>
                      <dd className="text-[#0F172A] font-medium">
                        {PACKAGE_TYPE_LABELS[pkg.packageType || 'tour']} ·{' '}
                        {pkg.scope === 'domestic' ? 'Bangladesh' : 'International'}
                        {pkg.travelerTypes && pkg.travelerTypes.length > 0 && (
                          <span className="block text-[11px] text-[#2B6CB0] mt-0.5">
                            {pkg.travelerTypes.map((t) => TRAVELER_TYPE_LABELS[t] || t).join(' / ')}
                          </span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Duration</dt>
                      <dd className="text-[#0F172A] font-medium tabular-nums">{pkg.days}D / {pkg.nights}N</dd>
                    </div>
                  </dl>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEdit(pkg)}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-[10px] border border-slate-200 text-xs font-semibold text-[#12306B] hover:bg-[#E8F1FB]"
                    >
                      <Pencil className="w-4 h-4 text-[#2B6CB0]" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(pkg)}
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
                    <th className="px-5 py-3.5">Package</th>
                    <th className="px-5 py-3.5">Trip Type</th>
                    <th className="px-5 py-3.5">Duration</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((pkg) => (
                    <tr key={pkg._id} className="hover:bg-[#F5F8FC]/60">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#12306B]">{pkg.title}</p>
                        <p className="text-xs text-[#64748B]">{getPackageDestinationLabel(pkg) || pkg.slug}</p>
                      </td>
                      <td className="px-5 py-3.5 text-[#64748B]">
                        <span className="inline-block mr-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#E8F1FB] text-[#12306B]">
                          {PACKAGE_TYPE_LABELS[pkg.packageType || 'tour']}
                        </span>
                        {pkg.scope === 'domestic' ? 'Bangladesh' : 'International'}
                        {pkg.travelerTypes && pkg.travelerTypes.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {pkg.travelerTypes.map((t) => (
                              <span
                                key={t}
                                className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-pink-50 text-[#D81B60]"
                              >
                                {TRAVELER_TYPE_LABELS[t] || t}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 tabular-nums whitespace-nowrap">
                        {pkg.days}D / {pkg.nights}N
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                              pkg.published
                                ? 'bg-green-50 text-[#16A34A]'
                                : 'bg-slate-100 text-[#64748B]'
                            }`}
                          >
                            {pkg.published ? 'Published' : 'Draft'}
                          </span>
                          {pkg.featured && (
                            <span className="px-2 py-0.5 rounded-[6px] text-[11px] font-semibold bg-[#FBF3E0] text-[#9A6E12]">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(pkg)}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-[8px] text-[#2B6CB0] hover:bg-[#E8F1FB] mr-1"
                          aria-label="Edit package"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pkg)}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-[8px] text-[#DC2626] hover:bg-red-50"
                          aria-label="Delete package"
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

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0C2250]/55 flex items-center justify-center p-2 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            className="bg-white rounded-[16px] shadow-2xl w-full max-w-4xl max-h-[92dvh] flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pkg-modal-title"
          >
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 id="pkg-modal-title" className="font-display text-lg font-bold text-[#12306B]">
                {editingId ? 'Edit Package' : 'Add Package'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center rounded-[10px] text-slate-400 hover:text-[#12306B] hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto px-4 sm:px-6 py-5 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title,
                        slug: slugTouched ? prev.slug : slugify(title, 'package'),
                      }));
                    }}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Title (বাংলা)</label>
                  <input
                    maxLength={140}
                    value={form.titleBn}
                    onChange={(e) => setForm((prev) => ({ ...prev, titleBn: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Slug *</label>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                    }}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="pkg-scope" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                    Region (Domestic / International) *
                  </label>
                  <select
                    id="pkg-scope"
                    required
                    value={form.scope}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        scope: e.target.value as 'domestic' | 'international' | '',
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="" disabled>Select Domestic or International</option>
                    <option value="domestic">Domestic (Bangladesh)</option>
                    <option value="international">International</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Package Category *</label>
                  <select
                    value={form.packageType}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        packageType: e.target.value as PackageType,
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="tour">Tour Package</option>
                    <option value="umrah">Umrah Package</option>
                  </select>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-[#12306B] mb-1.5">
                    Travel Style (select one or more)
                  </span>
                  <div className="flex flex-wrap gap-2 min-h-[44px] items-center">
                    {TRAVELER_TYPE_OPTIONS.map((opt) => {
                      const checked = form.travelerTypes.includes(opt.value);
                      return (
                        <label
                          key={opt.value}
                          className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[8px] border text-xs font-semibold cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#D81B60] text-white border-[#D81B60]'
                              : 'bg-white text-[#12306B] border-slate-200 hover:border-[#D81B60]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setForm((prev) => ({
                                ...prev,
                                travelerTypes: e.target.checked
                                  ? Array.from(new Set([...prev.travelerTypes, opt.value]))
                                  : prev.travelerTypes.filter((v) => v !== opt.value),
                              }));
                            }}
                            className="sr-only"
                          />
                          {opt.label}
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Route</label>
                  <input
                    value={form.route}
                    onChange={(e) => setForm((prev) => ({ ...prev, route: e.target.value }))}
                    placeholder="e.g., Dhaka – Maldives – Sri Lanka – Dhaka"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Route (বাংলা)</label>
                  <input
                    maxLength={220}
                    value={form.routeBn}
                    onChange={(e) => setForm((prev) => ({ ...prev, routeBn: e.target.value }))}
                    placeholder="যেমন: ঢাকা → মালদ্বীপ → শ্রীলঙ্কা → ঢাকা"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                    Destinations (select one or more)
                  </label>
                  {destinations.length === 0 ? (
                    <p className="text-xs text-[#64748B]">
                      No destinations added yet.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2 p-3 bg-[#F5F8FC] border border-slate-200 rounded-[10px]">
                      {destinations.map((d) => {
                        const checked = form.destinationSlugs.includes(d.slug);
                        return (
                          <label
                            key={d._id}
                            className={`min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] border text-xs font-semibold cursor-pointer transition-colors ${
                              checked
                                ? 'bg-[#12306B] text-white border-[#12306B]'
                                : 'bg-white text-[#12306B] border-slate-200 hover:border-[#2B6CB0]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                setForm((prev) => {
                                  const nextSlugs = e.target.checked
                                    ? Array.from(new Set([...prev.destinationSlugs, d.slug]))
                                    : prev.destinationSlugs.filter((s) => s !== d.slug);
                                  const nextNames = nextSlugs.map(
                                    (s) => destinations.find((x) => x.slug === s)?.name || s
                                  );
                                  const nextNamesBn = nextSlugs.map((s) => {
                                    const match = destinations.find((x) => x.slug === s);
                                    return match?.nameBn || match?.name || s;
                                  });
                                  return {
                                    ...prev,
                                    destinationSlugs: nextSlugs,
                                    destinationNames: nextNames,
                                    destinationNamesBn: nextNamesBn,
                                    destinationSlug: nextSlugs[0] || '',
                                    destinationName: nextNames[0] || '',
                                    destinationNameBn: nextNamesBn[0] || '',
                                  };
                                });
                              }}
                              className="sr-only"
                            />
                            {d.name}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                    Destination Names (বাংলা, comma-separated — optional)
                  </label>
                  <input
                    value={form.destinationNamesBn.join(', ')}
                    onChange={(e) => {
                      const next = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
                      setForm((prev) => ({
                        ...prev,
                        destinationNamesBn: next,
                        destinationNameBn: next[0] || '',
                      }));
                    }}
                    placeholder="যেমন: মালদ্বীপ, শ্রীলঙ্কা"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Days *</label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      required
                      value={form.days}
                      onChange={(e) => setForm((prev) => ({ ...prev, days: Number(e.target.value) }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Nights *</label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      required
                      value={form.nights}
                      onChange={(e) => setForm((prev) => ({ ...prev, nights: Number(e.target.value) }))}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Rating (0–5)</label>
                    <input
                      type="number"
                      min={0}
                      max={5}
                      step={0.1}
                      value={form.rating}
                      onChange={(e) => setForm((prev) => ({ ...prev, rating: Number(e.target.value) }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Reviews Count</label>
                    <input
                      type="number"
                      min={0}
                      value={form.reviewCount}
                      onChange={(e) => setForm((prev) => ({ ...prev, reviewCount: Number(e.target.value) }))}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 pt-2 border-t border-slate-100">
                <ImageUploader
                  label="Cover Image"
                  folder="packages"
                  value={form.coverImage}
                  onChange={(coverImage) => setForm((prev) => ({ ...prev, coverImage }))}
                />
                <GalleryUploader
                  label="Package Gallery"
                  folder="packages"
                  value={form.gallery}
                  onChange={(gallery) => setForm((prev) => ({ ...prev, gallery }))}
                />
              </div>

              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Short Summary</label>
                    <textarea
                      rows={2}
                      value={form.summary}
                      onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Short Summary (বাংলা)</label>
                    <textarea
                      rows={2}
                      maxLength={800}
                      value={form.summaryBn}
                      onChange={(e) => setForm((prev) => ({ ...prev, summaryBn: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Overview (Rich HTML)</label>
                    <textarea
                      rows={5}
                      value={form.overviewHtml}
                      onChange={(e) => setForm((prev) => ({ ...prev, overviewHtml: e.target.value }))}
                      className={`${inputClass} font-mono text-xs`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Overview (বাংলা — Rich HTML)</label>
                    <textarea
                      rows={5}
                      maxLength={15000}
                      value={form.overviewHtmlBn}
                      onChange={(e) => setForm((prev) => ({ ...prev, overviewHtmlBn: e.target.value }))}
                      className={`${inputClass} font-mono text-xs`}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#12306B]">Day-by-Day Itinerary</h3>
                  <button
                    type="button"
                    onClick={addItineraryDay}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#E8F1FB] text-[#12306B] text-xs font-semibold rounded-[8px] hover:bg-[#d7e7f9]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Day
                  </button>
                </div>
                {form.itinerary.map((day, idx) => (
                  <div key={idx} className="bg-[#F5F8FC] border border-slate-200 rounded-[12px] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-[#12306B] uppercase tracking-wider">
                        Day {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItineraryDay(idx)}
                        className="text-xs font-medium text-[#DC2626] hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        placeholder="Day title"
                        value={day.title}
                        onChange={(e) => updateItineraryDay(idx, { title: e.target.value })}
                        className={inputClass}
                      />
                      <input
                        placeholder="দিনের শিরোনাম (বাংলা)"
                        maxLength={160}
                        value={day.titleBn || ''}
                        onChange={(e) => updateItineraryDay(idx, { titleBn: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <textarea
                        rows={2}
                        placeholder="Activities and highlights for this day"
                        value={day.description}
                        onChange={(e) => updateItineraryDay(idx, { description: e.target.value })}
                        className={inputClass}
                      />
                      <textarea
                        rows={2}
                        placeholder="এই দিনের কার্যক্রম ও বিবরণ (বাংলা)"
                        maxLength={2000}
                        value={day.descriptionBn || ''}
                        onChange={(e) => updateItineraryDay(idx, { descriptionBn: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                    Inclusions (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.inclusionsText}
                    onChange={(e) => setForm((prev) => ({ ...prev, inclusionsText: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                    Inclusions (বাংলা — one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.inclusionsBnText}
                    onChange={(e) => setForm((prev) => ({ ...prev, inclusionsBnText: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                    Exclusions (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.exclusionsText}
                    onChange={(e) => setForm((prev) => ({ ...prev, exclusionsText: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                    Exclusions (বাংলা — one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.exclusionsBnText}
                    onChange={(e) => setForm((prev) => ({ ...prev, exclusionsBnText: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 text-sm font-medium text-[#12306B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm((prev) => ({ ...prev, published: e.target.checked }))}
                    className="w-4 h-4 accent-[#D81B60]"
                  />
                  Published (visible on website)
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-[#12306B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                    className="w-4 h-4 accent-[#D81B60]"
                  />
                  Featured on homepage
                </label>
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#DC2626]" role="alert">
                  {formError}
                </p>
              )}

              <div className="pt-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] px-4 py-2 text-sm font-medium border border-slate-200 rounded-[10px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Create Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Package?"
        message="This will remove the package and delete its cover and gallery images."
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
