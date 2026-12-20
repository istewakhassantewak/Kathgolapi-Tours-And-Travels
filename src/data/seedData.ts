import type {
  Banner,
  BlogPost,
  Category,
  Destination,
  FaqItem,
  Operator,
  SiteSettings,
  TourPackage,
} from '../types';

export const BRAND_ASSETS = {
  logo: '/logo.jpg',
};

export const OFFICIAL_OFFICE_ADDRESS =
  'JCX Business Tower, 5th Floor, Japan Street, Block-I, Bashundhara R/A, Dhaka-1229, Bangladesh';

export const INITIAL_SETTINGS: SiteSettings = {
  brandName: 'Kathgolapi Tours and Travels',
  logoUrl: BRAND_ASSETS.logo,
  heroTitle: '',
  heroSubtitle: '',
  heroImage: '',
  stats: [],
  contactEmail: '',
  contactPhone: '',
  contactAddress: OFFICIAL_OFFICE_ADDRESS,
  officeHours: '',
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  whatsappNumber: '',
};

export const INITIAL_CATEGORIES: Category[] = [];
export const INITIAL_DESTINATIONS: Destination[] = [];
export const INITIAL_OPERATORS: Operator[] = [];
export const INITIAL_PACKAGES: TourPackage[] = [];
export const INITIAL_BANNERS: Banner[] = [];
export const INITIAL_BLOGS: BlogPost[] = [];
export const INITIAL_FAQS: FaqItem[] = [];

export const MONTHS_LIST = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
