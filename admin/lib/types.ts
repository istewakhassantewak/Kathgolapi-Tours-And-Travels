export type TravelScope = 'domestic' | 'international';
export type PackageType = 'tour' | 'hajj' | 'umrah';
export type TravelerType = 'individual' | 'couple' | 'group';
export type ServiceType = 'air-ticket' | 'hajj' | 'umrah' | 'student-visa' | 'other';
export type VisaType = 'tourist' | 'business' | 'student' | 'work' | 'medical' | 'umrah' | 'other';
export type AirlineScope = 'domestic' | 'international' | 'both';
export type HotelCategory = 'any' | '3-star' | '4-star' | '5-star';
export type LeadServiceType = 'tour' | ServiceType | 'visa' | 'hotel';
export type LeadStatus = 'new' | 'contacted' | 'closed';
export type UserRole = 'user' | 'admin' | 'owner';

export interface ImageAsset {
  url: string;
  publicId: string;
  thumbUrl?: string;
  storage?: 'local' | '';
  path?: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  titleBn?: string;
  description: string;
  descriptionBn?: string;
}

export interface TourPackage {
  _id: string;
  title: string;
  titleBn?: string;
  slug: string;
  route: string;
  routeBn?: string;
  scope: TravelScope;
  packageType?: PackageType;
  travelerTypes?: TravelerType[];
  destinationSlug: string;
  destinationName: string;
  destinationNameBn?: string;
  destinationSlugs?: string[];
  destinationNames?: string[];
  destinationNamesBn?: string[];
  categorySlug: string;
  categoryName: string;
  operatorSlug: string;
  operatorName: string;
  days: number;
  nights: number;
  rating: number;
  reviewCount: number;
  coverImage: ImageAsset;
  gallery: ImageAsset[];
  summary: string;
  summaryBn?: string;
  overviewHtml: string;
  overviewHtmlBn?: string;
  itinerary: ItineraryDay[];
  inclusions: string[];
  inclusionsBn?: string[];
  exclusions: string[];
  exclusionsBn?: string[];
  published: boolean;
  featured: boolean;
  updatedAt?: string;
}

export interface Destination {
  _id: string;
  name: string;
  nameBn?: string;
  slug: string;
  country: string;
  countryBn?: string;
  scope: TravelScope;
  tagline: string;
  taglineBn?: string;
  description: string;
  descriptionBn?: string;
  image: ImageAsset;
  bestMonths: string[];
  bestMonthsBn?: string[];
  highlights: string[];
  highlightsBn?: string[];
  published: boolean;
  featured: boolean;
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
}

export interface BlogPost {
  _id: string;
  title: string;
  titleBn?: string;
  slug: string;
  excerpt: string;
  excerptBn?: string;
  contentHtml: string;
  contentHtmlBn?: string;
  category: string;
  categoryBn?: string;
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
  titleBn?: string;
  slug: string;
  subtitle: string;
  subtitleBn?: string;
  badge: string;
  badgeBn?: string;
  ctaLabel: string;
  ctaLabelBn?: string;
  ctaHref: string;
  image: ImageAsset;
  startDate?: string | null;
  endDate?: string | null;
  sortOrder: number;
  published: boolean;
  featured: boolean;
}

export interface PopularRoute {
  _id: string;
  from: string;
  fromBn?: string;
  to: string;
  toBn?: string;
  slug: string;
  scope: TravelScope;
  sortOrder: number;
  published: boolean;
}

export interface Airline {
  _id: string;
  name: string;
  slug: string;
  scope?: AirlineScope;
  logo: ImageAsset;
  sortOrder: number;
  published: boolean;
}

export interface ServiceItem {
  _id: string;
  title: string;
  titleBn?: string;
  slug: string;
  type: ServiceType;
  summary: string;
  summaryBn?: string;
  contentHtml: string;
  contentHtmlBn?: string;
  features: string[];
  featuresBn?: string[];
  requiredDocuments: string[];
  requiredDocumentsBn?: string[];
  coverImage: ImageAsset;
  sortOrder: number;
  published: boolean;
  featured: boolean;
  updatedAt?: string;
}

export interface VisaService {
  _id: string;
  country: string;
  countryBn?: string;
  slug: string;
  visaType: VisaType;
  summary: string;
  summaryBn?: string;
  requiredDocuments: string[];
  requiredDocumentsBn?: string[];
  processingTime: string;
  processingTimeBn?: string;
  notes: string;
  notesBn?: string;
  image: ImageAsset;
  sortOrder: number;
  published: boolean;
  featured: boolean;
  updatedAt?: string;
}

export interface FaqItem {
  _id: string;
  question: string;
  questionBn?: string;
  slug: string;
  answer: string;
  answerBn?: string;
  sortOrder: number;
  published: boolean;
}

export interface MonthlyGuide {
  _id: string;
  month: string;
  slug: string;
  summary: string;
  summaryBn?: string;
  tips: string;
  tipsBn?: string;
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

export interface LeadDetails {
  scope?: TravelScope;
  from?: string;
  fromCode?: string;
  to?: string;
  toCode?: string;
  tripType?: 'one-way' | 'round-trip';
  departureDate?: string;
  returnDate?: string;
  adults?: number;
  children?: number;
  infants?: number;
  cabinClass?: 'economy' | 'premium-economy' | 'business' | 'first';
  preferredAirline?: string;
  destination?: string;
  checkIn?: string;
  checkOut?: string;
  rooms?: number;
  hotelCategory?: HotelCategory;
  travelMonth?: string;
  pilgrims?: number;
  hotelPreference?: string;
  roomSharing?: string;
  preferredCountry?: string;
  lastEducation?: string;
  passingYear?: string;
  englishTestScore?: string;
  intake?: string;
  destinationCountry?: string;
  visaType?: VisaType;
  expectedTravelDate?: string;
  passportAvailable?: 'yes' | 'no';
  travelerType?: TravelerType;
}

export interface Lead {
  _id: string;
  userId?: string | null;
  fullName: string;
  email?: string;
  phone?: string;
  city?: string;
  countryCode?: string;
  country?: string;
  serviceType?: LeadServiceType;
  serviceTitle?: string;
  serviceSlug?: string;
  destination: string;
  packageTitle: string;
  packageSlug: string;
  travelDate: string;
  duration: string;
  travelers: number;
  details?: LeadDetails;
  internalNotes?: string;
  message: string;
  source: string;
  status: LeadStatus;
  createdAt?: string;
}

export interface HeroSlide {
  image: ImageAsset;
  title: string;
  titleBn?: string;
  subtitle: string;
  subtitleBn?: string;
  ctaLabel?: string;
  ctaLabelBn?: string;
  ctaHref?: string;
}

export interface SiteSettings {
  brandName: string;
  brandNameBn?: string;
  logo: ImageAsset;
  heroTitle: string;
  heroTitleBn?: string;
  heroSubtitle: string;
  heroSubtitleBn?: string;
  heroImage: ImageAsset;
  heroSlides?: HeroSlide[];
  contactEmail: string;
  contactPhone: string;
  contactPhone2?: string;
  contactAddress: string;
  contactAddressBn?: string;
  officeHours: string;
  officeHoursBn?: string;
  whatsappNumber: string;
  whatsappNumber2?: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl?: string;
  youtubeUrl: string;
  aboutText: string;
  aboutTextBn?: string;
  termsText: string;
  termsTextBn?: string;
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

export interface AdminUser {
  id: string;
  firebaseUid: string;
  email: string;
  displayName: string;
  role: UserRole;
  emailVerified: boolean;
  disabled: boolean;
  lastLoginAt?: string | null;
}

export interface AdminSessionMeta {
  id: string;
  createdAt: string;
  lastActivityAt: string;
  expiresAt: string;
  reauthAt: string;
  reauthExpiresAt: string;
}

export interface AdminSessionSummary {
  id: string;
  isCurrent: boolean;
  ip: string;
  userAgent: string;
  createdAt: string;
  lastActivityAt: string;
  expiresAt: string;
}

export interface AdminInviteSummary {
  id: string;
  email: string;
  role: 'admin';
  status: 'pending' | 'used' | 'revoked' | 'expired';
  deliveryMethod: 'email' | 'manual';
  emailSent: boolean;
  invitedByEmail: string;
  expiresAt: string;
  usedAt?: string | null;
  revokedAt?: string | null;
  createdAt: string;
}

export interface AdminUserRow {
  _id: string;
  firebaseUid: string;
  email: string;
  displayName: string;
  phone?: string;
  city?: string;
  country?: string;
  role: UserRole;
  emailVerified: boolean;
  disabled?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
