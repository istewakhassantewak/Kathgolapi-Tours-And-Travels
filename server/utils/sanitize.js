import sanitizeHtml from 'sanitize-html';
import { AuditLog } from '../models/index.js';

export function sanitizeRichText(html) {
  if (typeof html !== 'string') return '';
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
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer nofollow' }, true),
    },
  }).trim();
}

export function stripPlainText(input) {
  if (typeof input !== 'string') return '';
  return sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} }).trim();
}

const BANGLA_MAP = {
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

function transliterateBangla(str) {
  let out = '';
  for (const ch of String(str || '')) {
    out += Object.prototype.hasOwnProperty.call(BANGLA_MAP, ch) ? BANGLA_MAP[ch] : ch;
  }
  return out;
}

function shortHash(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).slice(0, 6);
}

export function makeSlug(input, prefix = 'item') {
  const raw = String(input || '').trim();
  const base = transliterateBangla(raw)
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
    const cleanPrefix = String(prefix || 'item').toLowerCase().replace(/[^a-z0-9-]/g, '') || 'item';
    return `${cleanPrefix}-${shortHash(raw)}`;
  }
  return '';
}

export function parseDhakaBoundaryDate(raw, endOfDay = false) {
  if (!raw) return null;
  if (raw instanceof Date) return Number.isNaN(raw.getTime()) ? null : raw;
  const str = String(raw).trim();
  if (!str) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const suffix = endOfDay ? 'T23:59:59.999+06:00' : 'T00:00:00.000+06:00';
    const d = new Date(`${str}${suffix}`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(str);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function activeBannerFilter(now = new Date()) {
  return {
    published: true,
    $and: [
      { $or: [{ startDate: null }, { startDate: { $exists: false } }, { startDate: { $lte: now } }] },
      { $or: [{ endDate: null }, { endDate: { $exists: false } }, { endDate: { $gte: now } }] },
    ],
  };
}

export function csvSafeCell(value) {
  const raw = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(raw.trimStart()) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function escapeHtml(input) {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function parsePagination(query, defaultLimit = 12, maxLimit = 50) {
  const pageRaw = Number(query.page) || 1;
  const limitRaw = Number(query.limit) || defaultLimit;
  const page = Math.max(1, Math.min(1000, Math.floor(pageRaw)));
  const limit = Math.max(1, Math.min(maxLimit, Math.floor(limitRaw)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function isValidObjectId(id) {
  return typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id);
}

export function escapeRegex(input) {
  return String(input || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function writeAuditLog(req, action, resource, resourceId = '', summary = '') {
  try {
    if (!req.user) return;
    await AuditLog.create({
      adminUid: req.user.firebaseUid,
      adminEmail: req.user.email,
      action: stripPlainText(action).slice(0, 40),
      resource: stripPlainText(resource).slice(0, 60),
      resourceId: String(resourceId || '').slice(0, 120),
      summary: stripPlainText(summary).slice(0, 300),
      ip: String(req.ip || '').slice(0, 80),
    });
  } catch {
    console.warn('Audit log write skipped.');
  }
}
