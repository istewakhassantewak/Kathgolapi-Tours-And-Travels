import { z } from 'zod';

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
    description: z.string().trim().max(2000).default(''),
  })
  .strict();

export const packageSchema = z
  .object({
    title: z.string().trim().min(2).max(140),
    slug: slugSchema,
    route: z.string().trim().max(220).default(''),
    scope: z.enum(['domestic', 'international']),
    packageType: z.enum(['tour', 'hajj', 'umrah']).default('tour'),
    destinationSlug: z.string().trim().toLowerCase().max(160).default(''),
    destinationName: z.string().trim().max(120).default(''),
    destinationSlugs: z.array(z.string().trim().toLowerCase().max(160)).max(12).default([]),
    destinationNames: z.array(z.string().trim().max(120)).max(12).default([]),
    categorySlug: z.string().trim().toLowerCase().max(160).default(''),
    categoryName: z.string().trim().max(120).default(''),
    operatorSlug: z.string().trim().toLowerCase().max(160).default(''),
    operatorName: z.string().trim().max(120).default(''),
    days: z.number().int().min(1).max(60),
    nights: z.number().int().min(0).max(60),
    priceFrom: z.number().min(0).max(10000000),
    currency: z.string().trim().max(8).optional().transform(() => 'BDT'),
    rating: z.number().min(0).max(5).default(0),
    reviewCount: z.number().int().min(0).max(1000000).default(0),
    coverImage: imageAssetSchema.default({ url: '', publicId: '' }),
    gallery: z.array(imageAssetSchema).max(12).default([]),
    summary: z.string().trim().max(800).default(''),
    overviewHtml: z.string().max(15000).default(''),
    itinerary: z.array(itineraryDaySchema).max(40).default([]),
    inclusions: z.array(z.string().trim().max(200)).max(40).default([]),
    exclusions: z.array(z.string().trim().max(200)).max(40).default([]),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const destinationSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: slugSchema,
    country: z.string().trim().max(100).default(''),
    scope: z.enum(['domestic', 'international']),
    tagline: z.string().trim().max(220).default(''),
    description: z.string().trim().max(4000).default(''),
    image: imageAssetSchema.default({ url: '', publicId: '' }),
    bestMonths: z.array(z.string().trim().max(20)).max(12).default([]),
    highlights: z.array(z.string().trim().max(160)).max(24).default([]),
    startingPrice: z.number().min(0).max(10000000).default(0),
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
    slug: slugSchema,
    excerpt: z.string().trim().max(600).default(''),
    contentHtml: z.string().max(50000).default(''),
    category: z.string().trim().max(80).default(''),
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
    slug: slugSchema,
    subtitle: z.string().trim().max(360).default(''),
    badge: z.string().trim().max(60).default(''),
    ctaLabel: z.string().trim().max(60).default(''),
    ctaHref: safeUrl.default(''),
    image: imageAssetSchema.default({ url: '', publicId: '' }),
    startDate: z.string().trim().max(40).optional().nullable(),
    endDate: z.string().trim().max(40).optional().nullable(),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

const optionalPriceSchema = z
  .union([z.number().min(0).max(10000000), z.null(), z.literal('')])
  .optional()
  .transform((v) => (v === '' || v === undefined ? null : v));

export const serviceSchema = z
  .object({
    title: z.string().trim().min(2).max(140),
    slug: slugSchema,
    type: z.enum(['air-ticket', 'hajj', 'umrah', 'student-visa', 'other']).default('other'),
    summary: z.string().trim().max(800).default(''),
    contentHtml: z.string().max(30000).default(''),
    features: z.array(z.string().trim().max(220)).max(40).default([]),
    requiredDocuments: z.array(z.string().trim().max(220)).max(40).default([]),
    coverImage: imageAssetSchema.default({ url: '', publicId: '' }),
    priceFrom: optionalPriceSchema,
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const visaServiceSchema = z
  .object({
    country: z.string().trim().min(2).max(120),
    slug: slugSchema,
    visaType: z
      .enum(['tourist', 'business', 'student', 'work', 'medical', 'umrah', 'other'])
      .default('other'),
    summary: z.string().trim().max(1000).default(''),
    requiredDocuments: z.array(z.string().trim().max(220)).max(40).default([]),
    processingTime: z.string().trim().max(160).default(''),
    fee: optionalPriceSchema,
    notes: z.string().trim().max(2000).default(''),
    image: imageAssetSchema.default({ url: '', publicId: '' }),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
  })
  .strict();

export const popularRouteSchema = z
  .object({
    from: z.string().trim().min(2).max(100),
    to: z.string().trim().min(2).max(100),
    slug: slugSchema,
    scope: z.enum(['domestic', 'international']).default('international'),
    fare: optionalPriceSchema,
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
  })
  .strict();

export const airlineSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: slugSchema,
    logo: imageAssetSchema.default({ url: '', publicId: '' }),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
  })
  .strict();

export const faqSchema = z
  .object({
    question: z.string().trim().min(4).max(260),
    slug: slugSchema,
    answer: z.string().trim().min(4).max(2000),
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
    tips: z.string().trim().max(1200).default(''),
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
    from: z.string().trim().min(2, 'Departure city/airport is required.').max(100),
    to: z.string().trim().min(2, 'Destination city/airport is required.').max(100),
    tripType: z.enum(['one-way', 'round-trip']).default('one-way'),
    departureDate: z.string().trim().min(1, 'Departure date is required.').max(40),
    returnDate: z.string().trim().max(40).default(''),
    adults: z.number().int().min(1).max(99).default(1),
    children: z.number().int().min(0).max(99).default(0),
    infants: z.number().int().min(0).max(99).default(0),
    cabinClass: z.enum(['economy', 'premium-economy', 'business', 'first']).default('economy'),
    preferredAirline: z.string().trim().max(100).default(''),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.tripType === 'round-trip' && !val.returnDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['returnDate'],
        message: 'Return date is required for round-trip requests.',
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

export const createLeadSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(180)
      .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Invalid email address.')
      .default(''),
    phone: z.string().trim().min(6).max(40),
    serviceType: z.enum(['tour', 'air-ticket', 'hajj', 'umrah', 'visa', 'student-visa', 'other']).default('tour'),
    serviceTitle: z.string().trim().max(160).default(''),
    serviceSlug: z.string().trim().max(160).default(''),
    destination: z.string().trim().max(160).default(''),
    packageTitle: z.string().trim().max(160).default(''),
    packageSlug: z.string().trim().max(160).default(''),
    travelDate: z.string().trim().max(40).default(''),
    duration: z.string().trim().max(40).default(''),
    travelers: z.number().int().min(1).max(200).default(1),
    budget: z.string().trim().max(80).default(''),
    details: z.record(z.string(), z.unknown()).optional().default({}),
    message: z.string().trim().max(2000).default(''),
    source: z.string().trim().max(60).default('website'),
    honeypot: z.string().max(200).optional(),
    captchaToken: z.string().max(4000).optional(),
  })
  .strict()
  .superRefine((val, ctx) => {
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
    } else if (val.serviceType === 'hajj' || val.serviceType === 'umrah') {
      const check = hajjUmrahDetailsSchema.safeParse(val.details || {});
      if (!check.success) {
        for (const issue of check.error.issues) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['details', ...issue.path],
            message: issue.message,
          });
        }
      }
    } else if (val.serviceType === 'visa') {
      const check = visaDetailsSchema.safeParse(val.details || {});
      if (!check.success) {
        for (const issue of check.error.issues) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['details', ...issue.path],
            message: issue.message,
          });
        }
      }
    } else if (val.serviceType === 'student-visa') {
      const check = studentVisaDetailsSchema.safeParse(val.details || {});
      if (!check.success) {
        for (const issue of check.error.issues) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['details', ...issue.path],
            message: issue.message,
          });
        }
      }
    }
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
    displayName: z.string().trim().min(1).max(120),
    phone: z.string().trim().max(40).default(''),
  })
  .strict();

export const userAdminUpdateSchema = z
  .object({
    role: z.enum(['user', 'admin']).optional(),
    disabled: z.boolean().optional(),
  })
  .strict();

export const siteSettingsSchema = z
  .object({
    brandName: z.string().trim().min(2).max(120),
    logo: imageAssetSchema.default({ url: '', publicId: '' }),
    heroTitle: z.string().trim().max(140).default(''),
    heroSubtitle: z.string().trim().max(360).default(''),
    heroImage: imageAssetSchema.default({ url: '', publicId: '' }),
    contactEmail: z.string().trim().max(160).refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Invalid email').default(''),
    contactPhone: z.string().trim().max(60).default(''),
    contactPhone2: z.string().trim().max(60).default(''),
    contactAddress: z.string().trim().min(5).max(300),
    officeHours: z.string().trim().max(140).default(''),
    whatsappNumber: z.string().trim().max(40).default(''),
    whatsappNumber2: z.string().trim().max(40).default(''),
    facebookUrl: safeUrl.default(''),
    instagramUrl: safeUrl.default(''),
    youtubeUrl: safeUrl.default(''),
    aboutText: z.string().max(10000).default(''),
    termsText: z.string().max(20000).default(''),
  })
  .strict();
