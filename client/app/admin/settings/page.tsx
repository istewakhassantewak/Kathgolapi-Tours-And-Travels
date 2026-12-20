'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { useAuth } from '@/context/AuthContext';
import { apiRequest, DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS } from '@/lib/api';
import type { SiteSettings } from '@/lib/types';

export default function AdminSettingsPage() {
  const { getIdToken, pushToast } = useAuth();
  const [form, setForm] = useState<SiteSettings>(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await getIdToken(false);
        const data = await apiRequest<SiteSettings>('/api/admin/settings', {}, token);
        if (active && data) {
          setForm({
            brandName: data.brandName || 'Kathgolapi Tours and Travels',
            logo: data.logo?.url ? { url: data.logo.url, publicId: data.logo.publicId || '' } : { url: '', publicId: '' },
            heroTitle: data.heroTitle || '',
            heroSubtitle: data.heroSubtitle || '',
            heroImage: data.heroImage?.url
              ? { url: data.heroImage.url, publicId: data.heroImage.publicId || '' }
              : { url: '', publicId: '' },
            contactEmail: data.contactEmail || '',
            contactPhone: data.contactPhone || '',
            contactAddress: data.contactAddress || DEFAULT_OFFICE_ADDRESS,
            officeHours: data.officeHours || '',
            whatsappNumber: data.whatsappNumber || '',
            facebookUrl: data.facebookUrl || '',
            instagramUrl: data.instagramUrl || '',
            youtubeUrl: data.youtubeUrl || '',
            aboutText: data.aboutText || '',
            termsText: data.termsText || '',
          });
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Could not load settings.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [getIdToken]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const token = await getIdToken(false);
      const payload = {
        brandName: form.brandName.trim(),
        logo: { url: form.logo.url || '', publicId: form.logo.publicId || '' },
        heroTitle: form.heroTitle.trim(),
        heroSubtitle: form.heroSubtitle.trim(),
        heroImage: { url: form.heroImage.url || '', publicId: form.heroImage.publicId || '' },
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),
        contactAddress: form.contactAddress.trim(),
        officeHours: form.officeHours.trim(),
        whatsappNumber: form.whatsappNumber.trim(),
        facebookUrl: form.facebookUrl.trim(),
        instagramUrl: form.instagramUrl.trim(),
        youtubeUrl: form.youtubeUrl.trim(),
        aboutText: form.aboutText,
        termsText: form.termsText,
      };
      await apiRequest('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }, token);
      pushToast('success', 'Site settings saved.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save settings.';
      setError(msg);
      pushToast('error', msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#12306B]" />
      </div>
    );
  }

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#12306B]">Site Settings</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Update your logo, homepage hero, office contact details, social links, and policy text.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Settings
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-[#DC2626] rounded-[12px] p-4 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-5">
        <h2 className="font-display text-base font-bold text-[#12306B]">Branding & Hero</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <ImageUploader
            label="Website Logo"
            folder="branding"
            value={form.logo}
            onChange={(logo) => setForm((p) => ({ ...p, logo }))}
          />
          <ImageUploader
            label="Homepage Hero Image"
            folder="branding"
            value={form.heroImage}
            onChange={(heroImage) => setForm((p) => ({ ...p, heroImage }))}
          />
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Brand Name *</label>
            <input
              required
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Hero Heading</label>
            <input
              value={form.heroTitle}
              onChange={(e) => setForm((p) => ({ ...p, heroTitle: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Hero Subtitle</label>
            <input
              value={form.heroSubtitle}
              onChange={(e) => setForm((p) => ({ ...p, heroSubtitle: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-5">
        <h2 className="font-display text-base font-bold text-[#12306B]">Contact & Social</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Office Address *</label>
            <input
              required
              value={form.contactAddress}
              onChange={(e) => setForm((p) => ({ ...p, contactAddress: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Contact Phone</label>
            <input
              value={form.contactPhone}
              onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">WhatsApp Number</label>
            <input
              value={form.whatsappNumber}
              onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Office Hours</label>
            <input
              value={form.officeHours}
              onChange={(e) => setForm((p) => ({ ...p, officeHours: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Facebook URL</label>
            <input
              value={form.facebookUrl}
              onChange={(e) => setForm((p) => ({ ...p, facebookUrl: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Instagram URL</label>
            <input
              value={form.instagramUrl}
              onChange={(e) => setForm((p) => ({ ...p, instagramUrl: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">YouTube URL</label>
            <input
              value={form.youtubeUrl}
              onChange={(e) => setForm((p) => ({ ...p, youtubeUrl: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-5">
        <h2 className="font-display text-base font-bold text-[#12306B]">About & Terms Pages</h2>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5">About Us Text</label>
          <textarea
            rows={5}
            value={form.aboutText}
            onChange={(e) => setForm((p) => ({ ...p, aboutText: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Terms & Conditions Text</label>
          <textarea
            rows={6}
            value={form.termsText}
            onChange={(e) => setForm((p) => ({ ...p, termsText: e.target.value }))}
            className={inputClass}
          />
        </div>
      </div>
    </form>
  );
}
