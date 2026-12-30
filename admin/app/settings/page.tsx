'use client';

import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminRequest, DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS, normalizeImageAsset } from '@/lib/api';
import type { HeroSlide, SiteSettings } from '@/lib/types';

function createEmptySlide(): HeroSlide {
  return {
    image: { url: '', publicId: '', thumbUrl: '', storage: '', path: '' },
    title: '',
    titleBn: '',
    subtitle: '',
    subtitleBn: '',
    ctaLabel: '',
    ctaLabelBn: '',
    ctaHref: '',
  };
}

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
            heroSlides: Array.isArray(data.heroSlides)
              ? data.heroSlides.map((s) => ({
                  image: normalizeImageAsset(s?.image),
                  title: s?.title || '',
                  titleBn: s?.titleBn || '',
                  subtitle: s?.subtitle || '',
                  subtitleBn: s?.subtitleBn || '',
                  ctaLabel: s?.ctaLabel || '',
                  ctaLabelBn: s?.ctaLabelBn || '',
                  ctaHref: s?.ctaHref || '',
                }))
              : [],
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
        heroSlides: (form.heroSlides || [])
          .filter((s) => s.image?.url || s.title.trim() || (s.titleBn || '').trim())
          .slice(0, 8)
          .map((s) => ({
            image: normalizeImageAsset(s.image),
            title: s.title.trim(),
            titleBn: (s.titleBn || '').trim(),
            subtitle: s.subtitle.trim(),
            subtitleBn: (s.subtitleBn || '').trim(),
            ctaLabel: (s.ctaLabel || '').trim(),
            ctaLabelBn: (s.ctaLabelBn || '').trim(),
            ctaHref: (s.ctaHref || '').trim(),
          })),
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
            helperText="Stored for reference only. The built-in Kathgolapi logo is currently used in the header, footer, admin panel, and favicon."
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#12306B]">
              Hero Carousel Slides (Optional)
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Add up to 8 slides to turn the homepage hero into a rotating carousel with changing images and text. If empty, the single Hero Heading, Subtitle, and Image above are used.
            </p>
          </div>
          <button
            type="button"
            disabled={(form.heroSlides || []).length >= 8}
            onClick={() =>
              setForm((p) => ({
                ...p,
                heroSlides: [...(p.heroSlides || []), createEmptySlide()],
              }))
            }
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#E8F1FB] hover:bg-[#d7e7f9] disabled:opacity-50 text-[#12306B] text-xs font-semibold rounded-[10px] shrink-0"
          >
            <Plus className="w-4 h-4" /> Add Slide
          </button>
        </div>

        {(form.heroSlides || []).length === 0 ? (
          <div className="rounded-[12px] border border-dashed border-slate-200 bg-[#F5F8FC] px-4 py-6 text-center text-xs text-[#64748B]">
            No carousel slides yet. Click &ldquo;Add Slide&rdquo; to add multiple hero banners with their own text.
          </div>
        ) : (
          <div className="space-y-4">
            {(form.heroSlides || []).map((slide, idx) => (
              <div
                key={idx}
                className="rounded-[14px] border border-slate-200 bg-[#F5F8FC]/60 p-4 sm:p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#12306B] uppercase tracking-wider">
                    Slide {idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        setForm((p) => {
                          const next = [...(p.heroSlides || [])];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          return { ...p, heroSlides: next };
                        })
                      }
                      aria-label={`Move slide ${idx + 1} up`}
                      className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-[8px] border border-slate-200 bg-white text-[#12306B] disabled:opacity-40"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === (form.heroSlides || []).length - 1}
                      onClick={() =>
                        setForm((p) => {
                          const next = [...(p.heroSlides || [])];
                          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                          return { ...p, heroSlides: next };
                        })
                      }
                      aria-label={`Move slide ${idx + 1} down`}
                      className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-[8px] border border-slate-200 bg-white text-[#12306B] disabled:opacity-40"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          heroSlides: (p.heroSlides || []).filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label={`Remove slide ${idx + 1}`}
                      className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-[8px] border border-red-200 bg-white text-[#DC2626] hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <ImageUploader
                  label={`Slide ${idx + 1} Image`}
                  folder="branding"
                  value={normalizeImageAsset(slide.image)}
                  helperText="Wide landscape photo (recommended 1920×800 px or 16:9). JPG, PNG, or WebP up to 5 MB."
                  onChange={(image) =>
                    setForm((p) => ({
                      ...p,
                      heroSlides: (p.heroSlides || []).map((s, i) =>
                        i === idx ? { ...s, image } : s
                      ),
                    }))
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      Heading
                    </label>
                    <input
                      maxLength={140}
                      value={slide.title}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          heroSlides: (p.heroSlides || []).map((s, i) =>
                            i === idx ? { ...s, title: e.target.value } : s
                          ),
                        }))
                      }
                      placeholder="e.g., Explore the World With Us"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      Heading (বাংলা)
                    </label>
                    <input
                      maxLength={140}
                      value={slide.titleBn || ''}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          heroSlides: (p.heroSlides || []).map((s, i) =>
                            i === idx ? { ...s, titleBn: e.target.value } : s
                          ),
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      Subtitle
                    </label>
                    <input
                      maxLength={360}
                      value={slide.subtitle}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          heroSlides: (p.heroSlides || []).map((s, i) =>
                            i === idx ? { ...s, subtitle: e.target.value } : s
                          ),
                        }))
                      }
                      placeholder="Short supporting line for this slide"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      Subtitle (বাংলা)
                    </label>
                    <input
                      maxLength={360}
                      value={slide.subtitleBn || ''}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          heroSlides: (p.heroSlides || []).map((s, i) =>
                            i === idx ? { ...s, subtitleBn: e.target.value } : s
                          ),
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      Button Label (optional)
                    </label>
                    <input
                      maxLength={60}
                      value={slide.ctaLabel || ''}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          heroSlides: (p.heroSlides || []).map((s, i) =>
                            i === idx ? { ...s, ctaLabel: e.target.value } : s
                          ),
                        }))
                      }
                      placeholder="e.g., View Packages"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      Button Label (বাংলা — optional)
                    </label>
                    <input
                      maxLength={60}
                      value={slide.ctaLabelBn || ''}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          heroSlides: (p.heroSlides || []).map((s, i) =>
                            i === idx ? { ...s, ctaLabelBn: e.target.value } : s
                          ),
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      Button Link (optional)
                    </label>
                    <input
                      maxLength={240}
                      value={slide.ctaHref || ''}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          heroSlides: (p.heroSlides || []).map((s, i) =>
                            i === idx ? { ...s, ctaHref: e.target.value } : s
                          ),
                        }))
                      }
                      placeholder="e.g., /packages or /air-ticket or https://..."
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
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
