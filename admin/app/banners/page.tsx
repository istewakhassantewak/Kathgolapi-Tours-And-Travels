'use client';

import { CrudManager, type FieldConfig } from '@/components/admin/CrudManager';
import { getBannerScheduleState } from '@/lib/api';
import type { Banner } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Banner Title', type: 'text', required: true, span: 'half', helpText: 'Main headline shown on the banner.' },
  { name: 'titleBn', label: 'Banner Title (বাংলা)', type: 'text', span: 'half', helpText: 'Optional Bangla headline.' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, autoSlugFrom: 'title', span: 'half', helpText: 'Short unique ID generated automatically.' },
  { name: 'sortOrder', label: 'Sort Order', type: 'number', min: 0, defaultValue: 0, span: 'half', helpText: 'Smaller numbers show first.' },
  { name: 'badge', label: 'Badge Text', type: 'text', span: 'half', helpText: 'Small label above the title (for example, Seasonal Offer).' },
  { name: 'badgeBn', label: 'Badge Text (বাংলা)', type: 'text', span: 'half', helpText: 'Optional Bangla badge label.' },
  { name: 'startDate', label: 'Start Date (optional, Dhaka time)', type: 'date', span: 'half', helpText: 'Offer appears starting at 12:00 AM Bangladesh time on this date.' },
  { name: 'endDate', label: 'End Date (optional, Dhaka time)', type: 'date', span: 'half', helpText: 'Offer hides automatically after 11:59 PM Bangladesh time on this date.' },
  { name: 'subtitle', label: 'Subtitle', type: 'textarea', span: 'half', helpText: 'One short line explaining the offer or trip.' },
  { name: 'subtitleBn', label: 'Subtitle (বাংলা)', type: 'textarea', span: 'half', helpText: 'Optional Bangla subtitle.' },
  { name: 'ctaLabel', label: 'Button Label', type: 'text', span: 'half', helpText: 'Text inside the button (for example, View Tours).' },
  { name: 'ctaLabelBn', label: 'Button Label (বাংলা)', type: 'text', span: 'half', helpText: 'Optional Bangla button label.' },
  { name: 'ctaHref', label: 'Button Link (URL or /path)', type: 'text', span: 'full', helpText: 'Where the button goes (for example, /packages or a full https:// link).' },
  { name: 'image', label: 'Banner Image', type: 'image', folder: 'banners', span: 'full', helpText: 'Wide photo works best. JPG, PNG, or WebP (max 5 MB).' },
  { name: 'published', label: 'Published', type: 'checkbox', span: 'half', helpText: 'Turn on to show this banner on the homepage.' },
  { name: 'featured', label: 'Featured', type: 'checkbox', span: 'half', helpText: 'Mark as a top highlight.' },
];

export default function AdminBannersPage() {
  return (
    <CrudManager<Banner>
      title="Banners"
      subtitle="Manage promotional banners and timed offers shown on the homepage (Asia/Dhaka time)."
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
              <p className="text-xs text-[#64748B]">
                {b.badge || b.slug}
                {(b.startDate || b.endDate) && (
                  <>
                    {' · '}
                    {b.startDate ? b.startDate.slice(0, 10) : 'Now'} →{' '}
                    {b.endDate ? b.endDate.slice(0, 10) : 'No expiry'}
                  </>
                )}
              </p>
            </div>
          ),
        },
        { key: 'sortOrder', label: 'Order', render: (b) => <span className="tabular-nums">{b.sortOrder}</span> },
        {
          key: 'published',
          label: 'Status',
          render: (b) => {
            const state = getBannerScheduleState(b);
            const styles = {
              live: 'bg-green-50 text-[#16A34A]',
              scheduled: 'bg-[#E8F1FB] text-[#2B6CB0]',
              expired: 'bg-red-50 text-[#DC2626]',
              draft: 'bg-slate-100 text-[#64748B]',
            }[state];
            const label = {
              live: 'Live',
              scheduled: 'Scheduled',
              expired: 'Expired',
              draft: 'Draft',
            }[state];
            return (
              <span className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${styles}`}>
                {label}
              </span>
            );
          },
        },
      ]}
    />
  );
}
