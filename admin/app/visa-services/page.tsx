'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import { VISA_TYPE_LABELS } from '@/lib/api';
import type { VisaService } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  {
    name: 'country',
    label: 'Country / Title',
    type: 'country',
    required: true,
    defaultValue: 'Any',
    span: 'half',
    placeholder: 'Select Any or choose a country...',
    helpText: 'Pick Any (e.g. for Student Visa consultancy) or select a country from the preloaded list.',
  },
  {
    name: 'countryBn',
    label: 'Country / Title (বাংলা)',
    type: 'text',
    span: 'half',
    helpText: 'Optional Bangla country or consultancy label.',
  },
  {
    name: 'slug',
    label: 'Slug',
    type: 'text',
    required: true,
    autoSlugFrom: 'country',
    span: 'half',
    helpText: 'Short unique web address generated automatically.',
  },
  {
    name: 'visaType',
    label: 'Visa Type',
    type: 'select',
    required: true,
    defaultValue: 'tourist',
    options: [
      { label: 'Tourist', value: 'tourist' },
      { label: 'Business', value: 'business' },
      { label: 'Student', value: 'student' },
      { label: 'Work', value: 'work' },
      { label: 'Medical', value: 'medical' },
      { label: 'Umrah', value: 'umrah' },
      { label: 'Other', value: 'other' },
    ],
    span: 'half',
  },
  {
    name: 'processingTime',
    label: 'Processing Time (optional)',
    type: 'text',
    placeholder: 'Leave blank to hide',
    span: 'half',
    helpText: 'Optional estimate (hidden on the website if left blank).',
  },
  {
    name: 'processingTimeBn',
    label: 'Processing Time (বাংলা — optional)',
    type: 'text',
    span: 'half',
    helpText: 'Optional Bangla processing time label.',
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
    label: 'Summary',
    type: 'textarea',
    span: 'half',
    helpText: 'Short overview shown on the visa listing and detail page.',
  },
  {
    name: 'summaryBn',
    label: 'Summary (বাংলা)',
    type: 'textarea',
    span: 'half',
    helpText: 'Optional Bangla summary.',
  },
  {
    name: 'requiredDocuments',
    label: 'Required Documents (optional)',
    type: 'string-list',
    span: 'half',
    helpText: 'One item per line. Leave empty to hide this section on the public page.',
  },
  {
    name: 'requiredDocumentsBn',
    label: 'Required Documents (বাংলা — optional)',
    type: 'string-list',
    span: 'half',
    helpText: 'Optional Bangla documents list, one item per line.',
  },
  {
    name: 'notes',
    label: 'Additional Notes (optional)',
    type: 'textarea',
    span: 'half',
    helpText: 'Optional extra guidance shown below the required documents.',
  },
  {
    name: 'notesBn',
    label: 'Additional Notes (বাংলা — optional)',
    type: 'textarea',
    span: 'half',
    helpText: 'Optional Bangla guidance.',
  },
  {
    name: 'image',
    label: 'Cover Image',
    type: 'image',
    folder: 'visa',
    span: 'full',
    helpText: 'Card and banner photo for this visa option. JPG, PNG, or WebP (max 5 MB).',
  },
  {
    name: 'published',
    label: 'Published',
    type: 'checkbox',
    span: 'half',
    helpText: 'Turn on to show this item on /visa and the homepage.',
  },
  {
    name: 'featured',
    label: 'Featured on homepage',
    type: 'checkbox',
    span: 'half',
  },
];

export default function AdminVisaServicesPage() {
  return (
    <CrudManager<VisaService>
      title="Visa Processing"
      subtitle="Manage country visas and student visa consultancy separately from other travel services."
      endpoint="visa-services"
      itemLabel="Visa Service"
      fields={FIELDS}
      sortOptions={[
        { label: 'Sort Order', value: 'sortOrder:asc' },
        { label: 'Newest First', value: 'createdAt:desc' },
      ]}
      columns={[
        {
          key: 'country',
          label: 'Country / Item',
          render: (v) => (
            <div>
              <p className="font-semibold text-[#12306B]">{v.country}</p>
              <p className="text-xs text-[#64748B]">{v.slug}</p>
            </div>
          ),
        },
        {
          key: 'visaType',
          label: 'Visa Type',
          render: (v) => (
            <span className="px-2 py-0.5 rounded-[6px] text-[11px] font-semibold bg-[#E8F1FB] text-[#12306B] whitespace-nowrap">
              {VISA_TYPE_LABELS[v.visaType] || v.visaType}
            </span>
          ),
        },
        {
          key: 'published',
          label: 'Status',
          render: (v) => (
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                v.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {v.published ? 'Published' : 'Draft'}
            </span>
          ),
        },
      ]}
    />
  );
}
