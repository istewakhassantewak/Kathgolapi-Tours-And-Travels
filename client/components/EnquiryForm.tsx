'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest, SERVICE_TYPE_LABELS } from '@/lib/api';
import type { Airline, LeadDetails, LeadServiceType, VisaType } from '@/lib/types';
import { getTurnstileConfig, TurnstileWidget } from './TurnstileWidget';

interface EnquiryFormProps {
  defaultDestination?: string;
  defaultPackageTitle?: string;
  defaultPackageSlug?: string;
  defaultServiceType?: LeadServiceType;
  defaultServiceTitle?: string;
  defaultServiceSlug?: string;
  defaultDetails?: Partial<LeadDetails>;
  airlines?: Airline[];
  source?: string;
  compact?: boolean;
}

export function EnquiryForm({
  defaultDestination = '',
  defaultPackageTitle = '',
  defaultPackageSlug = '',
  defaultServiceType = 'tour',
  defaultServiceTitle = '',
  defaultServiceSlug = '',
  defaultDetails,
  airlines = [],
  source = 'website',
  compact = false,
}: EnquiryFormProps) {
  const { user, profile, getIdToken, pushToast } = useAuth();
  const [fullName, setFullName] = useState(profile?.displayName || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [serviceType, setServiceType] = useState<LeadServiceType>(defaultServiceType);
  const [destination, setDestination] = useState(defaultDestination);
  const [travelDate, setTravelDate] = useState('');
  const [duration, setDuration] = useState('4-6 nights');
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');

  // Air ticket fields
  const [airFrom, setAirFrom] = useState(defaultDetails?.from || '');
  const [airTo, setAirTo] = useState(defaultDetails?.to || '');
  const [tripType, setTripType] = useState<'one-way' | 'round-trip'>(
    defaultDetails?.tripType || 'one-way'
  );
  const [departureDate, setDepartureDate] = useState(defaultDetails?.departureDate || '');
  const [returnDate, setReturnDate] = useState(defaultDetails?.returnDate || '');
  const [adults, setAdults] = useState(defaultDetails?.adults ?? 1);
  const [children, setChildren] = useState(defaultDetails?.children ?? 0);
  const [infants, setInfants] = useState(defaultDetails?.infants ?? 0);
  const [cabinClass, setCabinClass] = useState<
    'economy' | 'premium-economy' | 'business' | 'first'
  >(defaultDetails?.cabinClass || 'economy');
  const [preferredAirline, setPreferredAirline] = useState(
    defaultDetails?.preferredAirline || ''
  );

  // Hajj / Umrah fields
  const [travelMonth, setTravelMonth] = useState(defaultDetails?.travelMonth || '');
  const [pilgrims, setPilgrims] = useState(defaultDetails?.pilgrims ?? 1);
  const [hotelPreference, setHotelPreference] = useState(
    defaultDetails?.hotelPreference || ''
  );
  const [roomSharing, setRoomSharing] = useState(defaultDetails?.roomSharing || '');

  // Student visa fields
  const [preferredCountry, setPreferredCountry] = useState(
    defaultDetails?.preferredCountry || ''
  );
  const [lastEducation, setLastEducation] = useState(defaultDetails?.lastEducation || '');
  const [passingYear, setPassingYear] = useState(defaultDetails?.passingYear || '');
  const [englishTestScore, setEnglishTestScore] = useState(
    defaultDetails?.englishTestScore || ''
  );
  const [intake, setIntake] = useState(defaultDetails?.intake || '');

  // Visa processing fields (no passport numbers or file uploads)
  const [visaCountry, setVisaCountry] = useState(defaultDetails?.destinationCountry || '');
  const [visaType, setVisaType] = useState<VisaType>(defaultDetails?.visaType || 'student');
  const [visaTravelDate, setVisaTravelDate] = useState(defaultDetails?.expectedTravelDate || '');
  const [passportAvailable, setPassportAvailable] = useState<'yes' | 'no'>(
    defaultDetails?.passportAvailable || 'yes'
  );

  const [honeypot, setHoneypot] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { enabled: turnstileEnabled } = getTurnstileConfig();

  // Keep prefilled route/date/passengers in sync when clicking a popular route link on the same page
  useEffect(() => {
    setServiceType(defaultServiceType);
  }, [defaultServiceType]);

  useEffect(() => {
    if (defaultDetails?.from !== undefined) setAirFrom(defaultDetails.from || '');
    if (defaultDetails?.to !== undefined) setAirTo(defaultDetails.to || '');
    if (defaultDetails?.departureDate !== undefined) {
      setDepartureDate(defaultDetails.departureDate || '');
    }
    if (defaultDetails?.returnDate !== undefined) setReturnDate(defaultDetails.returnDate || '');
    if (defaultDetails?.adults !== undefined) setAdults(Math.max(1, defaultDetails.adults));
    if (defaultDetails?.children !== undefined) setChildren(Math.max(0, defaultDetails.children));
    if (defaultDetails?.infants !== undefined) setInfants(Math.max(0, defaultDetails.infants));
    if (defaultDetails?.preferredCountry !== undefined) {
      setPreferredCountry(defaultDetails.preferredCountry || '');
    }
    if (defaultDetails?.travelMonth !== undefined) {
      setTravelMonth(defaultDetails.travelMonth || '');
    }
    if (defaultDetails?.pilgrims !== undefined) setPilgrims(Math.max(1, defaultDetails.pilgrims));
  }, [
    defaultDetails?.from,
    defaultDetails?.to,
    defaultDetails?.departureDate,
    defaultDetails?.returnDate,
    defaultDetails?.adults,
    defaultDetails?.children,
    defaultDetails?.infants,
    defaultDetails?.preferredCountry,
    defaultDetails?.travelMonth,
    defaultDetails?.pilgrims,
  ]);

  const isAirTicket = serviceType === 'air-ticket';
  const isHajjOrUmrah = serviceType === 'hajj' || serviceType === 'umrah';
  const isVisa = serviceType === 'visa';
  const isStudentVisa = serviceType === 'student-visa';
  const isTour = serviceType === 'tour';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 6) {
      setError('Please enter your phone number.');
      return;
    }
    const cleanEmail = email.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }

    let details: Record<string, unknown> = {};
    let totalTravelers = Number(travelers) || 1;
    let effectiveTravelDate = travelDate;
    let effectiveDestination = destination.trim();

    if (isAirTicket) {
      if (airFrom.trim().length < 2) {
        setError('Please enter the departure city or airport.');
        return;
      }
      if (airTo.trim().length < 2) {
        setError('Please enter the destination city or airport.');
        return;
      }
      if (!departureDate) {
        setError('Please select your departure date.');
        return;
      }
      if (tripType === 'round-trip' && !returnDate) {
        setError('Please select your return date for a round-trip request.');
        return;
      }
      const ad = Math.max(1, Number(adults) || 1);
      const ch = Math.max(0, Number(children) || 0);
      const inf = Math.max(0, Number(infants) || 0);
      details = {
        from: airFrom.trim(),
        to: airTo.trim(),
        tripType,
        departureDate,
        returnDate: tripType === 'round-trip' ? returnDate : '',
        adults: ad,
        children: ch,
        infants: inf,
        cabinClass,
        preferredAirline: preferredAirline.trim(),
      };
      totalTravelers = Math.min(200, ad + ch + inf);
      effectiveTravelDate = departureDate;
      effectiveDestination = `${airFrom.trim()} → ${airTo.trim()}`;
    } else if (isHajjOrUmrah) {
      if (travelMonth.trim().length < 2) {
        setError('Please enter your preferred travel month.');
        return;
      }
      const pCount = Math.max(1, Number(pilgrims) || 1);
      details = {
        travelMonth: travelMonth.trim(),
        pilgrims: pCount,
        hotelPreference: hotelPreference.trim(),
        roomSharing: roomSharing.trim(),
      };
      totalTravelers = Math.min(200, pCount);
      effectiveTravelDate = travelMonth.trim();
      effectiveDestination = effectiveDestination || (serviceType === 'hajj' ? 'Makkah & Madinah (Hajj)' : 'Makkah & Madinah (Umrah)');
    } else if (isVisa) {
      if (visaCountry.trim().length < 2) {
        setError('Please enter your destination country.');
        return;
      }
      details = {
        destinationCountry: visaCountry.trim(),
        visaType,
        expectedTravelDate: visaTravelDate,
        passportAvailable,
      };
      totalTravelers = 1;
      effectiveTravelDate = visaTravelDate;
      effectiveDestination = visaCountry.trim();
    } else if (isStudentVisa) {
      if (preferredCountry.trim().length < 2) {
        setError('Please enter your preferred study country.');
        return;
      }
      details = {
        preferredCountry: preferredCountry.trim(),
        lastEducation: lastEducation.trim(),
        passingYear: passingYear.trim(),
        englishTestScore: englishTestScore.trim(),
        intake: intake.trim(),
      };
      totalTravelers = 1;
      effectiveDestination = preferredCountry.trim();
    }

    if (turnstileEnabled && !captchaToken) {
      setError('Please complete the security check and try again.');
      return;
    }

    setSubmitting(true);
    try {
      const token = user ? await getIdToken(false) : null;
      await apiRequest(
        '/api/public/leads',
        {
          method: 'POST',
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: cleanEmail,
            phone: phone.trim(),
            serviceType,
            serviceTitle: defaultServiceTitle,
            serviceSlug: defaultServiceSlug,
            destination: effectiveDestination,
            packageTitle: defaultPackageTitle,
            packageSlug: defaultPackageSlug,
            travelDate: effectiveTravelDate,
            duration: isTour ? duration : '',
            travelers: totalTravelers,
            budget: isTour ? budget.trim() : '',
            details,
            message: message.trim(),
            source,
            honeypot,
            captchaToken,
          }),
        },
        token
      );
      setSubmitted(true);
      setCaptchaToken('');
      setTurnstileResetKey((k) => k + 1);
      pushToast('success', 'Your enquiry has been received.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not send enquiry. Please try again.';
      setError(msg);
      setCaptchaToken('');
      setTurnstileResetKey((k) => k + 1);
      pushToast('error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-[#F5F8FC] border border-[#2B6CB0]/20 rounded-[16px] p-6 text-center">
        <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto mb-3" />
        <h3 className="font-display text-lg font-bold text-[#12306B]">Request Sent</h3>
        <p className="mt-2 text-sm text-[#64748B]">
          Thank you, {fullName}. Our team received your {SERVICE_TYPE_LABELS[serviceType]?.toLowerCase() || 'travel'} request and will contact you soon.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setMessage('');
          }}
          className="mt-4 text-sm font-semibold text-[#2B6CB0] hover:text-[#D81B60]"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  const inputClass =
    'w-full min-w-0 min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';
  const gridClass = compact ? 'space-y-3.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-4';
  const airlineListId = `airlines-list-${source}`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Hidden honeypot field to block automated spam bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`company-website-${source}`}>Leave empty</label>
        <input
          id={`company-website-${source}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {defaultPackageTitle && (
        <div className="bg-[#E8F1FB] text-[#12306B] text-xs font-medium rounded-[10px] px-3.5 py-2.5">
          Selected Package: <span className="font-semibold">{defaultPackageTitle}</span>
        </div>
      )}

      {defaultServiceTitle && (
        <div className="bg-[#E8F1FB] text-[#12306B] text-xs font-medium rounded-[10px] px-3.5 py-2.5">
          Selected Service: <span className="font-semibold">{defaultServiceTitle}</span>
        </div>
      )}

      {!defaultServiceSlug && !defaultPackageSlug && (
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-type-${source}`}>
            What do you need help with?
          </label>
          <select
            id={`enq-type-${source}`}
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value as LeadServiceType)}
            className={inputClass}
          >
            <option value="tour">Tour Package / Custom Trip</option>
            <option value="air-ticket">Air Ticket Request</option>
            <option value="hajj">Hajj Enquiry</option>
            <option value="umrah">Umrah Enquiry</option>
            <option value="visa">Visa Processing</option>
            <option value="other">Other Service</option>
          </select>
        </div>
      )}

      <div className={gridClass}>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-name-${source}`}>
            Full Name *
          </label>
          <input
            id={`enq-name-${source}`}
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-phone-${source}`}>
            Phone / WhatsApp *
          </label>
          <input
            id={`enq-phone-${source}`}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Your phone number"
            className={inputClass}
          />
        </div>
        <div className={compact ? '' : 'sm:col-span-2'}>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-email-${source}`}>
            Email Address (optional)
          </label>
          <input
            id={`enq-email-${source}`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com (optional)"
            className={inputClass}
          />
        </div>
      </div>

      {/* Air Ticket fields */}
      {isAirTicket && (
        <div className="bg-[#F5F8FC] border border-slate-200/80 rounded-[12px] p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#12306B]">Flight Request Details</p>
            <div className="inline-flex p-0.5 bg-white border border-slate-200 rounded-[8px]">
              {(['one-way', 'round-trip'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTripType(mode)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[6px] transition-colors ${
                    tripType === mode
                      ? 'bg-[#12306B] text-white'
                      : 'text-[#64748B] hover:text-[#12306B]'
                  }`}
                >
                  {mode === 'one-way' ? 'One-way' : 'Round-trip'}
                </button>
              ))}
            </div>
          </div>

          <div className={gridClass}>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-air-from-${source}`}>
                From *
              </label>
              <input
                id={`enq-air-from-${source}`}
                type="text"
                required
                value={airFrom}
                onChange={(e) => setAirFrom(e.target.value)}
                placeholder="e.g., Dhaka (DAC)"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-air-to-${source}`}>
                To *
              </label>
              <input
                id={`enq-air-to-${source}`}
                type="text"
                required
                value={airTo}
                onChange={(e) => setAirTo(e.target.value)}
                placeholder="e.g., Kuala Lumpur (KUL)"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-air-dep-${source}`}>
                Departure Date *
              </label>
              <input
                id={`enq-air-dep-${source}`}
                type="date"
                required
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className={inputClass}
              />
            </div>
            {tripType === 'round-trip' && (
              <div>
                <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-air-ret-${source}`}>
                  Return Date *
                </label>
                <input
                  id={`enq-air-ret-${source}`}
                  type="date"
                  required
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className={inputClass}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-air-ad-${source}`}>
                Adults
              </label>
              <input
                id={`enq-air-ad-${source}`}
                type="number"
                min={1}
                max={99}
                value={adults}
                onChange={(e) => setAdults(Math.max(1, Number(e.target.value) || 1))}
                className={`${inputClass} tabular-nums px-2.5`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-air-ch-${source}`}>
                Children
              </label>
              <input
                id={`enq-air-ch-${source}`}
                type="number"
                min={0}
                max={99}
                value={children}
                onChange={(e) => setChildren(Math.max(0, Number(e.target.value) || 0))}
                className={`${inputClass} tabular-nums px-2.5`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-air-inf-${source}`}>
                Infants
              </label>
              <input
                id={`enq-air-inf-${source}`}
                type="number"
                min={0}
                max={99}
                value={infants}
                onChange={(e) => setInfants(Math.max(0, Number(e.target.value) || 0))}
                className={`${inputClass} tabular-nums px-2.5`}
              />
            </div>
          </div>

          <div className={gridClass}>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-air-cabin-${source}`}>
                Cabin Class
              </label>
              <select
                id={`enq-air-cabin-${source}`}
                value={cabinClass}
                onChange={(e) =>
                  setCabinClass(
                    e.target.value as 'economy' | 'premium-economy' | 'business' | 'first'
                  )
                }
                className={inputClass}
              >
                <option value="economy">Economy</option>
                <option value="premium-economy">Premium Economy</option>
                <option value="business">Business</option>
                <option value="first">First Class</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-air-line-${source}`}>
                Preferred Airline (optional)
              </label>
              <input
                id={`enq-air-line-${source}`}
                type="text"
                list={airlines.length > 0 ? airlineListId : undefined}
                value={preferredAirline}
                onChange={(e) => setPreferredAirline(e.target.value)}
                placeholder="Any airline"
                className={inputClass}
              />
              {airlines.length > 0 && (
                <datalist id={airlineListId}>
                  {airlines.map((a) => (
                    <option key={a._id} value={a.name} />
                  ))}
                </datalist>
              )}
            </div>
          </div>
          <p className="text-[11px] text-[#64748B]">
            This is a ticket enquiry only. Our desk will confirm live seat availability and best fare.
          </p>
        </div>
      )}

      {/* Hajj / Umrah fields */}
      {isHajjOrUmrah && (
        <div className="bg-[#F5F8FC] border border-slate-200/80 rounded-[12px] p-4 space-y-3.5">
          <p className="text-xs font-bold text-[#12306B]">
            {serviceType === 'hajj' ? 'Hajj Preferences' : 'Umrah Preferences'}
          </p>
          <div className={gridClass}>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-hu-month-${source}`}>
                Preferred Travel Month *
              </label>
              <input
                id={`enq-hu-month-${source}`}
                type="text"
                required
                value={travelMonth}
                onChange={(e) => setTravelMonth(e.target.value)}
                placeholder="e.g., Ramadan 2027 / March"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-hu-pilgrims-${source}`}>
                Number of Pilgrims
              </label>
              <input
                id={`enq-hu-pilgrims-${source}`}
                type="number"
                min={1}
                max={200}
                value={pilgrims}
                onChange={(e) => setPilgrims(Math.max(1, Number(e.target.value) || 1))}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-hu-hotel-${source}`}>
                Hotel Preference
              </label>
              <select
                id={`enq-hu-hotel-${source}`}
                value={hotelPreference}
                onChange={(e) => setHotelPreference(e.target.value)}
                className={inputClass}
              >
                <option value="">Any category</option>
                <option value="Economy / Standard">Economy / Standard</option>
                <option value="3 Star">3 Star</option>
                <option value="4 Star">4 Star</option>
                <option value="5 Star (Near Haram)">5 Star (Near Haram)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-hu-room-${source}`}>
                Room Sharing
              </label>
              <select
                id={`enq-hu-room-${source}`}
                value={roomSharing}
                onChange={(e) => setRoomSharing(e.target.value)}
                className={inputClass}
              >
                <option value="">Select room type</option>
                <option value="Quad (4 person)">Quad (4 person)</option>
                <option value="Triple (3 person)">Triple (3 person)</option>
                <option value="Double / Twin">Double / Twin</option>
                <option value="Single">Single</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Visa Processing fields (no passport numbers or file uploads) */}
      {isVisa && (
        <div className="bg-[#F5F8FC] border border-slate-200/80 rounded-[12px] p-4 space-y-3.5">
          <p className="text-xs font-bold text-[#12306B]">Visa Enquiry Details</p>
          <div className={gridClass}>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-visa-country-${source}`}>
                Destination Country *
              </label>
              <input
                id={`enq-visa-country-${source}`}
                type="text"
                required
                value={visaCountry}
                onChange={(e) => setVisaCountry(e.target.value)}
                placeholder="e.g., Malaysia, UK, Canada"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-visa-type-${source}`}>
                Visa Type
              </label>
              <select
                id={`enq-visa-type-${source}`}
                value={visaType}
                onChange={(e) => setVisaType(e.target.value as VisaType)}
                className={inputClass}
              >
                <option value="tourist">Tourist</option>
                <option value="business">Business</option>
                <option value="student">Student</option>
                <option value="work">Work</option>
                <option value="medical">Medical</option>
                <option value="umrah">Umrah</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-visa-date-${source}`}>
                Expected Travel Date
              </label>
              <input
                id={`enq-visa-date-${source}`}
                type="date"
                value={visaTravelDate}
                onChange={(e) => setVisaTravelDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-visa-passport-${source}`}>
                Passport Available?
              </label>
              <select
                id={`enq-visa-passport-${source}`}
                value={passportAvailable}
                onChange={(e) => setPassportAvailable(e.target.value === 'no' ? 'no' : 'yes')}
                className={inputClass}
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
          </div>
          <p className="text-[11px] text-[#64748B]">
            Visa approval depends on the embassy or authority and is not guaranteed. Please do not enter passport numbers here.
          </p>
        </div>
      )}

      {/* Student Visa fields */}
      {isStudentVisa && (
        <div className="bg-[#F5F8FC] border border-slate-200/80 rounded-[12px] p-4 space-y-3.5">
          <p className="text-xs font-bold text-[#12306B]">Study Abroad Profile</p>
          <div className={gridClass}>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-sv-country-${source}`}>
                Preferred Country *
              </label>
              <input
                id={`enq-sv-country-${source}`}
                type="text"
                required
                value={preferredCountry}
                onChange={(e) => setPreferredCountry(e.target.value)}
                placeholder="e.g., UK, Canada, Malaysia"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-sv-edu-${source}`}>
                Last Education
              </label>
              <input
                id={`enq-sv-edu-${source}`}
                type="text"
                value={lastEducation}
                onChange={(e) => setLastEducation(e.target.value)}
                placeholder="e.g., HSC / Bachelor's"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-sv-year-${source}`}>
                Passing Year
              </label>
              <input
                id={`enq-sv-year-${source}`}
                type="text"
                value={passingYear}
                onChange={(e) => setPassingYear(e.target.value)}
                placeholder="e.g., 2025"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-sv-eng-${source}`}>
                English Test Score
              </label>
              <input
                id={`enq-sv-eng-${source}`}
                type="text"
                value={englishTestScore}
                onChange={(e) => setEnglishTestScore(e.target.value)}
                placeholder="e.g., IELTS 6.5 / Not taken yet"
                className={inputClass}
              />
            </div>
            <div className={compact ? '' : 'sm:col-span-2'}>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-sv-intake-${source}`}>
                Preferred Intake
              </label>
              <input
                id={`enq-sv-intake-${source}`}
                type="text"
                value={intake}
                onChange={(e) => setIntake(e.target.value)}
                placeholder="e.g., September 2027"
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}

      {/* Standard Tour / Other fields */}
      {(isTour || serviceType === 'other') && (
        <div className={gridClass}>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-dest-${source}`}>
              Destination
            </label>
            <input
              id={`enq-dest-${source}`}
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Where would you like to visit?"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-trav-${source}`}>
              Travelers
            </label>
            <input
              id={`enq-trav-${source}`}
              type="number"
              min={1}
              max={200}
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value) || 1)}
              className={`${inputClass} tabular-nums`}
            />
          </div>
          {!compact && isTour && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-date-${source}`}>
                  Preferred Travel Date
                </label>
                <input
                  id={`enq-date-${source}`}
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-dur-${source}`}>
                  Duration
                </label>
                <select
                  id={`enq-dur-${source}`}
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className={inputClass}
                >
                  <option value="1-3 nights">1–3 nights</option>
                  <option value="4-6 nights">4–6 nights</option>
                  <option value="7-9 nights">7–9 nights</option>
                  <option value="10+ nights">10+ nights</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-budget-${source}`}>
                  Budget per person in ৳ (optional)
                </label>
                <input
                  id={`enq-budget-${source}`}
                  type="text"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g., ৳25,000"
                  className={inputClass}
                />
              </div>
            </>
          )}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-msg-${source}`}>
          Additional Message (optional)
        </label>
        <textarea
          id={`enq-msg-${source}`}
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share any special requests or questions"
          className={inputClass}
        />
      </div>

      <TurnstileWidget onToken={setCaptchaToken} resetKey={turnstileResetKey} />

      {error && (
        <p className="text-xs font-medium text-[#DC2626]" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] transition-colors"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {submitting ? 'Sending...' : 'Send Enquiry'}
      </button>
    </form>
  );
}
