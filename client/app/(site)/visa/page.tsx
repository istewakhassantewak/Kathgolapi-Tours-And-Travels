import type { Metadata } from 'next';
import { VisaClient } from '@/components/VisaClient';
import { SectionTitle } from '@/components/ui';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { VisaService } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Visa Processing & Student Visa Consultancy',
  description:
    'Visa processing assistance and student visa consultancy from Kathgolapi Tours and Travels in Bashundhara R/A, Dhaka.',
  path: '/visa',
});

export default async function VisaPage() {
  const res = await serverApiGet<{ items: VisaService[]; countries: string[] }>('/api/public/visa', 60);
  const items = Array.isArray(res?.items) ? res.items : [];
  const countries = Array.isArray(res?.countries) ? res.countries : [];

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Visa Assistance"
          title="Visa Processing"
          subtitle="Guidance and consultancy for student visas and international travel visas."
        />
        <VisaClient items={items} countries={countries} />
      </div>
    </div>
  );
}
