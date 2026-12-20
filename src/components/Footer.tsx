import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from './Common';

export function Footer() {
  const { catalog } = useApp();
  const s = catalog.settings;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0C2250] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="inline-flex items-center bg-white rounded-[12px] px-4 py-2.5 shadow-sm">
              <SafeImage
                src={s.logoUrl}
                alt={s.brandName}
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-xs">
              Curated domestic and international holiday packages built with transparent pricing and verified local tour operators.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/packages" className="hover:text-[#D81B60] transition-colors">Tour Packages</Link></li>
              <li><Link to="/destinations" className="hover:text-[#D81B60] transition-colors">Destinations</Link></li>
              <li><Link to="/themes" className="hover:text-[#D81B60] transition-colors">Travel Themes</Link></li>
              <li><Link to="/operators" className="hover:text-[#D81B60] transition-colors">Tour Operators</Link></li>
              <li><Link to="/blogs" className="hover:text-[#D81B60] transition-colors">Travel Journal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/about" className="hover:text-[#D81B60] transition-colors">About Us</Link></li>
              <li><Link to="/plan-trip" className="hover:text-[#D81B60] transition-colors">Plan My Trip</Link></li>
              <li><Link to="/contact" className="hover:text-[#D81B60] transition-colors">Contact</Link></li>
              <li><Link to="/terms" className="hover:text-[#D81B60] transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/admin/login" className="hover:text-[#D81B60] transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">Get in Touch</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C8921F] mt-0.5 shrink-0" />
                <span>{s.contactAddress}</span>
              </li>
              {s.contactPhone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#C8921F] shrink-0" />
                  <span>{s.contactPhone}</span>
                </li>
              )}
              {s.contactEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#C8921F] shrink-0" />
                  <a href={`mailto:${s.contactEmail}`} className="hover:text-[#D81B60] transition-colors break-all">
                    {s.contactEmail}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#C8921F]/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <p>© {year} {s.brandName}. All rights reserved.</p>
          <p>www.kathgolapitoursandtravels.com</p>
        </div>
      </div>
    </footer>
  );
}
