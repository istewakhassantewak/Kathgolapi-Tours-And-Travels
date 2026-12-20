import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

const PROD_ORIGINS = [
  'https://www.kathgolapitoursandtravels.com',
  'https://kathgolapitoursandtravels.com',
];

const DEFAULT_ORIGINS = isProd ? PROD_ORIGINS : [...PROD_ORIGINS, 'http://localhost:3000'];

export const DEFAULT_OFFICE_ADDRESS =
  'JCX Business Tower, 5th Floor, Japan Street, Block-I, Bashundhara R/A, Dhaka-1229, Bangladesh';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT) || 5000,
  appUrl: (process.env.APP_URL || 'https://www.kathgolapitoursandtravels.com').replace(/\/+$/, ''),
  apiUrl: (process.env.API_URL || 'https://api.kathgolapitoursandtravels.com').replace(/\/+$/, ''),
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
  firstAdminEmail: (process.env.FIRST_ADMIN_EMAIL || '').trim().toLowerCase(),
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  cloudinaryFolder: process.env.CLOUDINARY_FOLDER || 'kathgolapi',
  captchaProvider: (process.env.CAPTCHA_PROVIDER || 'none').toLowerCase(),
  turnstileSecret: process.env.TURNSTILE_SECRET_KEY || '',
  recaptchaSecret: process.env.RECAPTCHA_SECRET_KEY || '',
  recaptchaMinScore: Number(process.env.RECAPTCHA_MIN_SCORE) || 0.5,
};

export function isCloudinaryConfigured() {
  return Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);
}

export function isFirebaseConfigured() {
  return Boolean(env.firebaseProjectId && env.firebaseClientEmail && env.firebasePrivateKey);
}
