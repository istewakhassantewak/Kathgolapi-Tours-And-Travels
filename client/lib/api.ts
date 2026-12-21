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
  contactPhone2: '',
  contactAddress: DEFAULT_OFFICE_ADDRESS,
  officeHours: '',
  whatsappNumber: '',
  whatsappNumber2: '',
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  aboutText: '',
  termsText: '',
};

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const API_GET_TIMEOUT_MS = 8000;
const API_GET_RETRIES = 2;
const RETRY_DELAYS_MS = [300, 800];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiGet<T>(path: string, revalidate = 60): Promise<T | null> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= API_GET_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), API_GET_TIMEOUT_MS);

    try {
      const res = await fetch(`${API_URL}${path}`, {
        next: { revalidate },
        signal: controller.signal,
      });

      if (res.status === 404) {
        return null;
      }

      if (res.ok) {
        return (await res.json()) as T;
      }

      const isRetryable = res.status >= 500 || res.status === 429;
      lastError = new ApiError(
        `API request failed (${res.status}) for ${path}`,
        res.status
      );

      if (!isRetryable || attempt === API_GET_RETRIES) {
        throw lastError;
      }
    } catch (err) {
      if (err instanceof ApiError && err.status !== undefined && err.status < 500 && err.status !== 429) {
        throw err;
      }
      lastError =
        err instanceof Error
          ? err.name === 'AbortError'
            ? new ApiError(`API request timed out for ${path}`)
            : err
          : new ApiError(`Network error requesting ${path}`);

      if (attempt === API_GET_RETRIES) {
        throw lastError;
      }
    } finally {
      clearTimeout(timer);
    }

    await wait(RETRY_DELAYS_MS[attempt] ?? 800);
  }

  throw lastError instanceof Error ? lastError : new ApiError(`API request failed for ${path}`);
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

const BANGLA_MAP: Record<string, string> = {
  'অ': 'o', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u', 'ঋ': 'ri',
  'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou',
  'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng',
  'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'n',
  'ট': 't', 'ঠ': 'th', 'ড': 'd', 'ঢ': 'dh', 'ণ': 'n',
  'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
  'প': 'p', 'ফ': 'ph', 'ব': 'b', 'ভ': 'bh', 'ম': 'm',
  'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h',
  'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y', 'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y',
  'ৎ': 't', 'ং': 'ng', 'ঃ': 'h', 'ঁ': '',
  'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'ri',
  'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou', '্': '',
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

function shortSlugHash(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).slice(0, 6);
}

export function slugify(input: string, fallbackPrefix = 'item'): string {
  const raw = String(input || '').trim();
  let transliterated = '';
  for (const ch of raw) {
    transliterated += BANGLA_MAP[ch] ?? ch;
  }
  const base = transliterated
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110);
  if (base.length >= 2) return base;
  if (raw) {
    const prefix = fallbackPrefix.toLowerCase().replace(/[^a-z0-9-]/g, '') || 'item';
    return `${prefix}-${shortSlugHash(raw)}`;
  }
  return '';
}

export const SERVICE_TYPE_LABELS: Record<string, string> = {
  tour: 'Tour Package',
  'air-ticket': 'Air Ticket',
  hajj: 'Hajj',
  umrah: 'Umrah',
  visa: 'Visa Processing',
  'student-visa': 'Student Visa',
  other: 'Other Service',
};

export const VISA_TYPE_LABELS: Record<string, string> = {
  tourist: 'Tourist Visa',
  business: 'Business Visa',
  student: 'Student Visa',
  work: 'Work Visa',
  medical: 'Medical Visa',
  umrah: 'Umrah Visa',
  other: 'Other Visa',
};

export const PACKAGE_TYPE_LABELS: Record<string, string> = {
  tour: 'Tour',
  hajj: 'Hajj',
  umrah: 'Umrah',
};

export function getPackageDestinationLabel(pkg: {
  destinationNames?: string[];
  destinationName?: string;
}): string {
  if (Array.isArray(pkg.destinationNames) && pkg.destinationNames.length > 0) {
    return pkg.destinationNames.filter(Boolean).join(' + ');
  }
  return pkg.destinationName || '';
}

export function getBannerScheduleState(banner: {
  published?: boolean;
  startDate?: string | null;
  endDate?: string | null;
}): 'live' | 'scheduled' | 'expired' | 'draft' {
  if (!banner.published) return 'draft';
  const now = Date.now();
  if (banner.startDate) {
    const start = new Date(banner.startDate).getTime();
    if (!Number.isNaN(start) && start > now) return 'scheduled';
  }
  if (banner.endDate) {
    const end = new Date(banner.endDate).getTime();
    if (!Number.isNaN(end) && end < now) return 'expired';
  }
  return 'live';
}
