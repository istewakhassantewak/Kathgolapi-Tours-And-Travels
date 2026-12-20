'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { Operator } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Operator Name', type: 'text', required: true, span: 'half' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'name', span: 'half' },
  { name: 'location', label: 'Location', type: 'text', span: 'half' },
  { name: 'specialty', label: 'Specialty', type: 'text', span: 'half' },
  { name: 'bio', label: 'Bio / Description', type: 'textarea', span: 'full' },
  { name: 'rating', label: 'Rating (0–5)', type: 'number', min: 0, max: 5, step: 0.1, defaultValue: 0, span: 'half' },
  { name: 'responseTime', label: 'Response Time', type: 'text', placeholder: 'e.g., Within 2 hours', span: 'half' },
  { name: 'yearsActive', label: 'Years Active', type: 'number', min: 0, defaultValue: 0, span: 'half' },
  { name: 'toursCompleted', label: 'Tours Completed', type: 'number', min: 0, defaultValue: 0, span: 'half' },
  { name: 'logo', label: 'Operator Logo', type: 'image', folder: 'operators', span: 'full' },
  { name: 'verified', label: 'Verified Partner', type: 'checkbox', span: 'half' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half' },
  { name: 'featured', label: 'Featured on Homepage', type: 'checkbox', span: 'half' },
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
