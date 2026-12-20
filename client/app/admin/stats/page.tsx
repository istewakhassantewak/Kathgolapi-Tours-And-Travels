'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { StatItem } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'label', label: 'Label', type: 'text', required: true, span: 'half' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'label', span: 'half' },
  { name: 'value', label: 'Value', type: 'text', required: true, placeholder: 'e.g., 500+', span: 'half' },
  { name: 'sortOrder', label: 'Sort Order', type: 'number', min: 0, defaultValue: 0, span: 'half' },
  { name: 'detail', label: 'Short Detail', type: 'text', span: 'full' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half' },
];

export default function AdminStatsPage() {
  return (
    <CrudManager<StatItem>
      title="Stats"
      subtitle="Highlight verified company numbers on the homepage (hidden if empty)."
      endpoint="stats"
      itemLabel="Stat"
      fields={FIELDS}
      sortOptions={[
        { label: 'Sort Order', value: 'sortOrder:asc' },
        { label: 'Newest First', value: 'createdAt:desc' },
      ]}
      columns={[
        { key: 'value', label: 'Value', render: (s) => <span className="font-display font-bold text-[#12306B] tabular-nums">{s.value}</span> },
        { key: 'label', label: 'Label' },
        { key: 'sortOrder', label: 'Order', render: (s) => <span className="tabular-nums">{s.sortOrder}</span> },
        {
          key: 'published',
          label: 'Status',
          render: (s) => (
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                s.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {s.published ? 'Published' : 'Draft'}
            </span>
          ),
        },
      ]}
    />
  );
}
