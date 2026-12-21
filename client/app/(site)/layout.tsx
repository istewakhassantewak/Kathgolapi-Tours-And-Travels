import { FloatingContactButtons } from '@/components/FloatingContactButtons';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { EMPTY_SETTINGS } from '@/lib/api';
import { serverApiGet } from '@/lib/server-api';
import type { NavigationPayload } from '@/lib/types';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const nav = await serverApiGet<NavigationPayload>('/api/public/navigation', 60);
  if (!nav) {
    throw new Error('Navigation data could not be loaded.');
  }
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
