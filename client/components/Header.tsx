'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, User, X } from 'lucide-react';
import { BrandLogo } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import type { NavCounts, SiteSettings } from '@/lib/types';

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

  const desktopNavItems = [
    { label: 'Packages', href: '/packages' },
    { label: 'Air Ticket', href: '/air-ticket' },
    { label: 'Hotel Booking', href: '/hotel-booking' },
    { label: 'Services', href: '/services' },
    { label: 'Visa', href: '/visa' },
    { label: 'Destinations', href: '/destinations' },
    { label: 'Blog', href: '/blogs' },
  ];

  const mobileNavItems = [
    { label: 'Packages', href: '/packages' },
    { label: 'Air Ticket', href: '/air-ticket' },
    { label: 'Hotel Booking', href: '/hotel-booking' },
    { label: 'Services', href: '/services' },
    { label: 'Visa Processing', href: '/visa' },
    { label: 'Destinations', href: '/destinations' },
    { label: 'Themes', href: '/themes' },
    { label: 'Operators', href: '/operators' },
    { label: 'Blog', href: '/blogs' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-100">
      <div className="max-w-7xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 lg:px-6 xl:px-8 h-[72px] flex items-center justify-between gap-2.5 xl:gap-6">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center shrink-0 whitespace-nowrap min-h-[44px]"
          aria-label={settings.brandName || 'Kathgolapi Tours and Travels'}
        >
          <BrandLogo
            src={settings.logo?.url}
            alt={settings.brandName || 'Kathgolapi Tours and Travels'}
            width={160}
            height={56}
            className="h-11 sm:h-12 xl:h-14 w-auto max-w-[132px] sm:max-w-[152px] xl:max-w-[168px] object-contain"
            priority
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-3 xl:gap-5 min-w-0" aria-label="Main navigation">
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
        <div className="lg:hidden border-t border-slate-100 bg-white pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-4 shadow-lg max-h-[calc(100dvh-72px)] overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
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
          </nav>
        </div>
      )}
    </header>
  );
}
