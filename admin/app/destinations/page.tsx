'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { Destination } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Destination Name', type: 'text', required: true, span: 'half', helpText: 'Place name shown to visitors (for example, Cox’s Bazar).' },
  { name: 'nameBn', label: 'Destination Name (বাংলা)', type: 'text', span: 'half', helpText: 'Optional Bangla name shown when visitors switch to বাংলা.' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'name', span: 'half', helpText: 'Web address ending, e.g., coxs-bazar.' },
  {
    name: 'scope',
    label: 'Trip Type',
    type: 'select',
    required: true,
    defaultValue: 'domestic',
    span: 'half',
    helpText: 'Choose whether this place is inside Bangladesh or abroad.',
    options: [
      { label: 'Domestic (Bangladesh)', value: 'domestic' },
      { label: 'International', value: 'international' },
    ],
  },
  { name: 'country', label: 'Country', type: 'country', defaultValue: 'Any', span: 'half', helpText: 'Pick Any or choose a country from the preloaded list.' },
  { name: 'countryBn', label: 'Country (বাংলা)', type: 'text', span: 'half', helpText: 'Optional Bangla country name.' },
  { name: 'tagline', label: 'Tagline', type: 'text', span: 'half', helpText: 'A short catchy line shown under the place name.' },
  { name: 'taglineBn', label: 'Tagline (বাংলা)', type: 'text', span: 'half', helpText: 'Optional Bangla tagline.' },
  { name: 'description', label: 'Description', type: 'textarea', span: 'half', helpText: 'Explain what makes this place special and who will enjoy it.' },
  { name: 'descriptionBn', label: 'Description (বাংলা)', type: 'textarea', span: 'half', helpText: 'Optional Bangla description.' },
  { name: 'bestMonths', label: 'Best Months', type: 'string-list', placeholder: 'November\nDecember\nJanuary', span: 'half', helpText: 'Put one month per line (best weather for visiting).' },
  { name: 'bestMonthsBn', label: 'Best Months (বাংলা)', type: 'string-list', placeholder: 'নভেম্বর\nডিসেম্বর\nজানুয়ারি', span: 'half', helpText: 'Optional Bangla months, one per line.' },
  { name: 'highlights', label: 'Highlights', type: 'string-list', span: 'half', helpText: 'Top things to see or do, one per line.' },
  { name: 'highlightsBn', label: 'Highlights (বাংলা)', type: 'string-list', span: 'half', helpText: 'Optional Bangla highlights, one per line.' },
  { name: 'image', label: 'Destination Image', type: 'image', folder: 'destinations', span: 'full', helpText: 'Main cover photo for this place. JPG, PNG, or WebP (max 5 MB).' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half', helpText: 'Turn on so visitors can see this destination.' },
  { name: 'featured', label: 'Featured on Homepage', type: 'checkbox', span: 'half', helpText: 'Show this place in the Top Destinations section.' },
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
