import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { INITIAL_SETTINGS, OFFICIAL_OFFICE_ADDRESS } from '../data/seedData';
import type {
  Banner,
  BlogPost,
  Category,
  Destination,
  FaqItem,
  Lead,
  LeadStatus,
  Operator,
  SiteSettings,
  TourPackage,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

export type CollectionName =
  | 'packages'
  | 'destinations'
  | 'categories'
  | 'operators'
  | 'blogs'
  | 'banners'
  | 'faqs';

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

export function isSafeUrl(url: string | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function makeSafeDocId(prefix: string, slug: string): string {
  const clean = slug.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
  return `${prefix}-${clean || Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export interface CatalogData {
  packages: TourPackage[];
  destinations: Destination[];
  categories: Category[];
  operators: Operator[];
  blogs: BlogPost[];
  banners: Banner[];
  faqs: FaqItem[];
  settings: SiteSettings;
  isUsingFallback: boolean;
}

async function fetchPublicList<T>(name: CollectionName): Promise<{ items: T[]; fromDb: boolean }> {
  try {
    const q = query(collection(db, name), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: [], fromDb: true };
    }
    const items = snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
    return { items, fromDb: true };
  } catch {
    return { items: [], fromDb: false };
  }
}

export async function loadPublicCatalog(): Promise<CatalogData> {
  const [packagesRes, destinationsRes, categoriesRes, operatorsRes, blogsRes, bannersRes, faqsRes] =
    await Promise.all([
      fetchPublicList<TourPackage>('packages'),
      fetchPublicList<Destination>('destinations'),
      fetchPublicList<Category>('categories'),
      fetchPublicList<Operator>('operators'),
      fetchPublicList<BlogPost>('blogs'),
      fetchPublicList<Banner>('banners'),
      fetchPublicList<FaqItem>('faqs'),
    ]);

  let settings: SiteSettings = INITIAL_SETTINGS;
  try {
    const settingsSnap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (settingsSnap.exists()) {
      const data = settingsSnap.data() as Partial<SiteSettings>;
      settings = { ...INITIAL_SETTINGS, ...data };
      if (!settings.logoUrl || settings.logoUrl.includes('kathgolapi_logo_1797745494193')) {
        settings.logoUrl = INITIAL_SETTINGS.logoUrl;
      }
      if (!settings.contactAddress) {
        settings.contactAddress = OFFICIAL_OFFICE_ADDRESS;
      }
      if (!Array.isArray(settings.stats)) {
        settings.stats = [];
      }
    }
  } catch {
    settings = INITIAL_SETTINGS;
  }

  return {
    packages: packagesRes.items,
    destinations: destinationsRes.items,
    categories: [...categoriesRes.items].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    operators: operatorsRes.items,
    blogs: blogsRes.items,
    banners: [...bannersRes.items].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    faqs: [...faqsRes.items].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    settings,
    isUsingFallback: !packagesRes.fromDb,
  };
}

export async function fetchAdminCollection<T>(name: CollectionName | 'leads'): Promise<T[]> {
  try {
    const q = query(collection(db, name), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, name);
  }
}

export async function saveCatalogDocument<T extends Record<string, unknown>>(
  name: CollectionName,
  id: string | null,
  payload: T,
  isNew: boolean
): Promise<string> {
  const docId = id && !isNew ? id : makeSafeDocId(name.slice(0, 3), String(payload.slug || 'item'));
  const ref = doc(db, name, docId);
  try {
    if (isNew) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `${name}/${docId}`);
  }
}

export async function toggleDocumentField(
  name: CollectionName,
  id: string,
  field: 'published' | 'featured',
  value: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, name, id), {
      [field]: value,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${name}/${id}`);
  }
}

export async function removeDocument(name: CollectionName | 'leads', id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, name, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${name}/${id}`);
  }
}

export async function submitLead(input: {
  fullName: string;
  email: string;
  phone: string;
  destination?: string;
  packageTitle?: string;
  packageSlug?: string;
  travelDate?: string;
  duration?: string;
  travelers?: number;
  budget?: string;
  message?: string;
  source?: string;
}): Promise<string> {
  const payload = {
    fullName: input.fullName.trim().slice(0, 120),
    email: input.email.trim().slice(0, 180),
    phone: input.phone.trim().slice(0, 40),
    destination: (input.destination || '').trim().slice(0, 140),
    packageTitle: (input.packageTitle || '').trim().slice(0, 160),
    packageSlug: (input.packageSlug || '').trim().slice(0, 160),
    travelDate: (input.travelDate || '').trim().slice(0, 40),
    duration: (input.duration || '').trim().slice(0, 40),
    travelers: Math.max(1, Math.min(200, Number(input.travelers) || 2)),
    budget: (input.budget || '').trim().slice(0, 60),
    message: (input.message || '').trim().slice(0, 1500),
    source: (input.source || 'website').trim().slice(0, 60),
    status: 'new' as LeadStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    const res = await addDoc(collection(db, 'leads'), payload);
    return res.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'leads');
  }
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'leads', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const ref = doc(db, 'siteSettings', 'main');
  try {
    const existing = await getDoc(ref);
    const payload = {
      brandName: settings.brandName.trim().slice(0, 120),
      logoUrl: settings.logoUrl.trim().slice(0, 500),
      heroTitle: settings.heroTitle.trim().slice(0, 140),
      heroSubtitle: settings.heroSubtitle.trim().slice(0, 320),
      heroImage: settings.heroImage.trim().slice(0, 500),
      stats: settings.stats.slice(0, 8),
      contactEmail: settings.contactEmail.trim().slice(0, 160),
      contactPhone: settings.contactPhone.trim().slice(0, 60),
      contactAddress: settings.contactAddress.trim().slice(0, 240),
      officeHours: settings.officeHours.trim().slice(0, 120),
      facebookUrl: settings.facebookUrl.trim().slice(0, 240),
      instagramUrl: settings.instagramUrl.trim().slice(0, 240),
      youtubeUrl: settings.youtubeUrl.trim().slice(0, 240),
      whatsappNumber: settings.whatsappNumber.trim().slice(0, 40),
      updatedAt: serverTimestamp(),
    };
    if (existing.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
  }
}

export async function fetchAllLeads(): Promise<Lead[]> {
  return fetchAdminCollection<Lead>('leads');
}
