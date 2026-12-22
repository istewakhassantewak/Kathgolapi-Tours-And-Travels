import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from '../config/env.js';

const publicCors = cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (env.corsOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS policy.'));
  },
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600,
});

const adminCors = cors({
  origin(origin, callback) {
    // Allow non-browser requests (no Origin) to pass CORS; write routes enforce Origin strictly inside auth middleware.
    if (!origin) return callback(null, false);
    if (origin === env.adminOrigin && env.adminOrigin !== '*') return callback(null, true);
    return callback(new Error('Origin not allowed by CORS policy.'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  maxAge: 600,
});

export function applySecurityMiddleware(app) {
  app.disable('x-powered-by');
  app.set('trust proxy', env.trustProxy);

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'none'"],
          frameAncestors: ["'none'"],
          imgSrc: ["'self'", 'https://res.cloudinary.com', env.apiUrl].filter(Boolean),
        },
      },
      strictTransportSecurity: env.isProd
        ? { maxAge: 31536000, includeSubDomains: true, preload: true }
        : false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      xContentTypeOptions: true,
      xFrameOptions: { action: 'deny' },
      crossOriginResourcePolicy: { policy: 'same-site' },
    })
  );

  app.use((req, res, next) => {
    const isAdminRoute = req.path === '/api/admin' || req.path.startsWith('/api/admin/');
    if (isAdminRoute) {
      return adminCors(req, res, next);
    }
    return publicCors(req, res, next);
  });

  app.use(mongoSanitize({ replaceWith: '_' }));
}

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a few minutes and try again.' },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait and try again.' },
});

export const adminSessionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many admin sign-in attempts. Please wait and try again.' },
});

export const adminInviteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many invite requests. Please wait and try again.' },
});

export const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many enquiries submitted. Please try again later.' },
});

export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Upload limit reached. Please try again shortly.' },
});

export async function verifyPublicFormProtection(req, res, next) {
  // 1. Honeypot check
  const honeypot = req.body?.honeypot;
  if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
    res.status(400).json({ error: 'Submission rejected.' });
    return;
  }

  // 2. Optional Cloudflare Turnstile or Google reCAPTCHA v3 verification
  const provider = env.captchaProvider;
  const token = typeof req.body?.captchaToken === 'string' ? req.body.captchaToken.trim() : '';

  if (provider === 'turnstile' && env.turnstileSecret) {
    if (!token) {
      res.status(400).json({ error: 'Please complete the security check and try again.' });
      return;
    }
    try {
      const form = new URLSearchParams();
      form.append('secret', env.turnstileSecret);
      form.append('response', token);
      if (req.ip) form.append('remoteip', req.ip);

      const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: form,
      });
      const result = await response.json();
      if (!result.success) {
        res.status(400).json({ error: 'Security verification failed. Please retry.' });
        return;
      }
    } catch {
      res.status(503).json({ error: 'Could not verify security check right now.' });
      return;
    }
  } else if (provider === 'recaptcha' && env.recaptchaSecret) {
    if (!token) {
      res.status(400).json({ error: 'Please complete the security check and try again.' });
      return;
    }
    try {
      const form = new URLSearchParams();
      form.append('secret', env.recaptchaSecret);
      form.append('response', token);
      const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
        method: 'POST',
        body: form,
      });
      const result = await response.json();
      if (!result.success || (typeof result.score === 'number' && result.score < env.recaptchaMinScore)) {
        res.status(400).json({ error: 'Security verification failed. Please retry.' });
        return;
      }
    } catch {
      res.status(503).json({ error: 'Could not verify security check right now.' });
      return;
    }
  }

  next();
}

export function errorHandler(err, _req, res, _next) {
  if (err && err.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid request body.' });
    return;
  }
  if (err && err.message === 'Origin not allowed by CORS policy.') {
    res.status(403).json({ error: 'Request origin is not permitted.' });
    return;
  }
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({ error: 'Image must be 5 MB or smaller.' });
    return;
  }
  if (err && err.code === 11000) {
    res.status(409).json({ error: 'This item already exists.' });
    return;
  }
  if (err && err.name === 'ValidationError') {
    res.status(400).json({ error: 'Please check the submitted fields and try again.' });
    return;
  }
  console.error('Server error:', err?.name || 'Error');
  res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
}
