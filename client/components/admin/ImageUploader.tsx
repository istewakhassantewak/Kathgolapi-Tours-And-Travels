'use client';

import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest, assetUrl, isSafeUrl } from '@/lib/api';
import type { ImageAsset } from '@/lib/types';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

function validateFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Please select a JPG, PNG, or WebP image.';
  }
  if (file.size > MAX_BYTES) {
    return 'Image must be 5 MB or smaller.';
  }
  return null;
}

export function ImageUploader({
  label,
  folder,
  value,
  onChange,
  helperText = 'JPG, PNG, or WebP (max 5 MB). Saved securely on the server.',
}: {
  label: string;
  folder: string;
  value: ImageAsset;
  onChange: (next: ImageAsset) => void;
  helperText?: string;
}) {
  const { getIdToken, pushToast } = useAuth();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (inputRef.current) inputRef.current.value = '';
    if (!file) return;

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setUploading(true);
    try {
      const token = await getIdToken(false);
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', folder);
      const asset = await apiRequest<ImageAsset>(
        '/api/admin/upload',
        { method: 'POST', body: formData },
        token
      );
      onChange(asset);
      pushToast('success', 'Image uploaded.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setError(msg);
      pushToast('error', msg);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    onChange({ url: '', publicId: '', thumbUrl: '', storage: '', path: '' });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#12306B]">{label}</span>
        {value?.url && (
          <button
            type="button"
            onClick={handleRemove}
            className="min-h-[44px] px-2 -my-2 -mr-2 inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] hover:underline"
          >
            <Trash2 className="w-3.5 h-3.5" /> Remove
          </button>
        )}
      </div>

      {value?.url && isSafeUrl(value.url) ? (
        <div className="relative rounded-[12px] overflow-hidden border border-slate-200 bg-[#F5F8FC] h-40">
          {/* Using native img inside admin uploader avoids unconfigured domain errors during preview */}
          <img
            src={assetUrl(value.thumbUrl || value.url)}
            alt={label}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="absolute bottom-2.5 right-2.5 min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#12306B]/90 hover:bg-[#0C2250] text-white text-xs font-semibold rounded-[8px] shadow"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
            Replace
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="w-full h-32 rounded-[12px] border-2 border-dashed border-slate-300 hover:border-[#2B6CB0] bg-[#F5F8FC] flex flex-col items-center justify-center gap-2 text-[#64748B] hover:text-[#12306B] transition-colors disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin text-[#2B6CB0]" />
              <span className="text-xs font-medium">Uploading image...</span>
            </>
          ) : (
            <>
              <ImagePlus className="w-6 h-6 text-[#2B6CB0]" />
              <span className="text-xs font-semibold">Click to upload image</span>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFile}
        className="hidden"
      />
      <p className="text-[11px] text-[#64748B]">{helperText}</p>
      {error && (
        <p className="text-xs font-medium text-[#DC2626]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function GalleryUploader({
  label,
  folder,
  value,
  onChange,
  maxItems = 12,
}: {
  label: string;
  folder: string;
  value: ImageAsset[];
  onChange: (next: ImageAsset[]) => void;
  maxItems?: number;
}) {
  const { getIdToken, pushToast } = useAuth();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (inputRef.current) inputRef.current.value = '';
    if (files.length === 0) return;

    const remaining = maxItems - value.length;
    if (remaining <= 0) {
      setError(`Maximum ${maxItems} gallery images allowed.`);
      return;
    }

    const batch = files.slice(0, remaining);
    for (const file of batch) {
      const err = validateFile(file);
      if (err) {
        setError(err);
        return;
      }
    }

    setError('');
    setUploading(true);
    try {
      const token = await getIdToken(false);
      const uploaded: ImageAsset[] = [];
      for (const file of batch) {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('folder', folder);
        const asset = await apiRequest<ImageAsset>(
          '/api/admin/upload',
          { method: 'POST', body: formData },
          token
        );
        uploaded.push(asset);
      }
      onChange([...value, ...uploaded]);
      pushToast('success', `Uploaded ${uploaded.length} image(s).`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setError(msg);
      pushToast('error', msg);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = (idx: number) => {
    onChange(value.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#12306B]">
          {label} ({value.length}/{maxItems})
        </span>
        {value.length < maxItems && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#E8F1FB] hover:bg-[#d7e7f9] text-[#12306B] text-xs font-semibold rounded-[8px] disabled:opacity-60"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5" />}
            Add Images
          </button>
        )}
      </div>

      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {value.map((asset, idx) => (
            <div
              key={`${asset.path || asset.publicId || asset.url}-${idx}`}
              className="relative group rounded-[10px] overflow-hidden border border-slate-200 h-24 bg-[#F5F8FC]"
            >
              <img src={assetUrl(asset.thumbUrl || asset.url)} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                aria-label="Remove gallery image"
                className="absolute top-1.5 right-1.5 w-10 h-10 rounded-full bg-white/95 text-[#DC2626] flex items-center justify-center shadow hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFiles}
        className="hidden"
      />
      {error && (
        <p className="text-xs font-medium text-[#DC2626]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
