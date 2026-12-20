import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CategoryIcon, SafeImage } from './Common';

export function Header() {
  const { catalog, user, isAdmin } = useApp();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const navItems = [
    { label: 'Packages', to: '/packages', menu: 'packages' },
    { label: 'Destinations', to: '/destinations', menu: 'destinations' },
    { label: 'Themes', to: '/themes', menu: 'themes' },
    { label: 'Operators', to: '/operators', menu: null },
    { label: 'Blog', to: '/blogs', menu: null },
  ];

  const closeAll = () => {
    setMobileOpen(false);
    setActiveMenu(null);
  };

  return (
    <header
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-100"
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo */}
        <Link
          to="/"
          onClick={closeAll}
          className="flex items-center shrink-0 whitespace-nowrap"
          aria-label="Kathgolapi Tours and Travels Home"
        >
          <SafeImage
            src={catalog.settings.logoUrl}
            alt={catalog.settings.brandName}
            className="h-12 sm:h-14 w-auto object-contain mix-blend-multiply"
          />
        </Link>

        {/* Zone 2: Clean single-line navigation */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {navItems.map((item) => {
            const isActive =
              item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
            return (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setActiveMenu(item.menu)}
              >
                <Link
                  to={item.to}
                  onClick={closeAll}
                  className={`inline-flex items-center gap-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'text-[#12306B] border-[#D81B60]'
                      : 'text-[#12306B] border-transparent hover:border-[#D81B60]'
                  }`}
                >
                  {item.label}
                  {item.menu && <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />}
                </Link>
              </div>
            );
          })}
        </nav>

        {/* Zone 3: Account + primary action + mobile trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={isAdmin ? '/admin' : user ? '/account' : '/login'}
            onClick={closeAll}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#12306B] hover:text-[#D81B60] px-2.5 py-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <User className="w-4 h-4" />
            <span>{isAdmin ? 'Admin' : user ? 'Account' : 'Sign In'}</span>
          </Link>
          <Link
            to="/plan-trip"
            onClick={closeAll}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0"
          >
            Plan My Trip
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[10px] text-[#12306B] hover:bg-[#F5F8FC]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu Dropdown */}
      {activeMenu && (
        <div className="hidden lg:block absolute left-0 right-0 top-[72px] bg-white border-t border-slate-100 shadow-[0_14px_32px_rgba(18,48,107,0.12)]">
          <div className="max-w-7xl mx-auto px-8 py-6">
            {activeMenu === 'packages' && (
              <div className="grid grid-cols-3 gap-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D81B60] mb-3">
                    Domestic Escapes
                  </p>
                  <ul className="space-y-2">
                    {catalog.packages.filter((p) => p.scope === 'domestic').length === 0 ? (
                      <li className="text-xs text-[#64748B]">No domestic packages published yet.</li>
                    ) : (
                      catalog.packages
                        .filter((p) => p.scope === 'domestic')
                        .slice(0, 4)
                        .map((p) => (
                          <li key={p.id}>
                            <Link
                              to={`/packages/${p.slug}`}
                              onClick={closeAll}
                              className="text-sm text-[#0F172A] hover:text-[#D81B60] transition-colors block"
                            >
                              {p.title}
                            </Link>
                          </li>
                        ))
                    )}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D81B60] mb-3">
                    International Holidays
                  </p>
                  <ul className="space-y-2">
                    {catalog.packages.filter((p) => p.scope === 'international').length === 0 ? (
                      <li className="text-xs text-[#64748B]">No international packages published yet.</li>
                    ) : (
                      catalog.packages
                        .filter((p) => p.scope === 'international')
                        .slice(0, 4)
                        .map((p) => (
                          <li key={p.id}>
                            <Link
                              to={`/packages/${p.slug}`}
                              onClick={closeAll}
                              className="text-sm text-[#0F172A] hover:text-[#D81B60] transition-colors block"
                            >
                              {p.title}
                            </Link>
                          </li>
                        ))
                    )}
                  </ul>
                </div>
                <div className="bg-[#F5F8FC] rounded-[12px] p-5 flex flex-col justify-between">
                  <div>
                    <p className="font-display font-semibold text-[#12306B]">
                      Need a custom itinerary?
                    </p>
                    <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed">
                      Tell us your dates and preferred budget to receive a tailored proposal from our travel desk.
                    </p>
                  </div>
                  <Link
                    to="/packages"
                    onClick={closeAll}
                    className="mt-4 text-sm font-semibold text-[#2B6CB0] hover:text-[#D81B60] transition-colors"
                  >
                    Browse all packages →
                  </Link>
                </div>
              </div>
            )}

            {activeMenu === 'destinations' && (
              catalog.destinations.length === 0 ? (
                <p className="text-sm text-[#64748B]">No destinations published yet.</p>
              ) : (
                <div className="grid grid-cols-4 gap-4">
                  {catalog.destinations.slice(0, 8).map((dest) => (
                    <Link
                      key={dest.id}
                      to={`/destinations/${dest.slug}`}
                      onClick={closeAll}
                      className="flex items-center gap-3 p-2 rounded-[10px] hover:bg-[#F5F8FC] transition-colors"
                    >
                      <SafeImage
                        src={dest.image}
                        alt={dest.name}
                        className="w-12 h-12 rounded-[8px] object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#12306B] truncate">{dest.name}</p>
                        <p className="text-xs text-[#64748B] capitalize">{dest.scope}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )
            )}

            {activeMenu === 'themes' && (
              catalog.categories.length === 0 ? (
                <p className="text-sm text-[#64748B]">No travel themes published yet.</p>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {catalog.categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/themes/${cat.slug}`}
                      onClick={closeAll}
                      className="flex items-start gap-3 p-3 rounded-[10px] hover:bg-[#F5F8FC] transition-colors"
                    >
                      <div className="w-10 h-10 rounded-[10px] bg-[#E8F1FB] text-[#2B6CB0] flex items-center justify-center shrink-0">
                        <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#12306B]">{cat.name}</p>
                        <p className="text-xs text-[#64748B] line-clamp-2">{cat.description}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 shadow-lg">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={closeAll}
                className="px-3 py-2.5 rounded-[10px] text-sm font-medium text-[#12306B] hover:bg-[#F5F8FC]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/about"
              onClick={closeAll}
              className="px-3 py-2.5 rounded-[10px] text-sm font-medium text-[#12306B] hover:bg-[#F5F8FC]"
            >
              About
            </Link>
            <Link
              to="/contact"
              onClick={closeAll}
              className="px-3 py-2.5 rounded-[10px] text-sm font-medium text-[#12306B] hover:bg-[#F5F8FC]"
            >
              Contact
            </Link>
            <Link
              to={isAdmin ? '/admin' : user ? '/account' : '/login'}
              onClick={closeAll}
              className="px-3 py-2.5 rounded-[10px] text-sm font-semibold text-[#2B6CB0] hover:bg-[#F5F8FC]"
            >
              {isAdmin ? 'Admin Panel' : user ? 'My Account' : 'Sign In'}
            </Link>
            <Link
              to="/plan-trip"
              onClick={closeAll}
              className="mt-3 px-4 py-3 text-center bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
            >
              Plan My Trip
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
