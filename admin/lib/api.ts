import type { ImageAsset, SiteSettings } from './types';

export const DEFAULT_OFFICE_ADDRESS =
  'JCX Business Tower, 5th Floor, Japan Street, Block-I, Bashundhara R/A, Dhaka-1229, Bangladesh';

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export const PUBLIC_SITE_URL = (
  process.env.NEXT_PUBLIC_PUBLIC_SITE_URL || 'https://www.kathgolapitoursandtravels.com'
).replace(/\/+$/, '');

export const PUBLIC_UPLOAD_PATH = (
  process.env.NEXT_PUBLIC_UPLOAD_PATH || '/uploads'
).replace(/\/+$/, '');

// CSRF token lives strictly in JS memory — never browser storage.
let csrfTokenInMemory = '';

export function setCsrfToken(token: string | null | undefined): void {
  csrfTokenInMemory = typeof token === 'string' ? token : '';
}

export function getCsrfToken(): string {
  return csrfTokenInMemory;
}

export function clearCsrfToken(): void {
  csrfTokenInMemory = '';
}

export class AdminApiError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 500, code = '') {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.code = code;
  }
}

export async function adminRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const method = String(options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type') && options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && csrfTokenInMemory) {
    headers.set('X-CSRF-Token', csrfTokenInMemory);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AdminApiError(
      data?.error || 'Request failed. Please try again.',
      res.status,
      typeof data?.code === 'string' ? data.code : ''
    );
  }
  return data as T;
}

export async function adminDownloadBlob(path: string): Promise<Blob> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new AdminApiError(
      data?.error || 'Download failed. Please try again.',
      res.status,
      typeof data?.code === 'string' ? data.code : ''
    );
  }
  return res.blob();
}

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

export const EMPTY_SETTINGS: SiteSettings = {
  brandName: 'Kathgolapi Tours and Travels',
  brandNameBn: '',
  logo: { url: '', publicId: '' },
  heroTitle: '',
  heroTitleBn: '',
  heroSubtitle: '',
  heroSubtitleBn: '',
  heroImage: { url: '', publicId: '' },
  heroSlides: [],
  contactEmail: '',
  contactPhone: '',
  contactPhone2: '',
  contactAddress: DEFAULT_OFFICE_ADDRESS,
  contactAddressBn: '',
  officeHours: '',
  officeHoursBn: '',
  whatsappNumber: '',
  whatsappNumber2: '',
  facebookUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  youtubeUrl: '',
  aboutText: '',
  aboutTextBn: '',
  termsText: '',
  termsTextBn: '',
};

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
  hotel: 'Hotel Booking',
  hajj: 'Umrah',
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
  hajj: 'Umrah',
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
