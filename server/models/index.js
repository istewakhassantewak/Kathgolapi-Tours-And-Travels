import mongoose, { Schema } from 'mongoose';
import { DEFAULT_OFFICE_ADDRESS } from '../config/env.js';

const ImageAssetSchema = new Schema(
  {
    url: { type: String, default: '', trim: true, maxlength: 600 },
    thumbUrl: { type: String, default: '', trim: true, maxlength: 600 },
    storage: { type: String, enum: ['', 'local'], default: '' },
    path: { type: String, default: '', trim: true, maxlength: 400 },
    publicId: { type: String, default: '', trim: true, maxlength: 240 },
  },
  { _id: false }
);

const ItineraryDaySchema = new Schema(
  {
    day: { type: Number, required: true, min: 1, max: 60 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    titleBn: { type: String, default: '', trim: true, maxlength: 160 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    descriptionBn: { type: String, default: '', trim: true, maxlength: 2000 },
  },
  { _id: false }
);

const packageSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    titleBn: { type: String, default: '', trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    route: { type: String, default: '', trim: true, maxlength: 220 },
    routeBn: { type: String, default: '', trim: true, maxlength: 220 },
    scope: { type: String, enum: ['domestic', 'international'], required: true, index: true },
    packageType: { type: String, enum: ['tour', 'hajj', 'umrah'], default: 'tour', index: true },
    travelerTypes: {
      type: [{ type: String, enum: ['individual', 'couple', 'group'] }],
      default: [],
      index: true,
    },
    destinationSlug: { type: String, default: '', lowercase: true, trim: true, index: true },
    destinationName: { type: String, default: '', trim: true, maxlength: 120 },
    destinationNameBn: { type: String, default: '', trim: true, maxlength: 120 },
    destinationSlugs: { type: [String], default: [], index: true },
    destinationNames: { type: [String], default: [] },
    destinationNamesBn: { type: [String], default: [] },
    categorySlug: { type: String, default: '', lowercase: true, trim: true, index: true },
    categoryName: { type: String, default: '', trim: true, maxlength: 120 },
    operatorSlug: { type: String, default: '', lowercase: true, trim: true, index: true },
    operatorName: { type: String, default: '', trim: true, maxlength: 120 },
    days: { type: Number, required: true, min: 1, max: 60 },
    nights: { type: Number, required: true, min: 0, max: 60 },
    priceFrom: { type: Number, default: null, min: 0, max: 10000000 },
    currency: {
      type: String,
      default: undefined,
      trim: true,
      maxlength: 8,
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    coverImage: { type: ImageAssetSchema, default: () => ({}) },
    gallery: { type: [ImageAssetSchema], default: [] },
    summary: { type: String, default: '', trim: true, maxlength: 800 },
    summaryBn: { type: String, default: '', trim: true, maxlength: 800 },
    overviewHtml: { type: String, default: '', maxlength: 15000 },
    overviewHtmlBn: { type: String, default: '', maxlength: 15000 },
    itinerary: { type: [ItineraryDaySchema], default: [] },
    inclusions: { type: [String], default: [] },
    inclusionsBn: { type: [String], default: [] },
    exclusions: { type: [String], default: [] },
    exclusionsBn: { type: [String], default: [] },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);
packageSchema.index({ published: 1, scope: 1, featured: -1, createdAt: -1 });
packageSchema.index({ title: 'text', route: 'text', destinationName: 'text' });

const destinationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    nameBn: { type: String, default: '', trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    country: { type: String, default: '', trim: true, maxlength: 100 },
    countryBn: { type: String, default: '', trim: true, maxlength: 100 },
    scope: { type: String, enum: ['domestic', 'international'], required: true, index: true },
    tagline: { type: String, default: '', trim: true, maxlength: 220 },
    taglineBn: { type: String, default: '', trim: true, maxlength: 220 },
    description: { type: String, default: '', trim: true, maxlength: 4000 },
    descriptionBn: { type: String, default: '', trim: true, maxlength: 4000 },
    image: { type: ImageAssetSchema, default: () => ({}) },
    bestMonths: { type: [String], default: [] },
    bestMonthsBn: { type: [String], default: [] },
    highlights: { type: [String], default: [] },
    highlightsBn: { type: [String], default: [] },
    startingPrice: { type: Number, default: 0, min: 0 },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const themeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: '', trim: true, maxlength: 600 },
    iconName: { type: String, default: 'Compass', trim: true, maxlength: 40 },
    image: { type: ImageAssetSchema, default: () => ({}) },
    sortOrder: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const operatorSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    location: { type: String, default: '', trim: true, maxlength: 140 },
    specialty: { type: String, default: '', trim: true, maxlength: 180 },
    bio: { type: String, default: '', trim: true, maxlength: 2500 },
    logo: { type: ImageAssetSchema, default: () => ({}) },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    yearsActive: { type: Number, default: 0, min: 0 },
    toursCompleted: { type: Number, default: 0, min: 0 },
    responseTime: { type: String, default: '', trim: true, maxlength: 80 },
    verified: { type: Boolean, default: false },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const blogSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    titleBn: { type: String, default: '', trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    excerpt: { type: String, default: '', trim: true, maxlength: 600 },
    excerptBn: { type: String, default: '', trim: true, maxlength: 600 },
    contentHtml: { type: String, default: '', maxlength: 50000 },
    contentHtmlBn: { type: String, default: '', maxlength: 50000 },
    category: { type: String, default: '', trim: true, maxlength: 80 },
    categoryBn: { type: String, default: '', trim: true, maxlength: 80 },
    author: { type: String, default: '', trim: true, maxlength: 100 },
    readMinutes: { type: Number, default: 3, min: 1, max: 120 },
    coverImage: { type: ImageAssetSchema, default: () => ({}) },
    publishedAt: { type: Date, default: null },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const bannerSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    titleBn: { type: String, default: '', trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    subtitle: { type: String, default: '', trim: true, maxlength: 360 },
    subtitleBn: { type: String, default: '', trim: true, maxlength: 360 },
    badge: { type: String, default: '', trim: true, maxlength: 60 },
    badgeBn: { type: String, default: '', trim: true, maxlength: 60 },
    ctaLabel: { type: String, default: '', trim: true, maxlength: 60 },
    ctaLabelBn: { type: String, default: '', trim: true, maxlength: 60 },
    ctaHref: { type: String, default: '', trim: true, maxlength: 240 },
    image: { type: ImageAssetSchema, default: () => ({}) },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    sortOrder: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const serviceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    titleBn: { type: String, default: '', trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    type: {
      type: String,
      enum: ['air-ticket', 'hajj', 'umrah', 'student-visa', 'other'],
      default: 'other',
      index: true,
    },
    summary: { type: String, default: '', trim: true, maxlength: 800 },
    summaryBn: { type: String, default: '', trim: true, maxlength: 800 },
    contentHtml: { type: String, default: '', maxlength: 30000 },
    contentHtmlBn: { type: String, default: '', maxlength: 30000 },
    features: { type: [String], default: [] },
    featuresBn: { type: [String], default: [] },
    requiredDocuments: { type: [String], default: [] },
    requiredDocumentsBn: { type: [String], default: [] },
    coverImage: { type: ImageAssetSchema, default: () => ({}) },
    priceFrom: { type: Number, default: null, min: 0, max: 10000000 },
    sortOrder: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const visaServiceSchema = new Schema(
  {
    country: { type: String, required: true, trim: true, maxlength: 120, index: true },
    countryBn: { type: String, default: '', trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    visaType: {
      type: String,
      enum: ['tourist', 'business', 'student', 'work', 'medical', 'umrah', 'other'],
      default: 'other',
      index: true,
    },
    summary: { type: String, default: '', trim: true, maxlength: 1000 },
    summaryBn: { type: String, default: '', trim: true, maxlength: 1000 },
    requiredDocuments: { type: [String], default: [] },
    requiredDocumentsBn: { type: [String], default: [] },
    processingTime: { type: String, default: '', trim: true, maxlength: 160 },
    processingTimeBn: { type: String, default: '', trim: true, maxlength: 160 },
    fee: { type: Number, default: null, min: 0, max: 10000000 },
    notes: { type: String, default: '', trim: true, maxlength: 2000 },
    notesBn: { type: String, default: '', trim: true, maxlength: 2000 },
    image: { type: ImageAssetSchema, default: () => ({}) },
    sortOrder: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);
visaServiceSchema.index({ published: 1, visaType: 1, sortOrder: 1 });

const seedMetaSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    seededAt: { type: Date, default: Date.now },
    summary: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const popularRouteSchema = new Schema(
  {
    from: { type: String, required: true, trim: true, maxlength: 100 },
    fromBn: { type: String, default: '', trim: true, maxlength: 100 },
    to: { type: String, required: true, trim: true, maxlength: 100 },
    toBn: { type: String, default: '', trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    scope: { type: String, enum: ['domestic', 'international'], default: 'international', index: true },
    fare: { type: Number, default: null, min: 0, max: 10000000 },
    sortOrder: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const airlineSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    scope: {
      type: String,
      enum: ['domestic', 'international', 'both'],
      default: 'both',
      index: true,
    },
    logo: { type: ImageAssetSchema, default: () => ({}) },
    sortOrder: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const faqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 260 },
    questionBn: { type: String, default: '', trim: true, maxlength: 260 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    answer: { type: String, required: true, trim: true, maxlength: 2000 },
    answerBn: { type: String, default: '', trim: true, maxlength: 2000 },
    sortOrder: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const monthlyGuideSchema = new Schema(
  {
    month: {
      type: String,
      required: true,
      enum: [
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
      ],
    },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    summary: { type: String, default: '', trim: true, maxlength: 600 },
    summaryBn: { type: String, default: '', trim: true, maxlength: 600 },
    tips: { type: String, default: '', trim: true, maxlength: 1200 },
    tipsBn: { type: String, default: '', trim: true, maxlength: 1200 },
    recommendedDestinationSlugs: { type: [String], default: [] },
    sortOrder: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const statSchema = new Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    value: { type: String, required: true, trim: true, maxlength: 40 },
    detail: { type: String, default: '', trim: true, maxlength: 100 },
    sortOrder: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const leadSchema = new Schema(
  {
    userId: { type: String, default: null, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, default: '', lowercase: true, trim: true, maxlength: 180, index: true },
    phone: { type: String, required: false, default: '', trim: true, maxlength: 40 },
    city: { type: String, default: '', trim: true, maxlength: 80 },
    countryCode: { type: String, default: '', uppercase: true, trim: true, maxlength: 2 },
    country: { type: String, default: '', trim: true, maxlength: 100 },
    serviceType: {
      type: String,
      enum: ['tour', 'air-ticket', 'hotel', 'hajj', 'umrah', 'visa', 'student-visa', 'other'],
      default: 'tour',
      index: true,
    },
    serviceTitle: { type: String, default: '', trim: true, maxlength: 160 },
    serviceSlug: { type: String, default: '', trim: true, maxlength: 160 },
    destination: { type: String, default: '', trim: true, maxlength: 160 },
    packageTitle: { type: String, default: '', trim: true, maxlength: 160 },
    packageSlug: { type: String, default: '', trim: true, maxlength: 160 },
    travelDate: { type: String, default: '', trim: true, maxlength: 40 },
    duration: { type: String, default: '', trim: true, maxlength: 40 },
    travelers: { type: Number, default: 1, min: 1, max: 200 },
    budget: { type: String, default: '', trim: true, maxlength: 80 },
    details: { type: Schema.Types.Mixed, default: {} },
    internalNotes: { type: String, default: '', trim: true, maxlength: 3000 },
    message: { type: String, default: '', trim: true, maxlength: 2000 },
    source: { type: String, default: 'website', trim: true, maxlength: 60 },
    status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new', index: true },
  },
  { timestamps: true }
);
leadSchema.index({ createdAt: -1 });
leadSchema.index({ serviceType: 1, status: 1, createdAt: -1 });

const userSchema = new Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    displayName: { type: String, default: '', trim: true, maxlength: 120 },
    phone: { type: String, default: '', trim: true, maxlength: 40 },
    city: { type: String, default: '', trim: true, maxlength: 80 },
    countryCode: { type: String, default: '', uppercase: true, trim: true, maxlength: 2 },
    country: { type: String, default: '', trim: true, maxlength: 100 },
    role: { type: String, enum: ['user', 'admin', 'owner'], default: 'user' },
    emailVerified: { type: Boolean, default: false },
    savedPackages: { type: [String], default: [] },
    disabled: { type: Boolean, default: false },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);
userSchema.index(
  { role: 1 },
  { unique: true, partialFilterExpression: { role: 'owner' } }
);

const adminSessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    csrfToken: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    firebaseUid: { type: String, required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: ['admin', 'owner'], required: true },
    lastActivityAt: { type: Date, required: true, default: Date.now },
    reauthAt: { type: Date, required: true, default: Date.now },
    expiresAt: { type: Date, required: true },
    ip: { type: String, default: '', trim: true, maxlength: 80 },
    userAgent: { type: String, default: '', trim: true, maxlength: 260 },
  },
  { timestamps: true }
);
adminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
adminSessionSchema.index({ firebaseUid: 1, expiresAt: -1 });

const adminInviteSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 180, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    role: { type: String, enum: ['admin'], default: 'admin' },
    invitedByUid: { type: String, required: true },
    invitedByEmail: { type: String, required: true, lowercase: true, trim: true },
    deliveryMethod: { type: String, enum: ['email', 'manual'], default: 'manual' },
    emailSent: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true, index: true },
    usedAt: { type: Date, default: null },
    usedByUid: { type: String, default: '' },
    revokedAt: { type: Date, default: null },
    revokedByEmail: { type: String, default: '' },
  },
  { timestamps: true }
);
adminInviteSchema.index({ email: 1, usedAt: 1, revokedAt: 1, expiresAt: -1 });

const HeroSlideSchema = new Schema(
  {
    image: { type: ImageAssetSchema, default: () => ({}) },
    title: { type: String, default: '', trim: true, maxlength: 140 },
    titleBn: { type: String, default: '', trim: true, maxlength: 140 },
    subtitle: { type: String, default: '', trim: true, maxlength: 360 },
    subtitleBn: { type: String, default: '', trim: true, maxlength: 360 },
    ctaLabel: { type: String, default: '', trim: true, maxlength: 60 },
    ctaLabelBn: { type: String, default: '', trim: true, maxlength: 60 },
    ctaHref: { type: String, default: '', trim: true, maxlength: 240 },
  },
  { _id: false }
);

const siteSettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true, immutable: true },
    brandName: { type: String, default: 'Kathgolapi Tours and Travels', trim: true, maxlength: 120 },
    brandNameBn: { type: String, default: '', trim: true, maxlength: 120 },
    logo: { type: ImageAssetSchema, default: () => ({}) },
    heroTitle: { type: String, default: '', trim: true, maxlength: 140 },
    heroTitleBn: { type: String, default: '', trim: true, maxlength: 140 },
    heroSubtitle: { type: String, default: '', trim: true, maxlength: 360 },
    heroSubtitleBn: { type: String, default: '', trim: true, maxlength: 360 },
    heroImage: { type: ImageAssetSchema, default: () => ({}) },
    heroSlides: { type: [HeroSlideSchema], default: [] },
    contactEmail: { type: String, default: '', trim: true, maxlength: 160 },
    contactPhone: { type: String, default: '', trim: true, maxlength: 60 },
    contactPhone2: { type: String, default: '', trim: true, maxlength: 60 },
    contactAddress: { type: String, default: DEFAULT_OFFICE_ADDRESS, trim: true, maxlength: 300 },
    contactAddressBn: { type: String, default: '', trim: true, maxlength: 300 },
    officeHours: { type: String, default: '', trim: true, maxlength: 140 },
    officeHoursBn: { type: String, default: '', trim: true, maxlength: 140 },
    whatsappNumber: { type: String, default: '', trim: true, maxlength: 40 },
    whatsappNumber2: { type: String, default: '', trim: true, maxlength: 40 },
    facebookUrl: { type: String, default: '', trim: true, maxlength: 240 },
    instagramUrl: { type: String, default: '', trim: true, maxlength: 240 },
    tiktokUrl: { type: String, default: '', trim: true, maxlength: 240 },
    youtubeUrl: { type: String, default: '', trim: true, maxlength: 240 },
    aboutText: { type: String, default: '', maxlength: 10000 },
    aboutTextBn: { type: String, default: '', maxlength: 10000 },
    termsText: { type: String, default: '', maxlength: 20000 },
    termsTextBn: { type: String, default: '', maxlength: 20000 },
  },
  { timestamps: true }
);

const auditLogSchema = new Schema(
  {
    adminUid: { type: String, required: true, index: true },
    adminEmail: { type: String, required: true },
    action: { type: String, required: true, trim: true, maxlength: 40 },
    resource: { type: String, required: true, trim: true, maxlength: 60, index: true },
    resourceId: { type: String, default: '', trim: true, maxlength: 120 },
    summary: { type: String, default: '', trim: true, maxlength: 300 },
    ip: { type: String, default: '', trim: true, maxlength: 80 },
  },
  { timestamps: true }
);
auditLogSchema.index({ createdAt: -1 });

export const Package = mongoose.models.Package || mongoose.model('Package', packageSchema);
export const Destination = mongoose.models.Destination || mongoose.model('Destination', destinationSchema);
export const Theme = mongoose.models.Theme || mongoose.model('Theme', themeSchema);
export const Operator = mongoose.models.Operator || mongoose.model('Operator', operatorSchema);
export const Blog = mongoose.models.Blog || mongoose.model('Blog', blogSchema);
export const Banner = mongoose.models.Banner || mongoose.model('Banner', bannerSchema);
export const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);
export const VisaService = mongoose.models.VisaService || mongoose.model('VisaService', visaServiceSchema);
export const SeedMeta = mongoose.models.SeedMeta || mongoose.model('SeedMeta', seedMetaSchema);
export const PopularRoute = mongoose.models.PopularRoute || mongoose.model('PopularRoute', popularRouteSchema);
export const Airline = mongoose.models.Airline || mongoose.model('Airline', airlineSchema);
export const Faq = mongoose.models.Faq || mongoose.model('Faq', faqSchema);
export const MonthlyGuide = mongoose.models.MonthlyGuide || mongoose.model('MonthlyGuide', monthlyGuideSchema);
export const Stat = mongoose.models.Stat || mongoose.model('Stat', statSchema);
export const Lead = mongoose.models.Lead || mongoose.model('Lead', leadSchema);
export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const AdminSession = mongoose.models.AdminSession || mongoose.model('AdminSession', adminSessionSchema);
export const AdminInvite = mongoose.models.AdminInvite || mongoose.model('AdminInvite', adminInviteSchema);
export const SiteSettings = mongoose.models.SiteSettings || mongoose.model('SiteSettings', siteSettingsSchema);
export const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
