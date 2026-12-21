import { connection } from 'next/server';
import { apiGet } from './api';

export async function serverApiGet<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    return await apiGet<T>(path, revalidate);
  } catch (err) {
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      // Skip static prerendering during build when API is unreachable so the build
      // succeeds and no empty HTML page gets cached for runtime visitors.
      await connection();
    }
    throw err;
  }
}

export async function serverMetadataGet<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    return await apiGet<T>(path, revalidate);
  } catch {
    return null;
  }
}
