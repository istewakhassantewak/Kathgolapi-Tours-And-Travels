import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PackagesClient } from '@/components/PackagesClient';
import { apiGet } from '@/lib/api';
import type { Theme } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Tour Packages',
  description: 'Browse domestic and international tour packages from Kathgolapi Tours and Travels.',
};

export const revalidate = 60;

export default async function PackagesPage() {
  const res = await apiGet<{ items: Theme[] }>('/api/public/themes', 120);
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-[#64748B]">Loading...</div>}>
      <PackagesClient themes={res?.items || []} />
    </Suspense>
  );
}
