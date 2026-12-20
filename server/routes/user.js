import { Router } from 'express';
import { authLimiter } from '../middleware/security.js';
import { requireAuth } from '../middleware/auth.js';
import { Lead, Package, User } from '../models/index.js';
import { stripPlainText } from '../utils/sanitize.js';
import { userProfileUpdateSchema } from '../utils/validators.js';

const router = Router();

router.post('/auth/sync', authLimiter, requireAuth, async (req, res) => {
  res.json({
    id: req.user._id,
    firebaseUid: req.user.firebaseUid,
    email: req.user.email,
    displayName: req.user.displayName,
    phone: req.user.phone,
    role: req.user.role,
    emailVerified: req.user.emailVerified,
    savedPackages: req.user.savedPackages,
  });
});

router.get('/user/me', requireAuth, async (req, res) => {
  res.json({
    id: req.user._id,
    firebaseUid: req.user.firebaseUid,
    email: req.user.email,
    displayName: req.user.displayName,
    phone: req.user.phone,
    role: req.user.role,
    emailVerified: req.user.emailVerified,
    savedPackages: req.user.savedPackages,
  });
});

router.patch('/user/me', requireAuth, async (req, res, next) => {
  try {
    const parsed = userProfileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid name and phone number.' });
    }
    req.user.displayName = stripPlainText(parsed.data.displayName);
    req.user.phone = stripPlainText(parsed.data.phone);
    await req.user.save();
    res.json({
      ok: true,
      displayName: req.user.displayName,
      phone: req.user.phone,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/user/saved-packages', requireAuth, async (req, res, next) => {
  try {
    const slugs = Array.isArray(req.user.savedPackages) ? req.user.savedPackages : [];
    const items = slugs.length
      ? await Package.find({ slug: { $in: slugs }, published: true }).limit(50).lean()
      : [];
    res.json({ items, slugs });
  } catch (err) {
    next(err);
  }
});

router.post('/user/saved-packages/:slug', requireAuth, async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').toLowerCase().trim();
    const exists = await Package.exists({ slug, published: true });
    if (!exists) return res.status(404).json({ error: 'Package not found.' });

    await User.updateOne({ _id: req.user._id }, { $addToSet: { savedPackages: slug } });
    res.json({ ok: true, slug });
  } catch (err) {
    next(err);
  }
});

router.delete('/user/saved-packages/:slug', requireAuth, async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').toLowerCase().trim();
    await User.updateOne({ _id: req.user._id }, { $pull: { savedPackages: slug } });
    res.json({ ok: true, slug });
  } catch (err) {
    next(err);
  }
});

router.get('/user/enquiries', requireAuth, async (req, res, next) => {
  try {
    const conditions = [{ userId: req.user.firebaseUid }];
    if (req.user.emailVerified) {
      conditions.push({ email: req.user.email });
    }
    const items = await Lead.find({ $or: conditions })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

export default router;
