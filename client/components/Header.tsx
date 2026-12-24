'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, User, X } from 'lucide-react';
import { BrandLogo } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { isSafeUrl } from '@/lib/api';
import { pickLang } from '@/lib/i18n';
import type { SiteSettings } from '@/lib/types';

function SocialIcon({ name, className = 'w-4 h-4' }: { name: 'facebook' | 'instagram' | 'tiktok' | 'youtube'; className?: string }) {
  switch (name) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22h3.4z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.5 8.2a5.7 5.7 0 0 1-3.3-1.1v6.2a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.1a2.8 2.8 0 1 0 1.9 2.6V2h3a5.7 5.7 0 0 0 3.3 3.2v3z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9A28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
        </svg>
      );
  }
}

function LanguageSwitch() {
  const { lang, dict, setLang } = useLanguage();
  const baseBtn = 'px-2 py-0.5 text-[11px] font-semibold rounded-[5px] transition-colors whitespace-nowrap min-h-[22px] leading-none inline-flex items-center justify-center';

  return (
    <div
      role="group"
      aria-label={dict.lang.switchLabel}
      className="inline-flex items-center gap-0.5 rounded-[7px] border border-[#F48FB1]/70 bg-[#FCE4EC] p-0.5 shrink-0 shadow-sm"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`${baseBtn} ${
          lang === 'en' ? 'bg-white text-[#C2185B] shadow-sm' : 'text-[#C2185B] hover:bg-[#F8BBD0]'
        }`}
      >
        {dict.lang.en}
      </button>
      <span className="text-[#EC407A]/60 text-[10px] leading-none select-none" aria-hidden="true">|</span>
      <button
        type="button"
        onClick={() => setLang('bn')}
        aria-pressed={lang === 'bn'}
        className={`${baseBtn} ${
          lang === 'bn' ? 'bg-white text-[#C2185B] shadow-sm' : 'text-[#C2185B] hover:bg-[#F8BBD0]'
        }`}
      >
        {dict.lang.bn}
      </button>
    </div>
  );
}

const SIGNED_IN_FLAG_KEY = 'kt_signed_in';

function setSignedInFlag(isSignedIn: boolean) {
  try {
    if (isSignedIn) {
      window.localStorage.setItem(SIGNED_IN_FLAG_KEY, '1');
      document.documentElement.setAttribute('data-kt-signed-in', '1');
    } else {
      window.localStorage.removeItem(SIGNED_IN_FLAG_KEY);
      document.documentElement.removeAttribute('data-kt-signed-in');
    }
  } catch {
    // Ignore storage access errors (private browsing, blocked storage, etc.)
  }
}

export function Header({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { user, authReady } = useAuth();
  const checking = !authReady && !user;
  const authSlotState = checking ? 'checking' : user ? 'in' : 'out';
  const { lang, dict } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setSignedInFlag(true);
    } else if (authReady) {
      setSignedInFlag(false);
    }
  }, [user, authReady]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const brandLabel = pickLang(lang, settings.brandName || 'Kathgolapi Tours and Travels', settings.brandNameBn);

  const socialLinks = (
    [
      { name: 'facebook' as const, label: 'Facebook', url: settings.facebookUrl },
      { name: 'instagram' as const, label: 'Instagram', url: settings.instagramUrl },
      { name: 'tiktok' as const, label: 'TikTok', url: settings.tiktokUrl },
      { name: 'youtube' as const, label: 'YouTube', url: settings.youtubeUrl },
    ] as const
  )
    .map((item) => ({ ...item, url: (item.url || '').trim() }))
    .filter((item) => item.url && isSafeUrl(item.url) && /^https?:\/\//i.test(item.url));

  const desktopNavItems = [
    { label: dict.nav.packages, href: '/packages' },
    { label: dict.enums.serviceType['air-ticket'], href: '/air-ticket' },
    { label: dict.enums.serviceType.hotel, href: '/hotel-booking' },
    { label: dict.nav.services, href: '/services' },
    { label: dict.home.searchTabs.visa, href: '/visa' },
    { label: dict.nav.blog, href: '/blogs' },
  ];

  const mobileNavItems = [
    { label: dict.nav.packages, href: '/packages' },
    { label: dict.enums.serviceType['air-ticket'], href: '/air-ticket' },
    { label: dict.enums.serviceType.hotel, href: '/hotel-booking' },
    { label: dict.nav.services, href: '/services' },
    { label: dict.nav.visa, href: '/visa' },
    { label: dict.nav.blog, href: '/blogs' },
  ];

  return (
    <>
      <div className="bg-[#E8F1FB] text-[#12306B] border-b border-[#D2E3F6]">
        <div className="max-w-7xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 lg:px-8 min-h-[34px] py-1 flex items-center justify-end gap-2">
          {socialLinks.length > 0 && (
            <div className="flex items-center gap-1.5">
              {socialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className="inline-flex items-center justify-center w-6 h-6 sm:w-[26px] sm:h-[26px] rounded-full bg-[#FCE4EC] border border-[#F48FB1]/70 hover:bg-[#F8BBD0] text-[#D81B60] shadow-sm transition-colors"
                >
                  <SocialIcon name={item.name} className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          )}
          <LanguageSwitch />
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-white text-[#12306B] border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 lg:px-8 h-[54px] sm:h-[58px] lg:h-[62px] flex items-center justify-between gap-3 xl:gap-6">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center shrink-0 whitespace-nowrap -ml-2 sm:-ml-2.5 lg:-ml-3"
            aria-label={brandLabel}
          >
            <BrandLogo
              src={settings.logo?.url}
              alt={brandLabel}
              width={138}
              height={92}
              className="h-[52px] sm:h-[56px] lg:h-[60px] w-auto object-contain mix-blend-multiply scale-[1.06] sm:scale-[1.08] lg:scale-[1.08] translate-y-[1px]"
              priority
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-4 xl:gap-6 min-w-0" aria-label={dict.nav.primaryAria}>
            {desktopNavItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`min-h-[38px] inline-flex items-center text-[13px] xl:text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'text-[#D81B60] border-[#D81B60]'
                      : 'text-[#12306B] hover:text-[#D81B60] border-transparent hover:border-[#D81B60]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div
              data-state={authSlotState}
              className="kt-auth-slot hidden sm:inline-grid items-center justify-items-start shrink-0"
            >
              <span
                aria-hidden="true"
                className="col-start-1 row-start-1 inline-flex items-center gap-1.5 min-h-[38px] text-sm font-semibold px-2 whitespace-nowrap select-none pointer-events-none invisible"
              >
                <User className="w-4 h-4 shrink-0" />
                <span>{dict.nav.signIn}</span>
              </span>
              <span
                aria-hidden="true"
                className="col-start-1 row-start-1 inline-flex items-center gap-1.5 min-h-[38px] text-sm font-semibold px-2 whitespace-nowrap select-none pointer-events-none invisible"
              >
                <User className="w-4 h-4 shrink-0" />
                <span>{dict.nav.account}</span>
              </span>
              {checking ? (
                <>
                  <Link
                    href="/account"
                    className="kt-auth-in col-start-1 row-start-1 w-full inline-flex items-center gap-1.5 min-h-[38px] text-sm font-semibold text-[#12306B] hover:text-[#D81B60] px-2 whitespace-nowrap transition-colors group"
                  >
                    <User className="w-4 h-4 shrink-0 text-[#2B6CB0] group-hover:text-[#D81B60] transition-colors" />
                    <span>{dict.nav.account}</span>
                  </Link>
                  <span
                    aria-hidden="true"
                    className="kt-auth-empty col-start-1 row-start-1 inline-flex items-center min-h-[38px] px-2 select-none pointer-events-none"
                  />
                </>
              ) : (
                <Link
                  href={user ? '/account' : '/login'}
                  className="col-start-1 row-start-1 w-full inline-flex items-center gap-1.5 min-h-[38px] text-sm font-semibold text-[#12306B] hover:text-[#D81B60] px-2 whitespace-nowrap transition-colors group"
                >
                  <User className="w-4 h-4 shrink-0 text-[#2B6CB0] group-hover:text-[#D81B60] transition-colors" />
                  <span>{user ? dict.nav.account : dict.nav.signIn}</span>
                </Link>
              )}
            </div>
            <Link
              href="/plan-trip"
              className="btn-shine hidden sm:inline-flex items-center justify-center min-h-[38px] px-3.5 xl:px-4 py-1.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[9px] transition-colors whitespace-nowrap"
            >
              {dict.nav.planTrip}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[9px] text-[#12306B] hover:bg-[#F5F8FC] transition-colors"
              aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-4 shadow-lg max-h-[75dvh] overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
          <nav className="flex flex-col gap-1" aria-label={dict.nav.mobileAria}>
            {mobileNavItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`min-h-[44px] flex items-center px-3 py-2.5 rounded-[10px] text-base font-medium ${
                    active ? 'bg-[#E8F1FB] text-[#12306B]' : 'text-[#12306B] hover:bg-[#F5F8FC]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-3 py-2.5 rounded-[10px] text-base font-medium text-[#12306B] hover:bg-[#F5F8FC]"
            >
              {dict.nav.about}
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-3 py-2.5 rounded-[10px] text-base font-medium text-[#12306B] hover:bg-[#F5F8FC]"
            >
              {dict.nav.contact}
            </Link>
            <div
              data-state={authSlotState}
              className="kt-auth-slot grid items-center justify-items-start w-full"
            >
              <span
                aria-hidden="true"
                className="col-start-1 row-start-1 min-h-[44px] flex items-center px-3 py-2.5 text-base font-medium whitespace-nowrap select-none pointer-events-none invisible"
              >
                {dict.nav.signIn}
              </span>
              <span
                aria-hidden="true"
                className="col-start-1 row-start-1 min-h-[44px] flex items-center px-3 py-2.5 text-base font-medium whitespace-nowrap select-none pointer-events-none invisible"
              >
                {dict.nav.account}
              </span>
              {checking ? (
                <>
                  <Link
                    href="/account"
                    onClick={() => setMobileOpen(false)}
                    className="kt-auth-in col-start-1 row-start-1 w-full min-h-[44px] inline-flex items-center px-3 py-2.5 rounded-[10px] text-base font-medium text-[#2B6CB0] hover:bg-[#F5F8FC] whitespace-nowrap"
                  >
                    {dict.nav.account}
                  </Link>
                  <span
                    aria-hidden="true"
                    className="kt-auth-empty col-start-1 row-start-1 w-full min-h-[44px] inline-flex items-center px-3 py-2.5 select-none pointer-events-none"
                  />
                </>
              ) : (
                <Link
                  href={user ? '/account' : '/login'}
                  onClick={() => setMobileOpen(false)}
                  className="col-start-1 row-start-1 w-full min-h-[44px] flex items-center px-3 py-2.5 rounded-[10px] text-base font-medium text-[#2B6CB0] hover:bg-[#F5F8FC] whitespace-nowrap"
                >
                  {user ? dict.nav.account : dict.nav.signIn}
                </Link>
              )}
            </div>
            <Link
              href="/plan-trip"
              onClick={() => setMobileOpen(false)}
              className="mt-2 min-h-[48px] flex items-center justify-center px-4 py-3 text-center bg-[#D81B60] hover:bg-[#B0124D] text-white text-base font-semibold rounded-[10px]"
            >
              {dict.nav.planTrip}
            </Link>
            {socialLinks.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-center gap-3">
                {socialLinks.map((item) => (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#D81B60] text-white hover:bg-[#B0124D] shadow-sm transition-colors"
                  >
                    <SocialIcon name={item.name} className="w-5 h-5" />
                  </a>
                ))}
              </div>
            )}
          </nav>
        </div>
      )}
      </header>
    </>
  );
}
