'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import { formatBDT } from '@/lib/api';
import type { PopularRoute } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  {
    name: 'from',
    label: 'From (Origin)',
    type: 'text',
    required: true,
    placeholder: 'e.g., Dhaka (DAC)',
    span: 'half',
    helpText: 'Departure city or airport.',
  },
  {
    name: 'to',
    label: 'To (Destination)',
    type: 'text',
    required: true,
    placeholder: 'e.g., Dubai (DXB)',
    span: 'half',
    helpText: 'Arrival city or airport.',
  },
  {
    name: 'slug',
    label: 'Slug',
    type: 'text',
    required: true,
    autoSlugFrom: 'to',
    span: 'half',
    helpText: 'Short unique ID (e.g. dhaka-dubai). Auto-generated if left simple.',
  },
  {
    name: 'scope',
    label: 'Route Type',
    type: 'select',
    required: true,
    defaultValue: 'international',
    options: [
      { label: 'Domestic', value: 'domestic' },
      { label: 'International', value: 'international' },
    ],
    span: 'half',
    helpText: 'Whether the flight stays inside Bangladesh or travels abroad.',
  },
  {
    name: 'fare',
    label: 'Estimated Fare (৳ BDT, optional)',
    type: 'number',
    min: 0,
    allowEmpty: true,
    placeholder: 'Leave blank to hide',
    span: 'half',
    helpText: 'Optional indicative fare in ৳. Leave blank if you only want to show the route.',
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
    name: 'published',
    label: 'Published',
    type: 'checkbox',
    span: 'full',
    helpText: 'Turn on to display this route on the Air Ticket service page.',
  },
];

export default function AdminPopularRoutesPage() {
  return (
    <CrudManager<PopularRoute>
      title="Popular Routes"
      subtitle="Manage popular flight routes displayed on the Air Ticket service page."
      endpoint="popular-routes"
      itemLabel="Route"
      fields={FIELDS}
      sortOptions={[
        { label: 'Sort Order', value: 'sortOrder:asc' },
        { label: 'Newest First', value: 'createdAt:desc' },
      ]}
      columns={[
        {
          key: 'from',
          label: 'Route',
          render: (r) => (
            <p className="font-semibold text-[#12306B]">
              {r.from} → {r.to}
            </p>
          ),
        },
        {
          key: 'scope',
          label: 'Type',
          render: (r) => (
            <span className="capitalize text-xs text-[#64748B]">{r.scope}</span>
          ),
        },
        {
          key: 'fare',
          label: 'Fare',
          render: (r) => (
            <span className="tabular-nums text-xs text-[#0F172A]">
              {typeof r.fare === 'number' && r.fare > 0 ? formatBDT(r.fare) : 'On request'}
            </span>
          ),
        },
        {
          key: 'published',
          label: 'Status',
          render: (r) => (
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                r.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {r.published ? 'Published' : 'Draft'}
            </span>
          ),
        },
      ]}
    />
  );
}
