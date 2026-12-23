import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === 'production';

function getApiOrigin() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.kathgolapitoursandtravels.com';
  try {
    return new URL(apiUrl).origin;
  } catch {
    return 'https://api.kathgolapitoursandtravels.com';
  }
}

function buildRemotePatterns() {
  const patterns = [
    { protocol: 'https', hostname: 'res.cloudinary.com' },
    { protocol: 'https', hostname: 'api.kathgolapitoursandtravels.com' },
    { protocol: 'http', hostname: 'localhost', port: '5000' },
  ];

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      const parsed = new URL(apiUrl);
      const protocol = parsed.protocol === 'http:' ? 'http' : 'https';
      const exists = patterns.some(
        (p) =>
          p.protocol === protocol &&
          p.hostname === parsed.hostname &&
          (p.port || '') === (parsed.port || '')
      );
      if (!exists) {
        patterns.push({
          protocol,
          hostname: parsed.hostname,
          ...(parsed.port ? { port: parsed.port } : {}),
        });
      }
    } catch {
      // Ignore invalid env URL at config load time
    }
  }
  return patterns;
}

function buildCspHeader() {
  const apiOrigin = getApiOrigin();
  const devEval = isProd ? '' : " 'unsafe-eval'";
  const devLocalConnect = isProd
    ? []
    : ['http://localhost:5000', 'http://127.0.0.1:5000', 'ws://localhost:3000', 'ws://127.0.0.1:3000'];

  const imgSources = Array.from(
    new Set([
      "'self'",
      'data:',
      'blob:',
      apiOrigin,
      'https://api.kathgolapitoursandtravels.com',
      'https://res.cloudinary.com',
      'https://*.googleusercontent.com',
      'https://lh3.googleusercontent.com',
      'https://www.gstatic.com',
    ])
  );

  const connectSources = Array.from(
    new Set([
      "'self'",
      apiOrigin,
      'https://api.kathgolapitoursandtravels.com',
      'https://identitytoolkit.googleapis.com',
      'https://securetoken.googleapis.com',
      'https://www.googleapis.com',
      'https://*.googleapis.com',
      'https://*.firebaseapp.com',
      'https://accounts.google.com',
      'https://challenges.cloudflare.com',
      'https://www.google.com',
      ...devLocalConnect,
    ])
  );

  const frameAncestors = isProd
    ? "frame-ancestors 'none'"
    : "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.run.app";

  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    frameAncestors,
    "form-action 'self'",
    `script-src 'self' 'unsafe-inline'${devEval} https://apis.google.com https://accounts.google.com https://challenges.cloudflare.com https://www.google.com https://www.gstatic.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `img-src ${imgSources.join(' ')}`,
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src ${connectSources.join(' ')}`,
    "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com https://challenges.cloudflare.com https://www.google.com",
  ];
  if (isProd) {
    directives.push('upgrade-insecure-requests');
  }
  return directives.join('; ');
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  outputFileTracingRoot: __dirname,
  images: {
    remotePatterns: buildRemotePatterns(),
  },
  async headers() {
    const securityHeaders = [
      { key: 'Content-Security-Policy', value: buildCspHeader() },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=()',
      },
    ];
    if (isProd) {
      securityHeaders.push(
        { key: 'X-Frame-Options', value: 'DENY' },
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=31536000; includeSubDomains; preload',
        }
      );
    }
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      { source: '/themes', destination: '/', permanent: false },
      { source: '/themes/:path*', destination: '/', permanent: false },
      { source: '/operators', destination: '/', permanent: false },
      { source: '/operators/:path*', destination: '/', permanent: false },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'kathgolapitoursandtravels.com' }],
        destination: 'https://www.kathgolapitoursandtravels.com/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
