// Mirrors client/lib/password.ts so /admin stays independently deployable.
export interface PasswordCheckResult {
  length: boolean;
  upper: boolean;
  lower: boolean;
  number: boolean;
  symbol: boolean;
  notCommon: boolean;
  notEmailPart: boolean;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Very weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: PasswordCheckResult;
  isValid: boolean;
  error: string;
}

export const MIN_PASSWORD_LENGTH = 12;

export const PASSWORD_POLICY_MESSAGE =
  'Password must be at least 12 characters with an uppercase letter, lowercase letter, number, and symbol, and not be a common password.';

const COMMON_PASSWORDS = new Set([
  'password1234',
  'password123!',
  'password1234!',
  'password@123',
  'password@1234',
  'p@ssword1234',
  'p@ssw0rd1234',
  'passw0rd123!',
  '123456789012',
  '12345678901a',
  '1234567890ab',
  '012345678912',
  'qwerty123456',
  'qwertyuiop12',
  'qwerty12345!',
  'asdfghjkl123',
  'letmein12345',
  'welcome12345',
  'welcome@1234',
  'admin1234567',
  'admin@123456',
  'administrator',
  'iloveyou1234',
  'sunshine1234',
  'princess1234',
  'football1234',
  'monkey123456',
  'dragon123456',
  'master123456',
  'abc123456789',
  'abcdef123456',
  'bangladesh12',
  'bangladesh123',
  'bangladesh@1',
  'dhaka1234567',
  'dhaka@123456',
  'kathgolapi12',
  'kathgolapi123',
  'kathgolapi@1',
  'changeme123!',
  'test12345678',
  'user12345678',
]);

const SIMPLE_SEQUENCES = ['0123456789', '1234567890', 'abcdefghij', 'qwertyuiop', 'asdfghjkl'];

function isCommonOrPredictable(password: string, email?: string): {
  notCommon: boolean;
  notEmailPart: boolean;
} {
  const lower = password.toLowerCase();
  const compact = lower.replace(/[^a-z0-9]/g, '');

  const isRepeated = /^(.)\1{5,}$/.test(password);
  const isSeq = SIMPLE_SEQUENCES.some((seq) => lower.includes(seq));
  const isKnownCommon =
    COMMON_PASSWORDS.has(lower) ||
    COMMON_PASSWORDS.has(compact) ||
    /^password\d*[!@#$%^&*]*$/i.test(password) ||
    /^qwerty\d*[!@#$%^&*]*$/i.test(password) ||
    /^admin\d*[!@#$%^&*]*$/i.test(password) ||
    /^bangladesh\d*[!@#$%^&*]*$/i.test(password) ||
    /^kathgolapi\d*[!@#$%^&*]*$/i.test(password) ||
    /^12345678\d*[!@#$%^&*]*$/.test(password);

  let notEmailPart = true;
  if (email) {
    const localPart = email.split('@')[0]?.trim().toLowerCase() || '';
    if (localPart.length >= 4 && lower.includes(localPart)) {
      notEmailPart = false;
    }
  }

  return {
    notCommon: !isRepeated && !isSeq && !isKnownCommon,
    notEmailPart,
  };
}

export function evaluatePassword(password: string, email?: string): PasswordStrengthResult {
  const value = password || '';
  const length = value.length >= MIN_PASSWORD_LENGTH;
  const upper = /[A-Z]/.test(value);
  const lower = /[a-z]/.test(value);
  const number = /\d/.test(value);
  const symbol = /[^A-Za-z0-9]/.test(value);
  const { notCommon, notEmailPart } = value
    ? isCommonOrPredictable(value, email)
    : { notCommon: true, notEmailPart: true };

  const checks: PasswordCheckResult = {
    length,
    upper,
    lower,
    number,
    symbol,
    notCommon,
    notEmailPart,
  };

  let error = '';
  if (!value) {
    error = 'Please enter a password.';
  } else if (!length) {
    error = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (!upper) {
    error = 'Password must include at least one capital letter (A-Z).';
  } else if (!lower) {
    error = 'Password must include at least one small letter (a-z).';
  } else if (!number) {
    error = 'Password must include at least one number (0-9).';
  } else if (!symbol) {
    error = 'Password must include at least one symbol (like ! @ # $ %).';
  } else if (!notCommon) {
    error = 'This password is too common. Please choose a stronger password.';
  } else if (!notEmailPart) {
    error = 'Password should not contain your email name.';
  }

  const isValid = length && upper && lower && number && symbol && notCommon && notEmailPart;

  if (!value) {
    return { score: 0, label: 'Very weak', checks, isValid: false, error };
  }

  const classesPassed = [upper, lower, number, symbol].filter(Boolean).length;
  let score: 0 | 1 | 2 | 3 | 4 = 1;
  if (!notCommon || !notEmailPart) {
    score = 1;
  } else if (value.length >= 16 && classesPassed === 4) {
    score = 4;
  } else if (isValid) {
    score = 3;
  } else if (value.length >= 12 && classesPassed >= 3) {
    score = 2;
  } else if (value.length >= 10 && classesPassed >= 2) {
    score = 1;
  } else {
    score = 0;
  }

  const labels: Record<0 | 1 | 2 | 3 | 4, PasswordStrengthResult['label']> = {
    0: 'Very weak',
    1: 'Weak',
    2: 'Fair',
    3: 'Good',
    4: 'Strong',
  };

  return {
    score,
    label: labels[score],
    checks,
    isValid,
    error,
  };
}
