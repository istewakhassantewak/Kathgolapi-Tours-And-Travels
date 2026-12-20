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

export function makeSlug(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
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
