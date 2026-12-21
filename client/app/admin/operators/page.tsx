'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { Operator } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Operator Name', type: 'text', required: true, span: 'half', helpText: 'Company or team name shown to travelers.' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'name', span: 'half', helpText: 'Web address ending, e.g., bengal-trails.' },
  { name: 'location', label: 'Location', type: 'text', span: 'half', helpText: 'Main city or region where they operate.' },
  { name: 'specialty', label: 'Specialty', type: 'text', span: 'half', helpText: 'What they do best (for example, Sundarbans & Eco Tours).' },
  { name: 'bio', label: 'Bio / Description', type: 'textarea', span: 'full', helpText: 'Short introduction about their experience and service.' },
  { name: 'rating', label: 'Rating (0–5)', type: 'number', min: 0, max: 5, step: 0.1, defaultValue: 0, span: 'half', helpText: 'Average rating from 0 to 5. Leave 0 to hide.' },
  { name: 'responseTime', label: 'Response Time', type: 'text', placeholder: 'e.g., Within 2 hours', span: 'half', helpText: 'How fast they normally reply to requests.' },
  { name: 'yearsActive', label: 'Years Active', type: 'number', min: 0, defaultValue: 0, span: 'half', helpText: 'How many years this partner has been running tours.' },
  { name: 'toursCompleted', label: 'Tours Completed', type: 'number', min: 0, defaultValue: 0, span: 'half', helpText: 'Total trips completed (formatted automatically).' },
  { name: 'logo', label: 'Operator Logo', type: 'image', folder: 'operators', span: 'full', helpText: 'Square logo looks best. JPG, PNG, or WebP (max 5 MB).' },
  { name: 'verified', label: 'Verified Partner', type: 'checkbox', span: 'half', helpText: 'Shows a verified badge next to their name.' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half', helpText: 'Turn on so visitors can view this partner.' },
  { name: 'featured', label: 'Featured on Homepage', type: 'checkbox', span: 'half', helpText: 'Show this partner on the homepage.' },
];

export default function AdminOperatorsPage() {
  return (
    <CrudManager<Operator>
      title="Operators"
      subtitle="Manage verified tour operators and local partners."
      endpoint="operators"
      itemLabel="Operator"
      fields={FIELDS}
      sortOptions={[
        { label: 'Newest First', value: 'createdAt:desc' },
        { label: 'Name A–Z', value: 'name:asc' },
      ]}
      columns={[
        {
          key: 'name',
          label: 'Operator',
          render: (o) => (
            <div>
              <p className="font-semibold text-[#12306B]">{o.name}</p>
              <p className="text-xs text-[#64748B]">{o.location || o.slug}</p>
            </div>
          ),
        },
        { key: 'specialty', label: 'Specialty', render: (o) => o.specialty || '—' },
        {
          key: 'verified',
          label: 'Verified',
          render: (o) => (
            <span className="text-xs font-medium text-[#2B6CB0]">{o.verified ? 'Yes' : 'No'}</span>
          ),
        },
        {
          key: 'published',
          label: 'Status',
          render: (o) => (
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                o.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {o.published ? 'Published' : 'Draft'}
            </span>
          ),
        },
      ]}
    />
  );
}
