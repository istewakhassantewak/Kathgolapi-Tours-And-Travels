import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { DEFAULT_COUNTRY_CODE, isValidCountryCode } from './countries.js';

/**
 * Normalize a phone number to E.164 format using the selected ISO 3166-1 country code.
 * Empty string is allowed here so phone-or-email validation can run separately.
 */
export function normalizePhoneNumber(rawPhone, countryCode = DEFAULT_COUNTRY_CODE) {
  const input = String(rawPhone || '').trim();
  if (!input) {
    return { ok: true, value: '' };
  }
  const region = isValidCountryCode(countryCode)
    ? String(countryCode).trim().toUpperCase()
    : DEFAULT_COUNTRY_CODE;

  const parsed = parsePhoneNumberFromString(input, region);
  if (!parsed || !parsed.isValid()) {
    return { ok: false, error: 'Please enter a valid phone number.' };
  }
  return { ok: true, value: parsed.number };
}
