import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUTH_TIME_MAX_AGE_MS,
  buildAdminInviteUrl,
  canManageUser,
  DEV_ADMIN_COOKIE_NAME,
  evaluateInviteState,
  evaluateSessionValidity,
  extractAdminSessionToken,
  generateOpaqueToken,
  getAdminCookieName,
  INVITE_TTL_MS,
  isPasswordResetAfterSession,
  isReauthRecent,
  PROD_ADMIN_COOKIE_NAME,
  REAUTH_MAX_AGE_MS,
  serializeAdminCookie,
  serializeInviteSummary,
  SESSION_IDLE_MS,
  SESSION_MAX_MS,
  sha256Hex,
  validateAdminFirebaseClaims,
  verifyCsrfHeader,
  verifyOriginStrict,
} from '../utils/adminAuth.js';

const ADMIN_ORIGIN = 'https://admin.kathgolapitoursandtravels.com';
const PUBLIC_ORIGIN = 'https://www.kathgolapitoursandtravels.com';
const OWNER_EMAIL = 'owner@kathgolapitoursandtravels.com';

const ownerUser = {
  _id: '507f1f77bcf86cd799439001',
  firebaseUid: 'uid-owner',
  email: OWNER_EMAIL,
  role: 'owner',
  disabled: false,
};

const adminUser = {
  _id: '507f1f77bcf86cd799439002',
  firebaseUid: 'uid-admin',
  email: 'admin@kathgolapitoursandtravels.com',
  role: 'admin',
  disabled: false,
};

const otherAdminUser = {
  _id: '507f1f77bcf86cd799439003',
  firebaseUid: 'uid-admin-2',
  email: 'admin2@kathgolapitoursandtravels.com',
  role: 'admin',
  disabled: false,
};

const normalUser = {
  _id: '507f1f77bcf86cd799439004',
  firebaseUid: 'uid-customer',
  email: 'customer@example.com',
  role: 'user',
  disabled: false,
};

test('owner protection: nobody can change, demote, disable, or delete the owner', () => {
  const attempts = [
    { actor: ownerUser, patch: { role: 'user' } },
    { actor: ownerUser, patch: { role: 'admin' } },
    { actor: ownerUser, patch: { disabled: true } },
    { actor: adminUser, patch: { role: 'user' } },
    { actor: adminUser, patch: { disabled: true } },
  ];
  for (const { actor, patch } of attempts) {
    const res = canManageUser({ actor, target: ownerUser, patch, ownerEmail: OWNER_EMAIL });
    assert.equal(res.ok, false);
    assert.equal(res.status, 403);
  }

  // Even if DB role were stale, OWNER_EMAIL match still locks the account
  const emailMatchedOwner = { ...normalUser, email: OWNER_EMAIL };
  const emailLockRes = canManageUser({
    actor: adminUser,
    target: emailMatchedOwner,
    patch: { disabled: true },
    ownerEmail: OWNER_EMAIL,
  });
  assert.equal(emailLockRes.ok, false);
  assert.equal(emailLockRes.status, 403);
});

test('roles: non-owner admins cannot change roles or manage other admins; owner can', () => {
  // Non-owner cannot promote a regular user
  assert.equal(
    canManageUser({ actor: adminUser, target: normalUser, patch: { role: 'admin' }, ownerEmail: OWNER_EMAIL }).ok,
    false
  );
  // Non-owner cannot pass role field at all
  assert.equal(
    canManageUser({ actor: adminUser, target: normalUser, patch: { role: 'user' }, ownerEmail: OWNER_EMAIL }).ok,
    false
  );
  // Non-owner cannot disable another admin
  assert.equal(
    canManageUser({ actor: adminUser, target: otherAdminUser, patch: { disabled: true }, ownerEmail: OWNER_EMAIL }).ok,
    false
  );
  // Nobody can assign owner role through API
  assert.equal(
    canManageUser({ actor: ownerUser, target: adminUser, patch: { role: 'owner' }, ownerEmail: OWNER_EMAIL }).ok,
    false
  );
  // Owner can promote user and demote/disable other admin
  assert.equal(
    canManageUser({ actor: ownerUser, target: normalUser, patch: { role: 'admin' }, ownerEmail: OWNER_EMAIL }).ok,
    true
  );
  assert.equal(
    canManageUser({ actor: ownerUser, target: adminUser, patch: { role: 'user' }, ownerEmail: OWNER_EMAIL }).ok,
    true
  );
  assert.equal(
    canManageUser({ actor: ownerUser, target: adminUser, patch: { disabled: true }, ownerEmail: OWNER_EMAIL }).ok,
    true
  );
  // Admin can still disable a regular customer user (no role field)
  assert.equal(
    canManageUser({ actor: adminUser, target: normalUser, patch: { disabled: true }, ownerEmail: OWNER_EMAIL }).ok,
    true
  );
});

test('firebase token checks: reject Google, stale auth_time, and unverified email', () => {
  const nowMs = Date.now();
  const validClaims = {
    uid: 'uid-admin',
    email: 'admin@kathgolapitoursandtravels.com',
    email_verified: true,
    auth_time: Math.floor(nowMs / 1000) - 30,
    firebase: { sign_in_provider: 'password' },
  };
  assert.equal(validateAdminFirebaseClaims(validClaims, nowMs).ok, true);

  // Google sign-in rejected
  const googleRes = validateAdminFirebaseClaims(
    { ...validClaims, firebase: { sign_in_provider: 'google.com' } },
    nowMs
  );
  assert.equal(googleRes.ok, false);
  assert.equal(googleRes.status, 403);

  // Stale auth_time (> 2 minutes) rejected
  const staleRes = validateAdminFirebaseClaims(
    { ...validClaims, auth_time: Math.floor((nowMs - AUTH_TIME_MAX_AGE_MS - 5000) / 1000) },
    nowMs
  );
  assert.equal(staleRes.ok, false);
  assert.equal(staleRes.status, 401);

  // Unverified email rejected
  const unverifiedRes = validateAdminFirebaseClaims({ ...validClaims, email_verified: false }, nowMs);
  assert.equal(unverifiedRes.ok, false);
  assert.equal(unverifiedRes.status, 403);
});

test('cookie format: __Host-kt_admin in prod (no Domain, no Max-Age), separate name on localhost', () => {
  const prodName = getAdminCookieName({ isProd: true, isLocalAdminOrigin: false });
  assert.equal(prodName, PROD_ADMIN_COOKIE_NAME);
  const devName = getAdminCookieName({ isProd: false, isLocalAdminOrigin: true });
  assert.equal(devName, DEV_ADMIN_COOKIE_NAME);
  assert.notEqual(prodName, devName);

  const rawToken = generateOpaqueToken(32);
  const cookie = serializeAdminCookie(prodName, rawToken, { secure: true });
  assert.ok(cookie.startsWith('__Host-kt_admin='));
  assert.ok(cookie.includes('HttpOnly'));
  assert.ok(cookie.includes('Secure'));
  assert.ok(cookie.includes('SameSite=Strict'));
  assert.ok(cookie.includes('Path=/'));
  assert.equal(cookie.includes('Domain='), false);
  assert.equal(cookie.includes('Max-Age='), false);
  assert.equal(cookie.includes('Expires='), false);

  const extracted = extractAdminSessionToken(cookie, { isProd: true, isLocalAdminOrigin: false });
  assert.equal(extracted, rawToken);

  // Bearer token cannot be extracted as a session cookie
  assert.equal(extractAdminSessionToken('', { isProd: true, isLocalAdminOrigin: false }), '');

  const cleared = serializeAdminCookie(prodName, '', { secure: true, clear: true });
  assert.ok(cleared.includes('Max-Age=0'));
});

test('session expiry: 30-min idle timeout, 8-hour max lifetime, password reset invalidation', () => {
  const nowMs = Date.now();
  const baseSession = {
    createdAt: new Date(nowMs - 10 * 60 * 1000),
    lastActivityAt: new Date(nowMs - 5 * 60 * 1000),
    expiresAt: new Date(nowMs + SESSION_MAX_MS - 10 * 60 * 1000),
  };
  assert.equal(evaluateSessionValidity(baseSession, nowMs).ok, true);

  // Idle > 30 minutes
  const idleSession = {
    ...baseSession,
    lastActivityAt: new Date(nowMs - SESSION_IDLE_MS - 1000),
  };
  assert.deepEqual(evaluateSessionValidity(idleSession, nowMs), { ok: false, reason: 'idle-timeout' });

  // Max lifetime > 8 hours even if active 1 minute ago
  const oldSession = {
    createdAt: new Date(nowMs - SESSION_MAX_MS - 1000),
    lastActivityAt: new Date(nowMs - 60 * 1000),
    expiresAt: new Date(nowMs - 1000),
  };
  assert.deepEqual(evaluateSessionValidity(oldSession, nowMs), { ok: false, reason: 'max-lifetime' });

  // Password reset after session started invalidates session
  assert.equal(
    isPasswordResetAfterSession(new Date(nowMs).toUTCString(), new Date(nowMs - 60 * 1000)),
    true
  );
  // Password reset before session started does NOT invalidate session
  assert.equal(
    isPasswordResetAfterSession(new Date(nowMs - 120 * 1000).toUTCString(), new Date(nowMs - 60 * 1000)),
    false
  );
});

test('step-up reauth: requires password age <= 10 minutes', () => {
  const nowMs = Date.now();
  assert.equal(isReauthRecent(new Date(nowMs - 2 * 60 * 1000), nowMs), true);
  assert.equal(isReauthRecent(new Date(nowMs - REAUTH_MAX_AGE_MS - 1000), nowMs), false);
});

test('CSRF and strict Origin validation', () => {
  const csrf = generateOpaqueToken(32);
  assert.equal(verifyCsrfHeader(csrf, csrf), true);
  assert.equal(verifyCsrfHeader('', csrf), false);
  assert.equal(verifyCsrfHeader(generateOpaqueToken(32), csrf), false);
  assert.equal(verifyCsrfHeader('short', csrf), false);

  assert.equal(verifyOriginStrict(ADMIN_ORIGIN, ADMIN_ORIGIN), true);
  assert.equal(verifyOriginStrict('', ADMIN_ORIGIN), false);
  assert.equal(verifyOriginStrict(PUBLIC_ORIGIN, ADMIN_ORIGIN), false);
  assert.equal(verifyOriginStrict('https://evil.example', ADMIN_ORIGIN), false);
  assert.equal(verifyOriginStrict('*', '*'), false);
  assert.equal(verifyOriginStrict(ADMIN_ORIGIN, '*'), false);
});

test('invites: hashed token storage, 48h expiry, single-use, revocation', () => {
  const rawToken = generateOpaqueToken(32);
  const hash = sha256Hex(rawToken);
  assert.notEqual(hash, rawToken);
  assert.equal(hash.length, 64);

  const inviteUrl = buildAdminInviteUrl(rawToken, ADMIN_ORIGIN);
  assert.ok(inviteUrl.startsWith(`${ADMIN_ORIGIN}/accept-invite?token=`));

  const nowMs = Date.now();
  const pendingInvite = {
    _id: '507f1f77bcf86cd799439099',
    email: 'newadmin@kathgolapitoursandtravels.com',
    tokenHash: hash,
    role: 'admin',
    invitedByEmail: OWNER_EMAIL,
    deliveryMethod: 'email',
    emailSent: true,
    expiresAt: new Date(nowMs + INVITE_TTL_MS),
    usedAt: null,
    revokedAt: null,
    createdAt: new Date(nowMs),
  };

  assert.equal(evaluateInviteState(pendingInvite, nowMs).ok, true);

  // Used invite cannot be reused
  assert.deepEqual(
    evaluateInviteState({ ...pendingInvite, usedAt: new Date(nowMs - 1000) }, nowMs).reason,
    'used'
  );

  // Revoked invite rejected
  assert.deepEqual(
    evaluateInviteState({ ...pendingInvite, revokedAt: new Date(nowMs - 1000) }, nowMs).reason,
    'revoked'
  );

  // Expired invite rejected
  assert.deepEqual(
    evaluateInviteState({ ...pendingInvite, expiresAt: new Date(nowMs - 1000) }, nowMs).reason,
    'expired'
  );

  // Serialized invite never exposes tokenHash
  const summary = serializeInviteSummary(pendingInvite, nowMs);
  assert.equal('tokenHash' in summary, false);
  assert.equal(summary.status, 'pending');
});
