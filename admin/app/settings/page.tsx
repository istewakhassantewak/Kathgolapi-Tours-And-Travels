'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminRequest, DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS, normalizeImageAsset } from '@/lib/api';
import type { SiteSettings } from '@/lib/types';

export default function AdminSettingsPage() {
  const { requestWithReauth, pushToast } = useAdminAuth();
  const [form, setForm] = useState<SiteSettings>(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await adminRequest<SiteSettings>('/api/admin/settings');
        if (active && data) {
          setForm({
            brandName: data.brandName || 'Kathgolapi Tours and Travels',
            brandNameBn: data.brandNameBn || '',
            logo: normalizeImageAsset(data.logo),
            heroTitle: data.heroTitle || '',
            heroTitleBn: data.heroTitleBn || '',
            heroSubtitle: data.heroSubtitle || '',
            heroSubtitleBn: data.heroSubtitleBn || '',
            heroImage: normalizeImageAsset(data.heroImage),
            contactEmail: data.contactEmail || '',
            contactPhone: data.contactPhone || '',
            contactPhone2: data.contactPhone2 || '',
            contactAddress: data.contactAddress || DEFAULT_OFFICE_ADDRESS,
            contactAddressBn: data.contactAddressBn || '',
            officeHours: data.officeHours || '',
            officeHoursBn: data.officeHoursBn || '',
            whatsappNumber: data.whatsappNumber || '',
            whatsappNumber2: data.whatsappNumber2 || '',
            facebookUrl: data.facebookUrl || '',
            instagramUrl: data.instagramUrl || '',
            tiktokUrl: data.tiktokUrl || '',
            youtubeUrl: data.youtubeUrl || '',
            aboutText: data.aboutText || '',
            aboutTextBn: data.aboutTextBn || '',
            termsText: data.termsText || '',
            termsTextBn: data.termsTextBn || '',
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
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        brandName: form.brandName.trim(),
        brandNameBn: (form.brandNameBn || '').trim(),
        logo: normalizeImageAsset(form.logo),
        heroTitle: form.heroTitle.trim(),
        heroTitleBn: (form.heroTitleBn || '').trim(),
        heroSubtitle: form.heroSubtitle.trim(),
        heroSubtitleBn: (form.heroSubtitleBn || '').trim(),
        heroImage: normalizeImageAsset(form.heroImage),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),
        contactPhone2: (form.contactPhone2 || '').trim(),
        contactAddress: form.contactAddress.trim(),
        contactAddressBn: (form.contactAddressBn || '').trim(),
        officeHours: form.officeHours.trim(),
        officeHoursBn: (form.officeHoursBn || '').trim(),
        whatsappNumber: form.whatsappNumber.trim(),
        whatsappNumber2: (form.whatsappNumber2 || '').trim(),
        facebookUrl: form.facebookUrl.trim(),
        instagramUrl: form.instagramUrl.trim(),
        tiktokUrl: (form.tiktokUrl || '').trim(),
        youtubeUrl: form.youtubeUrl.trim(),
        aboutText: form.aboutText,
        aboutTextBn: form.aboutTextBn || '',
        termsText: form.termsText,
        termsTextBn: form.termsTextBn || '',
      };
      await requestWithReauth(() =>
        adminRequest('/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      );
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
    'w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#12306B]">Site Settings</h1>
          <p className="text-base sm:text-sm text-[#64748B] mt-0.5">
            Update your logo, homepage hero, office contact details, social links, and policy text.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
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

      <div className="bg-white rounded-[16px] p-4 sm:p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-5">
        <h2 className="font-display text-base font-bold text-[#12306B]">Branding & Hero</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <ImageUploader
            label="Website Logo"
            folder="branding"
            value={form.logo}
            helperText="Shown in the header and footer. Transparent PNG works best. Leave empty to use the built-in logo."
            onChange={(logo) => setForm((p) => ({ ...p, logo }))}
          />
          <ImageUploader
            label="Homepage Hero Image"
            folder="branding"
            value={form.heroImage}
            helperText="Wide landscape photo (recommended 1920×800 px or 16:9). Keep main subject centered or slightly right. JPG, PNG, or WebP up to 5 MB."
            onChange={(heroImage) => setForm((p) => ({ ...p, heroImage }))}
          />
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Brand Name *</label>
            <input
              required
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Brand Name (বাংলা)</label>
            <input
              maxLength={120}
              value={form.brandNameBn || ''}
              onChange={(e) => setForm((p) => ({ ...p, brandNameBn: e.target.value }))}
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
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Hero Heading (বাংলা)</label>
            <input
              maxLength={140}
              value={form.heroTitleBn || ''}
              onChange={(e) => setForm((p) => ({ ...p, heroTitleBn: e.target.value }))}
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
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Hero Subtitle (বাংলা)</label>
            <input
              maxLength={360}
              value={form.heroSubtitleBn || ''}
              onChange={(e) => setForm((p) => ({ ...p, heroSubtitleBn: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[16px] p-4 sm:p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-5">
        <h2 className="font-display text-base font-bold text-[#12306B]">Contact & Social</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Office Address *</label>
            <input
              required
              value={form.contactAddress}
              onChange={(e) => setForm((p) => ({ ...p, contactAddress: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Office Address (বাংলা)</label>
            <input
              maxLength={300}
              value={form.contactAddressBn || ''}
              onChange={(e) => setForm((p) => ({ ...p, contactAddressBn: e.target.value }))}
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
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Primary Phone</label>
            <input
              value={form.contactPhone}
              onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Second Phone (optional)</label>
            <input
              value={form.contactPhone2 || ''}
              onChange={(e) => setForm((p) => ({ ...p, contactPhone2: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Primary WhatsApp Number</label>
            <input
              value={form.whatsappNumber}
              onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Second WhatsApp Number (optional)</label>
            <input
              value={form.whatsappNumber2 || ''}
              onChange={(e) => setForm((p) => ({ ...p, whatsappNumber2: e.target.value }))}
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
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Office Hours (বাংলা)</label>
            <input
              maxLength={140}
              value={form.officeHoursBn || ''}
              onChange={(e) => setForm((p) => ({ ...p, officeHoursBn: e.target.value }))}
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
          <div>
            <label htmlFor="settings-tiktok" className="block text-xs font-semibold text-[#12306B] mb-1.5">TikTok URL</label>
            <input
              id="settings-tiktok"
              type="url"
              placeholder="https://www.tiktok.com/@..."
              value={form.tiktokUrl || ''}
              onChange={(e) => setForm((p) => ({ ...p, tiktokUrl: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="settings-youtube" className="block text-xs font-semibold text-[#12306B] mb-1.5">YouTube URL</label>
            <input
              id="settings-youtube"
              type="url"
              placeholder="https://www.youtube.com/@..."
              value={form.youtubeUrl}
              onChange={(e) => setForm((p) => ({ ...p, youtubeUrl: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[16px] p-4 sm:p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-5">
        <h2 className="font-display text-base font-bold text-[#12306B]">About & Terms Pages</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">About Us Text (বাংলা)</label>
            <textarea
              rows={5}
              maxLength={10000}
              value={form.aboutTextBn || ''}
              onChange={(e) => setForm((p) => ({ ...p, aboutTextBn: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Terms & Conditions Text</label>
            <textarea
              rows={6}
              value={form.termsText}
              onChange={(e) => setForm((p) => ({ ...p, termsText: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Terms & Conditions Text (বাংলা)</label>
            <textarea
              rows={6}
              maxLength={20000}
              value={form.termsTextBn || ''}
              onChange={(e) => setForm((p) => ({ ...p, termsTextBn: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>
      </div>
    </form>
  );
}
