import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { DEFAULT_OFFICE_ADDRESS, env } from '../config/env.js';
import {
  assetKey,
  deleteLocalImage,
  deleteStoredImage,
  isValidImageBuffer,
  MAX_IMAGE_BYTES,
  saveUploadedImage,
} from '../config/storage.js';
import { deleteImageByPublicId } from '../config/cloudinary.js';
import {
  requireAdmin,
  requireOwner,
  requireRecentReauth,
  revokeUserAdminSessions,
} from '../middleware/auth.js';
import { adminInviteLimiter, uploadLimiter } from '../middleware/security.js';
import {
  AdminInvite,
  Airline,
  AuditLog,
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
  User,
  VisaService,
} from '../models/index.js';
import adminAuthRoutes from './adminAuth.js';
import {
  buildAdminInviteUrl,
  canManageUser,
  generateOpaqueToken,
  INVITE_TTL_MS,
  isOwnerEmail,
  isOwnerUser,
  serializeInviteSummary,
  sha256Hex,
} from '../utils/adminAuth.js';
import { clearPublicCache } from '../utils/cache.js';
import { sendAdminInviteEmail } from '../utils/mailer.js';
import {
  csvSafeCell,
  escapeRegex,
  isValidObjectId,
  makeSlug,
  parseDhakaBoundaryDate,
  parsePagination,
  sanitizeRichText,
  writeAuditLog,
} from '../utils/sanitize.js';
import {
  adminInviteCreateSchema,
  airlineSchema,
  bannerSchema,
  blogSchema,
  destinationSchema,
  faqSchema,
  monthlyGuideSchema,
  operatorSchema,
  packageSchema,
  popularRouteSchema,
  serviceSchema,
  siteSettingsSchema,
  statSchema,
  themeSchema,
  updateLeadSchema,
  userAdminUpdateSchema,
  visaServiceSchema,
} from '../utils/validators.js';

const router = Router();
router.use('/auth', adminAuthRoutes);
router.use(requireAdmin);
router.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    res.on('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        clearPublicCache();
      }
    });
  }
  next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
});

function collectAssets(resourceName, doc) {
  const assets = [];
  if (!doc) return assets;
  if (resourceName === 'packages') {
    if (doc.coverImage?.url || doc.coverImage?.publicId || doc.coverImage?.path) {
      assets.push(doc.coverImage);
    }
    for (const g of doc.gallery || []) {
      if (g?.url || g?.publicId || g?.path) assets.push(g);
    }
  } else if (doc.image?.url || doc.image?.publicId || doc.image?.path) {
    assets.push(doc.image);
  } else if (doc.coverImage?.url || doc.coverImage?.publicId || doc.coverImage?.path) {
    assets.push(doc.coverImage);
  } else if (doc.logo?.url || doc.logo?.publicId || doc.logo?.path) {
    assets.push(doc.logo);
  }
  return assets;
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
      services,
      visaServices,
      popularRoutes,
      airlines,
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
      Service.countDocuments(),
      VisaService.countDocuments(),
      PopularRoute.countDocuments(),
      Airline.countDocuments(),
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
        services,
        visaServices,
        popularRoutes,
        airlines,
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

// Admin image upload (local disk by default, or Cloudinary when IMAGE_STORAGE=cloudinary)
// Validates real file bytes (magic numbers), JPG/PNG/WebP, max 5 MB
router.post('/upload', uploadLimiter, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file || !isValidImageBuffer(req.file.buffer)) {
      return res.status(400).json({ error: 'Upload a valid JPG, PNG, or WebP image under 5 MB.' });
    }
    const folder = typeof req.body?.folder === 'string' ? req.body.folder : 'general';
    const asset = await saveUploadedImage(req.file, folder);
    await writeAuditLog(
      req,
      'upload',
      asset.storage || env.imageStorage,
      asset.path || asset.publicId || asset.url,
      `Uploaded image to ${folder}`
    );
    res.status(201).json(asset);
  } catch (err) {
    if (err?.status === 400) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

router.delete('/upload', requireRecentReauth, async (req, res, next) => {
  try {
    const publicId = typeof req.body?.publicId === 'string' ? req.body.publicId.trim() : '';
    const relPath = typeof req.body?.path === 'string' ? req.body.path.trim() : '';
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';

    if (relPath || (url && (url.startsWith(`${env.publicUploadPath}/`) || url.startsWith('/uploads/')))) {
      const target = { path: relPath, url, storage: 'local' };
      const deleted = await deleteLocalImage(target);
      if (!deleted) {
        return res.status(400).json({ error: 'Valid uploaded image path is required.' });
      }
      await writeAuditLog(req, 'delete', 'local', relPath || url, 'Deleted local image asset');
      return res.json({ ok: true });
    }

    if (!publicId || publicId.length > 240) {
      return res.status(400).json({ error: 'Valid image path or publicId is required.' });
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
      const sortField = ['createdAt', 'updatedAt', 'sortOrder', searchField].includes(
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
      const body = req.body && typeof req.body === 'object' ? { ...req.body } : {};
      if (!body.slug || !/^[a-z0-9-]{2,}$/.test(String(body.slug).trim().toLowerCase())) {
        const source =
          body.slug ||
          (pathName === 'popular-routes' ? `${body.from || ''} to ${body.to || ''}` : body[searchField]);
        body.slug = makeSlug(source, pathName);
      }
      const parsed = schema.safeParse(body);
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
      const body = req.body && typeof req.body === 'object' ? { ...req.body } : {};
      if (!body.slug || !/^[a-z0-9-]{2,}$/.test(String(body.slug).trim().toLowerCase())) {
        const source =
          body.slug ||
          (pathName === 'popular-routes' ? `${body.from || ''} to ${body.to || ''}` : body[searchField]);
        body.slug = makeSlug(source, pathName);
      }
      const parsed = schema.safeParse(body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Please check the form fields and try again.',
          details: z.flattenError(parsed.error).fieldErrors,
        });
      }
      const existing = await Model.findById(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Item not found.' });

      const oldAssets = collectAssets(pathName, existing);
      const data = sanitizeFn ? sanitizeFn(parsed.data) : parsed.data;
      if (pathName === 'services' && body.type === undefined && existing.type) {
        data.type = existing.type;
      }
      Object.assign(existing, data);
      await existing.save();

      const newKeys = new Set(collectAssets(pathName, existing).map(assetKey).filter(Boolean));
      for (const oldAsset of oldAssets) {
        const key = assetKey(oldAsset);
        if (key && !newKeys.has(key)) {
          await deleteStoredImage(oldAsset);
        }
      }

      await writeAuditLog(req, 'update', pathName, existing._id, labelFn(existing));
      res.json(existing);
    } catch (err) {
      next(err);
    }
  });

  router.delete(`/${pathName}/:id`, requireRecentReauth, async (req, res, next) => {
    try {
      if (!isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid item ID.' });
      }
      const removed = await Model.findByIdAndDelete(req.params.id);
      if (!removed) return res.status(404).json({ error: 'Item not found.' });

      for (const asset of collectAssets(pathName, removed)) {
        await deleteStoredImage(asset);
      }
      await writeAuditLog(req, 'delete', pathName, removed._id, labelFn(removed));
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
}

function syncPackageDestinations(d) {
  const slugs = Array.from(
    new Set(
      (Array.isArray(d.destinationSlugs) && d.destinationSlugs.length > 0
        ? d.destinationSlugs
        : d.destinationSlug
          ? [d.destinationSlug]
          : []
      )
        .map((s) => String(s || '').trim().toLowerCase())
        .filter(Boolean)
    )
  );
  const names = (
    Array.isArray(d.destinationNames) && d.destinationNames.length > 0
      ? d.destinationNames
      : d.destinationName
        ? [d.destinationName]
        : []
  )
    .map((s) => String(s || '').trim())
    .filter(Boolean);
  const namesBn = (
    Array.isArray(d.destinationNamesBn) && d.destinationNamesBn.length > 0
      ? d.destinationNamesBn
      : d.destinationNameBn
        ? [d.destinationNameBn]
        : []
  )
    .map((s) => String(s || '').trim())
    .filter(Boolean);
  return {
    destinationSlugs: slugs,
    destinationNames: names,
    destinationSlug: slugs[0] || d.destinationSlug || '',
    destinationName: names[0] || d.destinationName || '',
    destinationNamesBn: namesBn,
    destinationNameBn: namesBn[0] || d.destinationNameBn || '',
  };
}

registerCrudRoutes('packages', Package, packageSchema, 'title', (d) => d.title, (d) => ({
  ...d,
  ...syncPackageDestinations(d),
  overviewHtml: sanitizeRichText(d.overviewHtml),
  overviewHtmlBn: sanitizeRichText(d.overviewHtmlBn),
}));
registerCrudRoutes('destinations', Destination, destinationSchema, 'name', (d) => d.name);
registerCrudRoutes('themes', Theme, themeSchema, 'name', (d) => d.name);
registerCrudRoutes('operators', Operator, operatorSchema, 'name', (d) => d.name);
registerCrudRoutes('blogs', Blog, blogSchema, 'title', (d) => d.title, (d) => ({
  ...d,
  contentHtml: sanitizeRichText(d.contentHtml),
  contentHtmlBn: sanitizeRichText(d.contentHtmlBn),
  publishedAt: d.publishedAt ? new Date(d.publishedAt) : d.published ? new Date() : null,
}));
registerCrudRoutes('banners', Banner, bannerSchema, 'title', (d) => d.title, (d) => ({
  ...d,
  startDate: parseDhakaBoundaryDate(d.startDate, false),
  endDate: parseDhakaBoundaryDate(d.endDate, true),
}));
registerCrudRoutes('services', Service, serviceSchema, 'title', (d) => d.title, (d) => ({
  ...d,
  contentHtml: sanitizeRichText(d.contentHtml),
  contentHtmlBn: sanitizeRichText(d.contentHtmlBn),
}));
registerCrudRoutes(
  'visa-services',
  VisaService,
  visaServiceSchema,
  'country',
  (d) => `${d.country} (${d.visaType})`
);
registerCrudRoutes('popular-routes', PopularRoute, popularRouteSchema, 'from', (d) => `${d.from} - ${d.to}`);
registerCrudRoutes('airlines', Airline, airlineSchema, 'name', (d) => d.name);
registerCrudRoutes('faqs', Faq, faqSchema, 'question', (d) => d.question);
registerCrudRoutes('monthly-guides', MonthlyGuide, monthlyGuideSchema, 'month', (d) => d.month);
registerCrudRoutes('stats', Stat, statSchema, 'label', (d) => d.label);

const ALLOWED_SERVICE_TYPES = ['tour', 'air-ticket', 'hotel', 'hajj', 'umrah', 'visa', 'student-visa', 'other'];

function buildLeadFilter(query) {
  const filter = {};
  if (['new', 'contacted', 'closed'].includes(String(query.status))) {
    filter.status = String(query.status);
  }
  const requestedSvcType = String(query.serviceType || '');
  if (requestedSvcType === 'umrah' || requestedSvcType === 'hajj') {
    filter.serviceType = { $in: ['umrah', 'hajj'] };
  } else if (ALLOWED_SERVICE_TYPES.includes(requestedSvcType)) {
    filter.serviceType = requestedSvcType;
  }
  if (typeof query.q === 'string' && query.q.trim()) {
    const rx = new RegExp(escapeRegex(query.q.trim().slice(0, 80)), 'i');
    filter.$or = [
      { fullName: rx },
      { email: rx },
      { phone: rx },
      { city: rx },
      { country: rx },
      { destination: rx },
      { packageTitle: rx },
      { serviceTitle: rx },
      { 'details.from': rx },
      { 'details.to': rx },
      { 'details.destination': rx },
      { 'details.preferredCountry': rx },
      { 'details.destinationCountry': rx },
    ];
  }
  return filter;
}

// Leads / Enquiries
router.get('/leads/export', requireRecentReauth, async (req, res, next) => {
  try {
    const filter = buildLeadFilter(req.query);
    const items = await Lead.find(filter).sort({ createdAt: -1 }).limit(5000).lean();

    const header = [
      'Date',
      'Service Type',
      'Full Name',
      'Phone',
      'Email',
      'City',
      'Country',
      'Service / Package',
      'Destination',
      'Travel Date',
      'Duration',
      'Travelers',
      'Details',
      'Status',
      'Message',
      'Internal Notes',
    ];
    const rows = items.map((l) => {
      const detailsText =
        l.details && typeof l.details === 'object'
          ? Object.entries(l.details)
              .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
              .map(([k, v]) => `${k}: ${v}`)
              .join(' | ')
          : '';
      return [
        l.createdAt ? new Date(l.createdAt).toISOString() : '',
        l.serviceType || 'tour',
        l.fullName,
        l.phone || '',
        l.email || '',
        l.city || '',
        l.country || l.countryCode || '',
        l.serviceTitle || l.packageTitle || '',
        l.destination || '',
        l.travelDate || '',
        l.duration || '',
        l.travelers || '',
        detailsText,
        l.status,
        l.message || '',
        l.internalNotes || '',
      ]
        .map(csvSafeCell)
        .join(',');
    });

    const csv = [header.map(csvSafeCell).join(','), ...rows].join('\r\n');
    await writeAuditLog(req, 'export', 'leads', '', `Exported ${items.length} enquiries as CSV`);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="kathgolapi-enquiries.csv"');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(`\uFEFF${csv}`);
  } catch (err) {
    next(err);
  }
});

router.get('/leads', async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 20, 50);
    const filter = buildLeadFilter(req.query);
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
    if (!parsed.success) return res.status(400).json({ error: 'Invalid update fields.' });
    const patch = {};
    if (parsed.data.status !== undefined) patch.status = parsed.data.status;
    if (parsed.data.internalNotes !== undefined) patch.internalNotes = parsed.data.internalNotes;
    const updated = await Lead.findByIdAndUpdate(
      req.params.id,
      patch,
      { returnDocument: 'after' }
    );
    if (!updated) return res.status(404).json({ error: 'Enquiry not found.' });
    const parts = [];
    if (patch.status !== undefined) parts.push(`status=${patch.status}`);
    if (patch.internalNotes !== undefined) parts.push('updated notes');
    await writeAuditLog(req, 'update', 'leads', updated._id, parts.join(', '));
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/leads/:id', requireRecentReauth, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid lead ID.' });
    const removed = await Lead.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Enquiry not found.' });
    await writeAuditLog(req, 'delete', 'leads', removed._id, `Deleted enquiry ${removed._id}`);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Admin invites (owner only)
router.get('/invites', requireOwner, async (_req, res, next) => {
  try {
    const items = await AdminInvite.find()
      .select('-tokenHash')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ items: items.map((inv) => serializeInviteSummary(inv)) });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/invites',
  requireOwner,
  adminInviteLimiter,
  requireRecentReauth,
  async (req, res, next) => {
    try {
      const parsed = adminInviteCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        const msg = parsed.error.issues?.[0]?.message || 'Please enter a valid email address.';
        return res.status(400).json({ error: msg });
      }
      const inviteEmail = parsed.data.email;

      if (isOwnerEmail(inviteEmail, env.ownerEmail)) {
        return res.status(400).json({ error: 'The owner account cannot be invited as an admin.' });
      }

      const existingUser = await User.findOne({ email: inviteEmail }).lean();
      if (existingUser?.role === 'owner' || existingUser?.role === 'admin') {
        return res.status(409).json({ error: 'This email already has admin access.' });
      }

      const now = new Date();
      // Revoke any previous pending invites for the same email
      await AdminInvite.updateMany(
        { email: inviteEmail, usedAt: null, revokedAt: null },
        { $set: { revokedAt: now, revokedByEmail: req.user.email } }
      );

      const rawToken = generateOpaqueToken(32);
      const tokenHash = sha256Hex(rawToken);
      const expiresAt = new Date(now.getTime() + INVITE_TTL_MS);
      const inviteUrl = buildAdminInviteUrl(rawToken, env.adminOrigin);

      const mailResult = await sendAdminInviteEmail({
        toEmail: inviteEmail,
        inviteUrl,
        invitedByEmail: req.user.email,
        expiresAt,
      });

      const emailSent = Boolean(mailResult?.sent);
      const invite = await AdminInvite.create({
        email: inviteEmail,
        tokenHash,
        role: 'admin',
        invitedByUid: req.user.firebaseUid,
        invitedByEmail: req.user.email,
        deliveryMethod: emailSent ? 'email' : 'manual',
        emailSent,
        expiresAt,
      });

      await writeAuditLog(
        req,
        'invite_create',
        'admin_invites',
        invite._id,
        `Invited ${inviteEmail} (delivery=${emailSent ? 'email' : 'manual'})`
      );

      // If SMTP is unavailable, show the one-time link to the owner once; otherwise omit it.
      res.status(201).json({
        ok: true,
        invite: serializeInviteSummary(invite),
        emailSent,
        ...(emailSent ? {} : { inviteUrl }),
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/invites/:id/revoke', requireOwner, requireRecentReauth, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid invite ID.' });
    const invite = await AdminInvite.findById(req.params.id);
    if (!invite) return res.status(404).json({ error: 'Invite not found.' });
    if (invite.usedAt) {
      return res.status(400).json({ error: 'This invite has already been used.' });
    }
    if (!invite.revokedAt) {
      invite.revokedAt = new Date();
      invite.revokedByEmail = req.user.email;
      await invite.save();
    }
    await writeAuditLog(req, 'invite_revoke', 'admin_invites', invite._id, `Revoked invite for ${invite.email}`);
    res.json({ ok: true, invite: serializeInviteSummary(invite) });
  } catch (err) {
    next(err);
  }
});

router.delete('/invites/:id', requireOwner, requireRecentReauth, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid invite ID.' });
    const invite = await AdminInvite.findById(req.params.id);
    if (!invite) return res.status(404).json({ error: 'Invite not found.' });
    if (invite.usedAt) {
      return res.status(400).json({ error: 'Used invites cannot be removed.' });
    }
    invite.revokedAt = invite.revokedAt || new Date();
    invite.revokedByEmail = invite.revokedByEmail || req.user.email;
    await invite.save();
    await writeAuditLog(req, 'invite_revoke', 'admin_invites', invite._id, `Revoked invite for ${invite.email}`);
    res.json({ ok: true, invite: serializeInviteSummary(invite) });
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

router.patch('/users/:id', requireRecentReauth, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid user ID.' });
    const parsed = userAdminUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid user update fields.' });
    }

    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found.' });

    const check = canManageUser({
      actor: req.user,
      target,
      patch: parsed.data,
      ownerEmail: env.ownerEmail,
    });
    if (!check.ok) {
      return res.status(check.status).json({ error: check.error });
    }

    const prevRole = target.role;
    const prevDisabled = Boolean(target.disabled);

    if (parsed.data.role !== undefined) target.role = parsed.data.role;
    if (typeof parsed.data.disabled === 'boolean') target.disabled = parsed.data.disabled;
    await target.save();

    const demoted = prevRole === 'admin' && target.role === 'user';
    const disabledNow = !prevDisabled && target.disabled === true;
    if (demoted || disabledNow) {
      await revokeUserAdminSessions(target.firebaseUid);
    }

    const action =
      prevRole !== target.role
        ? 'role_change'
        : disabledNow
          ? 'user_disable'
          : prevDisabled && !target.disabled
            ? 'user_enable'
            : 'update';

    await writeAuditLog(
      req,
      action,
      'users',
      target._id,
      `Updated ${target.email} role=${prevRole}->${target.role} disabled=${target.disabled}`
    );
    res.json(target);
  } catch (err) {
    next(err);
  }
});

router.delete('/users/:id', requireOwner, requireRecentReauth, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid user ID.' });
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found.' });

    if (isOwnerUser(target, env.ownerEmail)) {
      return res.status(403).json({
        error: 'The owner account cannot be changed, demoted, disabled, or deleted through the API.',
      });
    }
    if (String(target._id) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot delete your own account.' });
    }

    await revokeUserAdminSessions(target.firebaseUid);
    await User.deleteOne({ _id: target._id });

    await writeAuditLog(req, 'user_delete', 'users', target._id, `Removed user ${target.email} (${target.role})`);
    res.json({ ok: true });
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
    } else if (!Array.isArray(doc.heroSlides)) {
      doc = { ...doc, heroSlides: [] };
    }
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.put('/settings', requireRecentReauth, async (req, res, next) => {
  try {
    const parsed = siteSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please review the settings fields and try again.',
        details: z.flattenError(parsed.error).fieldErrors,
      });
    }

    const existing = await SiteSettings.findOne({ key: 'main' });
    const oldLogo = existing?.logo ? existing.logo.toObject?.() || existing.logo : null;
    const oldHero = existing?.heroImage ? existing.heroImage.toObject?.() || existing.heroImage : null;
    const oldSlideImages = Array.isArray(existing?.heroSlides)
      ? existing.heroSlides
          .map((s) => (s?.image ? s.image.toObject?.() || s.image : null))
          .filter(Boolean)
      : [];

    const clean = {
      ...parsed.data,
      aboutText: sanitizeRichText(parsed.data.aboutText),
      aboutTextBn: sanitizeRichText(parsed.data.aboutTextBn),
      termsText: sanitizeRichText(parsed.data.termsText),
      termsTextBn: sanitizeRichText(parsed.data.termsTextBn),
    };

    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'main' },
      { $set: clean, $setOnInsert: { key: 'main' } },
      { returnDocument: 'after', upsert: true }
    );

    const newKeys = new Set([
      assetKey(updated.logo),
      assetKey(updated.heroImage),
      ...(Array.isArray(updated.heroSlides)
        ? updated.heroSlides.map((s) => assetKey(s?.image))
        : []),
    ].filter(Boolean));

    const oldLogoKey = assetKey(oldLogo);
    if (oldLogoKey && !newKeys.has(oldLogoKey)) await deleteStoredImage(oldLogo);

    const oldHeroKey = assetKey(oldHero);
    if (oldHeroKey && !newKeys.has(oldHeroKey)) await deleteStoredImage(oldHero);

    for (const slideImg of oldSlideImages) {
      const k = assetKey(slideImg);
      if (k && !newKeys.has(k)) await deleteStoredImage(slideImg);
    }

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
