import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { SafeImage, SeoHead } from '../../components/Common';
import { useApp } from '../../context/AppContext';
import { saveSiteSettings } from '../../lib/store';
import type { SiteSettings } from '../../types';

export function AdminSettingsPage() {
  const { catalog, refreshCatalog, pushToast } = useApp();
  const [form, setForm] = useState<SiteSettings>(catalog.settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(catalog.settings);
  }, [catalog.settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(form);
      await refreshCatalog();
      pushToast('success', 'Site settings updated and published.');
    } catch {
      pushToast('error', 'Failed to save site settings.');
    } finally {
      setSaving(false);
    }
  };

  const updateStat = (idx: number, field: 'label' | 'value' | 'detail', value: string) => {
    setForm((prev) => ({
      ...prev,
      stats: prev.stats.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    }));
  };

  const addStat = () => {
    setForm((prev) => ({
      ...prev,
      stats: [...prev.stats, { value: '', label: '', detail: '' }],
    }));
  };

  const removeStat = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      stats: prev.stats.filter((_, i) => i !== idx),
    }));
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0] bg-white';

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <SeoHead title="Site Settings – Kathgolapi Admin" description="Update logo, hero content, stats, and contact details." />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#12306B]">Site Settings</h2>
          <p className="text-sm text-[#64748B]">Control branding, homepage hero copy, stats counters, and contact info.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#12306B] hover:bg-[#0C2250] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Settings
        </button>
      </div>

      <section className="bg-white rounded-[16px] border border-slate-200 p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#12306B]">Branding & Hero</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1">Brand Name</label>
            <input
              className={inputClass}
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1">Logo URL</label>
            <input
              className={inputClass}
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
            />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <SafeImage src={form.logoUrl} alt="Logo preview" className="w-16 h-16 rounded-lg border border-slate-200 object-contain bg-white" />
          <p className="text-xs text-[#64748B]">Logo preview used in header, footer badge, and admin sidebar.</p>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1">Hero Headline</label>
          <input
            className={inputClass}
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1">Hero Subtitle</label>
          <textarea
            rows={2}
            className={inputClass}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1">Hero Image URL</label>
          <input
            className={inputClass}
            value={form.heroImage}
            onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
          />
        </div>
      </section>

      <section className="bg-white rounded-[16px] border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-base font-bold text-[#12306B]">Homepage Stats Counters</h3>
          <button
            type="button"
            onClick={addStat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#12306B] bg-[#E8F1FB] hover:bg-[#d6e6f9] rounded-[8px]"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Stat
          </button>
        </div>
        {form.stats.length === 0 ? (
          <p className="text-xs text-[#64748B]">
            No stats added yet. The stats section stays hidden on the public homepage until you add at least one item.
          </p>
        ) : (
          <div className="space-y-3">
            {form.stats.map((stat, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <input
                  className={`${inputClass} sm:col-span-3`}
                  placeholder="Value"
                  value={stat.value}
                  onChange={(e) => updateStat(idx, 'value', e.target.value)}
                />
                <input
                  className={`${inputClass} sm:col-span-4`}
                  placeholder="Label"
                  value={stat.label}
                  onChange={(e) => updateStat(idx, 'label', e.target.value)}
                />
                <input
                  className={`${inputClass} sm:col-span-4`}
                  placeholder="Short note (optional)"
                  value={stat.detail}
                  onChange={(e) => updateStat(idx, 'detail', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeStat(idx)}
                  aria-label="Remove stat"
                  className="sm:col-span-1 inline-flex items-center justify-center p-2.5 text-[#DC2626] hover:bg-red-50 rounded-[8px]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-white rounded-[16px] border border-slate-200 p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#12306B]">Contact & Social Links</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1">Contact Email</label>
            <input
              type="email"
              className={inputClass}
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1">Contact Phone</label>
            <input
              className={inputClass}
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#12306B] mb-1">Office Address</label>
            <input
              className={inputClass}
              value={form.contactAddress}
              onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1">Office Hours</label>
            <input
              className={inputClass}
              value={form.officeHours}
              onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1">WhatsApp Number</label>
            <input
              className={inputClass}
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1">Facebook URL</label>
            <input
              className={inputClass}
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1">Instagram URL</label>
            <input
              className={inputClass}
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
            />
          </div>
        </div>
      </section>
    </form>
  );
}
