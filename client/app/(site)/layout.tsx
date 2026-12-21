import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { apiGet, EMPTY_SETTINGS } from '@/lib/api';
import type { SiteSettings } from '@/lib/types';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = (await apiGet<SiteSettings>('/api/public/settings', 120)) || EMPTY_SETTINGS;
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header settings={settings} />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
