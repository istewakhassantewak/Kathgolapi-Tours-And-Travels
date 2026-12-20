import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { deleteImageByPublicId, isValidImageFile, MAX_IMAGE_BYTES, uploadImageBuffer } from '../config/cloudinary.js';
import { DEFAULT_OFFICE_ADDRESS } from '../config/env.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadLimiter } from '../middleware/security.js';
import {
  AuditLog,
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
  User,
} from '../models/index.js';
import {
  escapeRegex,
  isValidObjectId,
  parsePagination,
  sanitizeRichText,
  writeAuditLog,
} from '../utils/sanitize.js';
import {
  bannerSchema,
  blogSchema,
  destinationSchema,
  faqSchema,
  monthlyGuideSchema,
  operatorSchema,
  packageSchema,
  siteSettingsSchema,
  statSchema,
  themeSchema,
  updateLeadSchema,
  userAdminUpdateSchema,
} from '../utils/validators.js';

const router = Router();
router.use(requireAdmin);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
});

function collectPublicIds(resourceName, doc) {
  const ids = [];
  if (!doc) return ids;
  if (resourceName === 'packages') {
    if (doc.coverImage?.publicId) ids.push(doc.coverImage.publicId);
    for (const g of doc.gallery || []) {
      if (g?.publicId) ids.push(g.publicId);
    }
  } else if (doc.image?.publicId) {
    ids.push(doc.image.publicId);
  } else if (doc.coverImage?.publicId) {
    ids.push(doc.coverImage.publicId);
  } else if (doc.logo?.publicId) {
    ids.push(doc.logo.publicId);
  }
  return ids;
}

// Dashboard counts
router.get('/dashboard', async (_req, res, next) => {
  try {
    const [
      packages,
      destinations,
      themes,
      operators,
      blogs,
      banners,
      faqs,
      monthlyGuides,
      stats,
      leads,
      newLeads,
      users,
      recentLeads,
      recentLogs,
    ] = await Promise.all([
      Package.countDocuments(),
      Destination.countDocuments(),
      Theme.countDocuments(),
      Operator.countDocuments(),
      Blog.countDocuments(),
      Banner.countDocuments(),
      Faq.countDocuments(),
      MonthlyGuide.countDocuments(),
      Stat.countDocuments(),
      Lead.countDocuments(),
      Lead.countDocuments({ status: 'new' }),
      User.countDocuments(),
      Lead.find().sort({ createdAt: -1 }).limit(8).lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(10).lean(),
    ]);
    res.json({
      counts: {
        packages,
        destinations,
        themes,
        operators,
        blogs,
        banners,
        faqs,
        monthlyGuides,
        stats,
        leads,
        newLeads,
        users,
      },
      recentLeads,
      recentLogs,
    });
  } catch (err) {
    next(err);
  }
});

// Cloudinary backend-only image upload (JPG/PNG/WebP, max 5 MB)
router.post('/upload', uploadLimiter, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file || !isValidImageFile(req.file)) {
      return res.status(400).json({ error: 'Upload a JPG, PNG, or WebP image under 5 MB.' });
    }
    const folder = typeof req.body?.folder === 'string' ? req.body.folder : 'general';
    const asset = await uploadImageBuffer(req.file.buffer, folder);
    await writeAuditLog(req, 'upload', 'cloudinary', asset.publicId, `Uploaded image to ${folder}`);
    res.status(201).json(asset);
  } catch (err) {
    next(err);
  }
});

router.delete('/upload', async (req, res, next) => {
  try {
    const publicId = typeof req.body?.publicId === 'string' ? req.body.publicId.trim() : '';
    if (!publicId || publicId.length > 240) {
      return res.status(400).json({ error: 'Valid image publicId is required.' });
    }
    await deleteImageByPublicId(publicId);
    await writeAuditLog(req, 'delete', 'cloudinary', publicId, 'Deleted image asset');
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Generic CRUD registrar for catalog collections
function registerCrudRoutes(pathName, Model, schema, searchField, labelFn, sanitizeFn) {
  router.get(`/${pathName}`, async (req, res, next) => {
    try {
      const { page, limit, skip } = parsePagination(req.query, 20, 50);
      const filter = {};
      if (typeof req.query.q === 'string' && req.query.q.trim()) {
        filter[searchField] = new RegExp(escapeRegex(req.query.q.trim().slice(0, 80)), 'i');
      }
      const sortField = ['createdAt', 'updatedAt', 'sortOrder', 'priceFrom', searchField].includes(
        String(req.query.sortBy)
      )
        ? String(req.query.sortBy)
        : 'createdAt';
      const sortDir = req.query.sortDir === 'asc' ? 1 : -1;

      const [items, total] = await Promise.all([
        Model.find(filter).sort({ [sortField]: sortDir }).skip(skip).limit(limit).lean(),
        Model.countDocuments(filter),
      ]);
      res.json({ items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
    } catch (err) {
      next(err);
    }
  });

  router.post(`/${pathName}`, async (req, res, next) => {
    try {
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Please check the form fields and try again.',
          details: z.flattenError(parsed.error).fieldErrors,
        });
      }
      const data = sanitizeFn ? sanitizeFn(parsed.data) : parsed.data;
      const created = await Model.create(data);
      await writeAuditLog(req, 'create', pathName, created._id, labelFn(created));
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  });

  router.put(`/${pathName}/:id`, async (req, res, next) => {
    try {
      if (!isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid item ID.' });
      }
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Please check the form fields and try again.',
          details: z.flattenError(parsed.error).fieldErrors,
        });
      }
      const existing = await Model.findById(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Item not found.' });

      const oldIds = new Set(collectPublicIds(pathName, existing));
      const data = sanitizeFn ? sanitizeFn(parsed.data) : parsed.data;
      Object.assign(existing, data);
      await existing.save();

      const newIds = new Set(collectPublicIds(pathName, existing));
      for (const oldId of oldIds) {
        if (!newIds.has(oldId)) await deleteImageByPublicId(oldId);
      }

      await writeAuditLog(req, 'update', pathName, existing._id, labelFn(existing));
      res.json(existing);
    } catch (err) {
      next(err);
    }
  });

  router.delete(`/${pathName}/:id`, async (req, res, next) => {
    try {
      if (!isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid item ID.' });
      }
      const removed = await Model.findByIdAndDelete(req.params.id);
      if (!removed) return res.status(404).json({ error: 'Item not found.' });

      for (const publicId of collectPublicIds(pathName, removed)) {
        await deleteImageByPublicId(publicId);
      }
      await writeAuditLog(req, 'delete', pathName, removed._id, labelFn(removed));
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
}

registerCrudRoutes('packages', Package, packageSchema, 'title', (d) => d.title, (d) => ({
  ...d,
  currency: 'BDT',
  overviewHtml: sanitizeRichText(d.overviewHtml),
}));
registerCrudRoutes('destinations', Destination, destinationSchema, 'name', (d) => d.name);
registerCrudRoutes('themes', Theme, themeSchema, 'name', (d) => d.name);
registerCrudRoutes('operators', Operator, operatorSchema, 'name', (d) => d.name);
registerCrudRoutes('blogs', Blog, blogSchema, 'title', (d) => d.title, (d) => ({
  ...d,
  contentHtml: sanitizeRichText(d.contentHtml),
  publishedAt: d.publishedAt ? new Date(d.publishedAt) : d.published ? new Date() : null,
}));
registerCrudRoutes('banners', Banner, bannerSchema, 'title', (d) => d.title);
registerCrudRoutes('faqs', Faq, faqSchema, 'question', (d) => d.question);
registerCrudRoutes('monthly-guides', MonthlyGuide, monthlyGuideSchema, 'month', (d) => d.month);
registerCrudRoutes('stats', Stat, statSchema, 'label', (d) => d.label);

// Leads / Enquiries
router.get('/leads', async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 20, 50);
    const filter = {};
    if (['new', 'contacted', 'closed'].includes(String(req.query.status))) {
      filter.status = String(req.query.status);
    }
    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      const rx = new RegExp(escapeRegex(req.query.q.trim().slice(0, 80)), 'i');
      filter.$or = [{ fullName: rx }, { email: rx }, { destination: rx }, { packageTitle: rx }];
    }
    const [items, total] = await Promise.all([
      Lead.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Lead.countDocuments(filter),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    next(err);
  }
});

router.patch('/leads/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid lead ID.' });
    const parsed = updateLeadSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid status value.' });
    const updated = await Lead.findByIdAndUpdate(
      req.params.id,
      { status: parsed.data.status },
      { returnDocument: 'after' }
    );
    if (!updated) return res.status(404).json({ error: 'Enquiry not found.' });
    await writeAuditLog(req, 'update', 'leads', updated._id, `Status set to ${parsed.data.status}`);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/leads/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid lead ID.' });
    const removed = await Lead.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Enquiry not found.' });
    await writeAuditLog(req, 'delete', 'leads', removed._id, `Deleted enquiry from ${removed.email}`);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Users management
router.get('/users', async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 20, 50);
    const [items, total] = await Promise.all([
      User.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid user ID.' });
    const parsed = userAdminUpdateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid user update fields.' });

    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found.' });

    if (String(target._id) === String(req.user._id)) {
      if (parsed.data.role === 'user' || parsed.data.disabled === true) {
        return res.status(400).json({ error: 'You cannot remove your own admin access or disable yourself.' });
      }
    }

    if (parsed.data.role) target.role = parsed.data.role;
    if (typeof parsed.data.disabled === 'boolean') target.disabled = parsed.data.disabled;
    await target.save();

    await writeAuditLog(req, 'update', 'users', target._id, `Updated ${target.email} role=${target.role} disabled=${target.disabled}`);
    res.json(target);
  } catch (err) {
    next(err);
  }
});

// Site Settings (singleton)
router.get('/settings', async (_req, res, next) => {
  try {
    let doc = await SiteSettings.findOne({ key: 'main' }).lean();
    if (!doc) {
      doc = {
        key: 'main',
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
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const parsed = siteSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please review the settings fields and try again.',
        details: z.flattenError(parsed.error).fieldErrors,
      });
    }

    const existing = await SiteSettings.findOne({ key: 'main' });
    const oldLogoId = existing?.logo?.publicId;
    const oldHeroId = existing?.heroImage?.publicId;

    const clean = {
      ...parsed.data,
      aboutText: sanitizeRichText(parsed.data.aboutText),
      termsText: sanitizeRichText(parsed.data.termsText),
    };

    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'main' },
      { $set: clean, $setOnInsert: { key: 'main' } },
      { returnDocument: 'after', upsert: true }
    );

    if (oldLogoId && oldLogoId !== updated.logo?.publicId) await deleteImageByPublicId(oldLogoId);
    if (oldHeroId && oldHeroId !== updated.heroImage?.publicId) await deleteImageByPublicId(oldHeroId);

    await writeAuditLog(req, 'update', 'settings', 'main', 'Updated site settings');
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// Audit logs
router.get('/audit-logs', async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 30, 50);
    const [items, total] = await Promise.all([
      AuditLog.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      AuditLog.countDocuments(),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    next(err);
  }
});

export default router;
