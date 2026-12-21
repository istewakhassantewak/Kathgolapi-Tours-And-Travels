import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/ui';
import { DEFAULT_OFFICE_ADDRESS } from '@/lib/api';
import type { NavCounts, SiteSettings } from '@/lib/types';

export function Footer({ settings, counts }: { settings: SiteSettings; counts?: NavCounts }) {
  const year = new Date().getFullYear();
  const address = settings.contactAddress || DEFAULT_OFFICE_ADDRESS;

  return (
    <footer className="bg-[#0C2250] text-white mt-auto">
      <div className="max-w-7xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-[max(6.5rem,env(safe-area-inset-bottom))] sm:pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          <div>
            <Link href="/" className="inline-flex items-center bg-white rounded-[12px] px-4 py-2.5 shadow-sm">
              <BrandLogo
                src={settings.logo?.url}
                alt={settings.brandName || 'Kathgolapi Tours and Travels'}
                width={150}
                height={56}
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 text-base sm:text-sm text-slate-300 leading-relaxed max-w-xs">
              Plan your next domestic or international holiday with transparent quotes and trusted local coordination.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-3 sm:mb-4">Explore</h3>
            <ul className="space-y-1 sm:space-y-2.5 text-base sm:text-sm text-slate-300">
              <li><Link href="/packages" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Packages</Link></li>
              {(!counts || counts.services > 0) && (
                <li><Link href="/services" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Services</Link></li>
              )}
              {(!counts || counts.visaServices === undefined || counts.visaServices > 0) && (
                <li><Link href="/visa" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Visa Processing</Link></li>
              )}
              <li><Link href="/destinations" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Destinations</Link></li>
              <li><Link href="/themes" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Travel Themes</Link></li>
              {(!counts || counts.operators > 0) && (
                <li><Link href="/operators" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Tour Operators</Link></li>
              )}
              {(!counts || counts.blogs > 0) && (
                <li><Link href="/blogs" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Blog</Link></li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-3 sm:mb-4">Company</h3>
            <ul className="space-y-1 sm:space-y-2.5 text-base sm:text-sm text-slate-300">
              <li><Link href="/about" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">About Us</Link></li>
              <li><Link href="/plan-trip" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Plan My Trip</Link></li>
              <li><Link href="/contact" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Contact</Link></li>
              <li><Link href="/terms" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Terms & Conditions</Link></li>
              <li><Link href="/admin/login" className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#D81B60] transition-colors">Admin Login</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-3 sm:mb-4">Office</h3>
            <ul className="space-y-3 text-base sm:text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C8921F] mt-1 shrink-0" />
                <span>{address}</span>
              </li>
              {settings.contactPhone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#C8921F] shrink-0" />
                  <a href={`tel:${settings.contactPhone}`} className="hover:text-[#D81B60]">{settings.contactPhone}</a>
                </li>
              )}
              {settings.contactPhone2 && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#C8921F] shrink-0" />
                  <a href={`tel:${settings.contactPhone2}`} className="hover:text-[#D81B60]">{settings.contactPhone2}</a>
                </li>
              )}
              {settings.contactEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#C8921F] shrink-0" />
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-[#D81B60] break-all">
                    {settings.contactEmail}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 sm:mt-12 pt-6 border-t border-[#C8921F]/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-300 text-center sm:text-left">
          <p>© {year} {settings.brandName || 'Kathgolapi Tours and Travels'}. All rights reserved.</p>
          <p className="break-all sm:break-normal">www.kathgolapitoursandtravels.com</p>
        </div>
      </div>
    </footer>
  );
}
