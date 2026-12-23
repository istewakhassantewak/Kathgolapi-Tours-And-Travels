import { z } from 'zod';
import { findAirportByInput } from './airports.js';
import { DEFAULT_COUNTRY_CODE, isValidCountryCode } from './countries.js';
import { evaluatePassword } from './password.js';
import { normalizePhoneNumber } from './phone.js';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value) {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function getTodayDhakaIso() {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

const safeUrl = z
  .string()
  .trim()
  .max(600)
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return v.startsWith('/');
      }
    },
    { message: 'Must be a valid http(s) URL or relative path.' }
  );

const imageAssetSchema = z
  .object({
    url: safeUrl.default(''),
    thumbUrl: safeUrl.default(''),
    storage: z.enum(['', 'local', 'cloudinary']).default(''),
    path: z.string().trim().max(400).default(''),
    publicId: z.string().trim().max(240).default(''),
  })
  .strict();

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(160)
  .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.');

const itineraryDaySchema = z
  .object({
    day: z.number().int().min(1).max(60),
    title: z.string().trim().min(1).max(160),
    titleBn: z.string().trim().max(160).default(''),
    description: z.string().trim().max(2000).default(''),
    descriptionBn: z.string().trim().max(2000).default(''),
  })
  .strict();

export const packageSchema = z
  .object({
    title: z.string().trim().min(2).max(140),
    titleBn: z.string().trim().max(140).default(''),
    slug: slugSchema,
    route: z.string().trim().max(220).default(''),
    routeBn: z.string().trim().max(220).default(''),
    scope: z.enum(['domestic', 'international']),
    packageType: z.enum(['tour', 'hajj', 'umrah']).default('tour'),
    destinationSlug: z.string().trim().toLowerCase().max(160).default(''),
    destinationName: z.string().trim().max(120).default(''),
    destinationNameBn: z.string().trim().max(120).default(''),
    destinationSlugs: z.array(z.string().trim().toLowerCase().max(160)).max(12).default([]),
    destinationNames: z.array(z.string().trim().max(120)).max(12).default([]),
    destinationNamesBn: z.array(z.string().trim().max(120)).max(12).default([]),
    categorySlug: z.string().trim().toLowerCase().max(160).default(''),
    categoryName: z.string().trim().max(120).default(''),
    operatorSlug: z.string().trim().toLowerCase().max(160).default(''),
    operatorName: z.string().trim().max(120).default(''),
    days: z.number().int().min(1).max(60),
    nights: z.number().int().min(0).max(60),
    rating: z.number().min(0).max(5).default(0),
    reviewCount: z.number().int().min(0).max(1000000).default(0),
    coverImage: imageAssetSchema.default({ url: '', publicId: '' }),
    gallery: z.array(imageAssetSchema).max(12).default([]),
    summary: z.string().trim().max(800).default(''),
    summaryBn: z.string().trim().max(800).default(''),
    overviewHtml: z.string().max(15000).default(''),
    overviewHtmlBn: z.string().max(15000).default(''),
    itinerary: z.array(itineraryDaySchema).max(40).default([]),
    inclusions: z.array(z.string().trim().max(200)).max(40).default([]),
    inclusionsBn: z.array(z.string().trim().max(200)).max(40).default([]),
    exclusions: z.array(z.string().trim().max(200)).max(40).default([]),
    exclusionsBn: z.array(z.string().trim().max(200)).max(40).default([]),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const destinationSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    nameBn: z.string().trim().max(120).default(''),
    slug: slugSchema,
    country: z.string().trim().max(100).default(''),
    countryBn: z.string().trim().max(100).default(''),
    scope: z.enum(['domestic', 'international']),
    tagline: z.string().trim().max(220).default(''),
    taglineBn: z.string().trim().max(220).default(''),
    description: z.string().trim().max(4000).default(''),
    descriptionBn: z.string().trim().max(4000).default(''),
    image: imageAssetSchema.default({ url: '', publicId: '' }),
    bestMonths: z.array(z.string().trim().max(20)).max(12).default([]),
    bestMonthsBn: z.array(z.string().trim().max(20)).max(12).default([]),
    highlights: z.array(z.string().trim().max(160)).max(24).default([]),
    highlightsBn: z.array(z.string().trim().max(160)).max(24).default([]),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const themeSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    slug: slugSchema,
    description: z.string().trim().max(600).default(''),
    iconName: z.enum(['Trees', 'Compass', 'Waves', 'Mountain', 'Landmark', 'Sun']).default('Compass'),
    image: imageAssetSchema.default({ url: '', publicId: '' }),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const operatorSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: slugSchema,
    location: z.string().trim().max(140).default(''),
    specialty: z.string().trim().max(180).default(''),
    bio: z.string().trim().max(2500).default(''),
    logo: imageAssetSchema.default({ url: '', publicId: '' }),
    rating: z.number().min(0).max(5).default(0),
    yearsActive: z.number().int().min(0).max(150).default(0),
    toursCompleted: z.number().int().min(0).max(1000000).default(0),
    responseTime: z.string().trim().max(80).default(''),
    verified: z.boolean().default(false),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const blogSchema = z
  .object({
    title: z.string().trim().min(2).max(180),
    titleBn: z.string().trim().max(180).default(''),
    slug: slugSchema,
    excerpt: z.string().trim().max(600).default(''),
    excerptBn: z.string().trim().max(600).default(''),
    contentHtml: z.string().max(50000).default(''),
    contentHtmlBn: z.string().max(50000).default(''),
    category: z.string().trim().max(80).default(''),
    categoryBn: z.string().trim().max(80).default(''),
    author: z.string().trim().max(100).default(''),
    readMinutes: z.number().int().min(1).max(120).default(3),
    coverImage: imageAssetSchema.default({ url: '', publicId: '' }),
    publishedAt: z.string().trim().max(40).optional().nullable(),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const bannerSchema = z
  .object({
    title: z.string().trim().min(2).max(140),
    titleBn: z.string().trim().max(140).default(''),
    slug: slugSchema,
    subtitle: z.string().trim().max(360).default(''),
    subtitleBn: z.string().trim().max(360).default(''),
    badge: z.string().trim().max(60).default(''),
    badgeBn: z.string().trim().max(60).default(''),
    ctaLabel: z.string().trim().max(60).default(''),
    ctaLabelBn: z.string().trim().max(60).default(''),
    ctaHref: safeUrl.default(''),
    image: imageAssetSchema.default({ url: '', publicId: '' }),
    startDate: z.string().trim().max(40).optional().nullable(),
    endDate: z.string().trim().max(40).optional().nullable(),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const serviceSchema = z
  .object({
    title: z.string().trim().min(2).max(140),
    titleBn: z.string().trim().max(140).default(''),
    slug: slugSchema,
    type: z.enum(['air-ticket', 'hajj', 'umrah', 'student-visa', 'other']).default('other'),
    summary: z.string().trim().max(800).default(''),
    summaryBn: z.string().trim().max(800).default(''),
    contentHtml: z.string().max(30000).default(''),
    contentHtmlBn: z.string().max(30000).default(''),
    features: z.array(z.string().trim().max(220)).max(40).default([]),
    featuresBn: z.array(z.string().trim().max(220)).max(40).default([]),
    requiredDocuments: z.array(z.string().trim().max(220)).max(40).default([]),
    requiredDocumentsBn: z.array(z.string().trim().max(220)).max(40).default([]),
    coverImage: imageAssetSchema.default({ url: '', publicId: '' }),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const visaServiceSchema = z
  .object({
    country: z.string().trim().min(2).max(120),
    countryBn: z.string().trim().max(120).default(''),
    slug: slugSchema,
    visaType: z
      .enum(['tourist', 'business', 'student', 'work', 'medical', 'umrah', 'other'])
      .default('other'),
    summary: z.string().trim().max(1000).default(''),
    summaryBn: z.string().trim().max(1000).default(''),
    requiredDocuments: z.array(z.string().trim().max(220)).max(40).default([]),
    requiredDocumentsBn: z.array(z.string().trim().max(220)).max(40).default([]),
    processingTime: z.string().trim().max(160).default(''),
    processingTimeBn: z.string().trim().max(160).default(''),
    notes: z.string().trim().max(2000).default(''),
    notesBn: z.string().trim().max(2000).default(''),
    image: imageAssetSchema.default({ url: '', publicId: '' }),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const popularRouteSchema = z
  .object({
    from: z.string().trim().min(2).max(100),
    fromBn: z.string().trim().max(100).default(''),
    to: z.string().trim().min(2).max(100),
    toBn: z.string().trim().max(100).default(''),
    slug: slugSchema,
    scope: z.enum(['domestic', 'international']).default('international'),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
  })
  .strict();

export const airlineSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: slugSchema,
    scope: z.enum(['domestic', 'international', 'both']).default('both'),
    logo: imageAssetSchema.default({ url: '', publicId: '' }),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
  })
  .strict();

export const faqSchema = z
  .object({
    question: z.string().trim().min(4).max(260),
    questionBn: z.string().trim().max(260).default(''),
    slug: slugSchema,
    answer: z.string().trim().min(4).max(2000),
    answerBn: z.string().trim().max(2000).default(''),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
  })
  .strict();

export const monthlyGuideSchema = z
  .object({
    month: z.enum([
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ]),
    slug: slugSchema,
    summary: z.string().trim().max(600).default(''),
    summaryBn: z.string().trim().max(600).default(''),
    tips: z.string().trim().max(1200).default(''),
    tipsBn: z.string().trim().max(1200).default(''),
    recommendedDestinationSlugs: z.array(z.string().trim().toLowerCase().max(160)).max(20).default([]),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
  })
  .strict();

export const statSchema = z
  .object({
    label: z.string().trim().min(2).max(80),
    slug: slugSchema,
    value: z.string().trim().min(1).max(40),
    detail: z.string().trim().max(100).default(''),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
  })
  .strict();

export const airTicketDetailsSchema = z
  .object({
    scope: z.enum(['domestic', 'international']).default('international'),
    from: z.string().trim().min(2, 'Departure airport is required.').max(120),
    to: z.string().trim().min(2, 'Destination airport is required.').max(120),
    tripType: z.enum(['one-way', 'round-trip']).default('one-way'),
    departureDate: z.string().trim().min(1, 'Departure date is required.').max(40),
    returnDate: z.string().trim().max(40).default(''),
    adults: z.number().int().min(1, 'At least 1 adult is required.').max(99).default(1),
    children: z.number().int().min(0).max(99).default(0),
    infants: z.number().int().min(0).max(99).default(0),
    cabinClass: z.enum(['economy', 'premium-economy', 'business', 'first']).default('economy'),
    preferredAirline: z.string().trim().max(120).default(''),
  })
  .strict()
  .superRefine((val, ctx) => {
    const today = getTodayDhakaIso();
    const fromAirport = findAirportByInput(val.from, val.scope);
    const toAirport = findAirportByInput(val.to, val.scope);

    if (!fromAirport) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['from'],
        message:
          val.scope === 'domestic'
            ? 'Please select a valid Bangladesh departure airport.'
            : 'Please select a valid departure airport from the list.',
      });
    }
    if (!toAirport) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['to'],
        message:
          val.scope === 'domestic'
            ? 'Please select a valid Bangladesh destination airport.'
            : 'Please select a valid destination airport from the list.',
      });
    }
    if (fromAirport && toAirport && fromAirport.code === toAirport.code) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['to'],
        message: 'Departure and destination airports must be different.',
      });
    }

    if (!isValidIsoDate(val.departureDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['departureDate'],
        message: 'Please select a valid departure date.',
      });
    } else if (val.departureDate < today) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['departureDate'],
        message: 'Departure date cannot be in the past.',
      });
    }

    if (val.tripType === 'round-trip') {
      if (!val.returnDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['returnDate'],
          message: 'Return date is required for round-trip requests.',
        });
      } else if (!isValidIsoDate(val.returnDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['returnDate'],
          message: 'Please select a valid return date.',
        });
      } else if (val.returnDate < today) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['returnDate'],
          message: 'Return date cannot be in the past.',
        });
      } else if (isValidIsoDate(val.departureDate) && val.returnDate < val.departureDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['returnDate'],
          message: 'Return date cannot be before departure date.',
        });
      }
    }

    if (val.infants > val.adults) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['infants'],
        message: 'Infants cannot be more than adults.',
      });
    }
  });

export const hotelDetailsSchema = z
  .object({
    scope: z.enum(['domestic', 'international']).default('domestic'),
    destination: z.string().trim().min(2, 'Please enter a city or destination.').max(120),
    checkIn: z.string().trim().min(1, 'Check-in date is required.').max(40),
    checkOut: z.string().trim().min(1, 'Check-out date is required.').max(40),
    rooms: z.number().int().min(1, 'At least 1 room is required.').max(50).default(1),
    adults: z.number().int().min(1, 'At least 1 adult is required.').max(99).default(2),
    children: z.number().int().min(0).max(99).default(0),
    hotelCategory: z.enum(['any', '3-star', '4-star', '5-star']).default('any'),
  })
  .strict()
  .superRefine((val, ctx) => {
    const today = getTodayDhakaIso();

    if (!isValidIsoDate(val.checkIn)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkIn'],
        message: 'Please select a valid check-in date.',
      });
    } else if (val.checkIn < today) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkIn'],
        message: 'Check-in date cannot be in the past.',
      });
    }

    if (!isValidIsoDate(val.checkOut)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkOut'],
        message: 'Please select a valid check-out date.',
      });
    } else if (val.checkOut < today) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkOut'],
        message: 'Check-out date cannot be in the past.',
      });
    } else if (isValidIsoDate(val.checkIn) && val.checkOut <= val.checkIn) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkOut'],
        message: 'Check-out date must be after check-in date.',
      });
    }
  });

export const hajjUmrahDetailsSchema = z
  .object({
    travelMonth: z.string().trim().min(2, 'Preferred travel month is required.').max(60),
    pilgrims: z.number().int().min(1).max(200).default(1),
    hotelPreference: z.string().trim().max(100).default(''),
    roomSharing: z.string().trim().max(80).default(''),
  })
  .strict();

export const studentVisaDetailsSchema = z
  .object({
    preferredCountry: z.string().trim().min(2, 'Preferred country is required.').max(100),
    lastEducation: z.string().trim().max(120).default(''),
    passingYear: z.string().trim().max(20).default(''),
    englishTestScore: z.string().trim().max(80).default(''),
    intake: z.string().trim().max(80).default(''),
  })
  .strict();

export const visaDetailsSchema = z
  .object({
    destinationCountry: z.string().trim().min(2, 'Destination country is required.').max(120),
    visaType: z
      .enum(['tourist', 'business', 'student', 'work', 'medical', 'umrah', 'other'])
      .default('other'),
    expectedTravelDate: z.string().trim().max(40).default(''),
    passportAvailable: z.enum(['yes', 'no']).default('yes'),
  })
  .strict();

const countryCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .length(2, 'Please select a valid country.')
  .refine((code) => isValidCountryCode(code), 'Please select a valid country.');

const optionalEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(180)
  .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please enter a valid email address.')
  .default('');

const leadContextFields = {
  serviceType: z
    .enum(['tour', 'air-ticket', 'hotel', 'hajj', 'umrah', 'visa', 'student-visa', 'other'])
    .default('tour'),
  serviceTitle: z.string().trim().max(160).default(''),
  serviceSlug: z.string().trim().max(160).default(''),
  packageTitle: z.string().trim().max(160).default(''),
  packageSlug: z.string().trim().max(160).default(''),
  details: z.record(z.string(), z.unknown()).optional(),
  source: z.string().trim().max(60).default('website'),
  honeypot: z.string().max(200).optional(),
  captchaToken: z.string().max(4000).optional(),
};

function validateTripDetailsIfApplicable(val, ctx) {
  if (val.serviceType === 'air-ticket') {
    const check = airTicketDetailsSchema.safeParse(val.details || {});
    if (!check.success) {
      for (const issue of check.error.issues) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['details', ...issue.path],
          message: issue.message,
        });
      }
    }
  } else if (val.serviceType === 'hotel') {
    const check = hotelDetailsSchema.safeParse(val.details || {});
    if (!check.success) {
      for (const issue of check.error.issues) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['details', ...issue.path],
          message: issue.message,
        });
      }
    }
  } else if (val.details && Object.keys(val.details).length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['details'],
      message: 'Extra trip details are only allowed for air ticket and hotel enquiries.',
    });
  }
}

export const createLeadSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
    email: optionalEmailSchema,
    phone: z.string().trim().max(40).default(''),
    city: z.string().trim().min(2, 'City must be at least 2 characters.').max(80),
    countryCode: countryCodeSchema.default(DEFAULT_COUNTRY_CODE),
    ...leadContextFields,
  })
  .strict()
  .superRefine((val, ctx) => {
    const hasPhone = Boolean(val.phone && val.phone.trim());
    const hasEmail = Boolean(val.email && val.email.trim());
    if (!hasPhone && !hasEmail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['phone'],
        message: 'Please enter a phone number or an email address.',
      });
    }
    if (hasPhone) {
      const normalized = normalizePhoneNumber(val.phone, val.countryCode);
      if (!normalized.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['phone'],
          message: normalized.error,
        });
      }
    }
    validateTripDetailsIfApplicable(val, ctx);
  })
  .transform((val) => {
    const normalizedPhone = val.phone ? normalizePhoneNumber(val.phone, val.countryCode) : { ok: true, value: '' };
    return {
      ...val,
      phone: normalizedPhone.ok ? normalizedPhone.value : val.phone,
    };
  });

export const createAuthenticatedLeadSchema = z
  .object({
    fullName: z.string().trim().max(120).optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(180)
      .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please enter a valid email address.')
      .optional(),
    phone: z.string().trim().max(40).optional(),
    city: z.string().trim().max(80).optional(),
    countryCode: z
      .string()
      .trim()
      .toUpperCase()
      .refine((v) => !v || isValidCountryCode(v), 'Please select a valid country.')
      .optional(),
    ...leadContextFields,
  })
  .strict()
  .superRefine((val, ctx) => {
    validateTripDetailsIfApplicable(val, ctx);
  });

export const updateLeadSchema = z
  .object({
    status: z.enum(['new', 'contacted', 'closed']).optional(),
    internalNotes: z.string().trim().max(3000).optional(),
  })
  .strict()
  .refine((v) => v.status !== undefined || v.internalNotes !== undefined, {
    message: 'Provide status or internalNotes to update.',
  });

export const userProfileUpdateSchema = z
  .object({
    displayName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
    phone: z.string().trim().max(40).default(''),
    city: z.string().trim().min(2, 'City must be at least 2 characters.').max(80),
    countryCode: countryCodeSchema.default(DEFAULT_COUNTRY_CODE),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.phone && val.phone.trim()) {
      const normalized = normalizePhoneNumber(val.phone, val.countryCode);
      if (!normalized.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['phone'],
          message: normalized.error,
        });
      }
    }
  })
  .transform((val) => {
    const normalizedPhone = val.phone ? normalizePhoneNumber(val.phone, val.countryCode) : { ok: true, value: '' };
    return {
      ...val,
      phone: normalizedPhone.ok ? normalizedPhone.value : val.phone,
    };
  });

export const userAdminUpdateSchema = z
  .object({
    role: z.enum(['user', 'admin']).optional(),
    disabled: z.boolean().optional(),
  })
  .strict()
  .refine((v) => v.role !== undefined || v.disabled !== undefined, {
    message: 'Provide role or disabled status to update.',
  });

export const adminSessionLoginSchema = z
  .object({
    idToken: z.string().trim().min(20, 'Sign-in token is required.').max(8192),
  })
  .strict();

export const adminInviteCreateSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(180)
      .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please enter a valid email address.'),
  })
  .strict();

export const adminInviteInspectSchema = z
  .object({
    token: z.string().trim().min(20, 'Invalid invite link.').max(256),
  })
  .strict();

export const adminInviteAcceptSchema = z
  .object({
    token: z.string().trim().min(20, 'Invalid invite link.').max(256),
    displayName: z.string().trim().max(120).optional(),
    password: z.string().max(128).optional(),
    idToken: z.string().trim().min(20).max(8192).optional(),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.password !== undefined) {
      const check = evaluatePassword(val.password);
      if (!check.isValid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['password'],
          message: check.error,
        });
      }
    }
  });

export const heroSlideSchema = z
  .object({
    image: imageAssetSchema.default({ url: '', publicId: '' }),
    title: z.string().trim().max(140).default(''),
    titleBn: z.string().trim().max(140).default(''),
    subtitle: z.string().trim().max(360).default(''),
    subtitleBn: z.string().trim().max(360).default(''),
    ctaLabel: z.string().trim().max(60).default(''),
    ctaLabelBn: z.string().trim().max(60).default(''),
    ctaHref: safeUrl.default(''),
  })
  .strict();

export const siteSettingsSchema = z
  .object({
    brandName: z.string().trim().min(2).max(120),
    brandNameBn: z.string().trim().max(120).default(''),
    logo: imageAssetSchema.default({ url: '', publicId: '' }),
    heroTitle: z.string().trim().max(140).default(''),
    heroTitleBn: z.string().trim().max(140).default(''),
    heroSubtitle: z.string().trim().max(360).default(''),
    heroSubtitleBn: z.string().trim().max(360).default(''),
    heroImage: imageAssetSchema.default({ url: '', publicId: '' }),
    heroSlides: z.array(heroSlideSchema).max(8).default([]),
    contactEmail: z.string().trim().max(160).refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Invalid email').default(''),
    contactPhone: z.string().trim().max(60).default(''),
    contactPhone2: z.string().trim().max(60).default(''),
    contactAddress: z.string().trim().min(5).max(300),
    contactAddressBn: z.string().trim().max(300).default(''),
    officeHours: z.string().trim().max(140).default(''),
    officeHoursBn: z.string().trim().max(140).default(''),
    whatsappNumber: z.string().trim().max(40).default(''),
    whatsappNumber2: z.string().trim().max(40).default(''),
    facebookUrl: safeUrl.default(''),
    instagramUrl: safeUrl.default(''),
    tiktokUrl: safeUrl.default(''),
    youtubeUrl: safeUrl.default(''),
    aboutText: z.string().max(10000).default(''),
    aboutTextBn: z.string().max(10000).default(''),
    termsText: z.string().max(20000).default(''),
    termsTextBn: z.string().max(20000).default(''),
  })
  .strict();
