import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Clock, MapPin, ShieldCheck, Star, X } from 'lucide-react';
import { SafeImage, SeoHead } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import { useApp } from '../context/AppContext';

export function PackageDetailPage() {
  const { slug } = useParams();
  const { catalog } = useApp();
  const pkg = catalog.packages.find((p) => p.slug === slug);
  const [activeImage, setActiveImage] = useState(0);

  if (!pkg) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#12306B]">Package not found</h1>
        <p className="mt-2 text-sm text-[#64748B]">This tour package may have been removed or unpublished.</p>
        <Link to="/packages" className="mt-6 inline-block px-5 py-2.5 bg-[#12306B] text-white text-sm font-semibold rounded-[10px]">
          Browse All Packages
        </Link>
      </div>
    );
  }

  const gallery = pkg.gallery?.length ? pkg.gallery : [pkg.coverImage];

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-10 md:py-14">
      <SeoHead
        title={`${pkg.title} – Kathgolapi Tours and Travels`}
        description={pkg.summary}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="text-xs text-[#64748B] mb-5 flex items-center gap-2">
          <Link to="/" className="hover:text-[#D81B60]">Home</Link>
          <span>/</span>
          <Link to="/packages" className="hover:text-[#D81B60]">Packages</Link>
          <span>/</span>
          <span className="text-[#12306B] font-medium truncate">{pkg.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-[16px] overflow-hidden shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
              <div className="aspect-[16/9] bg-slate-100 relative overflow-hidden">
                <SafeImage
                  src={gallery[activeImage] || pkg.coverImage}
                  alt={pkg.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 left-4 bg-[#12306B] text-white text-xs font-semibold px-3.5 py-1.5 rounded-[8px] tabular-nums">
                  {pkg.days} Days / {pkg.nights} Nights
                </span>
              </div>
              {gallery.length > 1 && (
                <div className="p-4 flex gap-3 overflow-x-auto">
                  {gallery.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      className={`w-24 h-16 rounded-[10px] overflow-hidden border-2 shrink-0 transition-colors ${
                        activeImage === i ? 'border-[#D81B60]' : 'border-transparent'
                      }`}
                    >
                      <SafeImage src={img} alt={`${pkg.title} view ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="p-6 md:p-8">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B] mb-2">
                  <span className="capitalize">{pkg.scope}</span>
                  <span>·</span>
                  <span>{pkg.categoryName}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#C8921F] text-[#C8921F]" />
                    {pkg.rating.toFixed(1)} ({pkg.reviewCount} reviews)
                  </span>
                </div>
                <h1 className="font-display text-2xl md:text-3xl font-bold text-[#12306B] leading-tight">
                  {pkg.title}
                </h1>
                <p className="mt-2.5 text-sm text-[#2B6CB0] font-medium flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 shrink-0" />
                  {pkg.route}
                </p>
                <p className="mt-4 text-[15px] text-[#0F172A] leading-relaxed">{pkg.summary}</p>
                <div className="mt-5 pt-5 border-t border-slate-100 flex flex-wrap gap-6 text-sm text-[#64748B]">
                  <span className="inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#2B6CB0]" />
                    {pkg.days} Days / {pkg.nights} Nights
                  </span>
                  <Link
                    to={`/operators/${pkg.operatorSlug}`}
                    className="inline-flex items-center gap-2 text-[#12306B] font-medium hover:text-[#D81B60]"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                    Operated by {pkg.operatorName}
                  </Link>
                </div>
              </div>
            </div>

            {/* Day-wise Itinerary */}
            <section className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-6 md:p-8">
              <h2 className="font-display text-xl font-bold text-[#12306B] mb-5">Day-Wise Itinerary</h2>
              <div className="space-y-5">
                {pkg.itinerary.map((step) => (
                  <div key={step.day} className="flex gap-4">
                    <div className="w-14 h-9 rounded-[8px] bg-[#E8F1FB] text-[#12306B] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      Day {step.day}
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-[#12306B]">{step.title}</h3>
                      <p className="mt-1 text-sm text-[#64748B] leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Inclusions / Exclusions */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-6">
                <h2 className="font-display text-lg font-bold text-[#12306B] mb-4">Inclusions</h2>
                <ul className="space-y-2.5">
                  {pkg.inclusions.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                      <Check className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-6">
                <h2 className="font-display text-lg font-bold text-[#12306B] mb-4">Exclusions</h2>
                <ul className="space-y-2.5">
                  {pkg.exclusions.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#64748B]">
                      <X className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* Right Sticky Price & Enquiry Form */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.1)] p-6">
            <div className="pb-4 mb-5 border-b border-slate-100">
              <p className="text-xs text-[#64748B]">Starting from</p>
              <p className="font-display text-3xl font-bold text-[#12306B] tabular-nums">
                ${pkg.priceFrom.toLocaleString()}
                <span className="text-sm font-normal text-[#64748B] ml-1">/ person</span>
              </p>
              <p className="mt-1 text-xs text-[#64748B]">Customizable for your travel dates & group size.</p>
            </div>
            <h2 className="font-display text-base font-bold text-[#12306B] mb-4">
              Get a Quote for This Tour
            </h2>
            <EnquiryForm
              compact
              defaultDestination={pkg.destinationName}
              defaultPackageTitle={pkg.title}
              defaultPackageSlug={pkg.slug}
              source="package-detail"
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
