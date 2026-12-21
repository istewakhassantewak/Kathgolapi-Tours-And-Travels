import { HomeClient } from '@/components/HomeClient';
import { apiGet, EMPTY_SETTINGS } from '@/lib/api';
import type { HomePayload } from '@/lib/types';

export const revalidate = 60;

export default async function HomePage() {
  const data = (await apiGet<HomePayload>('/api/public/home', 60)) || {
    settings: EMPTY_SETTINGS,
    stats: [],
    services: [],
    visaServices: [],
    airTicketServiceSlug: '',
    domesticPackages: [],
    internationalPackages: [],
    operators: [],
    domesticDestinations: [],
    internationalDestinations: [],
    themes: [],
    monthlyGuides: [],
    banners: [],
    blogs: [],
    faqs: [],
  };

  return <HomeClient data={data} />;
}
