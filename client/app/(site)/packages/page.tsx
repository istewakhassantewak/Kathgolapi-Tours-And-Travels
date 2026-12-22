import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PackagesClient } from '@/components/PackagesClient';
import { CardGridSkeleton } from '@/components/Skeletons';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Tour Packages',
  description:
    'Browse domestic and international tour packages including Maldives, Sri Lanka, Hajj, and Umrah trips from Kathgolapi Tours and Travels.',
  path: '/packages',
});

export const revalidate = 60;

export default function PackagesPage() {
  return (
    <Suspense fallback={<CardGridSkeleton columns={3} cards={6} withSidebar />}>
      <PackagesClient />
    </Suspense>
  );
}
