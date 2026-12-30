'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  CalendarDays,
  ExternalLink,
  FileCheck2,
  HelpCircle,
  History,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  Menu,
  Package,
  Plane,
  Route,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { PUBLIC_SITE_URL } from '@/lib/api';

const PUBLIC_ADMIN_PATHS = new Set(['/login', '/forgot-password', '/accept-invite']);

const BASE_NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/packages', label: 'Packages', icon: Package },
  { href: '/services', label: 'Services', icon: Briefcase },
  { href: '/visa-services', label: 'Visa Processing', icon: FileCheck2 },
  { href: '/popular-routes', label: 'Popular Routes', icon: Route },
  { href: '/airlines', label: 'Airlines', icon: Plane },
  { href: '/destinations', label: 'Destinations', icon: MapPin },
  { href: '/blogs', label: 'Blogs', icon: BookOpen },
  { href: '/banners', label: 'Banners', icon: ImageIcon },
  { href: '/monthly-guides', label: 'Monthly Guides', icon: CalendarDays },
  { href: '/faqs', label: 'FAQs', icon: HelpCircle },
  { href: '/stats', label: 'Stats', icon: BarChart3 },
  { href: '/leads', label: 'Enquiries', icon: Inbox },
  { href: '/users', label: 'Users', icon: Users },
  { href: '/settings', label: 'Site Settings', icon: Settings },
  { href: '/audit-logs', label: 'Audit Log', icon: History },
  { href: '/security', label: 'Security', icon: ShieldCheck },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { authReady, user, isOwner, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isPublicRoute = PUBLIC_ADMIN_PATHS.has(pathname);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  useEffect(() => {
    if (!isPublicRoute && authReady && !user) {
      router.replace('/login');
    }
  }, [isPublicRoute, authReady, user, router]);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  // Lock every page: never render children or trigger data loads without a valid session.
  if (!authReady || !user) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex flex-col items-center justify-center gap-3 text-[#12306B]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="text-sm font-medium">Checking sign-in...</p>
      </div>
    );
  }

  const settingsIdx = BASE_NAV_ITEMS.findIndex((i) => i.href === '/settings');
  const navItems = isOwner
    ? [
        ...BASE_NAV_ITEMS.slice(0, settingsIdx),
        { href: '/team', label: 'Team', icon: UserPlus },
        ...BASE_NAV_ITEMS.slice(settingsIdx),
      ]
    : BASE_NAV_ITEMS;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0A1B42] via-[#12306B] to-[#1E5499] text-white shadow-[4px_0_24px_rgba(12,34,80,0.18)]">
      <div className="px-5 py-5 border-b border-white/15 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center justify-center bg-white rounded-[10px] px-1.5 py-1 shadow-sm shrink-0">
            <img
              src="/logo-header.png"
              alt="Kathgolapi Tours and Travels"
              width={48}
              height={40}
              className="h-9 w-auto object-contain"
            />
          </span>
          <div className="min-w-0">
            <p className="font-display text-base font-bold tracking-tight leading-tight truncate">
              Kathgolapi
            </p>
            <p className="text-[11px] text-sky-200 uppercase tracking-[0.12em]">
              Admin Panel
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center rounded-[10px] text-white/80 hover:text-white hover:bg-white/10"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Admin navigation">
        {navItems.map((item) => {
          const active =
            item.href === '/'
              ? pathname === '/'
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-all ${
                active
                  ? 'bg-gradient-to-r from-[#D81B60] to-[#B0124D] text-white shadow-[0_6px_16px_rgba(216,27,96,0.35)]'
                  : 'text-sky-50/90 hover:bg-white/12 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-white/10 space-y-1">
        <a
          href={PUBLIC_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] flex items-center justify-between px-3 py-2 rounded-[10px] text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white"
        >
          <span>View Public Site</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
        <button
          type="button"
          onClick={() => void logout().then(() => router.replace('/login'))}
          className="w-full min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-[10px] text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex overflow-x-clip">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0C2250]/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden min-w-[44px] min-h-[44px] -ml-2 inline-flex items-center justify-center text-[#12306B] hover:bg-slate-100 rounded-[8px]"
              aria-label="Open menu"
              aria-expanded={sidebarOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="font-display text-sm sm:text-base font-bold text-[#12306B] truncate">
              Kathgolapi Tours and Travels
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-[#64748B] truncate max-w-[220px]">
              {user.email}
            </span>
            <span
              className={`px-2.5 py-1 rounded-[8px] text-[11px] font-semibold capitalize ${
                isOwner
                  ? 'bg-[#FBF3E0] text-[#9A6E12]'
                  : 'bg-[#E8F1FB] text-[#12306B]'
              }`}
            >
              {user.role}
            </span>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 lg:p-8 max-w-7xl w-full mx-auto focus:outline-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
