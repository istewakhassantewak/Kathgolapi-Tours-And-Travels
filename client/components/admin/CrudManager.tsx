'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { ConfirmModal, EmptyState } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { apiRequest, slugify } from '@/lib/api';
import type { ImageAsset } from '@/lib/types';
import { ImageUploader } from './ImageUploader';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'rich-html'
  | 'number'
  | 'select'
  | 'checkbox'
  | 'string-list'
  | 'image'
  | 'date';

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: string }[];
  defaultValue?: unknown;
  folder?: string;
  min?: number;
  max?: number;
  step?: number;
  span?: 'full' | 'half';
  autoSlugFrom?: string;
}

export interface ColumnConfig<T> {
  key: string;
  label: string;
  render?: (item: T) => React.ReactNode;
}

interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function CrudManager<T extends { _id: string; published?: boolean; featured?: boolean }>({
  title,
  subtitle,
  endpoint,
  itemLabel,
  fields,
  columns,
  sortOptions = [
    { label: 'Newest First', value: 'createdAt:desc' },
    { label: 'Oldest First', value: 'createdAt:asc' },
    { label: 'Sort Order', value: 'sortOrder:asc' },
  ],
}: {
  title: string;
  subtitle: string;
  endpoint: string;
  itemLabel: string;
  fields: FieldConfig[];
  columns: ColumnConfig<T>[];
  sortOptions?: { label: string; value: string }[];
}) {
  const { getIdToken, pushToast } = useAuth();
  const [items, setItems] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(sortOptions[0]?.value || 'createdAt:desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);

  const buildInitialState = useCallback(
    (source?: Record<string, unknown>) => {
      const next: Record<string, unknown> = {};
      for (const f of fields) {
        const raw = source?.[f.name];
        if (f.type === 'image') {
          const asset = raw as ImageAsset | undefined;
          next[f.name] = asset && typeof asset.url === 'string'
            ? { url: asset.url, publicId: asset.publicId || '' }
            : { url: '', publicId: '' };
        } else if (f.type === 'string-list') {
          next[f.name] = Array.isArray(raw) ? raw.join('\n') : '';
        } else if (f.type === 'checkbox') {
          next[f.name] = typeof raw === 'boolean' ? raw : Boolean(f.defaultValue);
        } else if (f.type === 'number') {
          next[f.name] = typeof raw === 'number' ? raw : Number(f.defaultValue ?? 0);
        } else if (f.type === 'date') {
          next[f.name] = typeof raw === 'string' && raw ? raw.slice(0, 10) : '';
        } else {
          next[f.name] = raw !== undefined && raw !== null ? String(raw) : String(f.defaultValue ?? '');
        }
      }
      return next;
    },
    [fields]
  );

  const loadItems = useCallback(async () => {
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
      const res = await apiRequest<PaginatedResponse<T>>(
        `/api/admin/${endpoint}?${params.toString()}`,
        {},
        token
      );
      setItems(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Could not load ${itemLabel.toLowerCase()}s.`);
    } finally {
      setLoading(false);
    }
  }, [endpoint, getIdToken, itemLabel, page, query, sort]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const openCreate = () => {
    setEditingId(null);
    setFormState(buildInitialState());
    setSlugTouched(false);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item: T) => {
    setEditingId(item._id);
    setFormState(buildInitialState(item as unknown as Record<string, unknown>));
    setSlugTouched(true);
    setFormError('');
    setModalOpen(true);
  };

  const updateField = (name: string, value: unknown) => {
    setFormState((prev) => {
      const next = { ...prev, [name]: value };
      if (!slugTouched) {
        const slugField = fields.find((f) => f.autoSlugFrom === name);
        if (slugField && typeof value === 'string') {
          next[slugField.name] = slugify(value);
        }
      }
      return next;
    });
    if (name === 'slug') setSlugTouched(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      const val = formState[f.name];
      if (f.type === 'number') {
        payload[f.name] = Number(val) || 0;
      } else if (f.type === 'checkbox') {
        payload[f.name] = Boolean(val);
      } else if (f.type === 'image') {
        const img = (val as ImageAsset) || { url: '', publicId: '' };
        payload[f.name] = { url: img.url || '', publicId: img.publicId || '' };
      } else if (f.type === 'string-list') {
        payload[f.name] = String(val || '')
          .split(/\r?\n|,/)
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (f.type === 'date') {
        const str = String(val || '').trim();
        if (str) payload[f.name] = str;
        else payload[f.name] = null;
      } else {
        payload[f.name] = String(val ?? '').trim();
      }
    }

    setSaving(true);
    try {
      const token = await getIdToken(false);
      await apiRequest(
        editingId ? `/api/admin/${endpoint}/${editingId}` : `/api/admin/${endpoint}`,
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
        token
      );
      pushToast('success', editingId ? `${itemLabel} updated.` : `${itemLabel} created.`);
      setModalOpen(false);
      void loadItems();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed. Please check the fields.';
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
      await apiRequest(
        `/api/admin/${endpoint}/${deleteTarget._id}`,
        { method: 'DELETE' },
        token
      );
      pushToast('success', `${itemLabel} deleted.`);
      setDeleteTarget(null);
      void loadItems();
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
          <h1 className="font-display text-2xl font-bold text-[#12306B]">{title}</h1>
          <p className="text-sm text-[#64748B] mt-0.5">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" /> Add {itemLabel}
        </button>
      </div>

      {/* Filters */}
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
            placeholder={`Search ${title.toLowerCase()}...`}
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F5F8FC] border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
          />
        </div>
        <div className="flex items-center gap-3">
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-[10px] text-[#0F172A]"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="text-xs text-[#64748B] tabular-nums whitespace-nowrap">
            {total} total
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-[#DC2626] rounded-[12px] p-4 text-sm">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.06)] overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#2B6CB0]" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={`No ${title.toLowerCase()} yet`}
              description={`Click "Add ${itemLabel}" to create your first entry.`}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F8FC] border-b border-slate-200 text-xs font-semibold text-[#12306B]">
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className="px-5 py-3.5 whitespace-nowrap">
                      {col.label}
                    </th>
                  ))}
                  <th className="px-5 py-3.5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-[#F5F8FC]/60 transition-colors">
                    {columns.map((col) => (
                      <td key={col.key} className="px-5 py-3.5 align-middle text-[#0F172A]">
                        {col.render
                          ? col.render(item)
                          : String((item as unknown as Record<string, unknown>)[col.key] ?? '—')}
                      </td>
                    ))}
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="p-2 rounded-[8px] text-[#2B6CB0] hover:bg-[#E8F1FB]"
                          aria-label={`Edit ${itemLabel}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="p-2 rounded-[8px] text-[#DC2626] hover:bg-red-50"
                          aria-label={`Delete ${itemLabel}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
              className="px-3 py-1.5 border border-slate-200 rounded-[8px] disabled:opacity-40 text-[#12306B] font-medium"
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
              className="px-3 py-1.5 border border-slate-200 rounded-[8px] disabled:opacity-40 text-[#12306B] font-medium"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0C2250]/55 flex items-center justify-center p-4">
          <div
            className="bg-white rounded-[16px] shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
            role="dialog"
            aria-modal="true"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#12306B]">
                {editingId ? `Edit ${itemLabel}` : `Add ${itemLabel}`}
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

            <form onSubmit={handleSave} className="overflow-y-auto px-6 py-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {fields.map((f) => {
                  const colClass = f.span === 'half' ? 'sm:col-span-1' : 'sm:col-span-2';
                  if (f.type === 'image') {
                    return (
                      <div key={f.name} className={colClass}>
                        <ImageUploader
                          label={f.label}
                          folder={f.folder || endpoint}
                          value={(formState[f.name] as ImageAsset) || { url: '', publicId: '' }}
                          onChange={(asset) => updateField(f.name, asset)}
                        />
                      </div>
                    );
                  }
                  if (f.type === 'checkbox') {
                    return (
                      <label
                        key={f.name}
                        className={`${colClass} flex items-center gap-2.5 text-sm font-medium text-[#12306B] cursor-pointer py-1`}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(formState[f.name])}
                          onChange={(e) => updateField(f.name, e.target.checked)}
                          className="w-4 h-4 accent-[#D81B60]"
                        />
                        {f.label}
                      </label>
                    );
                  }
                  return (
                    <div key={f.name} className={colClass}>
                      <label
                        htmlFor={`field-${f.name}`}
                        className="block text-xs font-semibold text-[#12306B] mb-1.5"
                      >
                        {f.label} {f.required ? '*' : ''}
                      </label>
                      {f.type === 'textarea' || f.type === 'rich-html' || f.type === 'string-list' ? (
                        <>
                          <textarea
                            id={`field-${f.name}`}
                            required={f.required}
                            rows={f.type === 'rich-html' ? 7 : 3}
                            value={String(formState[f.name] ?? '')}
                            onChange={(e) => updateField(f.name, e.target.value)}
                            placeholder={f.placeholder}
                            className={`${inputClass} ${f.type === 'rich-html' ? 'font-mono text-xs' : ''}`}
                          />
                          {f.type === 'rich-html' && (
                            <p className="mt-1 text-[11px] text-[#64748B]">
                              Basic HTML allowed (p, h2, h3, strong, em, ul, ol, li, a). Unsafe scripts are automatically stripped.
                            </p>
                          )}
                          {f.type === 'string-list' && (
                            <p className="mt-1 text-[11px] text-[#64748B]">
                              One item per line (or comma-separated).
                            </p>
                          )}
                        </>
                      ) : f.type === 'select' ? (
                        <select
                          id={`field-${f.name}`}
                          required={f.required}
                          value={String(formState[f.name] ?? '')}
                          onChange={(e) => updateField(f.name, e.target.value)}
                          className={inputClass}
                        >
                          {(f.options || []).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`field-${f.name}`}
                          type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                          required={f.required}
                          min={f.min}
                          max={f.max}
                          step={f.step}
                          value={String(formState[f.name] ?? '')}
                          onChange={(e) => updateField(f.name, e.target.value)}
                          placeholder={f.placeholder}
                          className={inputClass}
                        />
                      )}
                    </div>
                  );
                })}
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
                  className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-[10px] text-[#0F172A] hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Save Changes' : `Create ${itemLabel}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${itemLabel}?`}
        message="This will permanently remove the item and clean up any uploaded image from Cloudinary."
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
