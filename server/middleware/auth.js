import { getFirebaseAuth } from '../config/firebase.js';
import { User } from '../models/index.js';

function extractBearer(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return '';
  return header.slice('Bearer '.length).trim();
}

const EMAIL_CONFLICT_MESSAGE =
  'This email is already linked to another sign-in method. Please sign in the same way you signed up.';

async function resolveUserFromToken(token) {
  const auth = getFirebaseAuth();
  const decoded = await auth.verifyIdToken(token, true);
  if (!decoded?.uid || !decoded?.email) {
    return null;
  }

  const emailLower = decoded.email.toLowerCase();
  const displayName = decoded.name || emailLower.split('@')[0];
  let user;

  try {
    // Atomic upsert prevents duplicate User records during concurrent sign-in requests.
    // Least-privilege role "user" is set ONLY on insert and never modified here.
    user = await User.findOneAndUpdate(
      { firebaseUid: decoded.uid },
      {
        $setOnInsert: {
          firebaseUid: decoded.uid,
          email: emailLower,
          displayName,
          role: 'user',
        },
        $set: {
          emailVerified: Boolean(decoded.email_verified),
          lastLoginAt: new Date(),
        },
      },
      { upsert: true, returnDocument: 'after' }
    );
  } catch (err) {
    if (err?.code === 11000) {
      user = await User.findOne({ firebaseUid: decoded.uid });
      if (!user) {
        const conflict = new Error(EMAIL_CONFLICT_MESSAGE);
        conflict.status = 409;
        throw conflict;
      }
    } else {
      throw err;
    }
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
  } catch (err) {
    if (err?.status === 409) {
      res.status(409).json({ error: EMAIL_CONFLICT_MESSAGE });
      return;
    }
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
