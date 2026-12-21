import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { deleteImageByPublicId, MAX_IMAGE_BYTES, uploadImageBuffer } from './cloudinary.js';
import { env } from './env.js';

export { MAX_IMAGE_BYTES };

const MAX_WIDTH = 1920;
const THUMB_WIDTH = 480;
const MAX_INPUT_PIXELS = 40_000_000;

function isPixelLimitError(err) {
  const msg = String(err?.message || '');
  return /input image exceeds pixel limit|pixel limit|exceeds pixel limit/i.test(msg);
}

const EXT_BY_TYPE = {
  jpeg: '.jpg',
  png: '.png',
  webp: '.webp',
};

let sharpLoaderPromise = null;
let sharpWarned = false;

async function loadSharp() {
  if (!sharpLoaderPromise) {
    sharpLoaderPromise = import('sharp')
      .then((mod) => mod.default || mod)
      .catch((err) => {
        if (!sharpWarned) {
          sharpWarned = true;
          console.warn(
            `[WARNING] "sharp" could not be loaded (${err?.message || 'module unavailable'}). Saving original uploaded images without resizing or WebP conversion.`
          );
        }
        return null;
      });
  }
  return sharpLoaderPromise;
}

/**
 * Detect real image format from file magic bytes (never trusts filename or MIME header).
 * Returns 'jpeg' | 'png' | 'webp' | null.
 */
export function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }

  // WebP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return 'webp';
  }

  return null;
}

export function isValidImageBuffer(buffer) {
  if (!Buffer.isBuffer(buffer)) return false;
  if (buffer.length <= 0 || buffer.length > MAX_IMAGE_BYTES) return false;
  return Boolean(detectImageType(buffer));
}

export function resolveSafeUploadPath(relPath) {
  if (!relPath || typeof relPath !== 'string') return null;
  if (relPath.includes('\0')) return null;

  const baseDir = path.resolve(env.uploadDir);
  const normalizedInput = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!normalizedInput || normalizedInput.startsWith('..')) return null;

  const resolved = path.resolve(baseDir, normalizedInput);
  if (!resolved.startsWith(baseDir + path.sep)) return null;
  return resolved;
}

function extractLocalRelPath(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  if (!trimmed) return '';

  // Reject full remote URLs (e.g. legacy Cloudinary URLs)
  if (/^https?:\/\//i.test(trimmed)) return '';

  const prefix = `${env.publicUploadPath}/`;
  if (trimmed.startsWith(prefix)) {
    return trimmed.slice(prefix.length);
  }
  if (trimmed.startsWith('/uploads/')) {
    return trimmed.slice('/uploads/'.length);
  }
  if (!trimmed.startsWith('/')) {
    return trimmed;
  }
  return '';
}

function buildThumbRelPath(mainRelPath) {
  const ext = path.extname(mainRelPath);
  if (!ext) return `${mainRelPath}-thumb.webp`;
  const stem = mainRelPath.slice(0, -ext.length);
  return `${stem}-thumb.webp`;
}

export function isLocalAsset(asset) {
  if (!asset) return false;
  if (asset.storage === 'local') return true;
  if (typeof asset.path === 'string' && asset.path.trim() && !/^https?:\/\//i.test(asset.path)) {
    return true;
  }
  if (typeof asset.url === 'string') {
    const u = asset.url.trim();
    if (u.startsWith(`${env.publicUploadPath}/`) || u.startsWith('/uploads/')) {
      return true;
    }
  }
  return false;
}

export function assetKey(asset) {
  if (!asset) return '';
  if (isLocalAsset(asset)) {
    const rel = extractLocalRelPath(asset.path || asset.url);
    return rel ? `local:${rel}` : '';
  }
  if (asset.publicId) return `cloudinary:${asset.publicId}`;
  return '';
}

export async function ensureUploadDirWritable() {
  const baseDir = path.resolve(env.uploadDir);
  const tempName = `.health-${crypto.randomBytes(8).toString('hex')}.tmp`;
  const tempPath = resolveSafeUploadPath(tempName);
  if (!tempPath) return false;

  try {
    await fs.mkdir(baseDir, { recursive: true });
    await fs.writeFile(tempPath, 'ok', { flag: 'wx' });
    await fs.unlink(tempPath);
    return true;
  } catch {
    try {
      await fs.unlink(tempPath);
    } catch {
      // ignore cleanup error
    }
    return false;
  }
}

export async function saveLocalImage(buffer) {
  const detectedType = detectImageType(buffer);
  if (!detectedType) {
    const err = new Error('Upload a valid JPG, PNG, or WebP image under 5 MB.');
    err.status = 400;
    throw err;
  }
  if (buffer.length <= 0 || buffer.length > MAX_IMAGE_BYTES) {
    const err = new Error('Image must be 5 MB or smaller.');
    err.status = 400;
    throw err;
  }

  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const fileId = crypto.randomBytes(16).toString('hex');

  const relDir = `${year}/${month}`;
  const absDir = resolveSafeUploadPath(relDir);
  if (!absDir) {
    throw new Error('Invalid upload directory configuration.');
  }
  await fs.mkdir(absDir, { recursive: true });

  const sharp = await loadSharp();
  if (sharp) {
    const mainRel = `${relDir}/${fileId}.webp`;
    const thumbRel = `${relDir}/${fileId}-thumb.webp`;
    const mainAbs = resolveSafeUploadPath(mainRel);
    const thumbAbs = resolveSafeUploadPath(thumbRel);
    if (!mainAbs || !thumbAbs) {
      throw new Error('Invalid upload target path.');
    }

    try {
      const mainBuf = await sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS })
        .rotate()
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();

      const thumbBuf = await sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS })
        .rotate()
        .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toBuffer();

      await fs.writeFile(mainAbs, mainBuf);
      await fs.writeFile(thumbAbs, thumbBuf);

      return {
        url: `${env.publicUploadPath}/${mainRel}`,
        thumbUrl: `${env.publicUploadPath}/${thumbRel}`,
        storage: 'local',
        path: mainRel,
        publicId: '',
      };
    } catch (err) {
      // Remove any partial output before handling error
      await Promise.allSettled([fs.unlink(mainAbs), fs.unlink(thumbAbs)]);
      if (isPixelLimitError(err)) {
        const sizeErr = new Error('This image is too large. Please use a smaller image.');
        sizeErr.status = 400;
        throw sizeErr;
      }
      console.warn(
        `[WARNING] Image optimization failed (${err?.message || 'unknown error'}). Saving original validated file instead.`
      );
    }
  }

  const ext = EXT_BY_TYPE[detectedType];
  const rawRel = `${relDir}/${fileId}${ext}`;
  const rawAbs = resolveSafeUploadPath(rawRel);
  if (!rawAbs) {
    throw new Error('Invalid upload target path.');
  }
  await fs.writeFile(rawAbs, buffer);

  return {
    url: `${env.publicUploadPath}/${rawRel}`,
    thumbUrl: `${env.publicUploadPath}/${rawRel}`,
    storage: 'local',
    path: rawRel,
    publicId: '',
  };
}

export async function deleteLocalImage(assetOrPath) {
  const rawMain =
    typeof assetOrPath === 'string'
      ? assetOrPath
      : assetOrPath?.path || assetOrPath?.url || '';
  const mainRel = extractLocalRelPath(rawMain);
  if (!mainRel) return false;

  const candidates = new Set([mainRel]);

  if (typeof assetOrPath === 'object' && assetOrPath?.thumbUrl) {
    const thumbRel = extractLocalRelPath(assetOrPath.thumbUrl);
    if (thumbRel) candidates.add(thumbRel);
  } else {
    candidates.add(buildThumbRelPath(mainRel));
  }

  let deletedAny = false;
  for (const rel of candidates) {
    const abs = resolveSafeUploadPath(rel);
    if (!abs) continue;
    try {
      await fs.unlink(abs);
      deletedAny = true;
    } catch (err) {
      if (err?.code !== 'ENOENT') {
        console.warn('Local image cleanup failed for an old asset.');
      }
    }
  }
  return deletedAny;
}

export async function saveUploadedImage(file, subFolder = 'general') {
  if (!file || !Buffer.isBuffer(file.buffer)) {
    const err = new Error('Upload a valid JPG, PNG, or WebP image under 5 MB.');
    err.status = 400;
    throw err;
  }
  if (!isValidImageBuffer(file.buffer)) {
    const err = new Error('Upload a valid JPG, PNG, or WebP image under 5 MB.');
    err.status = 400;
    throw err;
  }

  if (env.imageStorage === 'cloudinary') {
    const result = await uploadImageBuffer(file.buffer, subFolder);
    return {
      url: result.url,
      thumbUrl: result.url,
      storage: 'cloudinary',
      path: '',
      publicId: result.publicId,
    };
  }

  return saveLocalImage(file.buffer);
}

export async function deleteStoredImage(asset) {
  if (!asset) return;
  if (isLocalAsset(asset)) {
    await deleteLocalImage(asset);
    return;
  }
  if (asset.publicId) {
    await deleteImageByPublicId(asset.publicId);
  }
}
