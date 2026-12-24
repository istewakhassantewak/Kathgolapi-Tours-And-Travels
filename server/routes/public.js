import { Router } from 'express';
import { z } from 'zod';
import { isDatabaseReady } from '../config/db.js';
import { DEFAULT_OFFICE_ADDRESS, env, isFirebaseConfigured } from '../config/env.js';
import { ensureUploadDirWritable } from '../config/storage.js';
import {
  Airline,
  Banner,
  Blog,
  Destination,
  Faq,
  Lead,
  MonthlyGuide,
  Operator,
  Package,
  PopularRoute,
  Service,
  SiteSettings,
  Stat,
  Theme,
  VisaService,
} from '../models/index.js';
import { optionalAuth } from '../middleware/auth.js';
import { enquiryLimiter, verifyPublicFormProtection } from '../middleware/security.js';
import { publicCacheMiddleware } from '../utils/cache.js';
import { sendNewLeadNotification } from '../utils/mailer.js';
import { activeBannerFilter, escapeRegex, parsePagination, stripPlainText } from '../utils/sanitize.js';
import { findAirportByInput, formatAirportLabel } from '../utils/airports.js';
import { getCountryName, isValidCountryCode } from '../utils/countries.js';
import {
  airTicketDetailsSchema,
  createAuthenticatedLeadSchema,
  createLeadSchema,
  hotelDetailsSchema,
  tourDetailsSchema,
} from '../utils/validators.js';

const router = Router();

async function getSettingsDoc() {
  const existing = await SiteSettings.findOne({ key: 'main' }).lean();
  if (existing) {
    return {
      ...existing,
      brandNameBn: existing.brandNameBn || '',
      heroTitleBn: existing.heroTitleBn || '',
      heroSubtitleBn: existing.heroSubtitleBn || '',
      contactAddressBn: existing.contactAddressBn || '',
      officeHoursBn: existing.officeHoursBn || '',
      aboutTextBn: existing.aboutTextBn || '',
      termsTextBn: existing.termsTextBn || '',
      contactPhone2: existing.contactPhone2 || '',
      whatsappNumber2: existing.whatsappNumber2 || '',
      tiktokUrl: existing.tiktokUrl || '',
      heroSlides: Array.isArray(existing.heroSlides) ? existing.heroSlides : [],
    };
  }
  return {
    brandName: 'Kathgolapi Tours and Travels',
    brandNameBn: '',
    logo: { url: '', publicId: '' },
    heroTitle: '',
    heroTitleBn: '',
    heroSubtitle: '',
    heroSubtitleBn: '',
    heroImage: { url: '', publicId: '' },
    heroSlides: [],
    contactEmail: '',
    contactPhone: '',
    contactPhone2: '',
    contactAddress: DEFAULT_OFFICE_ADDRESS,
    contactAddressBn: '',
    officeHours: '',
    officeHoursBn: '',
    whatsappNumber: '',
    whatsappNumber2: '',
    facebookUrl: '',
    instagramUrl: '',
    tiktokUrl: '',
    youtubeUrl: '',
    aboutText: '',
    aboutTextBn: '',
    termsText: '',
    termsTextBn: '',
  };
}

router.get('/health', async (_req, res) => {
  const uploadsWritable = await ensureUploadDirWritable();
  res.json({
    ok: true,
    service: 'Kathgolapi Tours and Travels API',
    databaseReady: isDatabaseReady(),
    firebaseConfigured: isFirebaseConfigured(),
    imageStorage: 'local',
    uploadsWritable,
    captchaProvider: env.captchaProvider,
  });
});

const HIDDEN_PRICE_KEYS = new Set([
  'priceFrom',
  'currency',
  'startingPrice',
  'fare',
  'fee',
  'budget',
]);

function stripPriceFieldsDeep(value) {
  if (Array.isArray(value)) {
    return value.map(stripPriceFieldsDeep);
  }
  if (!value || typeof value !== 'object') {
    return value;
  }
  if (
    value instanceof Date ||
    value instanceof Buffer ||
    value._bsontype === 'ObjectId' ||
    typeof value.toHexString === 'function'
  ) {
    return value;
  }
  const plain = typeof value.toObject === 'function' ? value.toObject() : value;
  if (
    plain instanceof Date ||
    plain instanceof Buffer ||
    plain._bsontype === 'ObjectId' ||
    typeof plain.toHexString === 'function'
  ) {
    return plain;
  }
  const out = {};
  for (const [k, v] of Object.entries(plain)) {
    if (HIDDEN_PRICE_KEYS.has(k)) continue;
    out[k] = stripPriceFieldsDeep(v);
  }
  return out;
}

const publicGetCache = publicCacheMiddleware(45_000);
router.use('/public', (req, res, next) => {
  if (req.method === 'GET') {
    return publicGetCache(req, res, () => {
      const cachedJson = res.json.bind(res);
      res.json = (payload) => cachedJson(stripPriceFieldsDeep(payload));
      next();
    });
  }
  return next();
});

router.get('/public/settings', async (_req, res, next) => {
  try {
    res.json(await getSettingsDoc());
  } catch (err) {
    next(err);
  }
});

router.get('/public/navigation', async (_req, res, next) => {
  try {
    if (!isDatabaseReady()) {
      return res.status(503).json({ error: 'Database is temporarily unavailable.' });
    }
    const [settings, services, visaServices, operators, blogs] = await Promise.all([
      getSettingsDoc(),
      Service.countDocuments({ published: true }),
      VisaService.countDocuments({ published: true }),
      Operator.countDocuments({ published: true }),
      Blog.countDocuments({ published: true }),
    ]);
    res.setHeader('Cache-Control', 'public, max-age=15, must-revalidate');
    res.json({
      settings,
      counts: { services, visaServices, operators, blogs },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/public/home', async (_req, res, next) => {
  try {
    const [
      settings,
      stats,
      services,
      visaServices,
      airTicketService,
      domesticPackages,
      internationalPackages,
      operators,
      domesticDestinations,
      internationalDestinations,
      themes,
      monthlyGuides,
      banners,
      blogs,
      faqs,
    ] = await Promise.all([
      getSettingsDoc(),
      Stat.find({ published: true }).sort({ sortOrder: 1, createdAt: 1 }).limit(8).lean(),
      Service.find({ published: true }).sort({ sortOrder: 1, featured: -1, createdAt: -1 }).limit(8).lean(),
      VisaService.find({ published: true }).sort({ sortOrder: 1, featured: -1, createdAt: -1 }).limit(8).lean(),
      Service.findOne({ published: true, type: 'air-ticket' }).sort({ sortOrder: 1, featured: -1 }).select('slug').lean(),
      Package.find({ published: true, scope: 'domestic' }).sort({ featured: -1, createdAt: -1 }).limit(4).lean(),
      Package.find({ published: true, scope: 'international' }).sort({ featured: -1, createdAt: -1 }).limit(4).lean(),
      Operator.find({ published: true }).sort({ featured: -1, rating: -1 }).limit(4).lean(),
      Destination.find({ published: true, scope: 'domestic' }).sort({ featured: -1, createdAt: -1 }).limit(4).lean(),
      Destination.find({ published: true, scope: 'international' }).sort({ featured: -1, createdAt: -1 }).limit(4).lean(),
      Theme.find({ published: true }).sort({ sortOrder: 1, createdAt: 1 }).limit(6).lean(),
      MonthlyGuide.find({ published: true }).sort({ sortOrder: 1 }).limit(12).lean(),
      Banner.find(activeBannerFilter()).sort({ sortOrder: 1, createdAt: -1 }).limit(4).lean(),
      Blog.find({ published: true }).sort({ featured: -1, publishedAt: -1, createdAt: -1 }).limit(4).lean(),
      Faq.find({ published: true }).sort({ sortOrder: 1, createdAt: 1 }).limit(12).lean(),
    ]);

    res.json({
      settings,
      stats,
      services,
      visaServices,
      airTicketServiceSlug: airTicketService?.slug || '',
      domesticPackages,
      internationalPackages,
      operators,
      domesticDestinations,
      internationalDestinations,
      themes,
      monthlyGuides,
      banners,
      blogs,
      faqs,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/public/packages', async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 9, 50);
    const filter = { published: true };

    if (req.query.scope === 'domestic' || req.query.scope === 'international') {
      filter.scope = req.query.scope;
    }
    const requestedPkgType = String(req.query.packageType || '');
    if (requestedPkgType === 'umrah' || requestedPkgType === 'hajj') {
      filter.packageType = { $in: ['umrah', 'hajj'] };
    } else if (requestedPkgType === 'tour') {
      filter.packageType = 'tour';
    }
    const requestedTravelerType = String(req.query.travelerType || '').trim().toLowerCase();
    if (
      requestedTravelerType === 'individual' ||
      requestedTravelerType === 'couple' ||
      requestedTravelerType === 'group'
    ) {
      filter.travelerTypes = requestedTravelerType;
    }
    if (typeof req.query.category === 'string' && req.query.category.trim()) {
      filter.categorySlug = req.query.category.trim().toLowerCase();
    }
    const andClauses = [];
    if (typeof req.query.destination === 'string' && req.query.destination.trim()) {
      const destSlug = req.query.destination.trim().toLowerCase();
      andClauses.push({ $or: [{ destinationSlug: destSlug }, { destinationSlugs: destSlug }] });
    }
    if (typeof req.query.operator === 'string' && req.query.operator.trim()) {
      filter.operatorSlug = req.query.operator.trim().toLowerCase();
    }
    if (typeof req.query.duration === 'string') {
      if (req.query.duration === '1-3') filter.nights = { $gte: 1, $lte: 3 };
      else if (req.query.duration === '4-6') filter.nights = { $gte: 4, $lte: 6 };
      else if (req.query.duration === '7-9') filter.nights = { $gte: 7, $lte: 9 };
      else if (req.query.duration === '10+') filter.nights = { $gte: 10 };
    }
    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      const rx = new RegExp(escapeRegex(req.query.q.trim().slice(0, 80)), 'i');
      andClauses.push({
        $or: [{ title: rx }, { route: rx }, { destinationName: rx }, { destinationNames: rx }, { categoryName: rx }],
      });
    }
    if (andClauses.length > 0) filter.$and = andClauses;

    let sort = { featured: -1, createdAt: -1 };
    if (req.query.sort === 'rating') sort = { rating: -1 };

    const [items, total] = await Promise.all([
      Package.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Package.countDocuments(filter),
    ]);

    res.json({ items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    next(err);
  }
});

router.get('/public/packages/:slug', async (req, res, next) => {
  try {
    const item = await Package.findOne({ slug: req.params.slug.toLowerCase(), published: true }).lean();
    if (!item) return res.status(404).json({ error: 'Package not found.' });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.get('/public/destinations', async (req, res, next) => {
  try {
    const filter = { published: true };
    if (req.query.scope === 'domestic' || req.query.scope === 'international') {
      filter.scope = req.query.scope;
    }
    const items = await Destination.find(filter).sort({ featured: -1, name: 1 }).limit(100).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/public/destinations/:slug', async (req, res, next) => {
  try {
    const slug = req.params.slug.toLowerCase();
    const [item, packages] = await Promise.all([
      Destination.findOne({ slug, published: true }).lean(),
      Package.find({
        published: true,
        $or: [{ destinationSlug: slug }, { destinationSlugs: slug }],
      })
        .limit(24)
        .lean(),
    ]);
    if (!item) return res.status(404).json({ error: 'Destination not found.' });
    res.json({ ...item, packages });
  } catch (err) {
    next(err);
  }
});

router.get('/public/themes', async (_req, res, next) => {
  try {
    const items = await Theme.find({ published: true }).sort({ sortOrder: 1, name: 1 }).limit(50).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/public/themes/:slug', async (req, res, next) => {
  try {
    const slug = req.params.slug.toLowerCase();
    const [item, packages] = await Promise.all([
      Theme.findOne({ slug, published: true }).lean(),
      Package.find({ categorySlug: slug, published: true }).limit(24).lean(),
    ]);
    if (!item) return res.status(404).json({ error: 'Theme not found.' });
    res.json({ ...item, packages });
  } catch (err) {
    next(err);
  }
});

router.get('/public/operators', async (_req, res, next) => {
  try {
    const items = await Operator.find({ published: true }).sort({ featured: -1, rating: -1 }).limit(100).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/public/operators/:slug', async (req, res, next) => {
  try {
    const slug = req.params.slug.toLowerCase();
    const [item, packages] = await Promise.all([
      Operator.findOne({ slug, published: true }).lean(),
      Package.find({ operatorSlug: slug, published: true }).limit(24).lean(),
    ]);
    if (!item) return res.status(404).json({ error: 'Operator not found.' });
    res.json({ ...item, packages });
  } catch (err) {
    next(err);
  }
});

router.get('/public/blogs', async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 9, 50);
    const [items, total] = await Promise.all([
      Blog.find({ published: true })
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Blog.countDocuments({ published: true }),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    next(err);
  }
});

router.get('/public/blogs/:slug', async (req, res, next) => {
  try {
    const item = await Blog.findOne({ slug: req.params.slug.toLowerCase(), published: true }).lean();
    if (!item) return res.status(404).json({ error: 'Article not found.' });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.get('/public/monthly-guides', async (_req, res, next) => {
  try {
    const items = await MonthlyGuide.find({ published: true }).sort({ sortOrder: 1 }).limit(12).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/public/banners', async (_req, res, next) => {
  try {
    const items = await Banner.find(activeBannerFilter()).sort({ sortOrder: 1 }).limit(10).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/public/services', async (req, res, next) => {
  try {
    const filter = { published: true };
    if (['air-ticket', 'hajj', 'umrah', 'student-visa', 'other'].includes(String(req.query.type))) {
      filter.type = String(req.query.type);
    }
    const items = await Service.find(filter).sort({ sortOrder: 1, createdAt: -1 }).limit(50).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/public/services/:slug', async (req, res, next) => {
  try {
    const item = await Service.findOne({ slug: req.params.slug.toLowerCase(), published: true }).lean();
    if (!item) return res.status(404).json({ error: 'Service not found.' });
    if (item.type === 'air-ticket' || item.slug === 'air-ticket') {
      const [popularRoutes, airlines] = await Promise.all([
        PopularRoute.find({ published: true }).sort({ sortOrder: 1, createdAt: -1 }).limit(40).lean(),
        Airline.find({ published: true }).sort({ sortOrder: 1, name: 1 }).limit(40).lean(),
      ]);
      return res.json({ ...item, popularRoutes, airlines });
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

const VISA_TYPES = ['tourist', 'business', 'student', 'work', 'medical', 'umrah', 'other'];

router.get('/public/visa', async (req, res, next) => {
  try {
    const filter = { published: true };
    if (VISA_TYPES.includes(String(req.query.visaType))) {
      filter.visaType = String(req.query.visaType);
    }
    if (typeof req.query.country === 'string' && req.query.country.trim()) {
      filter.country = new RegExp(escapeRegex(req.query.country.trim().slice(0, 80)), 'i');
    }
    const [items, countries] = await Promise.all([
      VisaService.find(filter).sort({ sortOrder: 1, featured: -1, createdAt: -1 }).limit(100).lean(),
      VisaService.distinct('country', { published: true }),
    ]);
    res.json({ items, countries: countries.filter(Boolean).sort() });
  } catch (err) {
    next(err);
  }
});

router.get('/public/visa/:slug', async (req, res, next) => {
  try {
    const item = await VisaService.findOne({ slug: req.params.slug.toLowerCase(), published: true }).lean();
    if (!item) return res.status(404).json({ error: 'Visa service not found.' });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.get('/public/popular-routes', async (_req, res, next) => {
  try {
    const items = await PopularRoute.find({ published: true }).sort({ sortOrder: 1, createdAt: -1 }).limit(50).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/public/airlines', async (req, res, next) => {
  try {
    const filter = { published: true };
    if (req.query.scope === 'domestic') {
      filter.$or = [
        { scope: { $in: ['domestic', 'both'] } },
        { scope: { $exists: false } },
      ];
    } else if (req.query.scope === 'international') {
      filter.$or = [
        { scope: { $in: ['international', 'both'] } },
        { scope: { $exists: false } },
      ];
    }
    const items = await Airline.find(filter).sort({ sortOrder: 1, name: 1 }).limit(100).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/public/faqs', async (_req, res, next) => {
  try {
    const items = await Faq.find({ published: true }).sort({ sortOrder: 1 }).limit(50).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/public/stats', async (_req, res, next) => {
  try {
    const items = await Stat.find({ published: true }).sort({ sortOrder: 1 }).limit(12).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/public/sitemap-data', async (_req, res, next) => {
  try {
    const [packages, destinations, themes, operators, blogs, services, visaServices] = await Promise.all([
      Package.find({ published: true }).select('slug updatedAt').lean(),
      Destination.find({ published: true }).select('slug updatedAt').lean(),
      Theme.find({ published: true }).select('slug updatedAt').lean(),
      Operator.find({ published: true }).select('slug updatedAt').lean(),
      Blog.find({ published: true }).select('slug updatedAt').lean(),
      Service.find({ published: true }).select('slug updatedAt').lean(),
      VisaService.find({ published: true }).select('slug updatedAt').lean(),
    ]);
    res.json({ packages, destinations, themes, operators, blogs, services, visaServices });
  } catch (err) {
    next(err);
  }
});

function sanitizeLeadDetails(serviceType, rawDetails) {
  if (serviceType === 'air-ticket') {
    const input = rawDetails && typeof rawDetails === 'object' ? rawDetails : {};
    const p = airTicketDetailsSchema.parse(input);
    const fromAirport = findAirportByInput(p.from, p.scope);
    const toAirport = findAirportByInput(p.to, p.scope);
    return {
      scope: p.scope,
      from: fromAirport ? formatAirportLabel(fromAirport) : stripPlainText(p.from),
      fromCode: fromAirport ? fromAirport.code : '',
      to: toAirport ? formatAirportLabel(toAirport) : stripPlainText(p.to),
      toCode: toAirport ? toAirport.code : '',
      tripType: p.tripType,
      departureDate: stripPlainText(p.departureDate),
      returnDate: p.tripType === 'round-trip' ? stripPlainText(p.returnDate) : '',
      adults: p.adults,
      children: p.children,
      infants: p.infants,
      cabinClass: p.cabinClass,
      preferredAirline: stripPlainText(p.preferredAirline),
    };
  }
  if (serviceType === 'hotel') {
    const input = rawDetails && typeof rawDetails === 'object' ? rawDetails : {};
    const p = hotelDetailsSchema.parse(input);
    return {
      scope: p.scope,
      destination: stripPlainText(p.destination),
      checkIn: stripPlainText(p.checkIn),
      checkOut: stripPlainText(p.checkOut),
      rooms: p.rooms,
      adults: p.adults,
      children: p.children,
      hotelCategory: p.hotelCategory,
    };
  }
  if (serviceType === 'tour' || serviceType === 'umrah' || serviceType === 'hajj') {
    if (rawDetails && typeof rawDetails === 'object' && Object.keys(rawDetails).length > 0) {
      const p = tourDetailsSchema.parse(rawDetails);
      return p.travelerType ? { travelerType: p.travelerType } : {};
    }
  }
  return {};
}

function formatFirstZodError(zodError) {
  const first = zodError.issues?.[0];
  return first?.message || 'Please check your enquiry details and try again.';
}

async function resolveSelectedTitles(data) {
  let serviceTitle = stripPlainText(data.serviceTitle || '');
  const serviceSlug = stripPlainText(data.serviceSlug || '').toLowerCase();
  let packageTitle = stripPlainText(data.packageTitle || '');
  const packageSlug = stripPlainText(data.packageSlug || '').toLowerCase();

  const lookups = [];
  if (packageSlug) {
    lookups.push(
      Package.findOne({ slug: packageSlug, published: true })
        .select('title')
        .lean()
        .then((pkg) => {
          if (pkg?.title) packageTitle = stripPlainText(pkg.title);
        })
    );
  }
  if (serviceSlug) {
    if (data.serviceType === 'visa') {
      lookups.push(
        VisaService.findOne({ slug: serviceSlug, published: true })
          .select('country visaType')
          .lean()
          .then((visa) => {
            if (visa) {
              serviceTitle = stripPlainText(
                visa.country === 'Any' ? 'Student Visa Consultancy' : `${visa.country} Visa`
              );
            }
          })
      );
    } else {
      lookups.push(
        Service.findOne({ slug: serviceSlug, published: true })
          .select('title')
          .lean()
          .then((svc) => {
            if (svc?.title) serviceTitle = stripPlainText(svc.title);
          })
      );
    }
  }
  if (lookups.length > 0) await Promise.all(lookups);
  return { serviceTitle, serviceSlug, packageTitle, packageSlug };
}

router.post(
  '/public/leads',
  enquiryLimiter,
  optionalAuth,
  verifyPublicFormProtection,
  async (req, res, next) => {
    try {
      let contact;
      let contextData;
      let rawDetails;
      let profileUpdated = false;

      if (req.user) {
        const parsed = createAuthenticatedLeadSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({
            error: formatFirstZodError(parsed.error),
            details: z.flattenError(parsed.error).fieldErrors,
          });
        }
        const { honeypot: _h, captchaToken: _c, details, fullName, email, phone, city, countryCode, ...rest } =
          parsed.data;
        contextData = rest;
        rawDetails = details;

        // Server is the authority: always prefer saved profile fields and ignore client overrides
        const dbName = String(req.user.displayName || '').trim();
        const dbCity = String(req.user.city || '').trim();
        const dbCountryCode = String(req.user.countryCode || '').trim().toUpperCase();
        const dbEmail = String(req.user.email || '').trim().toLowerCase();
        const dbPhone = String(req.user.phone || '').trim();

        const hasDbName = dbName.length >= 2;
        const hasDbCity = dbCity.length >= 2;
        const hasDbCountry = isValidCountryCode(dbCountryCode);
        const hasDbContact = Boolean(dbPhone || dbEmail);

        if (hasDbName && hasDbCity && hasDbCountry && hasDbContact) {
          contact = {
            fullName: stripPlainText(dbName),
            email: dbEmail,
            phone: stripPlainText(dbPhone),
            city: stripPlainText(dbCity),
            countryCode: dbCountryCode,
            country: getCountryName(dbCountryCode),
          };
        } else {
          // Fill only the missing items from the request and validate strictly
          const mergedCandidate = {
            fullName: hasDbName ? dbName : String(fullName || '').trim(),
            email: dbEmail || String(email || '').trim().toLowerCase(),
            phone: dbPhone || String(phone || '').trim(),
            city: hasDbCity ? dbCity : String(city || '').trim(),
            countryCode: hasDbCountry ? dbCountryCode : String(countryCode || 'BD').trim().toUpperCase(),
            ...rest,
            ...(details ? { details } : {}),
          };
          const mergedParsed = createLeadSchema.safeParse(mergedCandidate);
          if (!mergedParsed.success) {
            return res.status(400).json({
              error: formatFirstZodError(mergedParsed.error),
              details: z.flattenError(mergedParsed.error).fieldErrors,
            });
          }
          contact = {
            fullName: stripPlainText(mergedParsed.data.fullName),
            email: mergedParsed.data.email ? mergedParsed.data.email.toLowerCase() : '',
            phone: stripPlainText(mergedParsed.data.phone),
            city: stripPlainText(mergedParsed.data.city),
            countryCode: mergedParsed.data.countryCode,
            country: getCountryName(mergedParsed.data.countryCode),
          };

          // Persist newly supplied missing profile items once
          if (!hasDbName && contact.fullName) {
            req.user.displayName = contact.fullName;
            profileUpdated = true;
          }
          if (!hasDbCity && contact.city) {
            req.user.city = contact.city;
            profileUpdated = true;
          }
          if (!hasDbCountry && contact.countryCode) {
            req.user.countryCode = contact.countryCode;
            req.user.country = contact.country;
            profileUpdated = true;
          }
          if (!dbPhone && contact.phone) {
            req.user.phone = contact.phone;
            profileUpdated = true;
          }
          if (profileUpdated) {
            await req.user.save();
          }
        }
      } else {
        const parsed = createLeadSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({
            error: formatFirstZodError(parsed.error),
            details: z.flattenError(parsed.error).fieldErrors,
          });
        }
        const { honeypot: _h, captchaToken: _c, details, fullName, email, phone, city, countryCode, ...rest } =
          parsed.data;
        contextData = rest;
        rawDetails = details;
        contact = {
          fullName: stripPlainText(fullName),
          email: email ? email.toLowerCase() : '',
          phone: stripPlainText(phone),
          city: stripPlainText(city),
          countryCode,
          country: getCountryName(countryCode),
        };
      }

      const cleanDetails = sanitizeLeadDetails(contextData.serviceType, rawDetails);
      const isAirTicket = contextData.serviceType === 'air-ticket';
      const isHotel = contextData.serviceType === 'hotel';

      // Verify preferred airline (when selected) is published for the chosen scope
      if (isAirTicket && cleanDetails.preferredAirline) {
        const airlineDoc = await Airline.findOne({
          name: cleanDetails.preferredAirline,
          published: true,
          $or: [
            { scope: { $in: [cleanDetails.scope, 'both'] } },
            { scope: { $exists: false } },
          ],
        })
          .select('name')
          .lean();
        if (!airlineDoc) {
          return res.status(400).json({
            error: 'Selected airline is not available for this flight type.',
          });
        }
        cleanDetails.preferredAirline = airlineDoc.name;
      }

      const selected = await resolveSelectedTitles(contextData);
      const travelersCount = isAirTicket
        ? Math.max(1, (cleanDetails.adults || 1) + (cleanDetails.children || 0) + (cleanDetails.infants || 0))
        : isHotel
          ? Math.max(1, (cleanDetails.adults || 1) + (cleanDetails.children || 0))
          : 1;

      const lead = await Lead.create({
        userId: req.user?.firebaseUid || null,
        fullName: contact.fullName,
        email: contact.email,
        phone: contact.phone,
        city: contact.city,
        countryCode: contact.countryCode,
        country: contact.country,
        serviceType: contextData.serviceType,
        serviceTitle:
          selected.serviceTitle ||
          (isAirTicket ? 'Air Ticketing' : isHotel ? 'Hotel Booking' : ''),
        serviceSlug: selected.serviceSlug,
        destination: isAirTicket
          ? `${cleanDetails.from} → ${cleanDetails.to}`
          : isHotel
            ? cleanDetails.destination
            : '',
        packageTitle: selected.packageTitle,
        packageSlug: selected.packageSlug,
        travelDate: isAirTicket
          ? cleanDetails.departureDate
          : isHotel
            ? cleanDetails.checkIn
            : '',
        duration: '',
        travelers: travelersCount,
        details: cleanDetails,
        message: '',
        source: stripPlainText(contextData.source || 'website'),
        status: 'new',
      });

      // Non-blocking SMTP notification — mail failures never lose the saved enquiry
      getSettingsDoc()
        .then((s) => sendNewLeadNotification(lead.toObject ? lead.toObject() : lead, s?.contactEmail || ''))
        .catch(() => {});

      res.status(201).json({
        ok: true,
        id: lead._id,
        profileUpdated,
        message: 'Thank you. Our travel desk has received your enquiry.',
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
