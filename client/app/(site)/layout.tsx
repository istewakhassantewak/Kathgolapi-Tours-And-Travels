import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { apiGet, EMPTY_SETTINGS } from '@/lib/api';
import type { SiteSettings } from '@/lib/types';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = (await apiGet<SiteSettings>('/api/public/settings', 120)) || EMPTY_SETTINGS;
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
