export type TravelScope = 'domestic' | 'international';
export type LeadStatus = 'new' | 'contacted' | 'closed';
export type UserRole = 'user' | 'admin';

export interface ImageAsset {
  url: string;
  publicId: string;
  thumbUrl?: string;
  storage?: 'local' | 'cloudinary' | '';
  path?: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface TourPackage {
  _id: string;
  title: string;
  slug: string;
  route: string;
  scope: TravelScope;
  destinationSlug: string;
  destinationName: string;
  categorySlug: string;
  categoryName: string;
  operatorSlug: string;
  operatorName: string;
  days: number;
  nights: number;
  priceFrom: number;
  currency: string;
  rating: number;
  reviewCount: number;
  coverImage: ImageAsset;
  gallery: ImageAsset[];
  summary: string;
  overviewHtml: string;
  itinerary: ItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  published: boolean;
  featured: boolean;
  updatedAt?: string;
}

export interface Destination {
  _id: string;
  name: string;
  slug: string;
  country: string;
  scope: TravelScope;
  tagline: string;
  description: string;
  image: ImageAsset;
  bestMonths: string[];
  highlights: string[];
  startingPrice: number;
  published: boolean;
  featured: boolean;
  packages?: TourPackage[];
}

export interface Theme {
  _id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  image: ImageAsset;
  sortOrder: number;
  published: boolean;
  featured: boolean;
  packages?: TourPackage[];
}

export interface Operator {
  _id: string;
  name: string;
  slug: string;
  location: string;
  specialty: string;
  bio: string;
  logo: ImageAsset;
  rating: number;
  yearsActive: number;
  toursCompleted: number;
  responseTime: string;
  verified: boolean;
  published: boolean;
  featured: boolean;
  packages?: TourPackage[];
}

export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  category: string;
  author: string;
  readMinutes: number;
  coverImage: ImageAsset;
  publishedAt?: string | null;
  published: boolean;
  featured: boolean;
  updatedAt?: string;
}

export interface Banner {
  _id: string;
  title: string;
  slug: string;
  subtitle: string;
  badge: string;
  ctaLabel: string;
  ctaHref: string;
  image: ImageAsset;
  sortOrder: number;
  published: boolean;
  featured: boolean;
}

export interface FaqItem {
  _id: string;
  question: string;
  slug: string;
  answer: string;
  sortOrder: number;
  published: boolean;
}

export interface MonthlyGuide {
  _id: string;
  month: string;
  slug: string;
  summary: string;
  tips: string;
  recommendedDestinationSlugs: string[];
  sortOrder: number;
  published: boolean;
}

export interface StatItem {
  _id: string;
  label: string;
  slug: string;
  value: string;
  detail: string;
  sortOrder: number;
  published: boolean;
}

export interface Lead {
  _id: string;
  userId?: string | null;
  fullName: string;
  email: string;
  phone: string;
  destination: string;
  packageTitle: string;
  packageSlug: string;
  travelDate: string;
  duration: string;
  travelers: number;
  budget: string;
  message: string;
  source: string;
  status: LeadStatus;
  createdAt?: string;
}

export interface UserProfile {
  id: string;
  firebaseUid: string;
  email: string;
  displayName: string;
  phone: string;
  role: UserRole;
  emailVerified: boolean;
  savedPackages: string[];
}

export interface SiteSettings {
  brandName: string;
  logo: ImageAsset;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: ImageAsset;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  officeHours: string;
  whatsappNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  aboutText: string;
  termsText: string;
}

export interface HomePayload {
  settings: SiteSettings;
  stats: StatItem[];
  domesticPackages: TourPackage[];
  internationalPackages: TourPackage[];
  operators: Operator[];
  domesticDestinations: Destination[];
  internationalDestinations: Destination[];
  themes: Theme[];
  monthlyGuides: MonthlyGuide[];
  banners: Banner[];
  blogs: BlogPost[];
  faqs: FaqItem[];
}

export interface AuditLogEntry {
  _id: string;
  adminEmail: string;
  action: string;
  resource: string;
  resourceId: string;
  summary: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
