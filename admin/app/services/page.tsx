'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import { SERVICE_TYPE_LABELS } from '@/lib/api';
import type { ServiceItem } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  {
    name: 'title',
    label: 'Service Title',
    type: 'text',
    required: true,
    span: 'half',
    helpText: 'Service name shown on cards and the detail page.',
  },
  {
    name: 'titleBn',
    label: 'Service Title (বাংলা)',
    type: 'text',
    span: 'half',
    helpText: 'Optional Bangla service title.',
  },
  {
    name: 'slug',
    label: 'Slug',
    type: 'text',
    required: true,
    autoSlugFrom: 'title',
    span: 'half',
    helpText: 'Short unique web address generated automatically.',
  },
  {
    name: 'type',
    label: 'Service Type',
    type: 'select',
    required: true,
    defaultValue: 'other',
    options: [
      { label: 'Air Ticket', value: 'air-ticket' },
      { label: 'Hajj', value: 'hajj' },
      { label: 'Umrah', value: 'umrah' },
      { label: 'Student Visa', value: 'student-visa' },
      { label: 'Other Service', value: 'other' },
    ],
    span: 'half',
    helpText: 'Controls which enquiry form fields appear on the service page.',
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
    name: 'summary',
    label: 'Short Summary',
    type: 'textarea',
    span: 'half',
    helpText: 'One or two sentences shown on the services list and homepage.',
  },
  {
    name: 'summaryBn',
    label: 'Short Summary (বাংলা)',
    type: 'textarea',
    span: 'half',
    helpText: 'Optional Bangla summary.',
  },
  {
    name: 'contentHtml',
    label: 'Full Description (Rich HTML)',
    type: 'rich-html',
    span: 'full',
    helpText: 'Detailed overview. Safe HTML tags (p, h2, h3, strong, em, ul, ol, li, a) are allowed.',
  },
  {
    name: 'contentHtmlBn',
    label: 'Full Description (বাংলা — Rich HTML)',
    type: 'rich-html',
    span: 'full',
    helpText: 'Optional Bangla description (same safe HTML tags allowed).',
  },
  {
    name: 'features',
    label: 'Key Features',
    type: 'string-list',
    span: 'half',
    helpText: 'Highlights included with this service. Put one item per line.',
  },
  {
    name: 'featuresBn',
    label: 'Key Features (বাংলা)',
    type: 'string-list',
    span: 'half',
    helpText: 'Optional Bangla features, one per line.',
  },
  {
    name: 'requiredDocuments',
    label: 'Required Documents',
    type: 'string-list',
    span: 'half',
    helpText: 'Checklist of documents applicants should prepare. Put one item per line.',
  },
  {
    name: 'requiredDocumentsBn',
    label: 'Required Documents (বাংলা)',
    type: 'string-list',
    span: 'half',
    helpText: 'Optional Bangla document checklist, one per line.',
  },
  {
    name: 'coverImage',
    label: 'Cover Image',
    type: 'image',
    folder: 'services',
    span: 'full',
    helpText: 'Wide photo for the service card and banner. JPG, PNG, or WebP (max 5 MB).',
  },
  {
    name: 'published',
    label: 'Published',
    type: 'checkbox',
    span: 'half',
    helpText: 'Turn on to display this service on the website.',
  },
  {
    name: 'featured',
    label: 'Featured on homepage',
    type: 'checkbox',
    span: 'half',
    helpText: 'Prioritize this service on the homepage.',
  },
];

export default function AdminServicesPage() {
  return (
    <CrudManager<ServiceItem>
      title="Services"
      subtitle="Manage Air Ticket, Hajj, Umrah, Student Visa, and other travel services."
      endpoint="services"
      itemLabel="Service"
      fields={FIELDS}
      sortOptions={[
        { label: 'Sort Order', value: 'sortOrder:asc' },
        { label: 'Newest First', value: 'createdAt:desc' },
      ]}
      columns={[
        {
          key: 'title',
          label: 'Service',
          render: (s) => (
            <div>
              <p className="font-semibold text-[#12306B]">{s.title}</p>
              <p className="text-xs text-[#64748B]">{s.slug}</p>
            </div>
          ),
        },
        {
          key: 'type',
          label: 'Type',
          render: (s) => (
            <span className="px-2 py-0.5 rounded-[6px] text-[11px] font-semibold bg-[#E8F1FB] text-[#12306B] whitespace-nowrap">
              {SERVICE_TYPE_LABELS[s.type] || s.type}
            </span>
          ),
        },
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
