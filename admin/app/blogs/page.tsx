'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import type { BlogPost } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Article Title', type: 'text', required: true, span: 'half', helpText: 'Clear title travelers will see on the blog page.' },
  { name: 'titleBn', label: 'Article Title (বাংলা)', type: 'text', span: 'half', helpText: 'Optional Bangla article title.' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'title', span: 'half', helpText: 'Web address ending, e.g., best-time-to-visit-sylhet.' },
  { name: 'author', label: 'Author', type: 'text', span: 'half', helpText: 'Name of the writer or team (not translated).' },
  { name: 'category', label: 'Category', type: 'text', span: 'half', helpText: 'Short topic label like Travel Tips or Guides.' },
  { name: 'categoryBn', label: 'Category (বাংলা)', type: 'text', span: 'half', helpText: 'Optional Bangla category label.' },
  { name: 'readMinutes', label: 'Read Minutes', type: 'number', min: 1, max: 120, defaultValue: 3, span: 'half', helpText: 'Estimated reading time in minutes.' },
  { name: 'publishedAt', label: 'Publish Date', type: 'date', span: 'half', helpText: 'Date shown on the article. Leave blank to use today when published.' },
  { name: 'excerpt', label: 'Short Excerpt', type: 'textarea', span: 'half', helpText: 'A 1–2 sentence preview shown in blog cards and search results.' },
  { name: 'excerptBn', label: 'Short Excerpt (বাংলা)', type: 'textarea', span: 'half', helpText: 'Optional Bangla excerpt.' },
  { name: 'contentHtml', label: 'Content (Rich HTML)', type: 'rich-html', span: 'full', helpText: 'Full article text. Simple HTML tags like <p>, <h2>, <ul>, <li>, and <strong> are allowed.' },
  { name: 'contentHtmlBn', label: 'Content (বাংলা — Rich HTML)', type: 'rich-html', span: 'full', helpText: 'Optional Bangla article text (same safe HTML tags allowed).' },
  { name: 'coverImage', label: 'Cover Image', type: 'image', folder: 'blogs', span: 'full', helpText: 'Main photo for the article. JPG, PNG, or WebP (max 5 MB).' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half', helpText: 'Turn on so visitors can read this article.' },
  { name: 'featured', label: 'Featured', type: 'checkbox', span: 'half', helpText: 'Show this article near the top on the homepage.' },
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
