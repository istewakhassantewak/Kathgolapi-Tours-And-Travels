import crypto from 'node:crypto';

export const PROD_ADMIN_COOKIE_NAME = '__Host-kt_admin';
export const DEV_ADMIN_COOKIE_NAME = 'kt_admin_dev';

export const SESSION_IDLE_MS = 30 * 60 * 1000; // 30 minutes
export const SESSION_MAX_MS = 8 * 60 * 60 * 1000; // 8 hours
export const AUTH_TIME_MAX_AGE_MS = 2 * 60 * 1000; // 2 minutes
export const REAUTH_MAX_AGE_MS = 10 * 60 * 1000; // 10 minutes
export const INVITE_TTL_MS = 48 * 60 * 60 * 1000; // 48 hours
export const SESSION_ACTIVITY_TOUCH_MS = 15 * 1000; // throttle DB writes

export const ADMIN_ROLES = new Set(['owner', 'admin']);
export const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function generateOpaqueToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function sha256Hex(value) {
  return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest('hex');
}

export function safeEqualString(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function parseCookies(cookieHeader) {
  const out = {};
  if (typeof cookieHeader !== 'string' || !cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(rawVal);
    } catch {
      out[key] = rawVal;
    }
  }
  return out;
}

export function getAdminCookieName({ isProd = true, isLocalAdminOrigin = false } = {}) {
  return !isProd && isLocalAdminOrigin ? DEV_ADMIN_COOKIE_NAME : PROD_ADMIN_COOKIE_NAME;
}

export function serializeAdminCookie(name, value, { secure = true, clear = false } = {}) {
  const parts = [`${name}=${clear ? '' : encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Strict'];
  if (secure) parts.push('Secure');
  // Intentionally omit Domain and Max-Age/Expires for active session cookie so it ends with the browser.
  if (clear) {
    parts.push('Max-Age=0');
  }
  return parts.join('; ');
}

export function extractAdminSessionToken(cookieHeader, options) {
  const cookies = parseCookies(cookieHeader);
  const cookieName = getAdminCookieName(options);
  const value = cookies[cookieName];
  return typeof value === 'string' && value.length >= 20 && value.length <= 256 ? value : '';
}

export function isOwnerEmail(email, ownerEmail) {
  const e = String(email || '').trim().toLowerCase();
  const o = String(ownerEmail || '').trim().toLowerCase();
  return Boolean(e && o && e === o);
}

export function isOwnerUser(user, ownerEmail) {
  if (!user) return false;
  return user.role === 'owner' || isOwnerEmail(user.email, ownerEmail);
}

export function isAdminOrOwnerRole(role) {
  return ADMIN_ROLES.has(role);
}

export function verifyOriginStrict(originHeader, allowedOrigin) {
  const origin = typeof originHeader === 'string' ? originHeader.trim() : '';
  const allowed = typeof allowedOrigin === 'string' ? allowedOrigin.trim().replace(/\/+$/, '') : '';
  if (!origin || !allowed || allowed === '*') return false;
  return origin === allowed;
}

export function verifyCsrfHeader(headerValue, sessionCsrfToken) {
  const provided = typeof headerValue === 'string' ? headerValue.trim() : '';
  const expected = typeof sessionCsrfToken === 'string' ? sessionCsrfToken.trim() : '';
  return safeEqualString(provided, expected);
}

export function validateAdminFirebaseClaims(decoded, nowMs = Date.now()) {
  if (!decoded || !decoded.uid || !decoded.email) {
    return { ok: false, status: 401, error: 'Invalid sign-in token. Please sign in again.' };
  }

  const provider = decoded.firebase?.sign_in_provider;
  if (provider !== 'password') {
    return {
      ok: false,
      status: 403,
      error: 'Only email and password sign-in is allowed for the admin panel.',
    };
  }

  const authTimeSec = Number(decoded.auth_time);
  if (!Number.isFinite(authTimeSec) || authTimeSec <= 0) {
    return { ok: false, status: 401, error: 'Sign-in time could not be verified. Please sign in again.' };
  }

  const authTimeMs = authTimeSec * 1000;
  // Allow up to 30 seconds clock skew into the future
  if (authTimeMs - nowMs > 30 * 1000 || nowMs - authTimeMs > AUTH_TIME_MAX_AGE_MS) {
    return {
      ok: false,
      status: 401,
      error: 'Your sign-in is too old. Please enter your password again.',
    };
  }

  if (!decoded.email_verified) {
    return {
      ok: false,
      status: 403,
      error: 'Please verify your email address before signing into the admin panel.',
    };
  }

  return {
    ok: true,
    uid: String(decoded.uid),
    email: String(decoded.email).trim().toLowerCase(),
    authTimeMs,
    displayName: typeof decoded.name === 'string' ? decoded.name.trim() : '',
  };
}

export function evaluateSessionValidity(session, nowMs = Date.now()) {
  if (!session) {
    return { ok: false, reason: 'missing' };
  }

  const createdMs = new Date(session.createdAt).getTime();
  const lastActivityMs = new Date(session.lastActivityAt).getTime();
  const expiresMs = new Date(session.expiresAt).getTime();

  if (!Number.isFinite(createdMs) || !Number.isFinite(lastActivityMs) || !Number.isFinite(expiresMs)) {
    return { ok: false, reason: 'invalid' };
  }

  if (nowMs >= expiresMs || nowMs - createdMs >= SESSION_MAX_MS) {
    return { ok: false, reason: 'max-lifetime' };
  }

  if (nowMs - lastActivityMs >= SESSION_IDLE_MS) {
    return { ok: false, reason: 'idle-timeout' };
  }

  return { ok: true, reason: 'valid' };
}

export function isPasswordResetAfterSession(tokensValidAfterTime, sessionCreatedAt) {
  if (!tokensValidAfterTime || !sessionCreatedAt) return false;
  const validAfterMs = new Date(tokensValidAfterTime).getTime();
  const sessionCreatedMs = new Date(sessionCreatedAt).getTime();
  if (!Number.isFinite(validAfterMs) || !Number.isFinite(sessionCreatedMs)) return false;
  return validAfterMs > sessionCreatedMs;
}

export function isReauthRecent(reauthAt, nowMs = Date.now()) {
  if (!reauthAt) return false;
  const reauthMs = new Date(reauthAt).getTime();
  if (!Number.isFinite(reauthMs)) return false;
  return nowMs - reauthMs <= REAUTH_MAX_AGE_MS;
}

export function evaluateInviteState(invite, nowMs = Date.now()) {
  if (!invite) return { ok: false, reason: 'not-found', error: 'This invite link is invalid.' };
  if (invite.revokedAt) return { ok: false, reason: 'revoked', error: 'This invite link has been revoked.' };
  if (invite.usedAt) return { ok: false, reason: 'used', error: 'This invite link has already been used.' };
  const expiresMs = new Date(invite.expiresAt).getTime();
  if (!Number.isFinite(expiresMs) || nowMs >= expiresMs) {
    return { ok: false, reason: 'expired', error: 'This invite link has expired.' };
  }
  return { ok: true, reason: 'valid' };
}

export function canManageUser({ actor, target, patch, ownerEmail }) {
  if (!actor || !target) {
    return { ok: false, status: 404, error: 'User not found.' };
  }
  if (isOwnerUser(target, ownerEmail)) {
    return {
      ok: false,
      status: 403,
      error: 'The owner account cannot be changed, demoted, disabled, or deleted through the API.',
    };
  }

  const actorIsOwner = actor.role === 'owner';
  const hasRoleField = patch?.role !== undefined;
  const targetIsAdmin = target.role === 'admin';

  if (patch?.role === 'owner') {
    return {
      ok: false,
      status: 403,
      error: 'The owner role cannot be assigned through the API.',
    };
  }

  if (hasRoleField && !actorIsOwner) {
    return {
      ok: false,
      status: 403,
      error: 'Only the owner can promote or demote admins.',
    };
  }

  if (targetIsAdmin && !actorIsOwner) {
    return {
      ok: false,
      status: 403,
      error: 'Only the owner can manage admin accounts.',
    };
  }

  if (String(actor._id) === String(target._id) && (patch?.role === 'user' || patch?.disabled === true)) {
    return {
      ok: false,
      status: 400,
      error: 'You cannot remove your own access or disable yourself.',
    };
  }

  return { ok: true };
}

export function buildAdminInviteUrl(rawToken, adminOrigin) {
  const base = String(adminOrigin || '').trim().replace(/\/+$/, '');
  return `${base}/accept-invite?token=${encodeURIComponent(rawToken)}`;
}

export function serializeAdminUser(user) {
  return {
    id: String(user._id),
    firebaseUid: user.firebaseUid,
    email: user.email,
    displayName: user.displayName || '',
    role: user.role,
    emailVerified: Boolean(user.emailVerified),
    disabled: Boolean(user.disabled),
    lastLoginAt: user.lastLoginAt || null,
  };
}

export function serializeSessionSummary(session, currentSessionId) {
  return {
    id: String(session._id),
    createdAt: session.createdAt,
    lastActivityAt: session.lastActivityAt,
    expiresAt: session.expiresAt,
    reauthAt: session.reauthAt,
    ip: session.ip || '',
    userAgent: session.userAgent || '',
    current: Boolean(currentSessionId && String(session._id) === String(currentSessionId)),
  };
}

export function serializeInviteSummary(invite, nowMs = Date.now()) {
  let status = 'pending';
  if (invite.revokedAt) status = 'revoked';
  else if (invite.usedAt) status = 'used';
  else if (new Date(invite.expiresAt).getTime() <= nowMs) status = 'expired';
  return {
    id: String(invite._id),
    email: invite.email,
    role: invite.role,
    invitedByEmail: invite.invitedByEmail,
    deliveryMethod: invite.deliveryMethod,
    emailSent: Boolean(invite.emailSent),
    status,
    expiresAt: invite.expiresAt,
    usedAt: invite.usedAt || null,
    revokedAt: invite.revokedAt || null,
    createdAt: invite.createdAt,
  };
}
