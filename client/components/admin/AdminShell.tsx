'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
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
  Tags,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/packages', label: 'Packages', icon: Package },
  { href: '/admin/services', label: 'Services', icon: Briefcase },
  { href: '/admin/visa-services', label: 'Visa Processing', icon: FileCheck2 },
  { href: '/admin/popular-routes', label: 'Popular Routes', icon: Route },
  { href: '/admin/airlines', label: 'Airlines', icon: Plane },
  { href: '/admin/destinations', label: 'Destinations', icon: MapPin },
  { href: '/admin/themes', label: 'Themes', icon: Tags },
  { href: '/admin/operators', label: 'Operators', icon: Building2 },
  { href: '/admin/blogs', label: 'Blogs', icon: BookOpen },
  { href: '/admin/banners', label: 'Banners', icon: ImageIcon },
  { href: '/admin/monthly-guides', label: 'Monthly Guides', icon: CalendarDays },
  { href: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
  { href: '/admin/stats', label: 'Stats', icon: BarChart3 },
  { href: '/admin/leads', label: 'Enquiries', icon: Inbox },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/settings', label: 'Site Settings', icon: Settings },
  { href: '/admin/audit-logs', label: 'Audit Log', icon: History },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { authReady, user, profile, isAdmin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoginRoute = pathname === '/admin/login';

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
    if (!isLoginRoute && authReady && (!user || !isAdmin)) {
      router.replace('/admin/login');
    }
  }, [isLoginRoute, authReady, user, isAdmin, router]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (!authReady || !user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex flex-col items-center justify-center gap-3 text-[#12306B]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="text-sm font-medium">Checking admin access...</p>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0A1B42] via-[#12306B] to-[#1E5499] text-white shadow-[4px_0_24px_rgba(12,34,80,0.18)]">
      <div className="px-5 py-5 border-b border-white/15 flex items-center justify-between">
        <Link href="/admin" className="block">
          <p className="font-display text-base font-bold tracking-tight leading-tight">
            Kathgolapi
          </p>
          <p className="text-[11px] text-sky-200 uppercase tracking-[0.12em]">
            Admin Panel
          </p>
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
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === '/admin'
              ? pathname === '/admin'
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
        <Link
          href="/"
          className="min-h-[44px] flex items-center justify-between px-3 py-2 rounded-[10px] text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white"
        >
          <span>View Public Site</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => void logout().then(() => router.replace('/admin/login'))}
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
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0C2250]/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      {/* Main area */}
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
              {profile?.email || user.email}
            </span>
            <span className="px-2.5 py-1 rounded-[8px] bg-[#E8F1FB] text-[#12306B] text-[11px] font-semibold">
              Admin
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
