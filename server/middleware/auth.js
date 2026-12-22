import { env } from '../config/env.js';
import { getFirebaseAuth } from '../config/firebase.js';
import { AdminSession, User } from '../models/index.js';
import {
  evaluateSessionValidity,
  extractAdminSessionToken,
  getAdminCookieName,
  isAdminOrOwnerRole,
  isPasswordResetAfterSession,
  isReauthRecent,
  serializeAdminCookie,
  SESSION_ACTIVITY_TOUCH_MS,
  sha256Hex,
  verifyCsrfHeader,
  verifyOriginStrict,
  WRITE_METHODS,
} from '../utils/adminAuth.js';

function extractBearer(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return '';
  return header.slice('Bearer '.length).trim();
}

export function getAdminCookieSettings() {
  const isLocalDevCookie = !env.isProd && env.isLocalAdminOrigin;
  return {
    name: getAdminCookieName({ isProd: env.isProd, isLocalAdminOrigin: env.isLocalAdminOrigin }),
    secure: !isLocalDevCookie,
  };
}

export function clearAdminCookieHeader(res) {
  const { name, secure } = getAdminCookieSettings();
  res.setHeader('Set-Cookie', serializeAdminCookie(name, '', { secure, clear: true }));
}

export function setAdminCookieHeader(res, rawSessionId) {
  const { name, secure } = getAdminCookieSettings();
  res.setHeader('Set-Cookie', serializeAdminCookie(name, rawSessionId, { secure, clear: false }));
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

export function requireAdminOrigin(req, res, next) {
  if (!verifyOriginStrict(req.headers.origin, env.adminOrigin)) {
    res.status(403).json({ error: 'Request origin is not permitted.' });
    return;
  }
  next();
}

export async function revokeUserAdminSessions(firebaseUid) {
  if (!firebaseUid) return;
  await AdminSession.deleteMany({ firebaseUid });
  try {
    const auth = getFirebaseAuth();
    await auth.revokeRefreshTokens(firebaseUid);
  } catch {
    // Continue even if Firebase revocation fails transiently
  }
}

export async function requireAdminSession(req, res, next) {
  // Admin routes strictly reject Bearer tokens and require the HttpOnly session cookie.
  const rawToken = extractAdminSessionToken(req.headers.cookie, {
    isProd: env.isProd,
    isLocalAdminOrigin: env.isLocalAdminOrigin,
  });

  if (!rawToken) {
    res.status(401).json({ error: 'Please sign in to the admin panel.' });
    return;
  }

  try {
    const tokenHash = sha256Hex(rawToken);
    const session = await AdminSession.findOne({ tokenHash });
    const nowMs = Date.now();
    const validity = evaluateSessionValidity(session, nowMs);
    if (!validity.ok) {
      if (session) {
        await AdminSession.deleteOne({ _id: session._id });
      }
      clearAdminCookieHeader(res);
      res.status(401).json({ error: 'Your admin session expired. Please sign in again.' });
      return;
    }

    const user = await User.findOne({ firebaseUid: session.firebaseUid });
    if (!user || !isAdminOrOwnerRole(user.role) || user.disabled) {
      await AdminSession.deleteMany({ firebaseUid: session.firebaseUid });
      clearAdminCookieHeader(res);
      res.status(403).json({ error: 'Admin access is not allowed for this account.' });
      return;
    }

    // Re-check Firebase disabled state & tokensValidAfterTime (detects password resets/revocations)
    const auth = getFirebaseAuth();
    let fbUser;
    try {
      fbUser = await auth.getUser(user.firebaseUid);
    } catch {
      await AdminSession.deleteOne({ _id: session._id });
      clearAdminCookieHeader(res);
      res.status(401).json({ error: 'Your session could not be verified. Please sign in again.' });
      return;
    }

    if (fbUser.disabled) {
      await AdminSession.deleteMany({ firebaseUid: user.firebaseUid });
      clearAdminCookieHeader(res);
      res.status(403).json({ error: 'This account has been disabled.' });
      return;
    }

    if (isPasswordResetAfterSession(fbUser.tokensValidAfterTime, session.createdAt)) {
      await AdminSession.deleteOne({ _id: session._id });
      clearAdminCookieHeader(res);
      res.status(401).json({ error: 'Your password was changed. Please sign in again.' });
      return;
    }

    if (WRITE_METHODS.has(req.method)) {
      if (!verifyOriginStrict(req.headers.origin, env.adminOrigin)) {
        res.status(403).json({ error: 'Request origin is not permitted.' });
        return;
      }
      if (!verifyCsrfHeader(req.headers['x-csrf-token'], session.csrfToken)) {
        res.status(403).json({ error: 'Security check failed. Please refresh and try again.' });
        return;
      }
    }

    // Refresh idle activity timestamp (throttled to reduce unnecessary writes)
    if (nowMs - new Date(session.lastActivityAt).getTime() >= SESSION_ACTIVITY_TOUCH_MS) {
      session.lastActivityAt = new Date(nowMs);
      if (session.role !== user.role) session.role = user.role;
      await session.save();
    }

    req.user = user;
    req.adminSession = session;
    next();
  } catch {
    res.status(401).json({ error: 'Could not verify your admin session. Please sign in again.' });
  }
}

export async function requireAdmin(req, res, next) {
  return requireAdminSession(req, res, next);
}

export function requireOwner(req, res, next) {
  if (!req.user || req.user.role !== 'owner') {
    res.status(403).json({ error: 'Only the owner can perform this action.' });
    return;
  }
  next();
}

export function requireRecentReauth(req, res, next) {
  if (!req.adminSession || !isReauthRecent(req.adminSession.reauthAt)) {
    res.status(403).json({
      error: 'Please enter your password again to continue.',
      code: 'REAUTH_REQUIRED',
    });
    return;
  }
  next();
}
