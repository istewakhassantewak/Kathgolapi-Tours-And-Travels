import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PackagesClient } from '@/components/PackagesClient';
import { CardGridSkeleton } from '@/components/Skeletons';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { Theme } from '@/lib/types';

export const metadata: Metadata = buildPageMetadata({
  title: 'Tour Packages',
  description:
    'Browse domestic and international tour packages including Maldives, Sri Lanka, Hajj, and Umrah trips from Kathgolapi Tours and Travels.',
  path: '/packages',
});

export const revalidate = 60;

export default async function PackagesPage() {
  const res = await serverApiGet<{ items: Theme[] }>('/api/public/themes', 120);
  return (
    <Suspense fallback={<CardGridSkeleton columns={3} cards={6} withSidebar />}>
      <PackagesClient themes={res?.items || []} />
    </Suspense>
  );
}
