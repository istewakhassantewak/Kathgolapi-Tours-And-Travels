import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { SafeImage, SectionTitle, SeoHead } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import { useApp } from '../context/AppContext';

export function AboutPage() {
  const { catalog } = useApp();
  return (
    <div className="bg-white min-h-screen py-12 md:py-16">
      <SeoHead
        title="About Us – Kathgolapi Tours and Travels"
        description="Learn about Kathgolapi Tours and Travels, our mission, and how we curate reliable domestic and international holidays."
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <SectionTitle
              eyebrow="Our Story"
              title="About Kathgolapi Tours and Travels"
              subtitle="Helping travelers move beyond rushed checklists into well-paced, memorable journeys."
            />
            <p className="text-[15px] text-[#0F172A] leading-relaxed mb-4">
              Kathgolapi Tours and Travels connects curious families, honeymooners, and small groups with curated domestic retreats and international holiday circuits across South Asia and Southeast Asia.
            </p>
            <p className="text-[15px] text-[#64748B] leading-relaxed">
              Every partner operator on our platform is vetted for service quality, licensing, vehicle standards, and response speed—so you receive transparent pricing and real coordinator support from your first enquiry until your return home.
            </p>
          </div>
          <div className="rounded-[16px] overflow-hidden aspect-[4/3] bg-[#F5F8FC] border border-slate-100 flex items-center justify-center shadow-[0_8px_28px_rgba(18,48,107,0.08)]">
            <SafeImage
              src={catalog.settings.heroImage || catalog.settings.logoUrl}
              alt={catalog.settings.brandName}
              className={catalog.settings.heroImage ? 'w-full h-full object-cover' : 'max-w-[70%] max-h-[70%] object-contain'}
            />
          </div>
        </div>

        {catalog.settings.stats.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 bg-[#F5F8FC] rounded-[16px] p-8">
            {catalog.settings.stats.map((stat, idx) => (
              <div key={`${stat.label}-${idx}`} className="text-center">
                <p className="font-display text-3xl font-bold text-[#12306B] tabular-nums">{stat.value}</p>
                <p className="text-sm font-semibold text-[#0F172A] mt-1">{stat.label}</p>
                {stat.detail && <p className="text-xs text-[#64748B] mt-0.5">{stat.detail}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ContactPage() {
  const { catalog } = useApp();
  const s = catalog.settings;
  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <SeoHead
        title="Contact – Kathgolapi Tours and Travels"
        description="Reach our travel desk by phone, email, or enquiry form for tour quotes and itinerary support."
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <SectionTitle
            eyebrow="Contact Us"
            title="Speak With Our Travel Desk"
            subtitle="Have questions about a package, custom route, or group booking? We are happy to help."
          />
          <div className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.08)] space-y-4 text-sm">
            <p className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#D81B60] mt-1 shrink-0" />
              <span>{s.contactAddress}</span>
            </p>
            {s.contactPhone && (
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#D81B60] shrink-0" />
                <span>{s.contactPhone}</span>
              </p>
            )}
            {s.contactEmail && (
              <p className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#D81B60] shrink-0" />
                <span>{s.contactEmail}</span>
              </p>
            )}
            {s.officeHours && (
              <p className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#D81B60] shrink-0" />
                <span>{s.officeHours}</span>
              </p>
            )}
          </div>
        </div>
        <div className="lg:col-span-7 bg-white rounded-[16px] p-6 md:p-8 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
          <h2 className="font-display text-lg font-bold text-[#12306B] mb-4">Send a Message</h2>
          <EnquiryForm compact source="contact-page" />
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="bg-white min-h-screen py-12 md:py-16">
      <SeoHead
        title="Terms & Conditions – Kathgolapi Tours and Travels"
        description="Review booking terms, cancellation guidance, and privacy practices for Kathgolapi Tours and Travels."
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <SectionTitle eyebrow="Legal" title="Terms & Conditions" />
        <div className="space-y-4 text-[15px] text-[#0F172A] leading-relaxed">
          <p>
            <strong>1. Quotes & Availability:</strong> All prices shown across www.kathgolapitoursandtravels.com represent starting per-person rates and depend on travel dates, room category, and airline/resort availability at confirmation time.
          </p>
          <p>
            <strong>2. Booking & Payments:</strong> Bookings are confirmed upon written itinerary approval and deposit receipt. Specific payment schedules are detailed in every formal quotation issued by our travel desk.
          </p>
          <p>
            <strong>3. Cancellations & Rescheduling:</strong> Refund eligibility depends on partner hotel, cruise, and airline policies. Date modifications are subject to seasonal fare differences and supplier fees.
          </p>
          <p>
            <strong>4. Travel Documents:</strong> Guests remain responsible for valid passports, visas, permits, and vaccinations required for international travel. Our team provides supporting itinerary letters and guidance checklists upon request.
          </p>
          <p>
            <strong>5. Privacy:</strong> Contact details submitted via enquiry forms are stored securely solely to prepare your requested travel quote and are never sold to third-party advertisers.
          </p>
        </div>
      </div>
    </div>
  );
}
