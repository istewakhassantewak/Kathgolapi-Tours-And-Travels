import { FloatingContactButtons } from '@/components/FloatingContactButtons';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { apiGet, EMPTY_SETTINGS } from '@/lib/api';
import type { NavigationPayload } from '@/lib/types';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const nav = (await apiGet<NavigationPayload>('/api/public/navigation', 60)) || {
    settings: EMPTY_SETTINGS,
    counts: { services: 0, visaServices: 0, operators: 0, blogs: 0 },
  };
  const settings = nav.settings || EMPTY_SETTINGS;
  const counts = nav.counts || { services: 0, visaServices: 0, operators: 0, blogs: 0 };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header settings={settings} counts={counts} />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
      <Footer settings={settings} counts={counts} />
      <FloatingContactButtons settings={settings} />
    </div>
  );
}
