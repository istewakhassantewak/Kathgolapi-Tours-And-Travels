import { Router } from 'express';
import { z } from 'zod';
import { isDatabaseReady } from '../config/db.js';
import { DEFAULT_OFFICE_ADDRESS, env, isCloudinaryConfigured, isFirebaseConfigured } from '../config/env.js';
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
import {
  airTicketDetailsSchema,
  createLeadSchema,
  hajjUmrahDetailsSchema,
  studentVisaDetailsSchema,
  visaDetailsSchema,
} from '../utils/validators.js';

const router = Router();

async function getSettingsDoc() {
  const existing = await SiteSettings.findOne({ key: 'main' }).lean();
  if (existing) {
    return {
      ...existing,
      contactPhone2: existing.contactPhone2 || '',
      whatsappNumber2: existing.whatsappNumber2 || '',
    };
  }
  return {
    brandName: 'Kathgolapi Tours and Travels',
    logo: { url: '', publicId: '' },
    heroTitle: '',
    heroSubtitle: '',
    heroImage: { url: '', publicId: '' },
    contactEmail: '',
    contactPhone: '',
    contactPhone2: '',
    contactAddress: DEFAULT_OFFICE_ADDRESS,
    officeHours: '',
    whatsappNumber: '',
    whatsappNumber2: '',
    facebookUrl: '',
    instagramUrl: '',
    youtubeUrl: '',
    aboutText: '',
    termsText: '',
  };
}

router.get('/health', async (_req, res) => {
  const uploadsWritable = await ensureUploadDirWritable();
  res.json({
    ok: true,
    service: 'Kathgolapi Tours and Travels API',
    databaseReady: isDatabaseReady(),
    firebaseConfigured: isFirebaseConfigured(),
    cloudinaryConfigured: isCloudinaryConfigured(),
    imageStorage: env.imageStorage,
    uploadsWritable,
    captchaProvider: env.captchaProvider,
  });
});

const publicGetCache = publicCacheMiddleware(45_000);
router.use('/public', (req, res, next) => {
  if (req.method === 'GET') {
    return publicGetCache(req, res, next);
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
    if (['tour', 'hajj', 'umrah'].includes(String(req.query.packageType))) {
      filter.packageType = String(req.query.packageType);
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
    const maxPrice = Number(req.query.maxPrice);
    if (!Number.isNaN(maxPrice) && maxPrice > 0) {
      filter.priceFrom = { ...(filter.priceFrom || {}), $lte: maxPrice };
    }
    const minPrice = Number(req.query.minPrice);
    if (!Number.isNaN(minPrice) && minPrice >= 0) {
      filter.priceFrom = { ...(filter.priceFrom || {}), $gte: minPrice };
    }
    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      const rx = new RegExp(escapeRegex(req.query.q.trim().slice(0, 80)), 'i');
      andClauses.push({
        $or: [{ title: rx }, { route: rx }, { destinationName: rx }, { destinationNames: rx }, { categoryName: rx }],
      });
    }
    if (andClauses.length > 0) filter.$and = andClauses;

    let sort = { featured: -1, createdAt: -1 };
    if (req.query.sort === 'price_asc') sort = { priceFrom: 1 };
    else if (req.query.sort === 'price_desc') sort = { priceFrom: -1 };
    else if (req.query.sort === 'rating') sort = { rating: -1 };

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
    if (item.type === 'air-ticket') {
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

router.get('/public/airlines', async (_req, res, next) => {
  try {
    const items = await Airline.find({ published: true }).sort({ sortOrder: 1, name: 1 }).limit(50).lean();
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
  const input = rawDetails && typeof rawDetails === 'object' ? rawDetails : {};
  if (serviceType === 'air-ticket') {
    const p = airTicketDetailsSchema.parse(input);
    return {
      from: stripPlainText(p.from),
      to: stripPlainText(p.to),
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
  if (serviceType === 'hajj' || serviceType === 'umrah') {
    const p = hajjUmrahDetailsSchema.parse(input);
    return {
      travelMonth: stripPlainText(p.travelMonth),
      pilgrims: p.pilgrims,
      hotelPreference: stripPlainText(p.hotelPreference),
      roomSharing: stripPlainText(p.roomSharing),
    };
  }
  if (serviceType === 'visa') {
    const p = visaDetailsSchema.parse(input);
    return {
      destinationCountry: stripPlainText(p.destinationCountry),
      visaType: p.visaType,
      expectedTravelDate: stripPlainText(p.expectedTravelDate),
      passportAvailable: p.passportAvailable,
    };
  }
  if (serviceType === 'student-visa') {
    const p = studentVisaDetailsSchema.parse(input);
    return {
      preferredCountry: stripPlainText(p.preferredCountry),
      lastEducation: stripPlainText(p.lastEducation),
      passingYear: stripPlainText(p.passingYear),
      englishTestScore: stripPlainText(p.englishTestScore),
      intake: stripPlainText(p.intake),
    };
  }
  return {};
}

router.post(
  '/public/leads',
  enquiryLimiter,
  optionalAuth,
  verifyPublicFormProtection,
  async (req, res, next) => {
    try {
      const parsed = createLeadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Please check your enquiry details and try again.',
          details: z.flattenError(parsed.error).fieldErrors,
        });
      }

      const { honeypot: _h, captchaToken: _c, details: rawDetails, ...data } = parsed.data;
      const cleanDetails = sanitizeLeadDetails(data.serviceType, rawDetails);
      const travelersCount =
        data.serviceType === 'air-ticket'
          ? Math.max(1, (cleanDetails.adults || 1) + (cleanDetails.children || 0) + (cleanDetails.infants || 0))
          : data.serviceType === 'hajj' || data.serviceType === 'umrah'
            ? Math.max(1, cleanDetails.pilgrims || data.travelers || 1)
            : data.travelers;

      const lead = await Lead.create({
        userId: req.user?.firebaseUid || null,
        fullName: stripPlainText(data.fullName),
        email: data.email ? data.email.toLowerCase() : '',
        phone: stripPlainText(data.phone),
        serviceType: data.serviceType,
        serviceTitle: stripPlainText(data.serviceTitle),
        serviceSlug: stripPlainText(data.serviceSlug),
        destination: stripPlainText(data.destination),
        packageTitle: stripPlainText(data.packageTitle),
        packageSlug: stripPlainText(data.packageSlug),
        travelDate: stripPlainText(data.travelDate),
        duration: stripPlainText(data.duration),
        travelers: travelersCount,
        budget: stripPlainText(data.budget),
        details: cleanDetails,
        message: stripPlainText(data.message),
        source: stripPlainText(data.source || 'website'),
        status: 'new',
      });

      // Non-blocking SMTP notification — mail failures never lose the saved enquiry
      getSettingsDoc()
        .then((s) => sendNewLeadNotification(lead.toObject ? lead.toObject() : lead, s?.contactEmail || ''))
        .catch(() => {});

      res.status(201).json({
        ok: true,
        id: lead._id,
        message: 'Thank you. Our travel desk has received your enquiry.',
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
