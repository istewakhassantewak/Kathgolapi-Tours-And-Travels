'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { BlogPost } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Article Title', type: 'text', required: true, span: 'full' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'title', span: 'half' },
  { name: 'category', label: 'Category', type: 'text', span: 'half' },
  { name: 'author', label: 'Author', type: 'text', span: 'half' },
  { name: 'readMinutes', label: 'Read Minutes', type: 'number', min: 1, max: 120, defaultValue: 3, span: 'half' },
  { name: 'publishedAt', label: 'Publish Date', type: 'date', span: 'half' },
  { name: 'excerpt', label: 'Short Excerpt', type: 'textarea', span: 'full' },
  { name: 'contentHtml', label: 'Content (Rich HTML)', type: 'rich-html', span: 'full' },
  { name: 'coverImage', label: 'Cover Image', type: 'image', folder: 'blogs', span: 'full' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half' },
  { name: 'featured', label: 'Featured', type: 'checkbox', span: 'half' },
];

export default function AdminBlogsPage() {
  return (
    <CrudManager<BlogPost>
      title="Blogs"
      subtitle="Write and publish travel stories, tips, and destination guides."
      endpoint="blogs"
      itemLabel="Article"
      fields={FIELDS}
      sortOptions={[
        { label: 'Newest First', value: 'createdAt:desc' },
        { label: 'Title A–Z', value: 'title:asc' },
      ]}
      columns={[
        {
          key: 'title',
          label: 'Title',
          render: (b) => (
            <div>
              <p className="font-semibold text-[#12306B] line-clamp-1">{b.title}</p>
              <p className="text-xs text-[#64748B]">{b.category || b.slug}</p>
            </div>
          ),
        },
        { key: 'author', label: 'Author', render: (b) => b.author || '—' },
        {
          key: 'publishedAt',
          label: 'Date',
          render: (b) =>
            b.publishedAt
              ? new Date(b.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
              : '—',
        },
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
