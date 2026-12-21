import { HomeClient } from '@/components/HomeClient';
import { serverApiGet } from '@/lib/server-api';
import type { HomePayload } from '@/lib/types';

export const revalidate = 60;

export default async function HomePage() {
  const data = await serverApiGet<HomePayload>('/api/public/home', 60);
  if (!data) {
    throw new Error('Home content could not be loaded.');
  }

  return <HomeClient data={data} />;
}
