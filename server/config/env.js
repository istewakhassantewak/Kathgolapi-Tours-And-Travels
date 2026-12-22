import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');

const isProd = process.env.NODE_ENV === 'production';

const PROD_ORIGINS = [
  'https://www.kathgolapitoursandtravels.com',
  'https://kathgolapitoursandtravels.com',
];

const PROD_ADMIN_ORIGIN = 'https://admin.kathgolapitoursandtravels.com';

const DEFAULT_ORIGINS = isProd ? PROD_ORIGINS : [...PROD_ORIGINS, 'http://localhost:3000'];

function normalizeOrigin(raw, fallback) {
  const candidate = String(raw || fallback || '').trim().replace(/\/+$/, '');
  if (!candidate || candidate === '*') return fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return fallback;
    return parsed.origin;
  } catch {
    return fallback;
  }
}

function isLocalhostOrigin(origin) {
  try {
    const { hostname } = new URL(origin);
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
  } catch {
    return false;
  }
}

function normalizePublicPath(raw) {
  const cleaned = String(raw || '/uploads')
    .trim()
    .replace(/\\/g, '/')
    .replace(/\/+/g, '/')
    .replace(/\/+$/, '');
  if (!cleaned || cleaned === '/') return '/uploads';
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

function resolveUploadDir(raw) {
  const trimmed = String(raw || './uploads').trim();
  if (!trimmed) return path.resolve(serverRoot, 'uploads');
  return path.isAbsolute(trimmed)
    ? path.resolve(trimmed)
    : path.resolve(serverRoot, trimmed);
}

const rawImageStorage = String(process.env.IMAGE_STORAGE || 'local').trim().toLowerCase();
const adminOrigin = normalizeOrigin(
  process.env.ADMIN_ORIGIN,
  isProd ? PROD_ADMIN_ORIGIN : 'http://localhost:3001'
);

function parseTrustProxy(raw) {
  const val = String(raw ?? '').trim().toLowerCase();
  if (!val) return 1;
  if (val === 'false' || val === '0') return false;
  if (val === 'true') return true;
  const num = Number(val);
  if (Number.isInteger(num) && num >= 1 && num <= 5) return num;
  return 1;
}

export const DEFAULT_OFFICE_ADDRESS =
  'JCX Business Tower, 5th Floor, Japan Street, Block-I, Bashundhara R/A, Dhaka-1229, Bangladesh';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT) || 5000,
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
  appUrl: (process.env.APP_URL || 'https://www.kathgolapitoursandtravels.com').replace(/\/+$/, ''),
  apiUrl: (process.env.API_URL || 'https://api.kathgolapitoursandtravels.com').replace(/\/+$/, ''),
  adminOrigin,
  isLocalAdminOrigin: isLocalhostOrigin(adminOrigin),
  corsOrigins: Array.from(
    new Set([
      ...DEFAULT_ORIGINS,
      ...(process.env.CORS_ORIGINS || '')
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s && s !== '*'),
    ])
  ),
  mongodbUri: process.env.MONGODB_URI || '',
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
  firebasePrivateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  ownerEmail: (process.env.OWNER_EMAIL || '').trim().toLowerCase(),
  firstAdminEmail: (process.env.FIRST_ADMIN_EMAIL || '').trim().toLowerCase(),
  imageStorage: rawImageStorage === 'cloudinary' ? 'cloudinary' : 'local',
  uploadDir: resolveUploadDir(process.env.UPLOAD_DIR),
  publicUploadPath: normalizePublicPath(process.env.PUBLIC_UPLOAD_PATH),
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  cloudinaryFolder: process.env.CLOUDINARY_FOLDER || 'kathgolapi',
  captchaProvider: (process.env.CAPTCHA_PROVIDER || 'none').toLowerCase(),
  turnstileSecret: process.env.TURNSTILE_SECRET_KEY || '',
  recaptchaSecret: process.env.RECAPTCHA_SECRET_KEY || '',
  recaptchaMinScore: Number(process.env.RECAPTCHA_MIN_SCORE) || 0.5,
  smtpHost: (process.env.SMTP_HOST || '').trim(),
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpSecure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || Number(process.env.SMTP_PORT) === 465,
  smtpUser: (process.env.SMTP_USER || '').trim(),
  smtpPass: process.env.SMTP_PASS || '',
  smtpFrom: (process.env.SMTP_FROM || '').trim(),
  adminNotifyEmail: (process.env.ADMIN_NOTIFY_EMAIL || '').trim(),
};

export function isCloudinaryConfigured() {
  return Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);
}

export function isFirebaseConfigured() {
  return Boolean(env.firebaseProjectId && env.firebaseClientEmail && env.firebasePrivateKey);
}

export function isSmtpConfigured() {
  return Boolean(env.smtpHost && env.smtpUser && env.smtpPass);
}
