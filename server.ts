import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DOMAIN = (process.env.APP_URL || 'https://www.kathgolapitoursandtravels.com').replace(/\/+$/, '');
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const allowedOrigins = new Set(
  [
    'https://www.kathgolapitoursandtravels.com',
    'https://kathgolapitoursandtravels.com',
    DOMAIN,
    ...(process.env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean),
    ...(!IS_PROD ? ['http://localhost:3000', 'http://127.0.0.1:3000'] : []),
  ].filter(Boolean)
);

app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'Kathgolapi Tours and Travels API',
    domain: DOMAIN,
    cloudinaryConfigured: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    ),
    mongoConfigured: Boolean(process.env.MONGODB_URI),
  });
});

// Dynamic robots.txt
app.get('/robots.txt', (_req: Request, res: Response) => {
  res.type('text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${DOMAIN}/sitemap.xml\n`);
});

// Dynamic sitemap.xml
app.get('/sitemap.xml', (_req: Request, res: Response) => {
  const routes = [
    { loc: '/', priority: '1.0' },
    { loc: '/packages', priority: '0.9' },
    { loc: '/destinations', priority: '0.9' },
    { loc: '/themes', priority: '0.8' },
    { loc: '/operators', priority: '0.8' },
    { loc: '/blogs', priority: '0.8' },
    { loc: '/plan-trip', priority: '0.9' },
    { loc: '/about', priority: '0.6' },
    { loc: '/contact', priority: '0.7' },
    { loc: '/terms', priority: '0.4' },
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map(
      (r) =>
        `  <url><loc>${DOMAIN}${r.loc}</loc><priority>${r.priority}</priority></url>`
    )
    .join('\n')}\n</urlset>\n`;
  res.type('application/xml');
  res.send(xml);
});

// Cloudinary signed upload signature endpoint (server keeps API secret private)
const signSchema = z.object({
  folder: z
    .string()
    .regex(/^[a-zA-Z0-9/_-]{1,60}$/)
    .default('kathgolapi'),
});

app.post('/api/cloudinary/sign', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    res.status(401).json({ error: 'Missing bearer token.' });
    return;
  }

  // Verify the Firebase ID token directly with Google Identity Toolkit (requires no IAM role)
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const fbCfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { apiKey?: string };
    if (!fbCfg.apiKey) {
      res.status(500).json({ error: 'Firebase client config missing apiKey.' });
      return;
    }
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(fbCfg.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!verifyRes.ok) {
      res.status(401).json({ error: 'Invalid or expired authentication token.' });
      return;
    }
    const verifyData = (await verifyRes.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const account = verifyData.users?.[0];
    const allowedAdmin = (
      process.env.ADMIN_ALLOWED_EMAIL || 'istewakhassantewak121@gmail.com'
    ).toLowerCase();
    if (
      !account ||
      !account.emailVerified ||
      (account.email || '').toLowerCase() !== allowedAdmin
    ) {
      res.status(403).json({ error: 'Admin privileges required.' });
      return;
    }
  } catch {
    res.status(401).json({ error: 'Could not verify authentication token.' });
    return;
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    res.status(503).json({
      error:
        'Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment secrets.',
    });
    return;
  }

  const parsed = signSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid upload folder parameter.' });
    return;
  }

  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign = `folder=${parsed.data.folder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash('sha1')
    .update(`${paramsToSign}${apiSecret}`)
    .digest('hex');

  res.json({
    cloudName,
    apiKey,
    timestamp,
    folder: parsed.data.folder,
    signature,
  });
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '.');
    const staticDir = fs.existsSync(path.join(distDir, 'index.html'))
      ? distDir
      : path.resolve(__dirname, 'dist');
    app.use(express.static(staticDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kathgolapi server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
