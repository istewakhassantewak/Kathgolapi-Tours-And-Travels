import { Link, useParams } from 'react-router-dom';
import { CategoryIcon, PackageCard, SafeImage, SectionTitle, SeoHead } from '../components/Common';
import { useApp } from '../context/AppContext';

export function CategoriesPage() {
  const { slug } = useParams();
  const { catalog } = useApp();

  if (slug) {
    const cat = catalog.categories.find((c) => c.slug === slug);
    const matching = catalog.packages.filter((p) => p.categorySlug === slug);

    return (
      <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
        <SeoHead
          title={`${cat?.name || 'Theme'} Holidays – Kathgolapi Tours and Travels`}
          description={cat?.description || 'Browse curated theme holidays.'}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Travel Theme"
            title={cat ? `${cat.name} Holidays` : 'Theme Packages'}
            subtitle={cat?.description || 'Explore itineraries matching this travel style.'}
          />
          {matching.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matching.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[16px] p-10 text-center shadow-[0_4px_20px_rgba(18,48,107,0.06)]">
              <p className="text-sm text-[#64748B]">No packages currently assigned to this theme.</p>
              <Link to="/plan-trip" className="mt-4 inline-block px-5 py-2.5 bg-[#D81B60] text-white text-sm font-semibold rounded-[10px]">
                Request Custom Trip
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <SeoHead
        title="Travel Themes – Kathgolapi Tours and Travels"
        description="Explore Wildlife, Adventure, Beach, Hill Station, Heritage, and Pilgrimage tour themes."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Explore by Style"
          title="Holidays by Travel Theme"
          subtitle="Choose a travel style and discover curated tours built around your interests."
        />
        {catalog.categories.length === 0 ? (
          <div className="bg-white rounded-[16px] p-12 text-center shadow-[0_4px_20px_rgba(18,48,107,0.06)]">
            <h2 className="font-display text-lg font-bold text-[#12306B]">No travel themes published yet</h2>
            <p className="mt-2 text-sm text-[#64748B]">
              Travel themes added in the Admin Panel will appear here automatically.
            </p>
            <Link
              to="/plan-trip"
              className="mt-5 inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
            >
              Request a Custom Trip
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {catalog.categories.map((cat) => (
              <Link key={cat.id} to={`/themes/${cat.slug}`} className="group card-surface overflow-hidden flex flex-col">
                <div className="aspect-[16/9] overflow-hidden relative">
                  <SafeImage src={cat.image} alt={cat.name} className="w-full h-full object-cover card-image-zoom" />
                  <div className="absolute inset-0 bg-[#0C2250]/35" />
                  <div className="absolute bottom-3 left-3 w-11 h-11 rounded-[10px] bg-white text-[#12306B] flex items-center justify-center shadow">
                    <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                  </div>
                </div>
                <div className="p-5">
                  <h2 className="font-display text-lg font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors">
                    {cat.name}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
