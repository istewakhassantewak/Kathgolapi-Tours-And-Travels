import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  MIN_PASSWORD_LENGTH,
  PASSWORD_POLICY_MESSAGE,
  evaluatePassword,
} from '../utils/password.js';
import { adminInviteAcceptSchema } from '../utils/validators.js';

const VALID_TOKEN = 'a'.repeat(40);
const STRONG_PASSWORD = 'Tr@velOps!2026#';

test('admin password policy: enforces 12+ chars, upper, lower, number, symbol, not common, not email', () => {
  assert.equal(MIN_PASSWORD_LENGTH, 12);
  assert.match(PASSWORD_POLICY_MESSAGE, /12 characters/);

  const weakCases = [
    ['empty', ''],
    ['6 chars', 'Ab1!xy'],
    ['8 chars', 'Ab1!xyzz'],
    ['11 chars', 'Ab1!xyz1234'],
    ['missing uppercase', 'travelops!2026#'],
    ['missing lowercase', 'TRAVELOPS!2026#'],
    ['missing number', 'TravelOps!Safe#'],
    ['missing symbol', 'TravelOps2026A'],
    ['common Password1234!', 'Password1234!'],
    ['common Admin@123456', 'Admin@123456'],
    ['common Admin123456!', 'Admin123456!'],
    ['common Bangladesh2026!', 'Bangladesh2026!'],
    ['common Kathgolapi123!', 'Kathgolapi123!'],
    ['common Qwerty12345!', 'Qwerty12345!'],
    ['sequence', 'Ab!0123456789'],
    ['repeated', 'aaaaaaaaaaaa'],
  ];

  for (const [label, candidate] of weakCases) {
    const result = evaluatePassword(candidate, 'owner@example.com');
    assert.equal(result.isValid, false, `Expected weak password (${label}) to be rejected`);
    assert.ok(result.error.length > 0, `Expected an error message for ${label}`);
  }

  const emailLocalPart = evaluatePassword('AliceTravel@2026!', 'alice@example.com');
  assert.equal(emailLocalPart.isValid, false);
  assert.equal(emailLocalPart.checks.notEmailPart, false);

  const ok = evaluatePassword(STRONG_PASSWORD, 'alice@example.com');
  assert.equal(ok.isValid, true);
  assert.equal(ok.error, '');
});

test('adminInviteAcceptSchema: rejects weak passwords and allows strong password or idToken-only', () => {
  const weakPasswords = [
    'Short1!',
    'Abcdef1!',
    'Abcdefgh1!2',
    'alllowercase123!',
    'ALLUPPERCASE123!',
    'NoNumbersHere!!',
    'NoSymbolsHere123',
    'Password1234!',
    'Admin@123456',
    'Kathgolapi123!',
  ];

  for (const password of weakPasswords) {
    const parsed = adminInviteAcceptSchema.safeParse({
      token: VALID_TOKEN,
      password,
    });
    assert.equal(parsed.success, false, `Schema should reject weak password: ${password}`);
    const pwIssue = parsed.error.issues.find((i) => i.path[0] === 'password');
    assert.ok(pwIssue, `Expected password issue for: ${password}`);
    assert.doesNotMatch(pwIssue.message, /\b(6|8)\s*characters?\b/i);
  }

  const strongParsed = adminInviteAcceptSchema.safeParse({
    token: VALID_TOKEN,
    displayName: 'New Admin',
    password: STRONG_PASSWORD,
  });
  assert.equal(strongParsed.success, true);

  const existingAccountParsed = adminInviteAcceptSchema.safeParse({
    token: VALID_TOKEN,
    idToken: 'x'.repeat(40),
  });
  assert.equal(existingAccountParsed.success, true);
});

test('server and admin password code contain no 6- or 8-character policy strings', () => {
  const files = [
    'server/utils/validators.js',
    'server/routes/adminAuth.js',
    'server/utils/password.js',
    'admin/lib/password.ts',
    'admin/lib/firebase.ts',
    'admin/app/accept-invite/page.tsx',
    'admin/app/security/page.tsx',
  ];
  for (const rel of files) {
    const src = readFileSync(resolve(process.cwd(), rel), 'utf8');
    assert.doesNotMatch(
      src,
      /6 character|8 character|at least 6|at least 8|min\(6|min\(8/i,
      `Found outdated password rule in ${rel}`
    );
  }

  const clientRule = readFileSync(resolve(process.cwd(), 'client/lib/password.ts'), 'utf8');
  const adminRule = readFileSync(resolve(process.cwd(), 'admin/lib/password.ts'), 'utf8');
  assert.match(clientRule, /MIN_PASSWORD_LENGTH\s*=\s*12/);
  assert.match(adminRule, /MIN_PASSWORD_LENGTH\s*=\s*12/);

  const routeSrc = readFileSync(resolve(process.cwd(), 'server/routes/adminAuth.js'), 'utf8');
  assert.match(routeSrc, /evaluatePassword\(password,\s*invite\.email\)/);
  assert.match(routeSrc, /PASSWORD_POLICY_MESSAGE/);
});
