import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { SectionTitle } from '@/components/ui';
import { DEFAULT_OFFICE_ADDRESS, EMPTY_SETTINGS } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import { serverApiGet } from '@/lib/server-api';
import type { SiteSettings } from '@/lib/types';

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact Us',
  description:
    'Contact Kathgolapi Tours and Travels at JCX Business Tower, Bashundhara R/A, Dhaka-1229. Call 01600412502 or 01600412503, or email kathgolapitravels@gmail.com.',
  path: '/contact',
});

export default async function ContactPage() {
  const settings = (await serverApiGet<SiteSettings>('/api/public/settings', 60)) || EMPTY_SETTINGS;
  const address = settings.contactAddress || DEFAULT_OFFICE_ADDRESS;
  const whatsappClean = settings.whatsappNumber ? settings.whatsappNumber.replace(/[^\d]/g, '') : '';
  const whatsappClean2 = settings.whatsappNumber2 ? settings.whatsappNumber2.replace(/[^\d]/g, '') : '';

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Get in Touch"
          title="Contact Us"
          subtitle="Visit our office or send us a message and our travel team will respond promptly."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="bg-white rounded-[16px] p-6 md:p-8 shadow-[0_4px_20px_rgba(18,48,107,0.08)] space-y-5">
            <h2 className="font-display text-lg font-bold text-[#12306B]">Office Details</h2>

            <div className="flex items-start gap-3 text-sm">
              <MapPin className="w-4 h-4 text-[#D81B60] mt-1 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#12306B] mb-0.5">Address</p>
                <p className="text-[#64748B] leading-relaxed">{address}</p>
              </div>
            </div>

            {(settings.contactPhone || settings.contactPhone2) && (
              <div className="flex items-start gap-3 text-sm">
                <Phone className="w-4 h-4 text-[#2B6CB0] mt-1 shrink-0" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#12306B] mb-0.5">Phone</p>
                  {settings.contactPhone && (
                    <a href={`tel:${settings.contactPhone}`} className="block text-[#64748B] hover:text-[#12306B]">
                      {settings.contactPhone}
                    </a>
                  )}
                  {settings.contactPhone2 && (
                    <a href={`tel:${settings.contactPhone2}`} className="block text-[#64748B] hover:text-[#12306B]">
                      {settings.contactPhone2}
                    </a>
                  )}
                </div>
              </div>
            )}

            {settings.contactEmail && (
              <div className="flex items-start gap-3 text-sm min-w-0">
                <Mail className="w-4 h-4 text-[#2B6CB0] mt-1 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#12306B] mb-0.5">Email</p>
                  <a href={`mailto:${settings.contactEmail}`} className="text-[#64748B] hover:text-[#12306B] break-all">
                    {settings.contactEmail}
                  </a>
                </div>
              </div>
            )}

            {(whatsappClean || whatsappClean2) && (
              <div className="flex items-start gap-3 text-sm">
                <MessageCircle className="w-4 h-4 text-[#16A34A] mt-1 shrink-0" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#12306B] mb-0.5">WhatsApp</p>
                  {whatsappClean && (
                    <a
                      href={`https://wa.me/${whatsappClean}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-[#64748B] hover:text-[#16A34A]"
                    >
                      {settings.whatsappNumber}
                    </a>
                  )}
                  {whatsappClean2 && (
                    <a
                      href={`https://wa.me/${whatsappClean2}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-[#64748B] hover:text-[#16A34A]"
                    >
                      {settings.whatsappNumber2}
                    </a>
                  )}
                </div>
              </div>
            )}

            {settings.officeHours && (
              <div className="flex items-start gap-3 text-sm">
                <Clock className="w-4 h-4 text-[#2B6CB0] mt-1 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#12306B] mb-0.5">Office Hours</p>
                  <p className="text-[#64748B]">{settings.officeHours}</p>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 bg-white rounded-[16px] p-6 md:p-8 shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
            <h2 className="font-display text-lg font-bold text-[#12306B] mb-5">Send a Message</h2>
            <EnquiryForm source="contact" />
          </div>
        </div>
      </div>
    </div>
  );
}
