import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { SafeNextImage } from '@/components/ui';
import { assetUrl, sanitizeDisplayHtml, SITE_URL } from '@/lib/api';
import { getDictionary, pickLang } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { serverApiGet, serverMetadataGet } from '@/lib/server-api';
import type { BlogPost } from '@/lib/types';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await serverMetadataGet<BlogPost>(`/api/public/blogs/${encodeURIComponent(slug)}`, 60);
  if (!post) return { title: 'Article Not Found' };
  const description = post.excerpt?.slice(0, 155) || post.title;
  return buildPageMetadata({
    title: post.title,
    description,
    path: `/blogs/${post.slug}`,
    image: post.coverImage?.url ? assetUrl(post.coverImage.url) : undefined,
    type: 'article',
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [lang, post] = await Promise.all([
    getServerLang(),
    serverApiGet<BlogPost>(`/api/public/blogs/${encodeURIComponent(slug)}`, 60),
  ]);
  if (!post) notFound();

  const dict = getDictionary(lang);
  const title = pickLang(lang, post.title, post.titleBn);
  const category = pickLang(lang, post.category, post.categoryBn);
  const excerpt = pickLang(lang, post.excerpt, post.excerptBn);
  const safeHtml = sanitizeDisplayHtml(pickLang(lang, post.contentHtml, post.contentHtmlBn));
  const dateLocale = lang === 'bn' ? 'bn-BD' : 'en-US';

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: post.title,
        description: post.excerpt || post.title,
        mainEntityOfPage: `${SITE_URL}/blogs/${post.slug}`,
        ...(post.coverImage?.url ? { image: [assetUrl(post.coverImage.url)] } : {}),
        ...(post.author ? { author: { '@type': 'Person', name: post.author } } : {}),
        ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
        ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
      },
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blogs' },
        { name: post.title, path: `/blogs/${post.slug}` },
      ]),
    ],
  };

  return (
    <article className="bg-[#F5F8FC] min-h-screen py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/blogs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2B6CB0] hover:text-[#D81B60] mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> {dict.blogs.backToBlog}
        </Link>

        <div className="bg-white rounded-[16px] overflow-hidden shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
          {post.coverImage?.url && (
            <div className="aspect-[16/9] bg-[#E8F1FB]">
              <SafeNextImage
                src={post.coverImage.url}
                alt={title}
                className="w-full h-full"
                sizes="(max-width: 1024px) 100vw, 896px"
                priority
                disableZoom
              />
            </div>
          )}

          <div className="p-5 sm:p-6 md:p-10">
            {category && (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60] mb-2">
                {category}
              </p>
            )}
            <h1 className="font-display text-2xl md:text-4xl font-bold text-[#12306B] leading-tight">
              {title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#64748B] border-b border-slate-100 pb-5">
              {post.author && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#2B6CB0]" /> {post.author}
                </span>
              )}
              {post.publishedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#2B6CB0]" />
                  {new Date(post.publishedAt).toLocaleDateString(dateLocale, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              )}
              {post.readMinutes > 0 && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#2B6CB0]" /> {post.readMinutes} {dict.common.minRead}
                </span>
              )}
            </div>

            {excerpt && (
              <p className="mt-6 text-base text-[#64748B] leading-relaxed font-medium">
                {excerpt}
              </p>
            )}

            {safeHtml && (
              <div
                className="rich-content mt-6"
                dangerouslySetInnerHTML={{ __html: safeHtml }}
              />
            )}

            <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-base sm:text-sm text-[#64748B]">{dict.blogs.readyCta}</p>
              <Link
                href="/plan-trip"
                className="min-h-[44px] inline-flex items-center justify-center text-center px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
              >
                {dict.home.ctaButton}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
