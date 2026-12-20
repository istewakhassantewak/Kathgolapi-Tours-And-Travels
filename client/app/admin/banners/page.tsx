'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { Banner } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Banner Title', type: 'text', required: true, span: 'half' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'title', span: 'half' },
  { name: 'badge', label: 'Badge Text', type: 'text', span: 'half' },
  { name: 'sortOrder', label: 'Sort Order', type: 'number', min: 0, defaultValue: 0, span: 'half' },
  { name: 'subtitle', label: 'Subtitle', type: 'textarea', span: 'full' },
  { name: 'ctaLabel', label: 'Button Label', type: 'text', span: 'half' },
  { name: 'ctaHref', label: 'Button Link (URL or /path)', type: 'text', span: 'half' },
  { name: 'image', label: 'Banner Image', type: 'image', folder: 'banners', span: 'full' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half' },
  { name: 'featured', label: 'Featured', type: 'checkbox', span: 'half' },
];

export default function AdminBannersPage() {
  return (
    <CrudManager<Banner>
      title="Banners"
      subtitle="Manage promotional banners shown on the homepage."
      endpoint="banners"
      itemLabel="Banner"
      fields={FIELDS}
      sortOptions={[
        { label: 'Sort Order', value: 'sortOrder:asc' },
        { label: 'Newest First', value: 'createdAt:desc' },
      ]}
      columns={[
        {
          key: 'title',
          label: 'Banner',
          render: (b) => (
            <div>
              <p className="font-semibold text-[#12306B]">{b.title}</p>
              <p className="text-xs text-[#64748B]">{b.badge || b.slug}</p>
            </div>
          ),
        },
        { key: 'sortOrder', label: 'Order', render: (b) => <span className="tabular-nums">{b.sortOrder}</span> },
        {
          key: 'published',
          label: 'Status',
          render: (b) => (
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                b.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {b.published ? 'Published' : 'Draft'}
            </span>
          ),
        },
      ]}
    />
  );
}
