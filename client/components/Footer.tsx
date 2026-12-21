import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { assetUrl, DEFAULT_OFFICE_ADDRESS, isSafeUrl } from '@/lib/api';
import type { SiteSettings } from '@/lib/types';

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const logoSrc =
    settings.logo?.url && isSafeUrl(settings.logo.url)
      ? assetUrl(settings.logo.url)
      : '/logo-header.png';
  const address = settings.contactAddress || DEFAULT_OFFICE_ADDRESS;

  return (
    <footer className="bg-[#0C2250] text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link href="/" className="inline-flex items-center bg-white rounded-[12px] px-4 py-2.5 shadow-sm">
              <Image
                src={logoSrc}
                alt={settings.brandName || 'Kathgolapi Tours and Travels'}
                width={150}
                height={56}
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-xs">
              Plan your next domestic or international holiday with transparent quotes and trusted local coordination.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/packages" className="hover:text-[#D81B60] transition-colors">Packages</Link></li>
              <li><Link href="/destinations" className="hover:text-[#D81B60] transition-colors">Destinations</Link></li>
              <li><Link href="/themes" className="hover:text-[#D81B60] transition-colors">Travel Themes</Link></li>
              <li><Link href="/operators" className="hover:text-[#D81B60] transition-colors">Tour Operators</Link></li>
              <li><Link href="/blogs" className="hover:text-[#D81B60] transition-colors">Blog</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/about" className="hover:text-[#D81B60] transition-colors">About Us</Link></li>
              <li><Link href="/plan-trip" className="hover:text-[#D81B60] transition-colors">Plan My Trip</Link></li>
              <li><Link href="/contact" className="hover:text-[#D81B60] transition-colors">Contact</Link></li>
              <li><Link href="/terms" className="hover:text-[#D81B60] transition-colors">Terms & Conditions</Link></li>
              <li><Link href="/admin/login" className="hover:text-[#D81B60] transition-colors">Admin Login</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">Office</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C8921F] mt-0.5 shrink-0" />
                <span>{address}</span>
              </li>
              {settings.contactPhone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#C8921F] shrink-0" />
                  <span>{settings.contactPhone}</span>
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

        <div className="mt-12 pt-6 border-t border-[#C8921F]/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <p>© {year} {settings.brandName || 'Kathgolapi Tours and Travels'}. All rights reserved.</p>
          <p>www.kathgolapitoursandtravels.com</p>
        </div>
      </div>
    </footer>
  );
}
