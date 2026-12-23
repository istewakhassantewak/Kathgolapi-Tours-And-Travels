'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { MonthlyGuide } from '@/lib/types';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const FIELDS: FieldConfig[] = [
  {
    name: 'month',
    label: 'Month',
    type: 'select',
    required: true,
    defaultValue: 'January',
    span: 'half',
    helpText: 'Select the month this travel advice is for.',
    options: MONTHS.map((m) => ({ label: m, value: m })),
  },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'month', span: 'half', helpText: 'Short unique ID, e.g., january.' },
  { name: 'sortOrder', label: 'Sort Order', type: 'number', min: 0, defaultValue: 0, span: 'half', helpText: 'Use 1–12 to keep months in calendar order.' },
  {
    name: 'recommendedDestinationSlugs',
    label: 'Recommended Destination Slugs',
    type: 'string-list',
    placeholder: 'coxs-bazar\nsylhet',
    span: 'full',
    helpText: 'Optional destination slugs to suggest for this month (one per line).',
  },
  { name: 'summary', label: 'Summary', type: 'textarea', span: 'half', helpText: 'Short note about weather and best places to go this month.' },
  { name: 'summaryBn', label: 'Summary (বাংলা)', type: 'textarea', span: 'half', helpText: 'Optional Bangla summary.' },
  { name: 'tips', label: 'Travel Tips', type: 'textarea', span: 'half', helpText: 'Helpful packing or booking advice for travelers.' },
  { name: 'tipsBn', label: 'Travel Tips (বাংলা)', type: 'textarea', span: 'half', helpText: 'Optional Bangla travel tips.' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half', helpText: 'Turn on to show this month on the homepage.' },
];

export default function AdminMonthlyGuidesPage() {
  return (
    <CrudManager<MonthlyGuide>
      title="Monthly Guides"
      subtitle="Share the best destinations and travel tips for each month of the year."
      endpoint="monthly-guides"
      itemLabel="Guide"
      fields={FIELDS}
      sortOptions={[
        { label: 'Sort Order', value: 'sortOrder:asc' },
        { label: 'Newest First', value: 'createdAt:desc' },
      ]}
      columns={[
        { key: 'month', label: 'Month', render: (g) => <span className="font-semibold text-[#12306B]">{g.month}</span> },
        {
          key: 'summary',
          label: 'Summary',
          render: (g) => <p className="text-xs text-[#64748B] line-clamp-1 max-w-md">{g.summary || '—'}</p>,
        },
        { key: 'sortOrder', label: 'Order', render: (g) => <span className="tabular-nums">{g.sortOrder}</span> },
        {
          key: 'published',
          label: 'Status',
          render: (g) => (
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                g.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {g.published ? 'Published' : 'Draft'}
            </span>
          ),
        },
      ]}
    />
  );
}
