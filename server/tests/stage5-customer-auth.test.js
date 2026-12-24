import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Pure helper mirroring client/lib/password.ts checks & server/routes/user.js enquiry filter.
const MIN_PASSWORD_LENGTH = 12;
const COMMON_PASSWORDS = new Set([
  'password1234',
  'password123!',
  'password1234!',
  '123456789012',
  'qwerty123456',
  'bangladesh123',
]);
const SIMPLE_SEQUENCES = ['0123456789', '1234567890', 'abcdefghij', 'qwertyuiop', 'asdfghjkl'];

function validateStrongPassword(password, email) {
  if (!password || password.length < MIN_PASSWORD_LENGTH) return { ok: false, reason: 'length' };
  if (!/[A-Z]/.test(password)) return { ok: false, reason: 'upper' };
  if (!/[a-z]/.test(password)) return { ok: false, reason: 'lower' };
  if (!/\d/.test(password)) return { ok: false, reason: 'number' };
  if (!/[^A-Za-z0-9]/.test(password)) return { ok: false, reason: 'symbol' };
  const lower = password.toLowerCase();
  if (
    COMMON_PASSWORDS.has(lower) ||
    /^(.)\1{5,}$/.test(password) ||
    SIMPLE_SEQUENCES.some((seq) => lower.includes(seq)) ||
    /^password\d*[!@#$%^&*]*$/i.test(password) ||
    /^bangladesh\d*[!@#$%^&*]*$/i.test(password) ||
    lower.includes('kathgolapi')
  ) {
    return { ok: false, reason: 'common' };
  }
  if (email) {
    const local = email.split('@')[0]?.trim().toLowerCase() || '';
    if (local.length >= 4 && lower.includes(local)) return { ok: false, reason: 'email' };
  }
  return { ok: true };
}

function buildEnquiryQuery(user) {
  const conditions = [{ userId: user.firebaseUid }];
  const canMatchEmail = Boolean(user.emailVerified && user.email);
  if (canMatchEmail) {
    conditions.push({ email: user.email.toLowerCase().trim() });
  }
  return { $or: conditions, matchedByEmail: canMatchEmail };
}

test('customer password policy: enforces 12+ chars, mixed case, number, symbol, rejects common', () => {
  assert.equal(validateStrongPassword('Short1!').ok, false);
  assert.equal(validateStrongPassword('alllowercase123!').ok, false);
  assert.equal(validateStrongPassword('ALLUPPERCASE123!').ok, false);
  assert.equal(validateStrongPassword('NoNumbersHere!!').ok, false);
  assert.equal(validateStrongPassword('NoSymbolsHere123').ok, false);
  assert.equal(validateStrongPassword('Password1234!').ok, false);
  assert.equal(validateStrongPassword('Bangladesh2026!').ok, false);
  assert.equal(validateStrongPassword('MyBrandKathgolapi#99').ok, false);
  assert.equal(validateStrongPassword('travel-kathgolapi!2026').ok, false);
  assert.equal(validateStrongPassword('RahimTravel@2026', 'rahim@example.com').ok, false);
  assert.equal(validateStrongPassword('K@thgolapiTrip#92', 'alice@example.com').ok, true);
});

test('customer enquiries: match by email ONLY when email is verified', () => {
  const unverified = buildEnquiryQuery({
    firebaseUid: 'uid-1',
    email: 'user@example.com',
    emailVerified: false,
  });
  assert.equal(unverified.matchedByEmail, false);
  assert.deepEqual(unverified.$or, [{ userId: 'uid-1' }]);

  const verified = buildEnquiryQuery({
    firebaseUid: 'uid-1',
    email: 'USER@Example.com',
    emailVerified: true,
  });
  assert.equal(verified.matchedByEmail, true);
  assert.deepEqual(verified.$or, [{ userId: 'uid-1' }, { email: 'user@example.com' }]);
});

test('user routes expose POST /user/logout-all calling revokeRefreshTokens and hide internalNotes', () => {
  const src = readFileSync(resolve(process.cwd(), 'server/routes/user.js'), 'utf8');
  assert.match(src, /router\.post\('\/user\/logout-all'/);
  assert.match(src, /revokeRefreshTokens\(req\.user\.firebaseUid\)/);
  assert.match(src, /\.select\('-budget -internalNotes'\)/);
  assert.match(src, /matchedByEmail:\s*canMatchEmail/);
});

test('client auth keeps Firebase ID tokens as Bearer and never copies tokens to storage/cookies', () => {
  const files = [
    'client/context/AuthContext.tsx',
    'client/lib/password.ts',
    'client/components/PasswordStrength.tsx',
  ];
  for (const file of files) {
    const src = readFileSync(resolve(process.cwd(), file), 'utf8');
    assert.doesNotMatch(src, /localStorage/);
    assert.doesNotMatch(src, /sessionStorage/);
    assert.doesNotMatch(src, /document\.cookie/);
  }
});
