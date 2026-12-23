import type { Metadata } from 'next';
import { SectionTitle } from '@/components/ui';
import { DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS } from '@/lib/api';
import { getDictionary, pickLang } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { SiteSettings } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms & Conditions',
  description:
    'Booking and service terms and conditions for Kathgolapi Tours and Travels in Dhaka, Bangladesh.',
  path: '/terms',
});

export default async function TermsPage() {
  const [lang, settingsRes] = await Promise.all([
    getServerLang(),
    serverApiGet<SiteSettings>('/api/public/settings', 60),
  ]);
  const dict = getDictionary(lang);
  const settings = settingsRes || EMPTY_SETTINGS;
  const brandName = pickLang(lang, settings.brandName || 'Kathgolapi Tours and Travels', settings.brandNameBn);
  const termsText = pickLang(lang, settings.termsText, settings.termsTextBn);
  const address = pickLang(lang, settings.contactAddress || DEFAULT_OFFICE_ADDRESS, settings.contactAddressBn);

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow={dict.terms.eyebrow}
          title={dict.terms.pageTitle}
          subtitle={dict.terms.pageSubtitle}
        />

        <div className="bg-white rounded-[16px] p-5 sm:p-6 md:p-10 shadow-[0_4px_20px_rgba(18,48,107,0.08)] space-y-6">
          {termsText ? (
            <div className="text-base sm:text-[15px] text-[#0F172A] leading-relaxed whitespace-pre-line">
              {termsText}
            </div>
          ) : (
            <p className="text-base sm:text-sm text-[#64748B] leading-relaxed">
              {dict.terms.emptyBody}
            </p>
          )}

          <div className="pt-6 border-t border-slate-100 text-xs text-[#64748B]">
            {brandName} · {address}
          </div>
        </div>
      </div>
    </div>
  );
}
