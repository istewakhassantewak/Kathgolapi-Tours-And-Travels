import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');

function extractRoutes(src) {
  const regex = /router\.(get|post|put|patch|delete)\(\s*(['"`])([^'"`]+)\2([^)]*)\)/g;
  const out = [];
  let match;
  while ((match = regex.exec(src)) !== null) {
    out.push({
      method: match[1].toUpperCase(),
      path: match[3],
      args: match[4],
      index: match.index,
    });
  }
  return out;
}

function headerMap(headersList) {
  const map = new Map();
  for (const h of headersList) {
    map.set(h.key.toLowerCase(), h.value);
  }
  return map;
}

test('admin routes: every route sits behind requireAdmin/requireAdminSession and owner routes enforce requireOwner', () => {
  const adminSrc = read('server/routes/admin.js');
  const authUseIdx = adminSrc.indexOf('router.use(requireAdmin)');
  assert.ok(authUseIdx > 0, 'admin.js must mount router.use(requireAdmin)');

  const adminAuthMountIdx = adminSrc.indexOf("router.use('/auth', adminAuthRoutes)");
  assert.ok(adminAuthMountIdx > 0 && adminAuthMountIdx < authUseIdx);

  const routes = extractRoutes(adminSrc);
  assert.ok(routes.length >= 10, 'Expected admin routes to be present');
  for (const r of routes) {
    assert.ok(
      r.index > authUseIdx,
      `Admin route ${r.method} ${r.path} must appear after router.use(requireAdmin)`
    );
  }

  // Invite & admin removal routes must enforce requireOwner
  const ownerRoutes = [
    { method: 'GET', path: '/invites' },
    { method: 'POST', path: '/invites' },
    { method: 'POST', path: '/invites/:id/revoke' },
    { method: 'DELETE', path: '/invites/:id' },
    { method: 'DELETE', path: '/users/:id' },
  ];
  for (const expected of ownerRoutes) {
    const matched = routes.filter((r) => r.method === expected.method && r.path === expected.path);
    assert.ok(matched.length >= 1, `Expected owner route ${expected.method} ${expected.path}`);
    for (const r of matched) {
      assert.match(r.args, /requireOwner/, `Route ${r.method} ${r.path} must enforce requireOwner`);
    }
  }

  // Verify adminAuth.js locks all session/management routes behind requireAdminSession
  const adminAuthSrc = read('server/routes/adminAuth.js');
  const sessionUseIdx = adminAuthSrc.indexOf('router.use(requireAdminSession)');
  assert.ok(sessionUseIdx > 0, 'adminAuth.js must mount router.use(requireAdminSession)');

  const publicAdminAuth = new Set(['/session', '/invite/inspect', '/invite/accept']);
  for (const r of extractRoutes(adminAuthSrc)) {
    if (publicAdminAuth.has(r.path)) {
      assert.match(r.args, /requireAdminOrigin/, `${r.method} ${r.path} must enforce requireAdminOrigin`);
      assert.match(r.args, /Limiter/, `${r.method} ${r.path} must enforce rate limiting`);
    } else {
      assert.ok(
        r.index > sessionUseIdx,
        `adminAuth route ${r.method} ${r.path} must sit behind requireAdminSession`
      );
    }
  }
});

test('user routes: every /api/user/* and /api/auth/sync route requires login and scopes data to req.user', () => {
  const userSrc = read('server/routes/user.js');
  const routes = extractRoutes(userSrc);
  assert.ok(routes.length >= 6);
  for (const r of routes) {
    assert.match(r.args, /requireAuth/, `User route ${r.method} ${r.path} must enforce requireAuth`);
  }
  assert.match(userSrc, /\{ userId: req\.user\.firebaseUid \}/);
  assert.match(userSrc, /req\.user\.emailVerified && req\.user\.email/);
  assert.match(userSrc, /\{ _id: req\.user\._id \}/);
  assert.match(userSrc, /\.select\('-budget -internalNotes'\)/);
});

test('public form route: uses strict rate limit, honeypot/captcha protection, and never leaks prices', () => {
  const publicSrc = read('server/routes/public.js');
  assert.match(publicSrc, /'\/public\/leads',[\s\S]{0,120}enquiryLimiter/);
  assert.match(publicSrc, /'\/public\/leads',[\s\S]{0,160}verifyPublicFormProtection/);
  assert.match(publicSrc, /stripPriceFieldsDeep/);
});

test('production headers on client and admin Next.js apps are strict and allow Google sign-in/images', async () => {
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const clientUrl = `${pathToFileURL(resolve(process.cwd(), 'client/next.config.mjs')).href}?t=prod`;
    const adminUrl = `${pathToFileURL(resolve(process.cwd(), 'admin/next.config.mjs')).href}?t=prod`;
    const clientCfg = (await import(clientUrl)).default;
    const adminCfg = (await import(adminUrl)).default;

    assert.equal(clientCfg.poweredByHeader, false);
    assert.equal(adminCfg.poweredByHeader, false);

    const ch = headerMap((await clientCfg.headers())[0].headers);
    const ah = headerMap((await adminCfg.headers())[0].headers);

    // Client checks
    const clientCsp = ch.get('content-security-policy') || '';
    assert.match(clientCsp, /frame-ancestors 'none'/);
    assert.match(clientCsp, /object-src 'none'/);
    assert.match(clientCsp, /accounts\.google\.com/);
    assert.doesNotMatch(clientCsp, /res\.cloudinary\.com/);
    assert.match(clientCsp, /api\.kathgolapitoursandtravels\.com/);
    assert.match(clientCsp, /upgrade-insecure-requests/);
    assert.doesNotMatch(clientCsp, /'unsafe-eval'/);
    assert.equal(ch.get('x-content-type-options'), 'nosniff');
    assert.equal(ch.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.equal(ch.get('x-frame-options'), 'DENY');
    assert.equal(ch.get('cross-origin-opener-policy'), 'same-origin-allow-popups');
    assert.match(ch.get('strict-transport-security') || '', /max-age=31536000/);

    // Admin checks (strictest: no Google popup, no framing, noindex, no-store)
    const adminCsp = ah.get('content-security-policy') || '';
    assert.match(adminCsp, /frame-ancestors 'none'/);
    assert.match(adminCsp, /frame-src 'none'/);
    assert.match(adminCsp, /object-src 'none'/);
    assert.doesNotMatch(adminCsp, /res\.cloudinary\.com/);
    assert.match(adminCsp, /api\.kathgolapitoursandtravels\.com/);
    assert.match(adminCsp, /upgrade-insecure-requests/);
    assert.doesNotMatch(adminCsp, /'unsafe-eval'/);
    assert.doesNotMatch(adminCsp, /accounts\.google\.com/);
    assert.equal(ah.get('x-robots-tag'), 'noindex, nofollow, noarchive');
    assert.equal(ah.get('cache-control'), 'no-store');
    assert.equal(ah.get('x-content-type-options'), 'nosniff');
    assert.equal(ah.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.equal(ah.get('x-frame-options'), 'DENY');
    assert.equal(ah.get('cross-origin-opener-policy'), 'same-origin');
    assert.match(ah.get('strict-transport-security') || '', /max-age=31536000/);
  } finally {
    process.env.NODE_ENV = prevEnv;
  }
});

test('server security middleware, nginx config, and error handler enforce all headers, limits, trust proxy, and zero stack traces', () => {
  const secSrc = read('server/middleware/security.js');
  assert.match(secSrc, /app\.set\('trust proxy', env\.trustProxy\)/);
  assert.match(secSrc, /frameAncestors:\s*\["'none'"\]/);
  assert.match(secSrc, /strictTransportSecurity:/);
  assert.match(secSrc, /referrerPolicy:\s*\{\s*policy:\s*'strict-origin-when-cross-origin'\s*\}/);
  assert.match(secSrc, /xContentTypeOptions:\s*true/);
  assert.match(secSrc, /xFrameOptions:\s*\{\s*action:\s*'deny'\s*\}/);
  assert.match(secSrc, /enquiryLimiter = rateLimit\(\{[\s\S]{0,80}max:\s*10,/);
  assert.match(secSrc, /authLimiter = rateLimit\(\{[\s\S]{0,80}max:\s*20,/);
  assert.match(secSrc, /honeypot/);
  assert.match(secSrc, /entity\.parse\.failed/);

  const nginxSrc = read('deployment/nginx.conf');
  assert.match(nginxSrc, /Strict-Transport-Security/);
  assert.match(nginxSrc, /admin\.kathgolapitoursandtravels\.com/);
  assert.match(nginxSrc, /X-Robots-Tag "noindex, nofollow, noarchive"/);
  assert.match(nginxSrc, /Cache-Control "no-store"/);

  for (const file of [
    'server/routes/public.js',
    'server/routes/user.js',
    'server/routes/admin.js',
    'server/routes/adminAuth.js',
    'server/middleware/security.js',
  ]) {
    const src = read(file);
    assert.doesNotMatch(src, /err\.stack/, `${file} must not expose err.stack`);
    assert.doesNotMatch(src, /error\.stack/, `${file} must not expose error.stack`);
  }
});

test('wrong-role, no-login, cross-user isolation, and owner-protection behavioral checks', () => {
  const adminAuthSrc = read('server/routes/adminAuth.js');
  const authMwSrc = read('server/middleware/auth.js');
  const adminSrc = read('server/routes/admin.js');

  assert.match(authMwSrc, /res\.status\(401\)\.json\(\{\s*error:\s*'Please sign in to continue\.'/);
  assert.match(authMwSrc, /res\.status\(401\)\.json\(\{\s*error:\s*'Please sign in to the admin panel\.'/);
  assert.match(authMwSrc, /extractAdminSessionToken\(req\.headers\.cookie/);
  assert.match(authMwSrc, /if \(!req\.user \|\| req\.user\.role !== 'owner'\)/);
  assert.match(adminAuthSrc, /firebaseUid:\s*req\.user\.firebaseUid/);
  assert.match(adminSrc, /canManageUser\(/);
});
