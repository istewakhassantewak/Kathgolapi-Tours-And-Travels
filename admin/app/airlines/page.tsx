'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import { SafeNextImage } from '@/components/ui';
import type { Airline } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  {
    name: 'name',
    label: 'Airline Name',
    type: 'text',
    required: true,
    span: 'half',
    helpText: 'Full airline name shown on the Air Ticket page.',
  },
  {
    name: 'slug',
    label: 'Slug',
    type: 'text',
    required: true,
    autoSlugFrom: 'name',
    span: 'half',
    helpText: 'Short unique ID generated automatically from the airline name.',
  },
  {
    name: 'scope',
    label: 'Route Type (Scope)',
    type: 'select',
    required: true,
    defaultValue: 'both',
    options: [
      { label: 'Domestic & International (Both)', value: 'both' },
      { label: 'Domestic Only', value: 'domestic' },
      { label: 'International Only', value: 'international' },
    ],
    span: 'half',
    helpText: 'Controls which Air Ticket tab dropdown displays this airline.',
  },
  {
    name: 'sortOrder',
    label: 'Sort Order',
    type: 'number',
    min: 0,
    defaultValue: 0,
    span: 'half',
    helpText: 'Smaller numbers appear first.',
  },
  {
    name: 'logo',
    label: 'Airline Logo',
    type: 'image',
    folder: 'airlines',
    span: 'full',
    helpText: 'Transparent PNG or WebP works best (max 5 MB).',
  },
  {
    name: 'published',
    label: 'Published',
    type: 'checkbox',
    span: 'full',
    helpText: 'Turn on to display this airline on the Air Ticket service page.',
  },
];

export default function AdminAirlinesPage() {
  return (
    <CrudManager<Airline>
      title="Airlines"
      subtitle="Manage airlines, logos, and Domestic / International scope for the Air Ticket page."
      endpoint="airlines"
      itemLabel="Airline"
      fields={FIELDS}
      sortOptions={[
        { label: 'Sort Order', value: 'sortOrder:asc' },
        { label: 'Newest First', value: 'createdAt:desc' },
      ]}
      columns={[
        {
          key: 'name',
          label: 'Airline',
          render: (a) => (
            <div className="flex items-center gap-3">
              {a.logo?.url ? (
                <SafeNextImage
                  src={a.logo.thumbUrl || a.logo.url}
                  alt={a.name}
                  className="w-10 h-10 rounded-[8px] bg-[#F5F8FC] shrink-0"
                  sizes="40px"
                />
              ) : null}
              <div className="min-w-0">
                <p className="font-semibold text-[#12306B] truncate">{a.name}</p>
                <p className="text-xs text-[#64748B] truncate">{a.slug}</p>
              </div>
            </div>
          ),
        },
        {
          key: 'scope',
          label: 'Scope',
          render: (a) => (
            <span className="px-2 py-0.5 rounded-[6px] text-[11px] font-semibold bg-[#E8F1FB] text-[#12306B]">
              {a.scope === 'domestic'
                ? 'Domestic'
                : a.scope === 'international'
                  ? 'International'
                  : 'Both'}
            </span>
          ),
        },
        {
          key: 'sortOrder',
          label: 'Order',
          render: (a) => <span className="tabular-nums">{a.sortOrder}</span>,
        },
        {
          key: 'published',
          label: 'Status',
          render: (a) => (
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                a.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {a.published ? 'Published' : 'Draft'}
            </span>
          ),
        },
      ]}
    />
  );
}
