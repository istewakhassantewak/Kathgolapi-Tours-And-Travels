import { Link, useParams } from 'react-router-dom';
import { Clock, MapPin, ShieldCheck, Star } from 'lucide-react';
import { PackageCard, SafeImage, SectionTitle, SeoHead } from '../components/Common';
import { useApp } from '../context/AppContext';

export function OperatorsPage() {
  const { catalog } = useApp();

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <SeoHead
        title="Verified Tour Operators – Kathgolapi Tours and Travels"
        description="Connect with licensed, guest-rated domestic and international tour operators."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Partner Network"
          title="Find Verified Tour Operators"
          subtitle="Experienced specialists vetted for licensing, transparent quotes, and responsive support."
        />
        {catalog.operators.length === 0 ? (
          <div className="bg-white rounded-[16px] p-12 text-center shadow-[0_4px_20px_rgba(18,48,107,0.06)]">
            <h2 className="font-display text-lg font-bold text-[#12306B]">No tour operators published yet</h2>
            <p className="mt-2 text-sm text-[#64748B]">
              Verified partner operators added in the Admin Panel will appear here automatically.
            </p>
            <Link
              to="/plan-trip"
              className="mt-5 inline-block px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
            >
              Request a Custom Trip
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {catalog.operators.map((op) => (
              <Link key={op.id} to={`/operators/${op.slug}`} className="group card-surface p-6 flex flex-col sm:flex-row gap-5">
                <SafeImage
                  src={op.logo}
                  alt={op.name}
                  className="w-20 h-20 rounded-[12px] object-cover border border-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[#12306B] group-hover:text-[#D81B60] transition-colors truncate">
                      {op.name}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#C8921F] text-[#C8921F]" />
                      {op.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-[#2B6CB0] font-medium mt-0.5">{op.specialty}</p>
                  <p className="text-xs text-[#64748B] mt-2 leading-relaxed line-clamp-2">{op.bio}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#2B6CB0]" /> {op.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#2B6CB0]" /> {op.responseTime}
                    </span>
                    {op.verified && (
                      <span className="inline-flex items-center gap-1 text-[#16A34A] font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function OperatorDetailPage() {
  const { slug } = useParams();
  const { catalog } = useApp();
  const op = catalog.operators.find((o) => o.slug === slug);

  if (!op) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#12306B]">Operator not found</h1>
        <Link to="/operators" className="mt-5 inline-block px-5 py-2.5 bg-[#12306B] text-white text-sm font-semibold rounded-[10px]">
          Browse Operators
        </Link>
      </div>
    );
  }

  const packages = catalog.packages.filter((p) => p.operatorSlug === op.slug);

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <SeoHead title={`${op.name} – Tour Operator Profile`} description={op.bio} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start">
          <SafeImage
            src={op.logo}
            alt={op.name}
            className="w-24 h-24 rounded-[14px] object-cover border border-slate-100 shrink-0"
          />
          <div className="flex-1">
            <p className="text-xs font-semibold text-[#2B6CB0] mb-1">{op.specialty}</p>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-[#12306B]">{op.name}</h1>
            <p className="mt-3 text-sm md:text-[15px] text-[#0F172A] leading-relaxed max-w-3xl">{op.bio}</p>
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-100 text-xs tabular-nums">
              <div>
                <p className="text-[#64748B]">Rating</p>
                <p className="mt-0.5 text-base font-bold text-[#12306B]">{op.rating.toFixed(1)} / 5</p>
              </div>
              <div>
                <p className="text-[#64748B]">Experience</p>
                <p className="mt-0.5 text-base font-bold text-[#12306B]">{op.yearsActive} years</p>
              </div>
              <div>
                <p className="text-[#64748B]">Tours Completed</p>
                <p className="mt-0.5 text-base font-bold text-[#12306B]">{op.toursCompleted}+</p>
              </div>
              <div>
                <p className="text-[#64748B]">Avg Response</p>
                <p className="mt-0.5 text-base font-bold text-[#12306B]">{op.responseTime}</p>
              </div>
            </div>
          </div>
          <Link
            to={`/plan-trip?destination=${encodeURIComponent(op.specialty)}`}
            className="px-5 py-3 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] whitespace-nowrap shrink-0"
          >
            Request Quote
          </Link>
        </div>

        <section>
          <SectionTitle eyebrow="Tours Operated" title={`Packages by ${op.name}`} />
          {packages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#64748B]">Custom tours available upon request.</p>
          )}
        </section>
      </div>
    </div>
  );
}
