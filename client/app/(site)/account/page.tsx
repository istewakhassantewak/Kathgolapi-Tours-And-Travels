'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Heart,
  Loader2,
  LogOut,
  MailCheck,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { AccountSecurityPanel } from '@/components/AccountSecurityPanel';
import { CountrySelect } from '@/components/CountrySelect';
import { AccountListSkeleton } from '@/components/Skeletons';
import { EmptyState, SafeNextImage } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { apiRequest, formatNumber } from '@/lib/api';
import { DEFAULT_COUNTRY_CODE } from '@/lib/countries';
import { getLeadStatusLabel, pickLang, translateValidationMessage } from '@/lib/i18n';
import type { Lead, TourPackage } from '@/lib/types';

type AccountTab = 'overview' | 'security';

export default function AccountPage() {
  const router = useRouter();
  const { dict, lang } = useLanguage();
  const {
    authReady,
    user,
    profile,
    getIdToken,
    refreshProfile,
    resendVerification,
    logout,
    toggleSavedPackage,
    pushToast,
  } = useAuth();
  const dateLocale = lang === 'bn' ? 'bn-BD' : 'en-US';

  const [activeTab, setActiveTab] = useState<AccountTab>('overview');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY_CODE);
  const [savingProfile, setSavingProfile] = useState(false);

  const [savedPackages, setSavedPackages] = useState<TourPackage[]>([]);
  const [enquiries, setEnquiries] = useState<Lead[]>([]);
  const [matchedByEmail, setMatchedByEmail] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState('');
  const [sendingVerify, setSendingVerify] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'security') {
      setActiveTab('security');
    }
  }, []);

  useEffect(() => {
    if (authReady && !user) {
      setDisplayName('');
      setPhone('');
      setCity('');
      setCountryCode(DEFAULT_COUNTRY_CODE);
      setSavedPackages([]);
      setEnquiries([]);
      setMatchedByEmail(false);
      router.replace('/login');
    }
  }, [authReady, user, router]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setCity(profile.city || '');
      setCountryCode(profile.countryCode || DEFAULT_COUNTRY_CODE);
    } else {
      setDisplayName('');
      setPhone('');
      setCity('');
      setCountryCode(DEFAULT_COUNTRY_CODE);
    }
  }, [profile]);

  const loadAccountData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    setDataError('');
    try {
      const token = await getIdToken(false);
      const [savedRes, enqRes] = await Promise.all([
        apiRequest<{ items: TourPackage[]; slugs: string[] }>('/api/user/saved-packages', {}, token),
        apiRequest<{ items: Lead[]; matchedByEmail?: boolean }>('/api/user/enquiries', {}, token),
      ]);
      setSavedPackages(savedRes.items || []);
      setEnquiries(enqRes.items || []);
      setMatchedByEmail(Boolean(enqRes.matchedByEmail));
    } catch (err) {
      setDataError(err instanceof Error ? translateValidationMessage(lang, err.message) : dict.auth.accountLoadError);
    } finally {
      setLoadingData(false);
    }
  }, [user, getIdToken, lang, dict.auth.accountLoadError]);

  useEffect(() => {
    if (authReady && user) {
      void loadAccountData();
    }
  }, [authReady, user, loadAccountData]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      const token = await getIdToken(false);
      await apiRequest(
        '/api/user/me',
        {
          method: 'PATCH',
          body: JSON.stringify({
            displayName: displayName.trim(),
            phone: phone.trim(),
            city: city.trim(),
            countryCode,
          }),
        },
        token
      );
      await refreshProfile();
      pushToast('success', dict.auth.profileUpdated);
    } catch (err) {
      pushToast('error', err instanceof Error ? translateValidationMessage(lang, err.message) : dict.auth.profileUpdateFailed);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRemoveSaved = async (slug: string) => {
    await toggleSavedPackage(slug);
    setSavedPackages((prev) => prev.filter((pkg) => pkg.slug !== slug));
  };

  const handleResendVerification = async () => {
    setSendingVerify(true);
    try {
      await resendVerification();
      pushToast('success', dict.auth.verificationSent);
    } catch {
      pushToast('error', dict.auth.verifySendFailed);
    } finally {
      setSendingVerify(false);
    }
  };

  const handleRefreshVerification = async () => {
    try {
      const updated = await refreshProfile();
      if (updated?.emailVerified) {
        pushToast('success', dict.auth.emailVerifiedToast);
        void loadAccountData();
      } else {
        pushToast('info', dict.auth.verifyNotYetToast);
      }
    } catch {
      pushToast('error', dict.auth.refreshStatusFailed);
    }
  };

  const handleLogout = async () => {
    setSavedPackages([]);
    setEnquiries([]);
    setMatchedByEmail(false);
    setDisplayName('');
    setPhone('');
    setCity('');
    setCountryCode(DEFAULT_COUNTRY_CODE);
    await logout();
    router.replace('/');
  };

  if (!authReady || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F5F8FC]">
        <Loader2 className="w-7 h-7 animate-spin text-[#12306B]" />
      </div>
    );
  }

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  const statusStyle: Record<Lead['status'], string> = {
    new: 'bg-[#E8F1FB] text-[#12306B]',
    contacted: 'bg-[#FBF3E0] text-[#9A6E12]',
    closed: 'bg-green-50 text-[#16A34A]',
  };

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-10 md:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60]">
              {dict.auth.accountTitle}
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-[#12306B]">
              {dict.auth.welcomeUser}{profile?.displayName ? `, ${profile.displayName}` : ''}
            </h1>
            <p className="text-sm text-[#64748B] mt-1">{profile?.email || user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#12306B] rounded-[10px]"
            >
              <LogOut className="w-3.5 h-3.5" /> {dict.auth.signOut}
            </button>
          </div>
        </div>

        {/* Account Tabs */}
        <div className="inline-flex gap-1 bg-white p-1 rounded-[12px] shadow-[0_2px_10px_rgba(18,48,107,0.06)] border border-slate-200/70">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-[9px] transition-colors ${
              activeTab === 'overview'
                ? 'bg-[#12306B] text-white'
                : 'text-[#64748B] hover:text-[#12306B]'
            }`}
          >
            <User className="w-4 h-4" /> {dict.auth.tabProfileAndTrips}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-[9px] transition-colors ${
              activeTab === 'security'
                ? 'bg-[#12306B] text-white'
                : 'text-[#64748B] hover:text-[#12306B]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> {dict.auth.tabSecurity}
          </button>
        </div>

        {profile && !profile.emailVerified && (
          <div className="bg-[#FBF3E0] border border-[#C8921F]/40 rounded-[14px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#C8921F] shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-[#0F172A]">{dict.auth.verifyBannerTitle}</p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {dict.auth.verifyBannerDesc}{' '}
                  <Link href="/verify-email" className="font-semibold text-[#12306B] underline">
                    {dict.auth.openVerifyPage}
                  </Link>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={sendingVerify}
                onClick={() => void handleResendVerification()}
                className="min-h-[44px] px-3.5 py-2 bg-[#C8921F] hover:bg-[#B07E14] text-white text-xs font-semibold rounded-[8px] disabled:opacity-60"
              >
                {sendingVerify ? dict.auth.sendingShort : dict.auth.resendShort}
              </button>
              <button
                type="button"
                onClick={() => void handleRefreshVerification()}
                className="min-h-[44px] inline-flex items-center gap-1 px-3.5 py-2 bg-white border border-[#C8921F]/40 text-[#12306B] text-xs font-semibold rounded-[8px]"
              >
                <MailCheck className="w-3.5 h-3.5" /> {dict.auth.iVerifiedShort}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'security' ? (
          <AccountSecurityPanel />
        ) : (
          <>
            {dataError && (
              <div className="bg-red-50 border border-red-200 text-[#DC2626] rounded-[12px] p-4 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span>{dataError}</span>
                <button
                  type="button"
                  onClick={() => void loadAccountData()}
                  className="min-h-[38px] px-4 py-1.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-xs font-semibold rounded-[8px] shrink-0"
                >
                  {dict.common.tryAgain}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Profile */}
              <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
                <h2 className="font-display text-lg font-bold text-[#12306B] flex items-center gap-2 mb-4">
                  <User className="w-5 h-5 text-[#2B6CB0]" /> {dict.auth.profileDetailsTitle}
                </h2>
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label htmlFor="prof-email" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      {dict.nav.email}
                    </label>
                    <input
                      id="prof-email"
                      type="email"
                      value={profile?.email || user.email || ''}
                      disabled
                      className={`${inputClass} bg-slate-50 text-[#64748B]`}
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-name" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      {dict.form.fullName}
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={dict.form.fullNamePlaceholder}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-phone" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      {dict.form.phone}
                    </label>
                    <input
                      id="prof-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={dict.form.phonePlaceholder}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-city" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      {dict.form.city} *
                    </label>
                    <input
                      id="prof-city"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={dict.form.cityPlaceholder}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-country" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                      {dict.form.country} *
                    </label>
                    <CountrySelect
                      id="prof-country"
                      value={countryCode}
                      onChange={setCountryCode}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px]"
                  >
                    {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                    {dict.auth.saveChangesBtn}
                  </button>
                </form>
              </section>

              {/* Saved Packages & Enquiries */}
              <div className="lg:col-span-2 space-y-6">
                <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-lg font-bold text-[#12306B] flex items-center gap-2">
                      <Heart className="w-5 h-5 text-[#D81B60]" /> {dict.auth.tabSaved}
                    </h2>
                    <Link href="/packages" className="text-xs font-semibold text-[#2B6CB0] hover:text-[#D81B60]">
                      {dict.auth.browseAll}
                    </Link>
                  </div>

                  {loadingData ? (
                    <AccountListSkeleton rows={2} />
                  ) : dataError ? (
                    <p className="text-sm text-[#64748B] py-4">{dict.auth.savedLoadError}</p>
                  ) : savedPackages.length === 0 ? (
                    <EmptyState
                      title={dict.auth.noSaved}
                      description={dict.auth.noSavedDesc}
                      action={
                        <Link
                          href="/packages"
                          className="inline-block px-4 py-2 bg-[#12306B] text-white text-xs font-semibold rounded-[10px]"
                        >
                          {dict.auth.explorePackages}
                        </Link>
                      }
                    />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {savedPackages.map((pkg) => {
                        const pkgTitle = pickLang(lang, pkg.title, pkg.titleBn);
                        return (
                          <div
                            key={pkg._id}
                            className="border border-slate-200 rounded-[12px] overflow-hidden flex gap-3 p-2.5"
                          >
                            <Link href={`/packages/${pkg.slug}`} className="w-24 h-20 rounded-[8px] overflow-hidden shrink-0 bg-[#E8F1FB]">
                              <SafeNextImage src={pkg.coverImage?.thumbUrl || pkg.coverImage?.url} alt={pkgTitle} className="w-full h-full" sizes="96px" />
                            </Link>
                            <div className="min-w-0 flex-1 flex flex-col justify-between">
                              <Link href={`/packages/${pkg.slug}`} className="font-display text-sm font-semibold text-[#12306B] hover:text-[#D81B60] line-clamp-2">
                                {pkgTitle}
                              </Link>
                              <div className="flex items-center justify-between gap-2 mt-1">
                                <span className="text-xs font-medium text-[#64748B]">
                                  {dict.home.askForDetails}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void handleRemoveSaved(pkg.slug)}
                                  aria-label={`${dict.auth.removeLabel} ${pkgTitle}`}
                                  className="min-w-[44px] min-h-[44px] -mr-2.5 -my-2.5 inline-flex items-center justify-center rounded-[8px] text-slate-400 hover:text-[#DC2626]"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-lg font-bold text-[#12306B]">{dict.auth.tabEnquiries}</h2>
                    <Link href="/plan-trip" className="text-xs font-semibold text-[#D81B60] hover:text-[#B0124D]">
                      {dict.auth.newEnquiryLink}
                    </Link>
                  </div>

                  {!loadingData && !dataError && !matchedByEmail && profile && !profile.emailVerified && (
                    <div className="mb-4 rounded-[10px] bg-[#F5F8FC] border border-slate-200 px-3.5 py-2.5 text-xs text-[#64748B]">
                      {dict.auth.verifyEmailLinkNotice}{' '}
                      <Link href="/verify-email" className="font-semibold text-[#2B6CB0] hover:text-[#D81B60]">
                        {dict.auth.verifyNow}
                      </Link>
                    </div>
                  )}

                  {loadingData ? (
                    <AccountListSkeleton rows={3} />
                  ) : dataError ? (
                    <p className="text-sm text-[#64748B] py-4">{dict.auth.enquiriesLoadError}</p>
                  ) : enquiries.length === 0 ? (
                    <EmptyState
                      title={dict.auth.noEnquiries}
                      description={dict.auth.noEnquiriesDesc}
                      action={
                        <Link
                          href="/plan-trip"
                          className="inline-block px-4 py-2 bg-[#D81B60] hover:bg-[#B0124D] text-white text-xs font-semibold rounded-[10px]"
                        >
                          {dict.home.ctaButton}
                        </Link>
                      }
                    />
                  ) : (
                    <>
                      {/* Stacked cards on phones */}
                      <div className="md:hidden space-y-3">
                        {enquiries.map((lead) => (
                          <div key={lead._id} className="border border-slate-200 rounded-[12px] p-4 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-[#12306B] text-base leading-snug">
                                {lead.packageTitle || lead.serviceTitle || lead.destination || dict.auth.generalEnquiry}
                              </p>
                              <span className={`inline-block px-2.5 py-1 rounded-[8px] text-xs font-semibold shrink-0 ${statusStyle[lead.status]}`}>
                                {getLeadStatusLabel(lang, lead.status)}
                              </span>
                            </div>
                            <dl className="grid grid-cols-2 gap-2 text-xs text-[#64748B]">
                              <div>
                                <dt>{dict.auth.travelersLabel}</dt>
                                <dd className="font-semibold text-[#0F172A] tabular-nums">{formatNumber(lead.travelers)}</dd>
                              </div>
                              <div>
                                <dt>{dict.auth.sentLabel}</dt>
                                <dd className="font-medium text-[#0F172A]">
                                  {lead.createdAt
                                    ? new Date(lead.createdAt).toLocaleDateString(dateLocale, {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                      })
                                    : '—'}
                                </dd>
                              </div>
                              {lead.travelDate && (
                                <div className="col-span-2">
                                  <dt>{dict.auth.preferredDateLabel}</dt>
                                  <dd className="font-medium text-[#0F172A]">{lead.travelDate}</dd>
                                </div>
                              )}
                            </dl>
                          </div>
                        ))}
                      </div>

                      {/* Table on tablets and desktop */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead>
                            <tr className="border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                              <th className="py-2.5 pr-4">{dict.auth.tripPackageCol}</th>
                              <th className="py-2.5 pr-4">{dict.auth.travelersLabel}</th>
                              <th className="py-2.5 pr-4">{dict.auth.statusCol}</th>
                              <th className="py-2.5">{dict.auth.dateCol}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {enquiries.map((lead) => (
                              <tr key={lead._id}>
                                <td className="py-3 pr-4">
                                  <p className="font-medium text-[#12306B]">
                                    {lead.packageTitle || lead.serviceTitle || lead.destination || dict.auth.generalEnquiry}
                                  </p>
                                  {lead.travelDate && (
                                    <p className="text-xs text-[#64748B]">{dict.auth.travelPrefix} {lead.travelDate}</p>
                                  )}
                                </td>
                                <td className="py-3 pr-4 tabular-nums text-[#0F172A]">{formatNumber(lead.travelers)}</td>
                                <td className="py-3 pr-4">
                                  <span className={`inline-block px-2.5 py-1 rounded-[8px] text-xs font-semibold ${statusStyle[lead.status]}`}>
                                    {getLeadStatusLabel(lang, lead.status)}
                                  </span>
                                </td>
                                <td className="py-3 text-xs text-[#64748B] whitespace-nowrap">
                                  {lead.createdAt
                                    ? new Date(lead.createdAt).toLocaleDateString(dateLocale, {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                      })
                                    : '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
