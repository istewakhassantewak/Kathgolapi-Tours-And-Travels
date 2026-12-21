'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { useAuth } from '@/context/AuthContext';
import { apiRequest, DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS, normalizeImageAsset } from '@/lib/api';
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
            logo: normalizeImageAsset(data.logo),
            heroTitle: data.heroTitle || '',
            heroSubtitle: data.heroSubtitle || '',
            heroImage: normalizeImageAsset(data.heroImage),
            contactEmail: data.contactEmail || '',
            contactPhone: data.contactPhone || '',
            contactPhone2: data.contactPhone2 || '',
            contactAddress: data.contactAddress || DEFAULT_OFFICE_ADDRESS,
            officeHours: data.officeHours || '',
            whatsappNumber: data.whatsappNumber || '',
            whatsappNumber2: data.whatsappNumber2 || '',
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
        logo: normalizeImageAsset(form.logo),
        heroTitle: form.heroTitle.trim(),
        heroSubtitle: form.heroSubtitle.trim(),
        heroImage: normalizeImageAsset(form.heroImage),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),
        contactPhone2: (form.contactPhone2 || '').trim(),
        contactAddress: form.contactAddress.trim(),
        officeHours: form.officeHours.trim(),
        whatsappNumber: form.whatsappNumber.trim(),
        whatsappNumber2: (form.whatsappNumber2 || '').trim(),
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
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Brand Name *</label>
            <input
              required
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Official company name displayed across the website header, footer, and page titles.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Hero Heading</label>
            <input
              value={form.heroTitle}
              onChange={(e) => setForm((p) => ({ ...p, heroTitle: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Main headline visitors read first on the homepage.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Hero Subtitle</label>
            <input
              value={form.heroSubtitle}
              onChange={(e) => setForm((p) => ({ ...p, heroSubtitle: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Short sentence shown right below the homepage headline.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[16px] p-4 sm:p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-5">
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
            <p className="mt-1 text-[11px] text-[#64748B]">
              Full street address shown in the footer, Contact page, and About page.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Public email address where travelers can write to you.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Primary Phone</label>
            <input
              value={form.contactPhone}
              onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Main phone number visitors can call, e.g. +880 17XX-XXXXXX.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Second Phone (optional)</label>
            <input
              value={form.contactPhone2 || ''}
              onChange={(e) => setForm((p) => ({ ...p, contactPhone2: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Extra hotline shown in the footer, Contact page, and floating Call button.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Primary WhatsApp Number</label>
            <input
              value={form.whatsappNumber}
              onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Include country code with no spaces, e.g. 88017XXXXXXXX, for the WhatsApp chat button.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Second WhatsApp Number (optional)</label>
            <input
              value={form.whatsappNumber2 || ''}
              onChange={(e) => setForm((p) => ({ ...p, whatsappNumber2: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Optional second WhatsApp desk number with country code, e.g. 88018XXXXXXXX.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Office Hours</label>
            <input
              value={form.officeHours}
              onChange={(e) => setForm((p) => ({ ...p, officeHours: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Opening days and hours, e.g. Sat–Thu, 10:00 AM – 7:00 PM.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Facebook URL</label>
            <input
              value={form.facebookUrl}
              onChange={(e) => setForm((p) => ({ ...p, facebookUrl: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Full link starting with https://. Leave empty to hide the icon.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Instagram URL</label>
            <input
              value={form.instagramUrl}
              onChange={(e) => setForm((p) => ({ ...p, instagramUrl: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Full link starting with https://. Leave empty to hide the icon.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">YouTube URL</label>
            <input
              value={form.youtubeUrl}
              onChange={(e) => setForm((p) => ({ ...p, youtubeUrl: e.target.value }))}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Full link starting with https://. Leave empty to hide the icon.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[16px] p-4 sm:p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-5">
        <h2 className="font-display text-base font-bold text-[#12306B]">About & Terms Pages</h2>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5">About Us Text</label>
          <textarea
            rows={5}
            value={form.aboutText}
            onChange={(e) => setForm((p) => ({ ...p, aboutText: e.target.value }))}
            className={inputClass}
          />
          <p className="mt-1 text-[11px] text-[#64748B]">
            Your company story shown on the About page. Blank lines create separate paragraphs.
          </p>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Terms & Conditions Text</label>
          <textarea
            rows={6}
            value={form.termsText}
            onChange={(e) => setForm((p) => ({ ...p, termsText: e.target.value }))}
            className={inputClass}
          />
          <p className="mt-1 text-[11px] text-[#64748B]">
            Booking, payment, and cancellation rules shown on the Terms & Conditions page.
          </p>
        </div>
      </div>
    </form>
  );
}
