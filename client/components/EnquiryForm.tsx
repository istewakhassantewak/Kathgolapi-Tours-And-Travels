'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeftRight, CheckCircle2, Loader2 } from 'lucide-react';
import { AirportSelect } from '@/components/AirportSelect';
import { CountrySelect } from '@/components/CountrySelect';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { apiRequest } from '@/lib/api';
import {
  getCabinClassLabel,
  getHotelCategoryLabel,
  getScopeLabel,
  getServiceTypeLabel,
  getTravelerTypeLabel,
  getTripTypeLabel,
  translateValidationMessage,
} from '@/lib/i18n';
import {
  addDaysIso,
  DOMESTIC_AIRPORTS,
  extractAirportCode,
  findAirportByInput,
  formatAirportLabel,
  getTodayDhakaIso,
} from '@/lib/airports';
import { DEFAULT_COUNTRY_CODE, getCountryByCode, getCountryName } from '@/lib/countries';
import type {
  Airline,
  HotelCategory,
  LeadDetails,
  LeadServiceType,
  TravelerType,
  TravelScope,
} from '@/lib/types';
import { getTurnstileConfig, TurnstileWidget } from './TurnstileWidget';

interface EnquiryFormProps {
  defaultDestination?: string;
  defaultPackageTitle?: string;
  defaultPackageSlug?: string;
  defaultServiceType?: LeadServiceType;
  defaultServiceTitle?: string;
  defaultServiceSlug?: string;
  defaultDetails?: Partial<LeadDetails>;
  availableTravelerTypes?: TravelerType[];
  airlines?: Airline[];
  source?: string;
  compact?: boolean;
}

export function EnquiryForm({
  defaultPackageTitle = '',
  defaultPackageSlug = '',
  defaultServiceType = 'tour',
  defaultServiceTitle = '',
  defaultServiceSlug = '',
  defaultDetails,
  availableTravelerTypes,
  airlines = [],
  source = 'website',
  compact = false,
}: EnquiryFormProps) {
  const { authReady, user, profile, getIdToken, refreshProfile, pushToast } = useAuth();
  const { lang, dict } = useLanguage();
  const todayIso = useMemo(() => getTodayDhakaIso(), []);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY_CODE);
  const [serviceType, setServiceType] = useState<LeadServiceType>(defaultServiceType);

  // Air ticket trip fields
  const initialAirScope: TravelScope =
    defaultDetails?.scope === 'domestic' ? 'domestic' : 'international';
  const [airScope, setAirScope] = useState<TravelScope>(initialAirScope);
  const [airFrom, setAirFrom] = useState(() => {
    const matched = findAirportByInput(defaultDetails?.from, initialAirScope);
    return matched ? formatAirportLabel(matched) : '';
  });
  const [airTo, setAirTo] = useState(() => {
    const matched = findAirportByInput(defaultDetails?.to, initialAirScope);
    return matched ? formatAirportLabel(matched) : '';
  });
  const [tripType, setTripType] = useState<'one-way' | 'round-trip'>(
    defaultDetails?.tripType === 'round-trip' ? 'round-trip' : 'one-way'
  );
  const [departureDate, setDepartureDate] = useState(defaultDetails?.departureDate || '');
  const [returnDate, setReturnDate] = useState(defaultDetails?.returnDate || '');
  const [adults, setAdults] = useState(Math.max(1, defaultDetails?.adults ?? 1));
  const [children, setChildren] = useState(Math.max(0, defaultDetails?.children ?? 0));
  const [infants, setInfants] = useState(Math.max(0, defaultDetails?.infants ?? 0));
  const [cabinClass, setCabinClass] = useState<
    'economy' | 'premium-economy' | 'business' | 'first'
  >(defaultDetails?.cabinClass || 'economy');
  const [preferredAirline, setPreferredAirline] = useState(
    defaultDetails?.preferredAirline || ''
  );

  // Airline options filtered dynamically by tab (Domestic / International)
  const [allAirlines, setAllAirlines] = useState<Airline[]>(airlines);
  const [airlinesLoading, setAirlinesLoading] = useState(false);

  // Hotel booking trip fields
  const [hotelScope, setHotelScope] = useState<TravelScope>(
    defaultDetails?.scope === 'international' ? 'international' : 'domestic'
  );
  const [hotelDestination, setHotelDestination] = useState(defaultDetails?.destination || '');
  const [checkIn, setCheckIn] = useState(defaultDetails?.checkIn || '');
  const [checkOut, setCheckOut] = useState(defaultDetails?.checkOut || '');
  const [rooms, setRooms] = useState(Math.max(1, defaultDetails?.rooms ?? 1));
  const [hotelAdults, setHotelAdults] = useState(Math.max(1, defaultDetails?.adults ?? 2));
  const [hotelChildren, setHotelChildren] = useState(Math.max(0, defaultDetails?.children ?? 0));
  const [hotelCategory, setHotelCategory] = useState<HotelCategory>(
    defaultDetails?.hotelCategory || 'any'
  );
  const [travelerType, setTravelerType] = useState<TravelerType | ''>(
    defaultDetails?.travelerType ||
      (availableTravelerTypes?.length === 1 ? availableTravelerTypes[0] : '')
  );

  const [honeypot, setHoneypot] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedName, setSubmittedName] = useState('');
  const [error, setError] = useState('');
  const { enabled: turnstileEnabled } = getTurnstileConfig();

  const isAirTicket = serviceType === 'air-ticket';
  const isHotel = serviceType === 'hotel';
  const showTravelStyle =
    serviceType === 'tour' ||
    ((serviceType === 'umrah' || serviceType === 'hajj') && Boolean(defaultPackageSlug));
  const travelStyleOptions: TravelerType[] = useMemo(
    () =>
      availableTravelerTypes && availableTravelerTypes.length > 0
        ? availableTravelerTypes
        : ['individual', 'couple', 'group'],
    [availableTravelerTypes]
  );

  useEffect(() => {
    setServiceType(defaultServiceType);
  }, [defaultServiceType]);

  useEffect(() => {
    if (defaultDetails?.travelerType) {
      setTravelerType(defaultDetails.travelerType);
    } else if (availableTravelerTypes?.length === 1) {
      setTravelerType(availableTravelerTypes[0]);
    } else if (availableTravelerTypes && availableTravelerTypes.length > 0) {
      setTravelerType((prev) => (prev && availableTravelerTypes.includes(prev) ? prev : ''));
    }
  }, [defaultDetails?.travelerType, availableTravelerTypes]);

  useEffect(() => {
    if (airlines.length > 0) {
      setAllAirlines(airlines);
    }
  }, [airlines]);

  // Fetch published airlines for the active air-ticket tab
  useEffect(() => {
    if (!isAirTicket) return;
    let active = true;
    setAirlinesLoading(true);
    apiRequest<{ items?: Airline[] }>(`/api/public/airlines?scope=${airScope}`)
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res?.items)) {
          setAllAirlines(res.items);
          setPreferredAirline((prev) =>
            prev && !res.items!.some((a) => a.name === prev) ? '' : prev
          );
        }
      })
      .catch(() => {
        // Keep existing server-passed airlines if request fails transiently
      })
      .finally(() => {
        if (active) setAirlinesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [airScope, isAirTicket]);

  // Sync defaults when query params change
  useEffect(() => {
    if (isAirTicket) {
      const nextScope: TravelScope =
        defaultDetails?.scope === 'domestic' ? 'domestic' : 'international';
      setAirScope(nextScope);
      if (defaultDetails?.from !== undefined) {
        const matched = findAirportByInput(defaultDetails.from, nextScope);
        setAirFrom(matched ? formatAirportLabel(matched) : '');
      }
      if (defaultDetails?.to !== undefined) {
        const matched = findAirportByInput(defaultDetails.to, nextScope);
        setAirTo(matched ? formatAirportLabel(matched) : '');
      }
      if (defaultDetails?.tripType) setTripType(defaultDetails.tripType);
      if (defaultDetails?.departureDate !== undefined) {
        setDepartureDate(defaultDetails.departureDate || '');
      }
      if (defaultDetails?.returnDate !== undefined) setReturnDate(defaultDetails.returnDate || '');
      if (defaultDetails?.adults !== undefined) setAdults(Math.max(1, defaultDetails.adults));
      if (defaultDetails?.children !== undefined) setChildren(Math.max(0, defaultDetails.children));
      if (defaultDetails?.infants !== undefined) setInfants(Math.max(0, defaultDetails.infants));
      if (defaultDetails?.cabinClass) setCabinClass(defaultDetails.cabinClass);
    }
    if (isHotel) {
      if (defaultDetails?.scope) setHotelScope(defaultDetails.scope);
      if (defaultDetails?.destination !== undefined) {
        setHotelDestination(defaultDetails.destination || '');
      }
      if (defaultDetails?.checkIn !== undefined) setCheckIn(defaultDetails.checkIn || '');
      if (defaultDetails?.checkOut !== undefined) setCheckOut(defaultDetails.checkOut || '');
      if (defaultDetails?.rooms !== undefined) setRooms(Math.max(1, defaultDetails.rooms));
      if (defaultDetails?.adults !== undefined) setHotelAdults(Math.max(1, defaultDetails.adults));
      if (defaultDetails?.children !== undefined) {
        setHotelChildren(Math.max(0, defaultDetails.children));
      }
      if (defaultDetails?.hotelCategory) setHotelCategory(defaultDetails.hotelCategory);
    }
  }, [
    isAirTicket,
    isHotel,
    defaultDetails?.scope,
    defaultDetails?.from,
    defaultDetails?.to,
    defaultDetails?.tripType,
    defaultDetails?.departureDate,
    defaultDetails?.returnDate,
    defaultDetails?.adults,
    defaultDetails?.children,
    defaultDetails?.infants,
    defaultDetails?.cabinClass,
    defaultDetails?.destination,
    defaultDetails?.checkIn,
    defaultDetails?.checkOut,
    defaultDetails?.rooms,
    defaultDetails?.hotelCategory,
  ]);

  const scopedAirlines = useMemo(() => {
    return allAirlines.filter((a) => {
      if (!a.published) return false;
      if (!a.scope || a.scope === 'both') return true;
      return a.scope === airScope;
    });
  }, [airScope, allAirlines]);

  const handleAirScopeChange = (nextScope: TravelScope) => {
    if (nextScope === airScope) return;
    setError('');
    setAirScope(nextScope);
    // Keep airport values only if they exist in the newly selected scope list
    const validFrom = findAirportByInput(airFrom, nextScope);
    const validTo = findAirportByInput(airTo, nextScope);
    setAirFrom(validFrom ? formatAirportLabel(validFrom) : '');
    setAirTo(validTo ? formatAirportLabel(validTo) : '');
    setPreferredAirline('');
  };

  const handleSwapAirports = () => {
    const prevFrom = airFrom;
    setAirFrom(airTo);
    setAirTo(prevFrom);
  };

  const isSignedIn = Boolean(authReady && user && profile);
  const hasProfileName = Boolean(isSignedIn && (profile?.displayName || '').trim().length >= 2);
  const hasProfileCity = Boolean(isSignedIn && (profile?.city || '').trim().length >= 2);
  const hasProfileCountry = Boolean(
    isSignedIn && profile?.countryCode && getCountryByCode(profile.countryCode)
  );
  const hasProfilePhone = Boolean(isSignedIn && (profile?.phone || '').trim().length > 0);
  const hasProfileEmail = Boolean(isSignedIn && (profile?.email || '').trim().length > 0);
  const hasProfileContact = Boolean(hasProfilePhone || hasProfileEmail);
  const profileComplete = Boolean(
    isSignedIn && hasProfileName && hasProfileCity && hasProfileCountry && hasProfileContact
  );

  const contactSummary = (() => {
    if (!profile) return '';
    const parts: string[] = [];
    if (profile.phone?.trim()) parts.push(profile.phone.trim());
    if (profile.email?.trim()) parts.push(profile.email.trim());
    return parts.join(' or ');
  })();

  const fromCode = extractAirportCode(airFrom);
  const toCode = extractAirportCode(airTo);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const payload: Record<string, unknown> = {
      serviceType,
      serviceTitle: defaultServiceTitle,
      serviceSlug: defaultServiceSlug,
      packageTitle: defaultPackageTitle,
      packageSlug: defaultPackageSlug,
      source,
      honeypot,
      captchaToken,
    };

    if (!isSignedIn) {
      const cleanName = fullName.trim();
      const cleanPhone = phone.trim();
      const cleanEmail = email.trim();
      const cleanCity = city.trim();

      if (cleanName.length < 2 || cleanName.length > 120) {
        setError(dict.form.validation.fullNameMin);
        return;
      }
      if (!cleanPhone && !cleanEmail) {
        setError(dict.form.validation.phoneOrEmail);
        return;
      }
      if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setError(dict.form.validation.invalidEmail);
        return;
      }
      if (cleanCity.length < 2 || cleanCity.length > 80) {
        setError(dict.form.validation.cityMin);
        return;
      }
      if (!getCountryByCode(countryCode)) {
        setError(dict.form.validation.invalidCountry);
        return;
      }

      payload.fullName = cleanName;
      payload.phone = cleanPhone;
      payload.email = cleanEmail;
      payload.city = cleanCity;
      payload.countryCode = countryCode;
    } else if (!profileComplete) {
      if (!hasProfileName) {
        const cleanName = fullName.trim();
        if (cleanName.length < 2 || cleanName.length > 120) {
          setError(dict.form.validation.fullNameMin);
          return;
        }
        payload.fullName = cleanName;
      }
      if (!hasProfileContact) {
        const cleanPhone = phone.trim();
        const cleanEmail = email.trim();
        if (!cleanPhone && !cleanEmail) {
          setError(dict.form.validation.phoneOrEmail);
          return;
        }
        if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          setError(dict.form.validation.invalidEmail);
          return;
        }
        if (cleanPhone) payload.phone = cleanPhone;
        if (cleanEmail) payload.email = cleanEmail;
      }
      if (!hasProfileCity) {
        const cleanCity = city.trim();
        if (cleanCity.length < 2 || cleanCity.length > 80) {
          setError(dict.form.validation.cityMin);
          return;
        }
        payload.city = cleanCity;
      }
      if (!hasProfileCountry) {
        if (!getCountryByCode(countryCode)) {
          setError(dict.form.validation.invalidCountry);
          return;
        }
        payload.countryCode = countryCode;
      }
    }

    if (isAirTicket) {
      const fromAirport = findAirportByInput(airFrom, airScope);
      const toAirport = findAirportByInput(airTo, airScope);
      const numAdults = Math.max(1, Math.round(Number(adults) || 1));
      const numChildren = Math.max(0, Math.round(Number(children) || 0));
      const numInfants = Math.max(0, Math.round(Number(infants) || 0));

      if (!fromAirport) {
        setError(
          airScope === 'domestic'
            ? dict.form.validation.fromInvalidBd
            : dict.form.validation.fromInvalid
        );
        return;
      }
      if (!toAirport) {
        setError(
          airScope === 'domestic'
            ? dict.form.validation.toInvalidBd
            : dict.form.validation.toInvalid
        );
        return;
      }
      if (fromAirport.code === toAirport.code) {
        setError(dict.form.validation.sameAirport);
        return;
      }
      if (!departureDate) {
        setError(dict.form.validation.departureRequired);
        return;
      }
      if (departureDate < todayIso) {
        setError(dict.form.validation.departurePast);
        return;
      }
      if (tripType === 'round-trip') {
        if (!returnDate) {
          setError(dict.form.validation.returnRequired);
          return;
        }
        if (returnDate < todayIso) {
          setError(dict.form.validation.returnPast);
          return;
        }
        if (returnDate < departureDate) {
          setError(dict.form.validation.returnBeforeDeparture);
          return;
        }
      }
      if (numInfants > numAdults) {
        setError(dict.form.validation.infantsMoreThanAdults);
        return;
      }

      payload.details = {
        scope: airScope,
        from: formatAirportLabel(fromAirport),
        to: formatAirportLabel(toAirport),
        tripType,
        departureDate,
        returnDate: tripType === 'round-trip' ? returnDate : '',
        adults: numAdults,
        children: numChildren,
        infants: numInfants,
        cabinClass,
        preferredAirline: preferredAirline.trim(),
      };
    }

    if (isHotel) {
      const cleanDest = hotelDestination.trim();
      if (cleanDest.length < 2 || cleanDest.length > 120) {
        setError(dict.form.validation.hotelDestRequired);
        return;
      }
      if (!checkIn) {
        setError(dict.form.validation.checkInRequired);
        return;
      }
      if (checkIn < todayIso) {
        setError(dict.form.validation.checkInPast);
        return;
      }
      if (!checkOut) {
        setError(dict.form.validation.checkOutRequired);
        return;
      }
      if (checkOut <= checkIn) {
        setError(dict.form.validation.checkOutAfterCheckIn);
        return;
      }

      payload.details = {
        scope: hotelScope,
        destination: cleanDest,
        checkIn,
        checkOut,
        rooms: Math.max(1, Math.min(50, Math.round(Number(rooms) || 1))),
        adults: Math.max(1, Math.min(99, Math.round(Number(hotelAdults) || 1))),
        children: Math.max(0, Math.min(99, Math.round(Number(hotelChildren) || 0))),
        hotelCategory,
      };
    }

    if (showTravelStyle && travelerType) {
      payload.details = { travelerType };
    }

    if (turnstileEnabled && !captchaToken) {
      setError(dict.form.validation.captchaFailed);
      return;
    }

    setSubmitting(true);
    try {
      const token = user ? await getIdToken(false) : null;
      const res = await apiRequest<{ ok: boolean; profileUpdated?: boolean }>(
        '/api/public/leads',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
        token
      );
      if (res?.profileUpdated) {
        void refreshProfile();
      }
      setSubmittedName(hasProfileName ? profile?.displayName || '' : fullName.trim());
      setSubmitted(true);
      setCaptchaToken('');
      setTurnstileResetKey((k) => k + 1);
      pushToast('success', dict.form.toastReceived);
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      const msg = rawMsg
        ? translateValidationMessage(lang, rawMsg)
        : dict.form.validation.submitFailed;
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
        <h3 className="font-display text-lg font-bold text-[#12306B]">{dict.form.successTitle}</h3>
        <p className="mt-2 text-sm text-[#64748B]">
          {dict.form.successDescPrefix}{submittedName ? `, ${submittedName}` : ''}.{' '}
          {dict.form.successDescMiddle}{' '}
          {getServiceTypeLabel(lang, serviceType)}{' '}
          {dict.form.successDescSuffix}
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 text-sm font-semibold text-[#2B6CB0] hover:text-[#D81B60]"
        >
          {dict.form.sendAnother}
        </button>
      </div>
    );
  }

  const inputClass =
    'w-full min-w-0 min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';
  const gridClass = compact ? 'space-y-3.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-4';
  const minCheckOutIso = checkIn ? addDaysIso(checkIn, 1) : addDaysIso(todayIso, 1);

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
          {dict.form.selectedPackage} <span className="font-semibold">{defaultPackageTitle}</span>
        </div>
      )}

      {defaultServiceTitle && !isAirTicket && !isHotel && (
        <div className="bg-[#E8F1FB] text-[#12306B] text-xs font-medium rounded-[10px] px-3.5 py-2.5">
          {dict.form.selectedService} <span className="font-semibold">{defaultServiceTitle}</span>
        </div>
      )}

      {showTravelStyle && (
        <div>
          <p className="text-xs font-semibold text-[#12306B] mb-1.5">{dict.form.travelStyle}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={dict.form.travelStyle}>
            {travelStyleOptions.map((option) => {
              const active = travelerType === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTravelerType((prev) => (prev === option ? '' : option))}
                  className={`min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-[10px] border transition-colors ${
                    active
                      ? 'bg-[#D81B60] border-[#D81B60] text-white'
                      : 'bg-white border-slate-200 text-[#12306B] hover:border-[#D81B60] hover:text-[#D81B60]'
                  }`}
                >
                  {getTravelerTypeLabel(lang, option)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Air Ticket Trip Details */}
      {isAirTicket && (
        <div className="bg-[#F5F8FC] border border-slate-200/80 rounded-[12px] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div
              className="inline-flex p-1 bg-white border border-slate-200 rounded-[10px]"
              role="tablist"
              aria-label={dict.form.flightTypeAria}
            >
              {(['domestic', 'international'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={airScope === tab}
                  onClick={() => handleAirScopeChange(tab)}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-[8px] transition-colors ${
                    airScope === tab
                      ? 'bg-[#12306B] text-white'
                      : 'text-[#64748B] hover:text-[#12306B]'
                  }`}
                >
                  {getScopeLabel(lang, tab)}
                </button>
              ))}
            </div>

            <div className="inline-flex p-1 bg-white border border-slate-200 rounded-[10px]">
              {(['one-way', 'round-trip'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setTripType(mode);
                    if (mode === 'one-way') setReturnDate('');
                  }}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors ${
                    tripType === mode
                      ? 'bg-[#D81B60] text-white'
                      : 'text-[#64748B] hover:text-[#12306B]'
                  }`}
                >
                  {getTripTypeLabel(lang, mode)}
                </button>
              ))}
            </div>
          </div>

          <div className={compact ? 'space-y-3' : 'grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 items-end'}>
            <div className="min-w-0">
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-air-from-${source}`}
              >
                {dict.common.from} *
              </label>
              {airScope === 'domestic' ? (
                <select
                  id={`enq-air-from-${source}`}
                  required
                  value={airFrom}
                  onChange={(e) => setAirFrom(e.target.value)}
                  className={inputClass}
                >
                  <option value="">{dict.form.selectDepartureAirport}</option>
                  {DOMESTIC_AIRPORTS.filter((a) => !toCode || a.code !== toCode).map((airport) => {
                    const label = formatAirportLabel(airport);
                    return (
                      <option key={airport.code} value={label}>
                        {label} — {airport.name}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <AirportSelect
                  id={`enq-air-from-${source}`}
                  value={airFrom}
                  onChange={setAirFrom}
                  excludeCode={toCode}
                  placeholder={dict.form.fromAirportPlaceholder}
                  required
                />
              )}
            </div>

            {!compact && (
              <button
                type="button"
                onClick={handleSwapAirports}
                aria-label={dict.form.swapAirportsAria}
                className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-[10px] bg-white border border-slate-200 text-[#2B6CB0] hover:bg-[#E8F1FB] hover:text-[#12306B] shrink-0"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            )}

            <div className="min-w-0">
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-air-to-${source}`}
              >
                {dict.form.toAirport} *
              </label>
              {airScope === 'domestic' ? (
                <select
                  id={`enq-air-to-${source}`}
                  required
                  value={airTo}
                  onChange={(e) => setAirTo(e.target.value)}
                  className={inputClass}
                >
                  <option value="">{dict.form.selectDestinationAirport}</option>
                  {DOMESTIC_AIRPORTS.filter((a) => !fromCode || a.code !== fromCode).map((airport) => {
                    const label = formatAirportLabel(airport);
                    return (
                      <option key={airport.code} value={label}>
                        {label} — {airport.name}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <AirportSelect
                  id={`enq-air-to-${source}`}
                  value={airTo}
                  onChange={setAirTo}
                  excludeCode={fromCode}
                  placeholder={dict.form.toAirportPlaceholder}
                  required
                />
              )}
            </div>
          </div>

          <div className={gridClass}>
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-air-dep-${source}`}
              >
                {dict.form.departureDate} *
              </label>
              <input
                id={`enq-air-dep-${source}`}
                type="date"
                required
                min={todayIso}
                value={departureDate}
                onChange={(e) => {
                  const next = e.target.value;
                  setDepartureDate(next);
                  if (returnDate && next && returnDate < next) {
                    setReturnDate(next);
                  }
                }}
                className={inputClass}
              />
            </div>
            {tripType === 'round-trip' && (
              <div>
                <label
                  className="block text-xs font-semibold text-[#12306B] mb-1.5"
                  htmlFor={`enq-air-ret-${source}`}
                >
                  {dict.form.returnDate} *
                </label>
                <input
                  id={`enq-air-ret-${source}`}
                  type="date"
                  required
                  min={departureDate && departureDate >= todayIso ? departureDate : todayIso}
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className={inputClass}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-air-ad-${source}`}
              >
                {dict.form.adults} *
              </label>
              <input
                id={`enq-air-ad-${source}`}
                type="number"
                min={1}
                max={99}
                value={adults}
                onChange={(e) => {
                  const nextAdults = Math.max(1, Math.min(99, Number(e.target.value) || 1));
                  setAdults(nextAdults);
                  if (infants > nextAdults) setInfants(nextAdults);
                }}
                className={`${inputClass} tabular-nums px-2.5`}
              />
            </div>
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-air-ch-${source}`}
              >
                {dict.form.children}
              </label>
              <input
                id={`enq-air-ch-${source}`}
                type="number"
                min={0}
                max={99}
                value={children}
                onChange={(e) => setChildren(Math.max(0, Math.min(99, Number(e.target.value) || 0)))}
                className={`${inputClass} tabular-nums px-2.5`}
              />
            </div>
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-air-inf-${source}`}
              >
                {dict.form.infants}
              </label>
              <input
                id={`enq-air-inf-${source}`}
                type="number"
                min={0}
                max={adults}
                value={infants}
                onChange={(e) =>
                  setInfants(Math.max(0, Math.min(adults, Number(e.target.value) || 0)))
                }
                className={`${inputClass} tabular-nums px-2.5`}
              />
            </div>
          </div>

          <div className={gridClass}>
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-air-cabin-${source}`}
              >
                {dict.form.cabinClass}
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
                <option value="economy">{getCabinClassLabel(lang, 'economy')}</option>
                <option value="premium-economy">{getCabinClassLabel(lang, 'premium-economy')}</option>
                <option value="business">{getCabinClassLabel(lang, 'business')}</option>
                <option value="first">{getCabinClassLabel(lang, 'first')}</option>
              </select>
            </div>
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-air-line-${source}`}
              >
                {dict.form.preferredAirline}
              </label>
              <select
                id={`enq-air-line-${source}`}
                value={preferredAirline}
                onChange={(e) => setPreferredAirline(e.target.value)}
                disabled={airlinesLoading}
                className={inputClass}
              >
                <option value="">{dict.form.anyAirline}</option>
                {scopedAirlines.map((airline) => (
                  <option key={airline._id} value={airline.name}>
                    {airline.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-[11px] text-[#64748B]">
            {dict.form.airTicketEnquiryNote}
          </p>
        </div>
      )}

      {/* Hotel Booking Trip Details */}
      {isHotel && (
        <div className="bg-[#F5F8FC] border border-slate-200/80 rounded-[12px] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-xs font-bold text-[#12306B]">{dict.form.hotelDetailsTitle}</p>
            <div
              className="inline-flex p-1 bg-white border border-slate-200 rounded-[10px]"
              role="tablist"
              aria-label={dict.form.hotelLocationAria}
            >
              {(['domestic', 'international'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={hotelScope === tab}
                  onClick={() => setHotelScope(tab)}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-[8px] transition-colors ${
                    hotelScope === tab
                      ? 'bg-[#12306B] text-white'
                      : 'text-[#64748B] hover:text-[#12306B]'
                  }`}
                >
                  {getScopeLabel(lang, tab)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              className="block text-xs font-semibold text-[#12306B] mb-1.5"
              htmlFor={`enq-hotel-dest-${source}`}
            >
              {dict.form.hotelDestination} *
            </label>
            <input
              id={`enq-hotel-dest-${source}`}
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={hotelDestination}
              onChange={(e) => setHotelDestination(e.target.value)}
              placeholder={dict.form.hotelDestinationPlaceholder}
              className={inputClass}
            />
          </div>

          <div className={gridClass}>
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-hotel-in-${source}`}
              >
                {dict.form.checkIn} *
              </label>
              <input
                id={`enq-hotel-in-${source}`}
                type="date"
                required
                min={todayIso}
                value={checkIn}
                onChange={(e) => {
                  const next = e.target.value;
                  setCheckIn(next);
                  if (next && checkOut && checkOut <= next) {
                    setCheckOut(addDaysIso(next, 1));
                  }
                }}
                className={inputClass}
              />
            </div>
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-hotel-out-${source}`}
              >
                {dict.form.checkOut} *
              </label>
              <input
                id={`enq-hotel-out-${source}`}
                type="date"
                required
                min={minCheckOutIso}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-hotel-rooms-${source}`}
              >
                {dict.form.rooms} *
              </label>
              <input
                id={`enq-hotel-rooms-${source}`}
                type="number"
                min={1}
                max={50}
                value={rooms}
                onChange={(e) => setRooms(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
                className={`${inputClass} tabular-nums px-2.5`}
              />
            </div>
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-hotel-ad-${source}`}
              >
                {dict.form.adults} *
              </label>
              <input
                id={`enq-hotel-ad-${source}`}
                type="number"
                min={1}
                max={99}
                value={hotelAdults}
                onChange={(e) =>
                  setHotelAdults(Math.max(1, Math.min(99, Number(e.target.value) || 1)))
                }
                className={`${inputClass} tabular-nums px-2.5`}
              />
            </div>
            <div>
              <label
                className="block text-xs font-semibold text-[#12306B] mb-1.5"
                htmlFor={`enq-hotel-ch-${source}`}
              >
                {dict.form.children}
              </label>
              <input
                id={`enq-hotel-ch-${source}`}
                type="number"
                min={0}
                max={99}
                value={hotelChildren}
                onChange={(e) =>
                  setHotelChildren(Math.max(0, Math.min(99, Number(e.target.value) || 0)))
                }
                className={`${inputClass} tabular-nums px-2.5`}
              />
            </div>
          </div>

          <div>
            <label
              className="block text-xs font-semibold text-[#12306B] mb-1.5"
              htmlFor={`enq-hotel-cat-${source}`}
            >
              {dict.form.hotelCategory}
            </label>
            <select
              id={`enq-hotel-cat-${source}`}
              value={hotelCategory}
              onChange={(e) => setHotelCategory(e.target.value as HotelCategory)}
              className={inputClass}
            >
              <option value="any">{getHotelCategoryLabel(lang, 'any')}</option>
              <option value="3-star">{getHotelCategoryLabel(lang, '3-star')}</option>
              <option value="4-star">{getHotelCategoryLabel(lang, '4-star')}</option>
              <option value="5-star">{getHotelCategoryLabel(lang, '5-star')}</option>
            </select>
          </div>
          <p className="text-[11px] text-[#64748B]">
            {dict.form.hotelEnquiryNote}
          </p>
        </div>
      )}

      {/* Shared Stage 1 Customer Details Block */}
      {!authReady && user && (
        <div className="flex items-center gap-2 text-xs text-[#64748B] py-2">
          <Loader2 className="w-4 h-4 animate-spin" /> {dict.form.loadingProfile}
        </div>
      )}

      {profileComplete && profile ? (
        <div className="bg-[#F5F8FC] border border-slate-200 rounded-[12px] p-4 space-y-2 text-sm">
          <p className="text-[#0F172A] leading-relaxed">
            {dict.form.contactAtPrefix}{' '}
            <span className="font-semibold text-[#12306B] break-all">{contactSummary}</span>.
          </p>
          <p className="text-xs text-[#64748B]">
            {profile.displayName} · {profile.city},{' '}
            {profile.country || getCountryName(profile.countryCode)}
          </p>
          <Link
            href="/account"
            className="inline-block text-xs font-semibold text-[#2B6CB0] hover:text-[#D81B60] underline underline-offset-2"
          >
            {dict.form.editProfile}
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {isSignedIn && (
            <p className="text-xs text-[#64748B] bg-[#F5F8FC] border border-slate-200 rounded-[10px] px-3.5 py-2.5">
              {dict.form.missingDetailsNote}
            </p>
          )}

          <div className={gridClass}>
            {(!isSignedIn || !hasProfileName) && (
              <div className={compact ? '' : 'sm:col-span-2'}>
                <label
                  className="block text-xs font-semibold text-[#12306B] mb-1.5"
                  htmlFor={`enq-name-${source}`}
                >
                  {dict.form.fullName} *
                </label>
                <input
                  id={`enq-name-${source}`}
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={dict.form.fullNamePlaceholder}
                  className={inputClass}
                />
              </div>
            )}

            {(!isSignedIn || !hasProfileContact) && (
              <>
                <div>
                  <label
                    className="block text-xs font-semibold text-[#12306B] mb-1.5"
                    htmlFor={`enq-phone-${source}`}
                  >
                    {dict.form.phone}
                  </label>
                  <input
                    id={`enq-phone-${source}`}
                    type="tel"
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={dict.form.phonePlaceholder}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    className="block text-xs font-semibold text-[#12306B] mb-1.5"
                    htmlFor={`enq-email-${source}`}
                  >
                    {dict.form.email}
                  </label>
                  <input
                    id={`enq-email-${source}`}
                    type="email"
                    maxLength={180}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={dict.form.emailPlaceholder}
                    className={inputClass}
                  />
                </div>
                <p
                  className={`${compact ? '' : 'sm:col-span-2'} -mt-1.5 text-[11px] text-[#64748B]`}
                >
                  {dict.form.phoneOrEmailHelper}
                </p>
              </>
            )}

            {(!isSignedIn || !hasProfileCity) && (
              <div>
                <label
                  className="block text-xs font-semibold text-[#12306B] mb-1.5"
                  htmlFor={`enq-city-${source}`}
                >
                  {dict.form.city} *
                </label>
                <input
                  id={`enq-city-${source}`}
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={dict.form.cityPlaceholder}
                  className={inputClass}
                />
              </div>
            )}

            {(!isSignedIn || !hasProfileCountry) && (
              <div>
                <label
                  className="block text-xs font-semibold text-[#12306B] mb-1.5"
                  htmlFor={`enq-country-${source}`}
                >
                  {dict.form.country} *
                </label>
                <CountrySelect
                  id={`enq-country-${source}`}
                  value={countryCode}
                  onChange={setCountryCode}
                />
              </div>
            )}
          </div>
        </div>
      )}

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
        {submitting ? dict.form.submitting : dict.form.submitEnquiry}
      </button>
    </form>
  );
}
