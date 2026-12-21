import sanitizeHtml from 'sanitize-html';
import type { ImageAsset, SiteSettings } from './types';

export const DEFAULT_OFFICE_ADDRESS =
  'JCX Business Tower, 5th Floor, Japan Street, Block-I, Bashundhara R/A, Dhaka-1229, Bangladesh';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.kathgolapitoursandtravels.com'
).replace(/\/+$/, '');

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export const PUBLIC_UPLOAD_PATH = (
  process.env.NEXT_PUBLIC_UPLOAD_PATH || '/uploads'
).replace(/\/+$/, '');

export function assetUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith(`${PUBLIC_UPLOAD_PATH}/`) || trimmed.startsWith('/uploads/')) {
    return `${API_URL}${trimmed}`;
  }
  return trimmed;
}

export function normalizeImageAsset(asset?: Partial<ImageAsset> | null): ImageAsset {
  if (!asset || typeof asset.url !== 'string' || !asset.url.trim()) {
    return { url: '', publicId: '', thumbUrl: '', storage: '', path: '' };
  }
  return {
    url: asset.url.trim(),
    thumbUrl: typeof asset.thumbUrl === 'string' ? asset.thumbUrl.trim() : '',
    storage:
      asset.storage === 'local' || asset.storage === 'cloudinary' ? asset.storage : '',
    path: typeof asset.path === 'string' ? asset.path.trim() : '',
    publicId: typeof asset.publicId === 'string' ? asset.publicId.trim() : '',
  };
}

export function formatNumber(value: number | string | null | undefined): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return num.toLocaleString('en-IN');
}

export function formatBDT(amount: number | string | null | undefined): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '৳0';
  return `৳${Math.round(num).toLocaleString('en-IN')}`;
}

export const EMPTY_SETTINGS: SiteSettings = {
  brandName: 'Kathgolapi Tours and Travels',
  logo: { url: '/logo-header.png', publicId: '' },
  heroTitle: '',
  heroSubtitle: '',
  heroImage: { url: '', publicId: '' },
  contactEmail: '',
  contactPhone: '',
  contactAddress: DEFAULT_OFFICE_ADDRESS,
  officeHours: '',
  whatsappNumber: '',
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  aboutText: '',
  termsText: '',
};

export async function apiGet<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || 'Request failed. Please try again.') as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export function sanitizeDisplayHtml(html: string | undefined): string {
  if (!html) return '';
  return sanitizeHtml(html, {
    allowedTags: [
      'p',
      'br',
      'strong',
      'b',
      'em',
      'i',
      'u',
      'h2',
      'h3',
      'h4',
      'ul',
      'ol',
      'li',
      'blockquote',
      'a',
    ],
    allowedAttributes: { a: ['href', 'target', 'rel'] },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer nofollow' }, true),
    },
  });
}

export function isSafeUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const u = new URL(trimmed);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function slugify(input: string): string {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}
