import en, { type Dictionary } from './en';
import bn from './bn';

export type Lang = 'en' | 'bn';

export const LANG_COOKIE_NAME = 'kt_lang';

const DICTIONARIES: Record<Lang, Dictionary> = { en, bn };

export function normalizeLang(value: string | undefined | null): Lang {
  return value === 'bn' ? 'bn' : 'en';
}

export function getDictionary(lang: Lang): Dictionary {
  return DICTIONARIES[lang] || en;
}

/**
 * Shows Bangla text when `lang === 'bn'` and `bnVal` is non-empty,
 * otherwise falls back cleanly to the English text.
 */
export function pickLang(lang: Lang, enVal?: string | null, bnVal?: string | null): string {
  const enStr = typeof enVal === 'string' ? enVal : '';
  if (lang === 'bn') {
    const bnStr = typeof bnVal === 'string' ? bnVal.trim() : '';
    if (bnStr) return bnVal as string;
  }
  return enStr;
}

/**
 * Shows Bangla array items when `lang === 'bn'` and `bnList` has at least one non-empty item,
 * otherwise falls back cleanly to the English array.
 */
export function pickLangList(lang: Lang, enList?: string[] | null, bnList?: string[] | null): string[] {
  const enArr = Array.isArray(enList) ? enList : [];
  if (lang === 'bn' && Array.isArray(bnList) && bnList.some((s) => typeof s === 'string' && s.trim().length > 0)) {
    return bnList;
  }
  return enArr;
}

export function getScopeLabel(lang: Lang, scope?: string): string {
  const dict = getDictionary(lang);
  if (scope === 'domestic') return dict.enums.scope.domestic;
  if (scope === 'international') return dict.enums.scope.international;
  return dict.enums.scope.all;
}

export function getPackageTypeLabel(lang: Lang, type?: string): string {
  const dict = getDictionary(lang);
  if (type === 'hajj') return dict.enums.packageType.hajj;
  if (type === 'umrah') return dict.enums.packageType.umrah;
  return dict.enums.packageType.tour;
}

export function getTravelerTypeLabel(lang: Lang, type?: string): string {
  const dict = getDictionary(lang);
  const map = dict.enums.travelerType as Record<string, string>;
  return (type && map[type]) || '';
}

export function getServiceTypeLabel(lang: Lang, type?: string): string {
  const dict = getDictionary(lang);
  const map = dict.enums.serviceType as Record<string, string>;
  return (type && map[type]) || map.other;
}

export function getVisaTypeLabel(lang: Lang, type?: string): string {
  const dict = getDictionary(lang);
  const map = dict.enums.visaType as Record<string, string>;
  return (type && map[type]) || map.other;
}

export function getMonthLabel(lang: Lang, month?: string): string {
  const dict = getDictionary(lang);
  const map = dict.enums.months as Record<string, string>;
  return (month && map[month]) || month || '';
}

export function getCabinClassLabel(lang: Lang, cabin?: string): string {
  const dict = getDictionary(lang);
  const map = dict.enums.cabinClass as Record<string, string>;
  return (cabin && map[cabin]) || cabin || '';
}

export function getTripTypeLabel(lang: Lang, tripType?: string): string {
  const dict = getDictionary(lang);
  const map = dict.enums.tripType as Record<string, string>;
  return (tripType && map[tripType]) || tripType || '';
}

export function getHotelCategoryLabel(lang: Lang, category?: string): string {
  const dict = getDictionary(lang);
  const map = dict.enums.hotelCategory as Record<string, string>;
  return (category && map[category]) || category || '';
}

export function getLeadStatusLabel(lang: Lang, status?: string): string {
  const dict = getDictionary(lang);
  const map = dict.enums.leadStatus as Record<string, string>;
  return (status && map[status]) || status || '';
}

const VALIDATION_MESSAGE_KEYS: Record<string, keyof Dictionary['form']['validation']> = {
  'Full name must be at least 2 characters.': 'fullNameMin',
  'City must be at least 2 characters.': 'cityMin',
  'Please select a valid country.': 'invalidCountry',
  'Please enter a valid email address.': 'invalidEmail',
  'Please enter a phone number or an email address.': 'phoneOrEmail',
  'Please enter a valid phone number.': 'invalidPhone',
  'Departure airport is required.': 'fromRequired',
  'Destination airport is required.': 'toRequired',
  'Please select a valid Bangladesh departure airport.': 'fromInvalidBd',
  'Please select a valid departure airport from the list.': 'fromInvalid',
  'Please select a valid Bangladesh destination airport.': 'toInvalidBd',
  'Please select a valid destination airport from the list.': 'toInvalid',
  'Departure and destination airports must be different.': 'sameAirport',
  'Departure date is required.': 'departureRequired',
  'Please select a valid departure date.': 'departureInvalid',
  'Departure date cannot be in the past.': 'departurePast',
  'Return date is required for round-trip requests.': 'returnRequired',
  'Please select a valid return date.': 'returnInvalid',
  'Return date cannot be in the past.': 'returnPast',
  'Return date cannot be before departure date.': 'returnBeforeDeparture',
  'Infants cannot be more than adults.': 'infantsMoreThanAdults',
  'At least 1 adult is required.': 'adultsMin',
  'Please enter a city or destination.': 'hotelDestRequired',
  'Check-in date is required.': 'checkInRequired',
  'Please select a valid check-in date.': 'checkInInvalid',
  'Check-in date cannot be in the past.': 'checkInPast',
  'Check-out date is required.': 'checkOutRequired',
  'Please select a valid check-out date.': 'checkOutInvalid',
  'Check-out date cannot be in the past.': 'checkOutPast',
  'Check-out date must be after check-in date.': 'checkOutAfterCheckIn',
  'At least 1 room is required.': 'roomsMin',
  'Please check the form fields and try again.': 'reviewFields',
};

export function translateValidationMessage(lang: Lang, message: string): string {
  if (lang !== 'bn' || !message) return message;
  const key = VALIDATION_MESSAGE_KEYS[message];
  if (key) return bn.form.validation[key];
  if (/too many/i.test(message)) return bn.form.validation.tooManyRequests;
  if (/captcha|security verification/i.test(message)) return bn.form.validation.captchaFailed;
  if (/phone/i.test(message) && /valid/i.test(message)) return bn.form.validation.invalidPhone;
  if (/password/i.test(message) && /12/.test(message)) return bn.auth.passwordMinRule;
  if (/common password/i.test(message)) return bn.auth.passwordCommon;
  if (/repeat/i.test(message)) return bn.auth.passwordRepeated;
  return message;
}

export type { Dictionary };
