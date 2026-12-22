'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, User, X } from 'lucide-react';
import { BrandLogo } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { isSafeUrl } from '@/lib/api';
import type { NavCounts, SiteSettings } from '@/lib/types';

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

export function Header({ settings }: { settings: SiteSettings; counts?: NavCounts }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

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
    { label: 'Packages', href: '/packages' },
    { label: 'Air Ticket', href: '/air-ticket' },
    { label: 'Hotel Booking', href: '/hotel-booking' },
    { label: 'Services', href: '/services' },
    { label: 'Visa', href: '/visa' },
    { label: 'Blog', href: '/blogs' },
  ];

  const mobileNavItems = [
    { label: 'Packages', href: '/packages' },
    { label: 'Air Ticket', href: '/air-ticket' },
    { label: 'Hotel Booking', href: '/hotel-booking' },
    { label: 'Services', href: '/services' },
    { label: 'Visa Processing', href: '/visa' },
    { label: 'Blog', href: '/blogs' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-100">
      {socialLinks.length > 0 && (
        <div className="hidden sm:block bg-[#0C2250] text-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 h-8 flex items-center justify-end gap-1.5">
            {socialLinks.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                title={item.label}
                className="inline-flex items-center justify-center w-7 h-7 rounded-md text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
              >
                <SocialIcon name={item.name} className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 lg:px-8 h-[68px] lg:h-[84px] flex items-center justify-between gap-3 xl:gap-6">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center shrink-0 whitespace-nowrap min-h-[48px]"
          aria-label={settings.brandName || 'Kathgolapi Tours and Travels'}
        >
          <BrandLogo
            src={settings.logo?.url}
            alt={settings.brandName || 'Kathgolapi Tours and Travels'}
            width={220}
            height={64}
            className="h-12 lg:h-16 w-auto max-w-[180px] sm:max-w-[200px] lg:max-w-[228px] object-contain"
            priority
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-4 xl:gap-6 min-w-0" aria-label="Main navigation">
          {desktopNavItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-[44px] inline-flex items-center text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? 'text-[#12306B] border-[#D81B60]'
                    : 'text-[#12306B] border-transparent hover:border-[#D81B60]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5 xl:gap-3 shrink-0">
          <Link
            href={user ? '/account' : '/login'}
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[#12306B] hover:text-[#D81B60] px-2 xl:px-2.5 whitespace-nowrap"
          >
            <User className="w-4 h-4 shrink-0" />
            <span>{user ? 'Account' : 'Sign In'}</span>
          </Link>
          <Link
            href="/plan-trip"
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-3.5 xl:px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
          >
            Plan My Trip
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-[10px] text-[#12306B] hover:bg-[#F5F8FC]"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-4 shadow-lg max-h-[calc(100dvh-68px)] overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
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
              About
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-3 py-2.5 rounded-[10px] text-base font-medium text-[#12306B] hover:bg-[#F5F8FC]"
            >
              Contact
            </Link>
            <Link
              href={user ? '/account' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-3 py-2.5 rounded-[10px] text-base font-medium text-[#2B6CB0] hover:bg-[#F5F8FC]"
            >
              {user ? 'My Account' : 'Sign In'}
            </Link>
            <Link
              href="/plan-trip"
              onClick={() => setMobileOpen(false)}
              className="mt-2 min-h-[48px] flex items-center justify-center px-4 py-3 text-center bg-[#D81B60] hover:bg-[#B0124D] text-white text-base font-semibold rounded-[10px]"
            >
              Plan My Trip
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
                    className="inline-flex items-center justify-center w-11 h-11 rounded-[10px] bg-[#F5F8FC] text-[#12306B] hover:bg-[#E8F1FB] hover:text-[#D81B60] transition-colors"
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
  );
}
