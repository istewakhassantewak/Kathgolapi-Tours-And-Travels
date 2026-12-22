import { Router } from 'express';
import { getFirebaseAuth } from '../config/firebase.js';
import { authLimiter } from '../middleware/security.js';
import { requireAuth } from '../middleware/auth.js';
import { AdminSession, Lead, Package, User } from '../models/index.js';
import { getCountryName } from '../utils/countries.js';
import { stripPlainText } from '../utils/sanitize.js';
import { userProfileUpdateSchema } from '../utils/validators.js';

const router = Router();

function serializeUserProfile(user) {
  const countryCode = user.countryCode || '';
  return {
    id: user._id,
    firebaseUid: user.firebaseUid,
    email: user.email,
    displayName: user.displayName,
    phone: user.phone,
    city: user.city || '',
    countryCode,
    country: user.country || (countryCode ? getCountryName(countryCode) : ''),
    role: user.role,
    emailVerified: user.emailVerified,
    savedPackages: user.savedPackages,
  };
}

router.post('/auth/sync', authLimiter, requireAuth, async (req, res) => {
  res.json(serializeUserProfile(req.user));
});

router.get('/user/me', requireAuth, async (req, res) => {
  res.json(serializeUserProfile(req.user));
});

router.patch('/user/me', requireAuth, async (req, res, next) => {
  try {
    const parsed = userProfileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstErr = parsed.error.issues?.[0]?.message || 'Please check your profile details.';
      return res.status(400).json({ error: firstErr });
    }
    const countryCode = parsed.data.countryCode;
    req.user.displayName = stripPlainText(parsed.data.displayName);
    req.user.phone = stripPlainText(parsed.data.phone);
    req.user.city = stripPlainText(parsed.data.city);
    req.user.countryCode = countryCode;
    req.user.country = getCountryName(countryCode);
    await req.user.save();
    res.json({
      ok: true,
      displayName: req.user.displayName,
      phone: req.user.phone,
      city: req.user.city,
      countryCode: req.user.countryCode,
      country: req.user.country,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/user/logout-all', authLimiter, requireAuth, async (req, res, next) => {
  try {
    const auth = getFirebaseAuth();
    await auth.revokeRefreshTokens(req.user.firebaseUid);
    await AdminSession.deleteMany({ firebaseUid: req.user.firebaseUid });
    res.json({ ok: true, message: 'Signed out from all devices.' });
  } catch (err) {
    next(err);
  }
});

router.get('/user/saved-packages', requireAuth, async (req, res, next) => {
  try {
    const slugs = Array.isArray(req.user.savedPackages) ? req.user.savedPackages : [];
    const items = slugs.length
      ? await Package.find({ slug: { $in: slugs }, published: true })
          .select('-priceFrom -currency')
          .limit(50)
          .lean()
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
    const canMatchEmail = Boolean(req.user.emailVerified && req.user.email);
    if (canMatchEmail) {
      conditions.push({ email: req.user.email.toLowerCase().trim() });
    }
    const items = await Lead.find({ $or: conditions })
      .select('-budget -internalNotes')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json({ items, matchedByEmail: canMatchEmail });
  } catch (err) {
    next(err);
  }
});

export default router;
