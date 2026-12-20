import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from './env.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

let configured = false;

function ensureConfigured() {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured on the server.');
  }
  if (!configured) {
    cloudinary.config({
      cloud_name: env.cloudinaryCloudName,
      api_key: env.cloudinaryApiKey,
      api_secret: env.cloudinaryApiSecret,
      secure: true,
    });
    configured = true;
  }
}

export function isValidImageFile(file) {
  if (!file) return false;
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) return false;
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) return false;
  return true;
}

export async function uploadImageBuffer(buffer, subFolder = 'general') {
  ensureConfigured();
  const safeSub = String(subFolder || 'general').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'general';
  const folder = `${env.cloudinaryFolder}/${safeSub}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result) {
          reject(new Error('Image upload to Cloudinary failed.'));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteImageByPublicId(publicId) {
  if (!publicId || typeof publicId !== 'string') return;
  if (!isCloudinaryConfigured()) return;
  try {
    ensureConfigured();
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
  } catch (err) {
    console.warn('Cloudinary image cleanup failed for an old asset.');
  }
}
