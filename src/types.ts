export type TravelScope = 'domestic' | 'international';
export type LeadStatus = 'new' | 'contacted' | 'closed';

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface TourPackage {
  id: string;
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
  coverImage: string;
  gallery: string[];
  summary: string;
  itinerary: ItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  published: boolean;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  country: string;
  scope: TravelScope;
  tagline: string;
  description: string;
  image: string;
  bestMonths: string[];
  highlights: string[];
  startingPrice: number;
  published: boolean;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  image: string;
  sortOrder: number;
  published: boolean;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Operator {
  id: string;
  name: string;
  slug: string;
  location: string;
  specialty: string;
  bio: string;
  logo: string;
  rating: number;
  yearsActive: number;
  toursCompleted: number;
  responseTime: string;
  verified: boolean;
  published: boolean;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  contentParagraphs: string[];
  category: string;
  author: string;
  readMinutes: number;
  coverImage: string;
  publishedAt: string;
  published: boolean;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Banner {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  badge: string;
  sortOrder: number;
  published: boolean;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaqItem {
  id: string;
  question: string;
  slug: string;
  answer: string;
  sortOrder: number;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Lead {
  id: string;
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
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StatItem {
  label: string;
  value: string;
  detail: string;
}

export interface SiteSettings {
  brandName: string;
  logoUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  stats: StatItem[];
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  officeHours: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  whatsappNumber: string;
  updatedAt?: unknown;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
