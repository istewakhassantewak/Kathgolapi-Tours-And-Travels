import { getFirebaseAuth } from '../config/firebase.js';
import { User } from '../models/index.js';

function extractBearer(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return '';
  return header.slice('Bearer '.length).trim();
}

async function resolveUserFromToken(token) {
  const auth = getFirebaseAuth();
  const decoded = await auth.verifyIdToken(token, true);
  if (!decoded?.uid || !decoded?.email) {
    return null;
  }

  const emailLower = decoded.email.toLowerCase();
  let user = await User.findOne({ firebaseUid: decoded.uid });

  if (!user) {
    // Always assign least-privilege "user" role on first sign-in. Admin role is granted ONLY by server script or an existing admin.
    user = await User.create({
      firebaseUid: decoded.uid,
      email: emailLower,
      displayName: decoded.name || emailLower.split('@')[0],
      role: 'user',
      emailVerified: Boolean(decoded.email_verified),
      lastLoginAt: new Date(),
    });
  } else {
    let dirty = false;
    if (user.emailVerified !== Boolean(decoded.email_verified)) {
      user.emailVerified = Boolean(decoded.email_verified);
      dirty = true;
    }
    if (user.email !== emailLower) {
      user.email = emailLower;
      dirty = true;
    }
    user.lastLoginAt = new Date();
    dirty = true;
    if (dirty) await user.save();
  }

  return { user, decoded };
}

export async function optionalAuth(req, _res, next) {
  const token = extractBearer(req);
  if (!token) return next();
  try {
    const resolved = await resolveUserFromToken(token);
    if (resolved && !resolved.user.disabled) {
      req.user = resolved.user;
      req.firebaseUser = resolved.decoded;
    }
  } catch {
    // Ignore invalid optional token for public requests
  }
  next();
}

export async function requireAuth(req, res, next) {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }
  try {
    const resolved = await resolveUserFromToken(token);
    if (!resolved) {
      res.status(401).json({ error: 'Invalid login session. Please sign in again.' });
      return;
    }
    if (resolved.user.disabled) {
      res.status(403).json({ error: 'This account has been disabled.' });
      return;
    }
    req.user = resolved.user;
    req.firebaseUser = resolved.decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Your session expired. Please sign in again.' });
  }
}

export async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (!req.user?.emailVerified) {
      res.status(403).json({ error: 'Please verify your email address before accessing the admin panel.' });
      return;
    }
    if (req.user.role !== 'admin') {
      res.status(403).json({ error: 'Admin access is required for this action.' });
      return;
    }
    next();
  });
}
