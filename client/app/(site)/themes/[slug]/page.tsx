import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PackageCard } from '@/components/PackageCard';
import { CategoryIcon, EmptyState, SafeNextImage, SectionTitle } from '@/components/ui';
import { assetUrl } from '@/lib/api';
import { buildBreadcrumbJsonLd, buildPageMetadata, safeJsonLd } from '@/lib/seo';
import { serverApiGet, serverMetadataGet } from '@/lib/server-api';
import type { Theme } from '@/lib/types';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const theme = await serverMetadataGet<Theme>(`/api/public/themes/${encodeURIComponent(slug)}`, 60);
  if (!theme) return { title: 'Theme Not Found' };
  const description = theme.description?.slice(0, 155) || `Explore ${theme.name} tour packages.`;
  return buildPageMetadata({
    title: `${theme.name} Tours`,
    description,
    path: `/themes/${theme.slug}`,
    image: theme.image?.url ? assetUrl(theme.image.url) : undefined,
  });
}

export default async function ThemeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const theme = await serverApiGet<Theme>(`/api/public/themes/${encodeURIComponent(slug)}`, 60);
  if (!theme) notFound();

  const packages = theme.packages || [];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Themes', path: '/themes' },
    { name: `${theme.name} Tours`, path: `/themes/${theme.slug}` },
  ]);

  return (
    <div className="bg-[#F5F8FC] min-h-screen pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <div className="relative h-[260px] sm:h-[300px] md:h-[360px] bg-[#12306B] overflow-hidden">
        {theme.image?.url && (
          <SafeNextImage
            src={theme.image.url}
            alt={theme.name}
            className="w-full h-full"
            sizes="100vw"
            priority
            disableZoom
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C2250]/90 via-[#12306B]/55 to-transparent" />
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-10 text-white">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FBF3E0] mb-2">
              <CategoryIcon name={theme.iconName} className="w-4 h-4" />
              <span>Tour Theme</span>
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold">{theme.name}</h1>
            {theme.description && (
              <p className="mt-2 text-sm text-slate-200 max-w-2xl leading-relaxed">
                {theme.description}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        {packages.length === 0 ? (
          <EmptyState
            title={`No ${theme.name} trips yet`}
            description="We are preparing tours for this style right now. Tell us your dates and we will put together a custom plan."
            action={
              <Link
                href={`/plan-trip?destination=${encodeURIComponent(theme.name)}`}
                className="inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
              >
                Request Custom Trip
              </Link>
            }
          />
        ) : (
          <section>
            <SectionTitle eyebrow="Packages" title={`${theme.name} Tours`} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
