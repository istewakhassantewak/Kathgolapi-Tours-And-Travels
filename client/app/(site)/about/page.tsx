import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { SectionTitle } from '@/components/ui';
import { DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS } from '@/lib/api';
import { getDictionary, pickLang } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { SiteSettings } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'About Us',
  description:
    'Learn about Kathgolapi Tours and Travels in Bashundhara R/A, Dhaka — offering air ticketing, student visa consultancy, tour packages, and Hajj & Umrah packages.',
  path: '/about',
});

export default async function AboutPage() {
  const [lang, settingsRes] = await Promise.all([
    getServerLang(),
    serverApiGet<SiteSettings>('/api/public/settings', 60),
  ]);
  const dict = getDictionary(lang);
  const settings = settingsRes || EMPTY_SETTINGS;
  const brandName = pickLang(lang, settings.brandName || 'Kathgolapi Tours and Travels', settings.brandNameBn);
  const aboutText = pickLang(lang, settings.aboutText, settings.aboutTextBn);
  const address = pickLang(lang, settings.contactAddress || DEFAULT_OFFICE_ADDRESS, settings.contactAddressBn);

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow={dict.about.eyebrow}
          title={brandName}
          subtitle={dict.about.pageSubtitle}
        />

        <div className="bg-white rounded-[16px] p-5 sm:p-6 md:p-10 shadow-[0_4px_20px_rgba(18,48,107,0.08)] space-y-6">
          {aboutText ? (
            <div className="text-base sm:text-[15px] text-[#0F172A] leading-relaxed whitespace-pre-line">
              {aboutText}
            </div>
          ) : (
            <p className="text-base sm:text-sm text-[#64748B] leading-relaxed">
              {dict.about.fallbackBody}
            </p>
          )}

          <div className="pt-6 border-t border-slate-100 flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#D81B60] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold text-[#12306B]">
                {dict.about.officeTitle}
              </h2>
              <p className="mt-1 text-base sm:text-sm text-[#64748B] leading-relaxed">{address}</p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/packages"
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px] transition-colors"
            >
              {dict.about.browsePackages}
            </Link>
            <Link
              href="/contact"
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 border border-[#12306B]/20 text-[#12306B] hover:border-[#D81B60] hover:text-[#D81B60] text-sm font-semibold rounded-[10px] transition-colors"
            >
              {dict.contact.pageTitle}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
