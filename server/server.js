import compression from 'compression';
import express from 'express';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { applySecurityMiddleware, errorHandler, globalLimiter } from './middleware/security.js';
import adminRoutes from './routes/admin.js';
import publicRoutes from './routes/public.js';
import userRoutes from './routes/user.js';

const app = express();

applySecurityMiddleware(app);
app.use(compression());
app.use(express.json({ limit: '512kb' }));
app.use(express.urlencoded({ extended: false, limit: '256kb' }));
app.use('/api', globalLimiter);

app.get('/', (_req, res) => {
  res.json({
    service: 'Kathgolapi Tours and Travels API',
    status: 'running',
    health: '/api/health',
  });
});

app.use(
  env.publicUploadPath,
  (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    next();
  },
  express.static(env.uploadDir, {
    index: false,
    dotfiles: 'ignore',
    fallthrough: true,
    maxAge: '365d',
    immutable: true,
  })
);

app.use('/api', publicRoutes);
app.use('/api', userRoutes);
app.use('/api/admin', adminRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use(errorHandler);

async function start() {
  if (env.captchaProvider === 'turnstile' && !env.turnstileSecret) {
    console.warn(
      '[WARNING] CAPTCHA_PROVIDER is set to "turnstile", but TURNSTILE_SECRET_KEY is missing. Security check verification will be skipped.'
    );
  } else if (env.captchaProvider === 'recaptcha' && !env.recaptchaSecret) {
    console.warn(
      '[WARNING] CAPTCHA_PROVIDER is set to "recaptcha", but RECAPTCHA_SECRET_KEY is missing. Security check verification will be skipped.'
    );
  }

  await connectDatabase();
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`Kathgolapi API running on port ${env.port}`);
  });
}

start().catch((err) => {
  console.error('Server startup failed:', err.message);
  process.exit(1);
});
