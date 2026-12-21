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
    destinationSlug: z.string().trim().toLowerCase().max(160).default(''),
    destinationName: z.string().trim().max(120).default(''),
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
    sortOrder: z.number().int().min(0).max(1000).default(0),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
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

export const createLeadSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().toLowerCase().max(180).pipe(z.email()),
    phone: z.string().trim().min(6).max(40),
    destination: z.string().trim().max(160).default(''),
    packageTitle: z.string().trim().max(160).default(''),
    packageSlug: z.string().trim().max(160).default(''),
    travelDate: z.string().trim().max(40).default(''),
    duration: z.string().trim().max(40).default(''),
    travelers: z.number().int().min(1).max(200).default(1),
    budget: z.string().trim().max(80).default(''),
    message: z.string().trim().max(2000).default(''),
    source: z.string().trim().max(60).default('website'),
    honeypot: z.string().max(200).optional(),
    captchaToken: z.string().max(4000).optional(),
  })
  .strict();

export const updateLeadSchema = z
  .object({
    status: z.enum(['new', 'contacted', 'closed']),
  })
  .strict();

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
    contactAddress: z.string().trim().min(5).max(300),
    officeHours: z.string().trim().max(140).default(''),
    whatsappNumber: z.string().trim().max(40).default(''),
    facebookUrl: safeUrl.default(''),
    instagramUrl: safeUrl.default(''),
    youtubeUrl: safeUrl.default(''),
    aboutText: z.string().max(10000).default(''),
    termsText: z.string().max(20000).default(''),
  })
  .strict();
