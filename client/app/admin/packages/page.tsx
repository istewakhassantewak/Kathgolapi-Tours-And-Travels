'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { GalleryUploader, ImageUploader } from '@/components/admin/ImageUploader';
import { ConfirmModal, EmptyState } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { apiRequest, slugify } from '@/lib/api';
import type {
  Destination,
  ImageAsset,
  ItineraryDay,
  Operator,
  Theme,
  TourPackage,
} from '@/lib/types';

interface PackageFormState {
  title: string;
  slug: string;
  route: string;
  scope: 'domestic' | 'international';
  destinationSlug: string;
  destinationName: string;
  categorySlug: string;
  categoryName: string;
  operatorSlug: string;
  operatorName: string;
  days: number;
  nights: number;
  priceFrom: number;
  currency: string;
  rating: number;
  reviewCount: number;
  coverImage: ImageAsset;
  gallery: ImageAsset[];
  summary: string;
  overviewHtml: string;
  itinerary: ItineraryDay[];
  inclusionsText: string;
  exclusionsText: string;
  published: boolean;
  featured: boolean;
}

const EMPTY_FORM: PackageFormState = {
  title: '',
  slug: '',
  route: '',
  scope: 'domestic',
  destinationSlug: '',
  destinationName: '',
  categorySlug: '',
  categoryName: '',
  operatorSlug: '',
  operatorName: '',
  days: 3,
  nights: 2,
  priceFrom: 0,
  currency: 'BDT',
  rating: 0,
  reviewCount: 0,
  coverImage: { url: '', publicId: '' },
  gallery: [],
  summary: '',
  overviewHtml: '',
  itinerary: [],
  inclusionsText: '',
  exclusionsText: '',
  published: false,
  featured: false,
};

export default function AdminPackagesPage() {
  const { getIdToken, pushToast } = useAuth();
  const [items, setItems] = useState<TourPackage[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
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
      const token = await getIdToken(false);
      const [dRes, tRes, oRes] = await Promise.all([
        apiRequest<{ items: Destination[] }>('/api/admin/destinations?limit=50', {}, token),
        apiRequest<{ items: Theme[] }>('/api/admin/themes?limit=50', {}, token),
        apiRequest<{ items: Operator[] }>('/api/admin/operators?limit=50', {}, token),
      ]);
      setDestinations(dRes.items || []);
      setThemes(tRes.items || []);
      setOperators(oRes.items || []);
    } catch {
      // Dropdowns remain optional if empty
    }
  }, [getIdToken]);

  const loadPackages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = await getIdToken(false);
      const [sortBy, sortDir] = sort.split(':');
      const params = new URLSearchParams({
        page: String(page),
        limit: '15',
        sortBy: sortBy || 'createdAt',
        sortDir: sortDir || 'desc',
      });
      if (query.trim()) params.set('q', query.trim());
      const res = await apiRequest<{
        items: TourPackage[];
        total: number;
        totalPages: number;
      }>(`/api/admin/packages?${params.toString()}`, {}, token);
      setItems(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load packages.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken, page, query, sort]);

  useEffect(() => {
    void loadRefs();
  }, [loadRefs]);

  useEffect(() => {
    void loadPackages();
  }, [loadPackages]);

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
      slug: pkg.slug || '',
      route: pkg.route || '',
      scope: pkg.scope || 'domestic',
      destinationSlug: pkg.destinationSlug || '',
      destinationName: pkg.destinationName || '',
      categorySlug: pkg.categorySlug || '',
      categoryName: pkg.categoryName || '',
      operatorSlug: pkg.operatorSlug || '',
      operatorName: pkg.operatorName || '',
      days: pkg.days || 1,
      nights: pkg.nights ?? 0,
      priceFrom: pkg.priceFrom ?? 0,
      currency: pkg.currency || 'BDT',
      rating: pkg.rating ?? 0,
      reviewCount: pkg.reviewCount ?? 0,
      coverImage: pkg.coverImage?.url
        ? { url: pkg.coverImage.url, publicId: pkg.coverImage.publicId || '' }
        : { url: '', publicId: '' },
      gallery: (pkg.gallery || []).map((g) => ({ url: g.url, publicId: g.publicId || '' })),
      summary: pkg.summary || '',
      overviewHtml: pkg.overviewHtml || '',
      itinerary: (pkg.itinerary || []).map((d) => ({
        day: d.day,
        title: d.title,
        description: d.description || '',
      })),
      inclusionsText: (pkg.inclusions || []).join('\n'),
      exclusionsText: (pkg.exclusions || []).join('\n'),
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
        { day: prev.itinerary.length + 1, title: '', description: '' },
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

    const cleanItinerary = form.itinerary
      .filter((d) => d.title.trim())
      .map((d, idx) => ({
        day: Number(d.day) || idx + 1,
        title: d.title.trim(),
        description: d.description.trim(),
      }));

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      route: form.route.trim(),
      scope: form.scope,
      destinationSlug: form.destinationSlug.trim(),
      destinationName: form.destinationName.trim(),
      categorySlug: form.categorySlug.trim(),
      categoryName: form.categoryName.trim(),
      operatorSlug: form.operatorSlug.trim(),
      operatorName: form.operatorName.trim(),
      days: Number(form.days) || 1,
      nights: Math.max(0, Number(form.nights) || 0),
      priceFrom: Math.max(0, Number(form.priceFrom) || 0),
      currency: form.currency.trim() || 'BDT',
      rating: Math.min(5, Math.max(0, Number(form.rating) || 0)),
      reviewCount: Math.max(0, Number(form.reviewCount) || 0),
      coverImage: {
        url: form.coverImage.url || '',
        publicId: form.coverImage.publicId || '',
      },
      gallery: form.gallery
        .filter((g) => g.url)
        .map((g) => ({ url: g.url, publicId: g.publicId || '' })),
      summary: form.summary.trim(),
      overviewHtml: form.overviewHtml,
      itinerary: cleanItinerary,
      inclusions: form.inclusionsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      exclusions: form.exclusionsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      published: Boolean(form.published),
      featured: Boolean(form.featured),
    };

    setSaving(true);
    try {
      const token = await getIdToken(false);
      await apiRequest(
        editingId ? `/api/admin/packages/${editingId}` : '/api/admin/packages',
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
        token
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
      const token = await getIdToken(false);
      await apiRequest(`/api/admin/packages/${deleteTarget._id}`, { method: 'DELETE' }, token);
      pushToast('success', 'Package deleted.');
      setDeleteTarget(null);
      void loadPackages();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delete failed.');
      setDeleteTarget(null);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#12306B]">Tour Packages</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Create and manage tour packages, galleries, pricing, and day-by-day itineraries.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
        >
          <Plus className="w-4 h-4" /> Add Package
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
            placeholder="Search packages..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F5F8FC] border border-slate-200 rounded-[10px]"
          />
        </div>
        <div className="flex items-center gap-3">
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-[10px]"
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="priceFrom:asc">Price: Low to High</option>
            <option value="priceFrom:desc">Price: High to Low</option>
            <option value="title:asc">Title A–Z</option>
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
              title="No packages yet"
              description='Click "Add Package" to publish your first tour.'
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F8FC] border-b border-slate-200 text-xs font-semibold text-[#12306B]">
                <tr>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Scope</th>
                  <th className="px-5 py-3.5">Duration</th>
                  <th className="px-5 py-3.5">Starting Price</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((pkg) => (
                  <tr key={pkg._id} className="hover:bg-[#F5F8FC]/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#12306B]">{pkg.title}</p>
                      <p className="text-xs text-[#64748B]">{pkg.destinationName || pkg.slug}</p>
                    </td>
                    <td className="px-5 py-3.5 capitalize text-[#64748B]">{pkg.scope}</td>
                    <td className="px-5 py-3.5 tabular-nums whitespace-nowrap">
                      {pkg.days}D / {pkg.nights}N
                    </td>
                    <td className="px-5 py-3.5 tabular-nums font-semibold text-[#12306B] whitespace-nowrap">
                      {pkg.currency} {pkg.priceFrom.toLocaleString()}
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
                        className="p-2 rounded-[8px] text-[#2B6CB0] hover:bg-[#E8F1FB] mr-1"
                        aria-label="Edit package"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(pkg)}
                        className="p-2 rounded-[8px] text-[#DC2626] hover:bg-red-50"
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

      {/* Rich Package Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0C2250]/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-[16px] shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#12306B]">
                {editingId ? 'Edit Package' : 'Add Package'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-[#12306B]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto px-6 py-5 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title,
                        slug: slugTouched ? prev.slug : slugify(title),
                      }));
                    }}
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
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Scope *</label>
                  <select
                    value={form.scope}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        scope: e.target.value as 'domestic' | 'international',
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="domestic">Domestic</option>
                    <option value="international">International</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Route</label>
                  <input
                    value={form.route}
                    onChange={(e) => setForm((prev) => ({ ...prev, route: e.target.value }))}
                    placeholder="e.g., Dhaka – Cox's Bazar – Dhaka"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Destination</label>
                  <select
                    value={form.destinationSlug}
                    onChange={(e) => {
                      const d = destinations.find((x) => x.slug === e.target.value);
                      setForm((prev) => ({
                        ...prev,
                        destinationSlug: e.target.value,
                        destinationName: d?.name || '',
                      }));
                    }}
                    className={inputClass}
                  >
                    <option value="">None selected</option>
                    {destinations.map((d) => (
                      <option key={d._id} value={d.slug}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Theme</label>
                  <select
                    value={form.categorySlug}
                    onChange={(e) => {
                      const t = themes.find((x) => x.slug === e.target.value);
                      setForm((prev) => ({
                        ...prev,
                        categorySlug: e.target.value,
                        categoryName: t?.name || '',
                      }));
                    }}
                    className={inputClass}
                  >
                    <option value="">None selected</option>
                    {themes.map((t) => (
                      <option key={t._id} value={t.slug}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Operator</label>
                  <select
                    value={form.operatorSlug}
                    onChange={(e) => {
                      const o = operators.find((x) => x.slug === e.target.value);
                      setForm((prev) => ({
                        ...prev,
                        operatorSlug: e.target.value,
                        operatorName: o?.name || '',
                      }));
                    }}
                    className={inputClass}
                  >
                    <option value="">None selected</option>
                    {operators.map((o) => (
                      <option key={o._id} value={o.slug}>
                        {o.name}
                      </option>
                    ))}
                  </select>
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
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Starting Price *</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={form.priceFrom}
                      onChange={(e) => setForm((prev) => ({ ...prev, priceFrom: Number(e.target.value) }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Currency</label>
                    <input
                      value={form.currency}
                      onChange={(e) => setForm((prev) => ({ ...prev, currency: e.target.value.toUpperCase() }))}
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
                  <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Overview (Rich HTML)</label>
                  <textarea
                    rows={5}
                    value={form.overviewHtml}
                    onChange={(e) => setForm((prev) => ({ ...prev, overviewHtml: e.target.value }))}
                    className={`${inputClass} font-mono text-xs`}
                  />
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Basic formatting tags allowed (p, h2, h3, strong, em, ul, ol, li, a). Cleaned automatically on save.
                  </p>
                </div>
              </div>

              {/* Day-wise Itinerary Editor */}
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
                {form.itinerary.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No itinerary days added yet.</p>
                ) : (
                  <div className="space-y-3">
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
                        <input
                          placeholder="Day title"
                          value={day.title}
                          onChange={(e) => updateItineraryDay(idx, { title: e.target.value })}
                          className={inputClass}
                        />
                        <textarea
                          rows={2}
                          placeholder="Activities and highlights for this day"
                          value={day.description}
                          onChange={(e) => updateItineraryDay(idx, { description: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>
                )}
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
                    Exclusions (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.exclusionsText}
                    onChange={(e) => setForm((prev) => ({ ...prev, exclusionsText: e.target.value }))}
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

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-[10px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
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
        message="This will remove the package and delete its cover and gallery images from Cloudinary."
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
