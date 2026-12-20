'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { Destination } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Destination Name', type: 'text', required: true, span: 'half' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'name', span: 'half' },
  { name: 'country', label: 'Country', type: 'text', span: 'half' },
  {
    name: 'scope',
    label: 'Scope',
    type: 'select',
    required: true,
    defaultValue: 'domestic',
    span: 'half',
    options: [
      { label: 'Domestic', value: 'domestic' },
      { label: 'International', value: 'international' },
    ],
  },
  { name: 'tagline', label: 'Tagline', type: 'text', span: 'full' },
  { name: 'description', label: 'Description', type: 'textarea', span: 'full' },
  { name: 'startingPrice', label: 'Starting Price (৳ BDT)', type: 'number', min: 0, defaultValue: 0, span: 'half' },
  { name: 'bestMonths', label: 'Best Months', type: 'string-list', placeholder: 'November\nDecember\nJanuary', span: 'half' },
  { name: 'highlights', label: 'Highlights', type: 'string-list', span: 'full' },
  { name: 'image', label: 'Destination Image', type: 'image', folder: 'destinations', span: 'full' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half' },
  { name: 'featured', label: 'Featured on Homepage', type: 'checkbox', span: 'half' },
];

export default function AdminDestinationsPage() {
  return (
    <CrudManager<Destination>
      title="Destinations"
      subtitle="Manage domestic and international travel destinations."
      endpoint="destinations"
      itemLabel="Destination"
      fields={FIELDS}
      sortOptions={[
        { label: 'Newest First', value: 'createdAt:desc' },
        { label: 'Name A–Z', value: 'name:asc' },
      ]}
      columns={[
        {
          key: 'name',
          label: 'Destination',
          render: (d) => (
            <div>
              <p className="font-semibold text-[#12306B]">{d.name}</p>
              <p className="text-xs text-[#64748B]">{d.country || d.slug}</p>
            </div>
          ),
        },
        { key: 'scope', label: 'Scope', render: (d) => <span className="capitalize">{d.scope}</span> },
        {
          key: 'startingPrice',
          label: 'From',
          render: (d) => (
            <span className="tabular-nums font-semibold text-[#12306B]">
              {d.startingPrice ? `৳${Math.round(d.startingPrice).toLocaleString('en-IN')}` : '—'}
            </span>
          ),
        },
        {
          key: 'published',
          label: 'Status',
          render: (d) => (
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                d.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {d.published ? 'Published' : 'Draft'}
            </span>
          ),
        },
      ]}
    />
  );
}
