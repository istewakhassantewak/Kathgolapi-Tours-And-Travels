import type { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, Clock } from 'lucide-react';
import { EmptyState, SafeNextImage, SectionTitle } from '@/components/ui';
import { getDictionary, pickLang } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { BlogPost } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Travel Stories & Guides',
  description:
    'Read practical travel guides, Umrah preparation tips, air ticket booking advice, and destination guides from Kathgolapi Tours and Travels.',
  path: '/blogs',
});

interface BlogsResponse {
  items: BlogPost[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const [lang, res] = await Promise.all([
    getServerLang(),
    serverApiGet<BlogsResponse>(`/api/public/blogs?page=${page}&limit=9`, 60),
  ]);
  const dict = getDictionary(lang);
  const posts = res?.items || [];
  const totalPages = res?.totalPages || 1;
  const dateLocale = lang === 'bn' ? 'bn-BD' : 'en-US';

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow={dict.blogs.eyebrow}
          title={dict.blogs.pageTitle}
          subtitle={dict.blogs.pageSubtitle}
        />

        {posts.length === 0 ? (
          <EmptyState
            title={dict.blogs.emptyTitle}
            description={dict.blogs.emptyDesc}
            action={
              <Link
                href="/packages"
                className="inline-block px-5 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px]"
              >
                {dict.blogs.browsePackages}
              </Link>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => {
                const title = pickLang(lang, post.title, post.titleBn);
                const category = pickLang(lang, post.category, post.categoryBn);
                const excerpt = pickLang(lang, post.excerpt, post.excerptBn);
                return (
                  <Link
                    key={post._id}
                    href={`/blogs/${post.slug}`}
                    className="group card-surface overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-[#E8F1FB]">
                      <SafeNextImage
                        src={post.coverImage?.url}
                        alt={title}
                        className="w-full h-full"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      {category && (
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D81B60]">
                          {category}
                        </p>
                      )}
                      <h2 className="mt-1.5 font-display text-lg font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors line-clamp-2">
                        {title}
                      </h2>
                      {excerpt && (
                        <p className="mt-2 text-sm text-[#64748B] leading-relaxed line-clamp-3">
                          {excerpt}
                        </p>
                      )}
                      <div className="mt-auto pt-4 flex items-center justify-between text-xs text-[#64748B]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {post.publishedAt
                            ? new Date(post.publishedAt).toLocaleDateString(dateLocale, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })
                            : dict.blogs.guideLabel}
                        </span>
                        {post.readMinutes > 0 && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3.5 h-3.5" />
                            {post.readMinutes} {dict.common.minRead}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                {page > 1 && (
                  <Link
                    href={`/blogs?page=${page - 1}`}
                    className="min-h-[44px] inline-flex items-center px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-[10px] text-[#12306B] hover:border-[#2B6CB0]"
                  >
                    {dict.common.previous}
                  </Link>
                )}
                <span className="px-4 py-2 text-sm text-[#64748B] tabular-nums">
                  {dict.blogs.pageLabel} {page} {dict.blogs.ofLabel} {totalPages}
                </span>
                {page < totalPages && (
                  <Link
                    href={`/blogs?page=${page + 1}`}
                    className="min-h-[44px] inline-flex items-center px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-[10px] text-[#12306B] hover:border-[#2B6CB0]"
                  >
                    {dict.common.next}
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
