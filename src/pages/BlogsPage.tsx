import { Link, useParams } from 'react-router-dom';
import { SafeImage, SectionTitle, SeoHead } from '../components/Common';
import { useApp } from '../context/AppContext';

export function BlogsPage() {
  const { catalog } = useApp();

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <SeoHead
        title="Travel Blog – Kathgolapi Tours and Travels"
        description="Read practical travel guides, seasonal tips, and destination inspiration from Kathgolapi Tours and Travels."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Travel Journal"
          title="Guides, Routes & Travel Tips"
          subtitle="Insights from our trip coordinators to help you plan smarter holidays."
        />
        {catalog.blogs.length === 0 ? (
          <div className="bg-white rounded-[16px] p-12 text-center shadow-[0_4px_20px_rgba(18,48,107,0.06)]">
            <h2 className="font-display text-lg font-bold text-[#12306B]">No travel articles published yet</h2>
            <p className="mt-2 text-sm text-[#64748B]">
              Travel guides and seasonal stories published in the Admin Panel will appear here.
            </p>
            <Link
              to="/plan-trip"
              className="mt-5 inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
            >
              Plan My Trip
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {catalog.blogs.map((post) => (
              <Link key={post.id} to={`/blogs/${post.slug}`} className="group card-surface overflow-hidden flex flex-col">
                <div className="aspect-[16/10] overflow-hidden">
                  <SafeImage src={post.coverImage} alt={post.title} className="w-full h-full object-cover card-image-zoom" />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-xs text-[#64748B] mb-2">
                    {post.category} · {post.readMinutes} min read
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors leading-snug">
                    {post.title}
                  </h2>
                  <p className="mt-2.5 text-sm text-[#64748B] leading-relaxed flex-1">{post.excerpt}</p>
                  <p className="mt-4 pt-3 border-t border-slate-100 text-xs font-medium text-[#12306B]">
                    By {post.author} · {post.publishedAt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const { catalog } = useApp();
  const post = catalog.blogs.find((b) => b.slug === slug);

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#12306B]">Article not found</h1>
        <Link to="/blogs" className="mt-5 inline-block px-5 py-2.5 bg-[#12306B] text-white text-sm font-semibold rounded-[10px]">
          Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <article className="bg-white min-h-screen py-12 md:py-16">
      <SeoHead title={`${post.title} – Kathgolapi Blog`} description={post.excerpt} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D81B60] mb-2">
          {post.category}
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-[#12306B] leading-tight">
          {post.title}
        </h1>
        <p className="mt-3 text-sm text-[#64748B]">
          By {post.author} · {post.publishedAt} · {post.readMinutes} min read
        </p>

        <div className="mt-8 rounded-[16px] overflow-hidden aspect-[16/9] shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
          <SafeImage src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
        </div>

        <div className="mt-8 space-y-5 text-[16px] text-[#0F172A] leading-[1.8]">
          {post.contentParagraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="mt-12 p-6 rounded-[16px] bg-[#F5F8FC] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#12306B]">Ready to plan this journey?</h2>
            <p className="text-sm text-[#64748B]">Get a customized quote tailored around your schedule.</p>
          </div>
          <Link to="/plan-trip" className="px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] whitespace-nowrap">
            Plan My Trip
          </Link>
        </div>
      </div>
    </article>
  );
}
