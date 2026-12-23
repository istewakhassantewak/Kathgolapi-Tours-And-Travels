'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { FaqItem } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'question', label: 'Question', type: 'text', required: true, span: 'half', helpText: 'Write a question travelers often ask.' },
  { name: 'questionBn', label: 'Question (বাংলা)', type: 'text', span: 'half', helpText: 'Optional Bangla question.' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'question', span: 'half', helpText: 'Short unique ID using lowercase letters, numbers, and hyphens.' },
  { name: 'sortOrder', label: 'Sort Order', type: 'number', min: 0, defaultValue: 0, span: 'half', helpText: 'Smaller numbers appear first.' },
  { name: 'answer', label: 'Answer', type: 'textarea', required: true, span: 'half', helpText: 'Clear, simple answer shown when visitors open this question.' },
  { name: 'answerBn', label: 'Answer (বাংলা)', type: 'textarea', span: 'half', helpText: 'Optional Bangla answer.' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half', helpText: 'Turn on to display this FAQ on the homepage.' },
];

export default function AdminFaqsPage() {
  return (
    <CrudManager<FaqItem>
      title="FAQs"
      subtitle="Manage frequently asked questions displayed on the website."
      endpoint="faqs"
      itemLabel="FAQ"
      fields={FIELDS}
      sortOptions={[
        { label: 'Sort Order', value: 'sortOrder:asc' },
        { label: 'Newest First', value: 'createdAt:desc' },
      ]}
      columns={[
        {
          key: 'question',
          label: 'Question',
          render: (f) => <p className="font-medium text-[#12306B] line-clamp-2 max-w-md">{f.question}</p>,
        },
        { key: 'sortOrder', label: 'Order', render: (f) => <span className="tabular-nums">{f.sortOrder}</span> },
        {
          key: 'published',
          label: 'Status',
          render: (f) => (
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                f.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {f.published ? 'Published' : 'Draft'}
            </span>
          ),
        },
      ]}
    />
  );
}
