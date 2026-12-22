'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { Theme } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Theme Name', type: 'text', required: true, span: 'half', helpText: 'Travel style name (for example, Beach or Family).' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'name', span: 'half', helpText: 'Web address ending, e.g., beach-tours.' },
  {
    name: 'iconName',
    label: 'Icon',
    type: 'select',
    defaultValue: 'Compass',
    span: 'half',
    helpText: 'Small icon shown next to this travel style.',
    options: [
      { label: 'Compass', value: 'Compass' },
      { label: 'Waves', value: 'Waves' },
      { label: 'Mountain', value: 'Mountain' },
      { label: 'Trees', value: 'Trees' },
      { label: 'Landmark', value: 'Landmark' },
      { label: 'Sun', value: 'Sun' },
    ],
  },
  { name: 'sortOrder', label: 'Sort Order', type: 'number', min: 0, defaultValue: 0, span: 'half', helpText: 'Smaller numbers show first.' },
  { name: 'description', label: 'Description', type: 'textarea', span: 'full', helpText: 'Short summary explaining what kinds of trips fit this style.' },
  { name: 'image', label: 'Theme Image', type: 'image', folder: 'themes', span: 'full', helpText: 'Cover photo for this theme page. JPG, PNG, or WebP (max 5 MB).' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half', helpText: 'Turn on so visitors can browse this travel style.' },
  { name: 'featured', label: 'Featured on Homepage', type: 'checkbox', span: 'half', helpText: 'Highlight this theme on the homepage.' },
];

export default function AdminThemesPage() {
  return (
    <CrudManager<Theme>
      title="Themes"
      subtitle="Organize packages by travel style (beach, hills, family, honeymoon, heritage)."
      endpoint="themes"
      itemLabel="Theme"
      fields={FIELDS}
      sortOptions={[
        { label: 'Sort Order', value: 'sortOrder:asc' },
        { label: 'Newest First', value: 'createdAt:desc' },
        { label: 'Name A–Z', value: 'name:asc' },
      ]}
      columns={[
        {
          key: 'name',
          label: 'Theme',
          render: (t) => (
            <div>
              <p className="font-semibold text-[#12306B]">{t.name}</p>
              <p className="text-xs text-[#64748B]">{t.slug}</p>
            </div>
          ),
        },
        { key: 'iconName', label: 'Icon' },
        { key: 'sortOrder', label: 'Order', render: (t) => <span className="tabular-nums">{t.sortOrder}</span> },
        {
          key: 'published',
          label: 'Status',
          render: (t) => (
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                t.published ? 'bg-green-50 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {t.published ? 'Published' : 'Draft'}
            </span>
          ),
        },
      ]}
    />
  );
}
