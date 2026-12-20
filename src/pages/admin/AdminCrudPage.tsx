import React, { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Loader2, Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { ConfirmModal, SafeImage, SeoHead } from '../../components/Common';
import { useApp } from '../../context/AppContext';
import {
  fetchAdminCollection,
  removeDocument,
  saveCatalogDocument,
  slugify,
  toggleDocumentField,
  type CollectionName,
} from '../../lib/store';

interface FieldSpec {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'boolean' | 'list' | 'image';
  options?: { label: string; value: string }[];
  required?: boolean;
  placeholder?: string;
}

const COLLECTION_CONFIG: Record<
  CollectionName,
  {
    title: string;
    singular: string;
    titleKey: string;
    subtitleKey?: string;
    imageKey?: string;
    hasFeatured: boolean;
    fields: FieldSpec[];
    defaults: Record<string, unknown>;
  }
> = {
  packages: {
    title: 'Tour Packages',
    singular: 'Package',
    titleKey: 'title',
    subtitleKey: 'route',
    imageKey: 'coverImage',
    hasFeatured: true,
    defaults: {
      title: '',
      slug: '',
      route: '',
      scope: 'domestic',
      destinationSlug: '',
      destinationName: '',
      categorySlug: 'beach',
      categoryName: 'Beach',
      operatorSlug: '',
      operatorName: '',
      days: 4,
      nights: 3,
      priceFrom: 199,
      currency: 'USD',
      rating: 4.8,
      reviewCount: 0,
      coverImage: '',
      gallery: [],
      summary: '',
      itinerary: [],
      inclusions: [],
      exclusions: [],
      published: true,
      featured: false,
    },
    fields: [
      { key: 'title', label: 'Package Title', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', required: true },
      { key: 'route', label: 'Route (e.g. Dhaka → Cox\'s Bazar)', type: 'text' },
      {
        key: 'scope',
        label: 'Scope',
        type: 'select',
        options: [
          { label: 'Domestic', value: 'domestic' },
          { label: 'International', value: 'international' },
        ],
      },
      { key: 'destinationName', label: 'Destination Name', type: 'text' },
      { key: 'destinationSlug', label: 'Destination Slug', type: 'text' },
      { key: 'categoryName', label: 'Category Name', type: 'text' },
      { key: 'categorySlug', label: 'Category Slug', type: 'text' },
      { key: 'operatorName', label: 'Operator Name', type: 'text' },
      { key: 'operatorSlug', label: 'Operator Slug', type: 'text' },
      { key: 'days', label: 'Days', type: 'number', required: true },
      { key: 'nights', label: 'Nights', type: 'number', required: true },
      { key: 'priceFrom', label: 'Starting Price (USD)', type: 'number', required: true },
      { key: 'rating', label: 'Rating (0-5)', type: 'number' },
      { key: 'coverImage', label: 'Cover Image URL', type: 'image' },
      { key: 'summary', label: 'Summary', type: 'textarea' },
      { key: 'inclusions', label: 'Inclusions (one per line)', type: 'list' },
      { key: 'exclusions', label: 'Exclusions (one per line)', type: 'list' },
      { key: 'published', label: 'Published', type: 'boolean' },
      { key: 'featured', label: 'Featured on Home', type: 'boolean' },
    ],
  },
  destinations: {
    title: 'Destinations',
    singular: 'Destination',
    titleKey: 'name',
    subtitleKey: 'country',
    imageKey: 'image',
    hasFeatured: true,
    defaults: {
      name: '',
      slug: '',
      country: '',
      scope: 'domestic',
      tagline: '',
      description: '',
      image: '',
      bestMonths: ['November', 'December', 'January'],
      highlights: [],
      startingPrice: 150,
      published: true,
      featured: false,
    },
    fields: [
      { key: 'name', label: 'Destination Name', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', required: true },
      { key: 'country', label: 'Country', type: 'text' },
      {
        key: 'scope',
        label: 'Scope',
        type: 'select',
        options: [
          { label: 'Domestic', value: 'domestic' },
          { label: 'International', value: 'international' },
        ],
      },
      { key: 'tagline', label: 'Short Tagline', type: 'text' },
      { key: 'startingPrice', label: 'Starting Price (USD)', type: 'number' },
      { key: 'image', label: 'Image URL', type: 'image' },
      { key: 'description', label: 'Overview Description', type: 'textarea' },
      { key: 'bestMonths', label: 'Best Months (one per line)', type: 'list' },
      { key: 'highlights', label: 'Highlights (one per line)', type: 'list' },
      { key: 'published', label: 'Published', type: 'boolean' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
    ],
  },
  categories: {
    title: 'Travel Themes',
    singular: 'Category',
    titleKey: 'name',
    subtitleKey: 'description',
    imageKey: 'image',
    hasFeatured: true,
    defaults: {
      name: '',
      slug: '',
      description: '',
      iconName: 'Compass',
      image: '',
      sortOrder: 1,
      published: true,
      featured: true,
    },
    fields: [
      { key: 'name', label: 'Theme Name', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
      {
        key: 'iconName',
        label: 'Icon',
        type: 'select',
        options: ['Trees', 'Compass', 'Waves', 'Mountain', 'Landmark', 'Sun'].map((v) => ({
          label: v,
          value: v,
        })),
      },
      { key: 'sortOrder', label: 'Sort Order', type: 'number' },
      { key: 'image', label: 'Image URL', type: 'image' },
      { key: 'published', label: 'Published', type: 'boolean' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
    ],
  },
  operators: {
    title: 'Tour Operators',
    singular: 'Operator',
    titleKey: 'name',
    subtitleKey: 'location',
    imageKey: 'logo',
    hasFeatured: true,
    defaults: {
      name: '',
      slug: '',
      location: '',
      specialty: '',
      bio: '',
      logo: '',
      rating: 4.8,
      yearsActive: 5,
      toursCompleted: 100,
      responseTime: 'Within 2 hours',
      verified: true,
      published: true,
      featured: false,
    },
    fields: [
      { key: 'name', label: 'Operator Name', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', required: true },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'specialty', label: 'Specialty', type: 'text' },
      { key: 'responseTime', label: 'Avg Response Time', type: 'text' },
      { key: 'rating', label: 'Rating (0-5)', type: 'number' },
      { key: 'yearsActive', label: 'Years Active', type: 'number' },
      { key: 'toursCompleted', label: 'Tours Completed', type: 'number' },
      { key: 'logo', label: 'Logo URL', type: 'image' },
      { key: 'bio', label: 'Bio', type: 'textarea' },
      { key: 'verified', label: 'Verified Partner', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
    ],
  },
  blogs: {
    title: 'Blog Posts',
    singular: 'Blog Post',
    titleKey: 'title',
    subtitleKey: 'category',
    imageKey: 'coverImage',
    hasFeatured: true,
    defaults: {
      title: '',
      slug: '',
      excerpt: '',
      contentParagraphs: [],
      category: 'Travel Guides',
      author: 'Kathgolapi Desk',
      readMinutes: 4,
      coverImage: '',
      publishedAt: new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
      published: true,
      featured: false,
    },
    fields: [
      { key: 'title', label: 'Article Title', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'text' },
      { key: 'author', label: 'Author', type: 'text' },
      { key: 'readMinutes', label: 'Read Minutes', type: 'number' },
      { key: 'publishedAt', label: 'Display Date', type: 'text' },
      { key: 'coverImage', label: 'Cover Image URL', type: 'image' },
      { key: 'excerpt', label: 'Short Excerpt', type: 'textarea' },
      { key: 'contentParagraphs', label: 'Article Paragraphs (one per line)', type: 'list' },
      { key: 'published', label: 'Published', type: 'boolean' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
    ],
  },
  banners: {
    title: 'Promo Banners',
    singular: 'Banner',
    titleKey: 'title',
    subtitleKey: 'badge',
    imageKey: 'image',
    hasFeatured: true,
    defaults: {
      title: '',
      slug: '',
      subtitle: '',
      ctaLabel: 'Explore Now',
      ctaHref: '/packages',
      image: '',
      badge: 'Seasonal Offer',
      sortOrder: 1,
      published: true,
      featured: true,
    },
    fields: [
      { key: 'title', label: 'Banner Title', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', required: true },
      { key: 'badge', label: 'Badge Label', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      { key: 'ctaLabel', label: 'Button Label', type: 'text' },
      { key: 'ctaHref', label: 'Button Link Path', type: 'text' },
      { key: 'sortOrder', label: 'Sort Order', type: 'number' },
      { key: 'image', label: 'Background Image URL', type: 'image' },
      { key: 'published', label: 'Published', type: 'boolean' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
    ],
  },
  faqs: {
    title: 'FAQs',
    singular: 'FAQ',
    titleKey: 'question',
    subtitleKey: 'answer',
    hasFeatured: false,
    defaults: {
      question: '',
      slug: '',
      answer: '',
      sortOrder: 1,
      published: true,
    },
    fields: [
      { key: 'question', label: 'Question', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', required: true },
      { key: 'answer', label: 'Answer', type: 'textarea', required: true },
      { key: 'sortOrder', label: 'Sort Order', type: 'number' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
};

export function AdminCrudPage({ collectionName }: { collectionName: CollectionName }) {
  const cfg = COLLECTION_CONFIG[collectionName];
  const { refreshCatalog, pushToast } = useApp();

  const [rows, setRows] = useState<Array<Record<string, unknown> & { id: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>(cfg.defaults);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminCollection<Record<string, unknown> & { id: string }>(collectionName);
      setRows(data);
    } catch {
      pushToast('error', `Could not load ${cfg.title.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSearch('');
    setModalOpen(false);
    void load();
  }, [collectionName]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => String(r[cfg.titleKey] || '').toLowerCase().includes(q));
  }, [rows, search, cfg.titleKey]);

  const openCreate = () => {
    setEditingId(null);
    setDraft({ ...cfg.defaults });
    setModalOpen(true);
  };

  const openEdit = (row: Record<string, unknown> & { id: string }) => {
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = row;
    setEditingId(row.id);
    setDraft({ ...cfg.defaults, ...rest });
    setModalOpen(true);
  };

  const handleChange = (key: string, val: unknown) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: val };
      if ((key === 'title' || key === 'name' || key === 'question') && !editingId) {
        next.slug = slugify(String(val || ''));
      }
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSlug = slugify(String(draft.slug || draft[cfg.titleKey] || 'item'));
    if (!cleanedSlug) {
      pushToast('error', 'A valid slug is required.');
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = { ...draft, slug: cleanedSlug };
      await saveCatalogDocument(collectionName, editingId, payload, !editingId);
      setModalOpen(false);
      await load();
      await refreshCatalog();
      pushToast('success', `${cfg.singular} ${editingId ? 'updated' : 'created'}.`);
    } catch {
      pushToast('error', `Failed to save ${cfg.singular.toLowerCase()}. Check required fields.`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string, field: 'published' | 'featured', nextVal: boolean) => {
    try {
      await toggleDocumentField(collectionName, id, field, nextVal);
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: nextVal } : r)));
      await refreshCatalog();
      pushToast('success', `Updated ${field} state.`);
    } catch {
      pushToast('error', 'Could not update item.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeDocument(collectionName, deleteTarget.id);
      setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      await refreshCatalog();
      pushToast('success', `${cfg.singular} deleted.`);
    } catch {
      pushToast('error', `Failed to delete ${cfg.singular.toLowerCase()}.`);
    } finally {
      setDeleteTarget(null);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0] bg-white';

  return (
    <div className="space-y-6 max-w-7xl">
      <SeoHead title={`Manage ${cfg.title} – Kathgolapi Admin`} description={`CRUD workspace for ${cfg.title}.`} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#12306B]">{cfg.title}</h2>
          <p className="text-sm text-[#64748B]">
            Create, edit, publish, or remove {cfg.title.toLowerCase()} stored in Firestore.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px] whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add {cfg.singular}
        </button>
      </div>

      <div className="bg-white rounded-[16px] border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${cfg.title.toLowerCase()}...`}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
            />
          </div>
          <span className="text-xs text-[#64748B] tabular-nums">{filtered.length} records</span>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#64748B]">Loading {cfg.title.toLowerCase()}...</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#64748B]">
              No database records yet. Use “Publish Sample Catalog to DB” on Dashboard or click “Add {cfg.singular}”.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8FC] text-xs font-semibold text-[#12306B]">
                <tr>
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Slug</th>
                  <th className="px-5 py-3">Status</th>
                  {cfg.hasFeatured && <th className="px-5 py-3">Featured</th>}
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F5F8FC]/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {cfg.imageKey && (
                          <SafeImage
                            src={String(row[cfg.imageKey] || '')}
                            alt={String(row[cfg.titleKey] || '')}
                            className="w-11 h-11 rounded-[8px] object-cover border border-slate-100 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0F172A] truncate max-w-xs">
                            {String(row[cfg.titleKey] || '')}
                          </p>
                          {cfg.subtitleKey && (
                            <p className="text-xs text-[#64748B] truncate max-w-xs">
                              {String(row[cfg.subtitleKey] || '')}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#64748B] font-mono">{String(row.slug || '')}</td>
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => void handleToggle(row.id, 'published', !Boolean(row.published))}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-[8px] ${
                          row.published
                            ? 'bg-emerald-50 text-[#16A34A]'
                            : 'bg-slate-100 text-[#64748B]'
                        }`}
                      >
                        {row.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        {row.published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    {cfg.hasFeatured && (
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() => void handleToggle(row.id, 'featured', !Boolean(row.featured))}
                          className={`p-1.5 rounded-[8px] ${
                            row.featured ? 'text-[#C8921F] bg-[#FBF3E0]' : 'text-slate-300 hover:text-slate-500'
                          }`}
                          aria-label="Toggle featured"
                        >
                          <Star className={`w-4 h-4 ${row.featured ? 'fill-[#C8921F]' : ''}`} />
                        </button>
                      </td>
                    )}
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="p-2 text-[#2B6CB0] hover:bg-[#E8F1FB] rounded-[8px] mr-1"
                        aria-label="Edit item"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({ id: row.id, label: String(row[cfg.titleKey] || row.id) })
                        }
                        className="p-2 text-slate-400 hover:text-[#DC2626] hover:bg-red-50 rounded-[8px]"
                        aria-label="Delete item"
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

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C2250]/50 p-4">
          <div className="bg-white rounded-[16px] shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#12306B]">
                {editingId ? `Edit ${cfg.singular}` : `Add ${cfg.singular}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-4">
              {cfg.fields.map((field) => {
                const val = draft[field.key];
                if (field.type === 'boolean') {
                  return (
                    <label key={field.key} className="flex items-center gap-2.5 text-sm font-medium text-[#12306B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) => handleChange(field.key, e.target.checked)}
                        className="w-4 h-4 accent-[#D81B60]"
                      />
                      {field.label}
                    </label>
                  );
                }
                if (field.type === 'textarea') {
                  return (
                    <div key={field.key}>
                      <label className="block text-xs font-semibold text-[#12306B] mb-1">{field.label}</label>
                      <textarea
                        rows={3}
                        required={field.required}
                        value={String(val || '')}
                        onChange={(e) => handleChange(field.key, e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  );
                }
                if (field.type === 'list') {
                  const arr = Array.isArray(val) ? val : [];
                  return (
                    <div key={field.key}>
                      <label className="block text-xs font-semibold text-[#12306B] mb-1">{field.label}</label>
                      <textarea
                        rows={4}
                        value={arr.join('\n')}
                        onChange={(e) =>
                          handleChange(
                            field.key,
                            e.target.value
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean)
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                  );
                }
                if (field.type === 'select') {
                  return (
                    <div key={field.key}>
                      <label className="block text-xs font-semibold text-[#12306B] mb-1">{field.label}</label>
                      <select
                        value={String(val || '')}
                        onChange={(e) => handleChange(field.key, e.target.value)}
                        className={inputClass}
                      >
                        {field.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }
                if (field.type === 'image') {
                  return (
                    <div key={field.key} className="space-y-2">
                      <label className="block text-xs font-semibold text-[#12306B]">{field.label}</label>
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={String(val || '')}
                          alt="Preview"
                          className="w-16 h-12 rounded-[8px] object-cover border border-slate-200 shrink-0"
                        />
                        <input
                          type="text"
                          value={String(val || '')}
                          onChange={(e) => handleChange(field.key, e.target.value)}
                          placeholder="/src/assets/images/... or https://res.cloudinary.com/..."
                          className={inputClass}
                        />
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={field.key}>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1">{field.label}</label>
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      step={field.key === 'rating' ? '0.1' : undefined}
                      required={field.required}
                      value={field.type === 'number' ? Number(val ?? 0) : String(val || '')}
                      onChange={(e) =>
                        handleChange(
                          field.key,
                          field.type === 'number' ? Number(e.target.value) : e.target.value
                        )
                      }
                      className={inputClass}
                    />
                  </div>
                );
              })}

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#0F172A] border border-slate-200 rounded-[10px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#12306B] hover:bg-[#0C2250] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Save Changes' : `Create ${cfg.singular}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${cfg.singular}`}
        message={`Permanently delete "${deleteTarget?.label || ''}"? This cannot be undone.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
