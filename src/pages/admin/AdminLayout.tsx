import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Briefcase,
  ExternalLink,
  FileText,
  HelpCircle,
  Image,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Settings,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { SafeImage } from '../../components/Common';
import { useApp } from '../../context/AppContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/packages', label: 'Packages', icon: Briefcase, end: false },
  { to: '/admin/destinations', label: 'Destinations', icon: MapPin, end: false },
  { to: '/admin/categories', label: 'Categories', icon: Tags, end: false },
  { to: '/admin/operators', label: 'Operators', icon: Users, end: false },
  { to: '/admin/blogs', label: 'Blogs', icon: FileText, end: false },
  { to: '/admin/banners', label: 'Banners', icon: Image, end: false },
  { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle, end: false },
  { to: '/admin/leads', label: 'Leads / Enquiries', icon: Inbox, end: false },
  { to: '/admin/settings', label: 'Site Settings', icon: Settings, end: false },
];

export function AdminLayout() {
  const { catalog, user, signOutUser } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F5F8FC]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0C2250]/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Navy Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[#12306B] text-white flex flex-col shrink-0 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-[72px] px-5 flex items-center justify-between border-b border-white/10">
          <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
            <div className="bg-white rounded-[8px] px-2 py-1 shrink-0">
              <SafeImage
                src={catalog.settings.logoUrl}
                alt="Kathgolapi"
                className="h-9 w-auto object-contain"
              />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-200 truncate">
              Admin
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white/80 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#D81B60] text-white'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white rounded-[8px] hover:bg-white/10"
          >
            <ExternalLink className="w-4 h-4" />
            View Live Website
          </Link>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white rounded-[8px] hover:bg-white/10"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-[72px] bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-[8px] text-[#12306B] hover:bg-[#F5F8FC]"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-lg font-bold text-[#12306B] truncate">
              Kathgolapi Management Console
            </h1>
          </div>
          <p className="text-xs text-[#64748B] truncate hidden sm:block">
            {user?.email}
          </p>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
