import { Router } from 'express';
import { z } from 'zod';
import { isDatabaseReady } from '../config/db.js';
import { DEFAULT_OFFICE_ADDRESS, env, isCloudinaryConfigured, isFirebaseConfigured } from '../config/env.js';
import { ensureUploadDirWritable } from '../config/storage.js';
import {
  Banner,
  Blog,
  Destination,
  Faq,
  Lead,
  MonthlyGuide,
  Operator,
  Package,
  SiteSettings,
  Stat,
  Theme,
} from '../models/index.js';
import { optionalAuth } from '../middleware/auth.js';
import { enquiryLimiter, verifyPublicFormProtection } from '../middleware/security.js';
import { escapeRegex, parsePagination, stripPlainText } from '../utils/sanitize.js';
import { createLeadSchema } from '../utils/validators.js';

const router = Router();

async function getSettingsDoc() {
  const existing = await SiteSettings.findOne({ key: 'main' }).lean();
  if (existing) return existing;
  return {
    brandName: 'Kathgolapi Tours and Travels',
    logo: { url: '', publicId: '' },
    heroTitle: '',
    heroSubtitle: '',
    heroImage: { url: '', publicId: '' },
    contactEmail: '',
    contactPhone: '',
    contactAddress: DEFAULT_OFFICE_ADDRESS,
    officeHours: '',
    whatsappNumber: '',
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

router.get('/public/settings', async (_req, res, next) => {
  try {
    res.json(await getSettingsDoc());
  } catch (err) {
    next(err);
  }
});

router.get('/public/home', async (_req, res, next) => {
  try {
    const [
      settings,
      stats,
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
      Package.find({ published: true, scope: 'domestic' }).sort({ featured: -1, createdAt: -1 }).limit(4).lean(),
      Package.find({ published: true, scope: 'international' }).sort({ featured: -1, createdAt: -1 }).limit(4).lean(),
      Operator.find({ published: true }).sort({ featured: -1, rating: -1 }).limit(4).lean(),
      Destination.find({ published: true, scope: 'domestic' }).sort({ featured: -1, createdAt: -1 }).limit(4).lean(),
      Destination.find({ published: true, scope: 'international' }).sort({ featured: -1, createdAt: -1 }).limit(4).lean(),
      Theme.find({ published: true }).sort({ sortOrder: 1, createdAt: 1 }).limit(6).lean(),
      MonthlyGuide.find({ published: true }).sort({ sortOrder: 1 }).limit(12).lean(),
      Banner.find({ published: true }).sort({ sortOrder: 1, createdAt: -1 }).limit(2).lean(),
      Blog.find({ published: true }).sort({ featured: -1, publishedAt: -1, createdAt: -1 }).limit(4).lean(),
      Faq.find({ published: true }).sort({ sortOrder: 1, createdAt: 1 }).limit(12).lean(),
    ]);

    res.json({
      settings,
      stats,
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
    if (typeof req.query.category === 'string' && req.query.category.trim()) {
      filter.categorySlug = req.query.category.trim().toLowerCase();
    }
    if (typeof req.query.destination === 'string' && req.query.destination.trim()) {
      filter.destinationSlug = req.query.destination.trim().toLowerCase();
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
      filter.$or = [{ title: rx }, { route: rx }, { destinationName: rx }, { categoryName: rx }];
    }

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
    const item = await Destination.findOne({ slug: req.params.slug.toLowerCase(), published: true }).lean();
    if (!item) return res.status(404).json({ error: 'Destination not found.' });
    const packages = await Package.find({ destinationSlug: item.slug, published: true }).limit(24).lean();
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
    const item = await Theme.findOne({ slug: req.params.slug.toLowerCase(), published: true }).lean();
    if (!item) return res.status(404).json({ error: 'Theme not found.' });
    const packages = await Package.find({ categorySlug: item.slug, published: true }).limit(24).lean();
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
    const item = await Operator.findOne({ slug: req.params.slug.toLowerCase(), published: true }).lean();
    if (!item) return res.status(404).json({ error: 'Operator not found.' });
    const packages = await Package.find({ operatorSlug: item.slug, published: true }).limit(24).lean();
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
    const items = await Banner.find({ published: true }).sort({ sortOrder: 1 }).limit(10).lean();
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
    const [packages, destinations, themes, operators, blogs] = await Promise.all([
      Package.find({ published: true }).select('slug updatedAt').lean(),
      Destination.find({ published: true }).select('slug updatedAt').lean(),
      Theme.find({ published: true }).select('slug updatedAt').lean(),
      Operator.find({ published: true }).select('slug updatedAt').lean(),
      Blog.find({ published: true }).select('slug updatedAt').lean(),
    ]);
    res.json({ packages, destinations, themes, operators, blogs });
  } catch (err) {
    next(err);
  }
});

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

      const { honeypot: _h, captchaToken: _c, ...data } = parsed.data;
      const lead = await Lead.create({
        userId: req.user?.firebaseUid || null,
        fullName: stripPlainText(data.fullName),
        email: data.email.toLowerCase(),
        phone: stripPlainText(data.phone),
        destination: stripPlainText(data.destination),
        packageTitle: stripPlainText(data.packageTitle),
        packageSlug: stripPlainText(data.packageSlug),
        travelDate: stripPlainText(data.travelDate),
        duration: stripPlainText(data.duration),
        travelers: data.travelers,
        budget: stripPlainText(data.budget),
        message: stripPlainText(data.message),
        source: stripPlainText(data.source || 'website'),
        status: 'new',
      });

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
