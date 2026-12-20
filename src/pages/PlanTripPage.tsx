import { useSearchParams } from 'react-router-dom';
import { Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { SectionTitle, SeoHead } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import { useApp } from '../context/AppContext';

export function PlanTripPage() {
  const [params] = useSearchParams();
  const { catalog } = useApp();
  const pkgSlug = params.get('package') || '';
  const pkg = catalog.packages.find((p) => p.slug === pkgSlug);
  const destination = params.get('destination') || pkg?.destinationName || '';

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <SeoHead
        title="Plan My Trip – Kathgolapi Tours and Travels"
        description="Submit your preferred dates, destination, and budget to receive a free customized holiday quote."
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <SectionTitle
              eyebrow="Custom Quote"
              title="Plan My Trip"
              subtitle="Share a few trip details and our specialists will reply with verified stay options and clear pricing."
            />
            <div className="space-y-4 text-sm text-[#0F172A]">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#2B6CB0] mt-0.5 shrink-0" />
                <p>
                  <span className="font-semibold text-[#12306B]">Fast response:</span> Domestic quotes within 2 hours and international proposals within 4–6 hours.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#2B6CB0] mt-0.5 shrink-0" />
                <p>
                  <span className="font-semibold text-[#12306B]">Vetted partners:</span> Every stay and transport provider is checked before inclusion.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#2B6CB0] mt-0.5 shrink-0" />
                <p>
                  <span className="font-semibold text-[#12306B]">Zero obligation:</span> Review and adjust your itinerary freely before booking.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.1)] p-6 md:p-8">
            <EnquiryForm
              defaultDestination={destination}
              defaultPackageTitle={pkg?.title || ''}
              defaultPackageSlug={pkg?.slug || ''}
              source="plan-trip"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
