import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { DEFAULT_OFFICE_ADDRESS, env } from '../config/env.js';
import { saveUploadedImage } from '../config/storage.js';
import {
  Airline,
  Banner,
  Blog,
  Destination,
  Operator,
  Package,
  PopularRoute,
  SeedMeta,
  Service,
  SiteSettings,
  Theme,
  VisaService,
} from '../models/index.js';
import { makeSlug } from '../utils/sanitize.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SEED_KEY = 'content-v1';
const ASSETS_DIR = path.resolve(__dirname, '../seed-assets');
const DEMO_DIR = path.join(ASSETS_DIR, 'demo');
const CLIENT_LOGO_FALLBACK = path.resolve(__dirname, '../../client/public/logo-header.png');

const report = {
  created: [],
  updatedEmptyFields: [],
  skipped: [],
  missingPosterFiles: [],
  demoImagesUsed: [],
};

const uploadedCache = new Map();

function hasAsset(asset) {
  return Boolean(asset && typeof asset.url === 'string' && asset.url.trim().length > 0);
}

async function listAssetsDir() {
  try {
    return await fs.readdir(ASSETS_DIR);
  } catch {
    return [];
  }
}

async function findPosterFile(prefix, rootFiles) {
  if (!prefix) return null;
  const match = rootFiles.find(
    (name) => name.startsWith(prefix) && /\.(jpe?g|png|webp)$/i.test(name)
  );
  if (!match) return null;
  return path.join(ASSETS_DIR, match);
}

async function uploadFromFile(absPath, folder, label) {
  if (uploadedCache.has(absPath)) {
    return uploadedCache.get(absPath);
  }
  const buffer = await fs.readFile(absPath);
  const asset = await saveUploadedImage({ buffer }, folder);
  uploadedCache.set(absPath, asset);
  console.log(`  [UPLOAD] ${label} -> ${asset.url} (${asset.storage})`);
  return asset;
}

async function resolveAndUploadImage({ posterPrefix, demoFile, folder, label, rootFiles }) {
  if (posterPrefix) {
    const posterPath = await findPosterFile(posterPrefix, rootFiles);
    if (posterPath) {
      return uploadFromFile(posterPath, folder, label);
    }
    report.missingPosterFiles.push(`${posterPrefix}*.jpg (for ${label})`);
    console.warn(`  [MISSING] Poster file matching "${posterPrefix}*" not found in server/seed-assets/ — using demo fallback.`);
  }
  if (demoFile) {
    const demoPath = path.join(DEMO_DIR, demoFile);
    try {
      await fs.access(demoPath);
      report.demoImagesUsed.push(`${label} -> demo/${demoFile}`);
      return uploadFromFile(demoPath, folder, `${label} (demo)`);
    } catch {
      console.warn(`  [MISSING] Demo image "${demoFile}" not found in server/seed-assets/demo/.`);
    }
  }
  return { url: '', thumbUrl: '', storage: '', path: '', publicId: '' };
}

async function seedSiteSettings(rootFiles) {
  let doc = await SiteSettings.findOne({ key: 'main' });
  const isNew = !doc;
  if (!doc) {
    doc = new SiteSettings({ key: 'main' });
  }

  const defaults = {
    brandName: 'Kathgolapi Tours and Travels',
    heroTitle: 'Your Journey, Our Priority',
    heroSubtitle:
      'Air tickets, student visa consultancy, tour packages, Hajj and Umrah packages.',
    contactPhone: '01600412502',
    contactPhone2: '01600412503',
    whatsappNumber: '8801600412502',
    whatsappNumber2: '8801600412503',
    contactEmail: 'kathgolapitravels@gmail.com',
    contactAddress:
      'JCX Business Tower, Plot-1136/A, 5th Floor, Japan Street, Block-I, Bashundhara R/A, Vatara, Dhaka-1229',
    aboutText:
      'Kathgolapi Tours and Travels offers domestic and international air ticketing, student visa consultancy, tour packages, and Hajj and Umrah packages.',
  };

  let changed = false;
  for (const [field, value] of Object.entries(defaults)) {
    const current = String(doc[field] || '').trim();
    const isDefaultBrand = field === 'brandName' && current === 'Kathgolapi Tours and Travels';
    const isDefaultAddress = field === 'contactAddress' && current === DEFAULT_OFFICE_ADDRESS;
    if (!current || isDefaultAddress || (isNew && isDefaultBrand)) {
      if (doc[field] !== value) {
        doc[field] = value;
        changed = true;
      }
    }
  }

  if (!hasAsset(doc.heroImage)) {
    const heroAsset = await resolveAndUploadImage({
      demoFile: 'hero.jpg',
      folder: 'settings',
      label: 'Site Hero Image',
      rootFiles,
    });
    if (heroAsset.url) {
      doc.heroImage = heroAsset;
      changed = true;
    }
  }

  if (!hasAsset(doc.logo)) {
    try {
      await fs.access(CLIENT_LOGO_FALLBACK);
      const logoAsset = await uploadFromFile(
        CLIENT_LOGO_FALLBACK,
        'settings',
        'Site Logo Fallback (logo-header.png)'
      );
      if (logoAsset.url) {
        doc.logo = logoAsset;
        changed = true;
      }
    } catch {
      console.warn('  [MISSING] client/public/logo-header.png not found for logo fallback.');
    }
  }

  if (isNew) {
    await doc.save();
    report.created.push('SiteSettings: main');
  } else if (changed) {
    await doc.save();
    report.updatedEmptyFields.push('SiteSettings: main (filled empty/default fields only)');
  } else {
    report.skipped.push('SiteSettings: main (already populated)');
  }
}

async function seedBySlug({ label, Model, slug, buildDoc, emptyImageField, imageResolver }) {
  const normalizedSlug = String(slug).toLowerCase();
  const existing = await Model.findOne({ slug: normalizedSlug });
  if (existing) {
    if (emptyImageField && !hasAsset(existing[emptyImageField])) {
      const asset = await imageResolver();
      if (asset?.url) {
        existing[emptyImageField] = asset;
        await existing.save();
        report.updatedEmptyFields.push(`${label}: ${normalizedSlug} (filled empty ${emptyImageField})`);
        return;
      }
    }
    report.skipped.push(`${label}: ${normalizedSlug}`);
    return;
  }

  const data = await buildDoc();
  await Model.create({ ...data, slug: normalizedSlug });
  report.created.push(`${label}: ${normalizedSlug}`);
}

async function main() {
  if (!env.mongoUri) {
    console.error('[ERROR] MONGODB_URI is not set in server/.env');
    process.exit(1);
  }

  await mongoose.connect(env.mongoUri);
  console.log(`[INFO] Connected to MongoDB. Storage mode: ${env.imageStorage}`);

  const existingMarker = await SeedMeta.findOne({ key: SEED_KEY }).lean();
  if (existingMarker) {
    console.log(
      `[INFO] Content seed "${SEED_KEY}" already ran on ${new Date(existingMarker.seededAt).toISOString()}. Doing nothing.`
    );
    await mongoose.disconnect();
    return;
  }

  const rootFiles = await listAssetsDir();

  // 1. Site Settings (fill empty/default fields only)
  console.log('\n--- Site Settings ---');
  await seedSiteSettings(rootFiles);

  // 2. Services (published — Student Visa moved to Visa Processing)
  console.log('\n--- Services ---');
  const services = [
    {
      slug: 'air-ticketing',
      title: 'Air Ticketing',
      type: 'air-ticket',
      summary: 'Domestic and international air ticketing.',
      features: ['Best fares', 'Easy and flexible booking', 'Reliable support', '24/7 assistance'],
      sortOrder: 1,
      posterPrefix: '933412912_',
      demoFile: 'service-air-ticketing.jpg',
    },
    {
      slug: 'tour-packages',
      title: 'Tour Packages',
      type: 'other',
      summary: 'Domestic and international tour packages.',
      features: ['Air ticket', 'Hotel', 'Local transport', 'Sightseeing'],
      sortOrder: 2,
      posterPrefix: '932451867_',
      demoFile: 'service-tour-packages.jpg',
    },
    {
      slug: 'umrah',
      title: 'Umrah Package',
      type: 'umrah',
      summary: 'Umrah package arrangements and guidance.',
      features: [
        'Air ticket',
        'Hotel in Makkah and Madinah',
        'Local transport',
        'Umrah visa',
        'Guided support',
      ],
      sortOrder: 3,
      posterPrefix: '933741392_',
      demoFile: 'service-umrah.jpg',
    },
    {
      slug: 'hajj',
      title: 'Hajj Package',
      type: 'hajj',
      summary: 'A blessed journey.',
      features: [],
      sortOrder: 4,
      demoFile: 'service-hajj.jpg',
    },
  ];

  for (const item of services) {
    await seedBySlug({
      label: 'Service',
      Model: Service,
      slug: item.slug,
      emptyImageField: 'coverImage',
      imageResolver: () =>
        resolveAndUploadImage({
          posterPrefix: item.posterPrefix,
          demoFile: item.demoFile,
          folder: 'services',
          label: `Service ${item.title}`,
          rootFiles,
        }),
      buildDoc: async () => ({
        title: item.title,
        type: item.type,
        summary: item.summary,
        contentHtml: '',
        features: item.features,
        requiredDocuments: [],
        coverImage: await resolveAndUploadImage({
          posterPrefix: item.posterPrefix,
          demoFile: item.demoFile,
          folder: 'services',
          label: `Service ${item.title}`,
          rootFiles,
        }),
        priceFrom: null,
        sortOrder: item.sortOrder,
        published: true,
        featured: true,
      }),
    });
  }

  // 3. Visa Processing (published — 1 item: Student Visa Consultancy)
  console.log('\n--- Visa Processing ---');
  await seedBySlug({
    label: 'VisaService',
    Model: VisaService,
    slug: 'student-visa-consultancy',
    emptyImageField: 'image',
    imageResolver: () =>
      resolveAndUploadImage({
        demoFile: 'visa-student.jpg',
        folder: 'visa',
        label: 'Visa Student Consultancy',
        rootFiles,
      }),
    buildDoc: async () => ({
      country: 'Any',
      visaType: 'student',
      summary: 'Study abroad support.',
      requiredDocuments: [],
      processingTime: '',
      fee: null,
      notes: '',
      image: await resolveAndUploadImage({
        demoFile: 'visa-student.jpg',
        folder: 'visa',
        label: 'Visa Student Consultancy',
        rootFiles,
      }),
      sortOrder: 1,
      published: true,
      featured: true,
    }),
  });

  // 4. Destinations (published, NO prices)
  console.log('\n--- Destinations ---');
  const destinations = [
    { slug: 'maldives', name: 'Maldives', country: 'Maldives', scope: 'international', demoFile: 'dest-maldives.jpg' },
    { slug: 'sri-lanka', name: 'Sri Lanka', country: 'Sri Lanka', scope: 'international', demoFile: 'dest-sri-lanka.jpg' },
    { slug: 'dubai', name: 'Dubai', country: 'United Arab Emirates', scope: 'international', demoFile: 'dest-dubai.jpg' },
    { slug: 'london', name: 'London', country: 'United Kingdom', scope: 'international', demoFile: 'dest-london.jpg' },
    { slug: 'riyadh', name: 'Riyadh', country: 'Saudi Arabia', scope: 'international', demoFile: 'dest-riyadh.jpg' },
    { slug: 'sylhet', name: 'Sylhet', country: 'Bangladesh', scope: 'domestic', demoFile: 'dest-sylhet.jpg' },
    { slug: 'coxs-bazar', name: "Cox's Bazar", country: 'Bangladesh', scope: 'domestic', demoFile: 'dest-coxs-bazar.jpg' },
    { slug: 'chattogram', name: 'Chattogram', country: 'Bangladesh', scope: 'domestic', demoFile: 'dest-chattogram.jpg' },
  ];

  for (const item of destinations) {
    await seedBySlug({
      label: 'Destination',
      Model: Destination,
      slug: item.slug,
      emptyImageField: 'image',
      imageResolver: () =>
        resolveAndUploadImage({
          demoFile: item.demoFile,
          folder: 'destinations',
          label: `Destination ${item.name}`,
          rootFiles,
        }),
      buildDoc: async () => ({
        name: item.name,
        country: item.country,
        scope: item.scope,
        tagline: '',
        description: '',
        image: await resolveAndUploadImage({
          demoFile: item.demoFile,
          folder: 'destinations',
          label: `Destination ${item.name}`,
          rootFiles,
        }),
        bestMonths: [],
        highlights: [],
        startingPrice: 0,
        published: true,
        featured: true,
      }),
    });
  }

  // 5. Packages (published, international, BDT, Maldives & Sri Lanka)
  console.log('\n--- Packages ---');
  const pkgCover = () =>
    resolveAndUploadImage({
      posterPrefix: '935414033_',
      demoFile: 'pkg-maldives-srilanka.jpg',
      folder: 'packages',
      label: 'Package Maldives and Sri Lanka',
      rootFiles,
    });
  const pkgGallery = async () => {
    const g1 = await resolveAndUploadImage({
      demoFile: 'pkg-gallery-maldives.jpg',
      folder: 'packages',
      label: 'Package Gallery Maldives',
      rootFiles,
    });
    const g2 = await resolveAndUploadImage({
      demoFile: 'pkg-gallery-srilanka.jpg',
      folder: 'packages',
      label: 'Package Gallery Sri Lanka',
      rootFiles,
    });
    return [g1, g2].filter((g) => g.url);
  };

  const packages = [
    {
      slug: 'maldives-sri-lanka-5-days',
      title: 'Maldives & Sri Lanka — 5 Days / 4 Nights',
      days: 5,
      nights: 4,
      priceFrom: 79900,
    },
    {
      slug: 'maldives-sri-lanka-7-days',
      title: 'Maldives & Sri Lanka — 7 Days / 6 Nights',
      days: 7,
      nights: 6,
      priceFrom: 99900,
    },
  ];

  for (const p of packages) {
    await seedBySlug({
      label: 'Package',
      Model: Package,
      slug: p.slug,
      emptyImageField: 'coverImage',
      imageResolver: pkgCover,
      buildDoc: async () => ({
        title: p.title,
        route: 'Dhaka → Maldives → Sri Lanka → Dhaka',
        scope: 'international',
        packageType: 'tour',
        destinationSlug: 'maldives',
        destinationName: 'Maldives',
        destinationSlugs: ['maldives', 'sri-lanka'],
        destinationNames: ['Maldives', 'Sri Lanka'],
        days: p.days,
        nights: p.nights,
        priceFrom: p.priceFrom,
        currency: 'BDT',
        rating: 0,
        reviewCount: 0,
        coverImage: await pkgCover(),
        gallery: await pkgGallery(),
        summary: '',
        overviewHtml: '',
        itinerary: [],
        inclusions: ['Air ticket', 'Hotel', 'Breakfast', 'Transport', 'Sightseeing'],
        exclusions: [],
        published: true,
        featured: true,
      }),
    });
  }

  // 6. Themes (published)
  console.log('\n--- Themes ---');
  const themes = [
    { slug: 'beach', name: 'Beach', iconName: 'Waves', demoFile: 'theme-beach.jpg', sortOrder: 1 },
    { slug: 'religious', name: 'Religious', iconName: 'Landmark', demoFile: 'theme-religious.jpg', sortOrder: 2 },
    { slug: 'family', name: 'Family', iconName: 'Compass', demoFile: 'theme-family.jpg', sortOrder: 3 },
    { slug: 'honeymoon', name: 'Honeymoon', iconName: 'Sun', demoFile: 'theme-honeymoon.jpg', sortOrder: 4 },
    { slug: 'adventure', name: 'Adventure', iconName: 'Mountain', demoFile: 'theme-adventure.jpg', sortOrder: 5 },
  ];

  for (const t of themes) {
    await seedBySlug({
      label: 'Theme',
      Model: Theme,
      slug: t.slug,
      emptyImageField: 'image',
      imageResolver: () =>
        resolveAndUploadImage({
          demoFile: t.demoFile,
          folder: 'themes',
          label: `Theme ${t.name}`,
          rootFiles,
        }),
      buildDoc: async () => ({
        name: t.name,
        description: '',
        iconName: t.iconName,
        image: await resolveAndUploadImage({
          demoFile: t.demoFile,
          folder: 'themes',
          label: `Theme ${t.name}`,
          rootFiles,
        }),
        sortOrder: t.sortOrder,
        published: true,
        featured: true,
      }),
    });
  }

  // 7. Popular Routes (NO fares)
  console.log('\n--- Popular Routes ---');
  const routes = [
    { from: 'Dhaka', to: 'London', scope: 'international', sortOrder: 1 },
    { from: 'Dhaka', to: 'Dubai', scope: 'international', sortOrder: 2 },
    { from: 'Dhaka', to: 'Riyadh', scope: 'international', sortOrder: 3 },
    { from: 'Dhaka', to: 'Sylhet', scope: 'domestic', sortOrder: 4 },
    { from: 'Dhaka', to: "Cox's Bazar", scope: 'domestic', sortOrder: 5 },
    { from: 'Dhaka', to: 'Chattogram', scope: 'domestic', sortOrder: 6 },
  ];

  for (const r of routes) {
    const slug = makeSlug(`${r.from}-to-${r.to}`, 'route');
    await seedBySlug({
      label: 'PopularRoute',
      Model: PopularRoute,
      slug,
      buildDoc: async () => ({
        from: r.from,
        to: r.to,
        scope: r.scope,
        fare: null,
        sortOrder: r.sortOrder,
        published: true,
      }),
    });
  }

  // 8. Airlines (names only, NO logos)
  console.log('\n--- Airlines ---');
  const airlineNames = [
    'Biman Bangladesh',
    'US-Bangla',
    'Emirates',
    'Qatar Airways',
    'flydubai',
    'Air Arabia',
    'Saudia',
    'Turkish',
    'Etihad',
    'Kuwait Airways',
    'Oman Air',
    'Malaysia',
    'Singapore',
    'Thai',
    'Cathay Pacific',
    'AirAsia',
  ];

  for (let i = 0; i < airlineNames.length; i += 1) {
    const name = airlineNames[i];
    const slug = makeSlug(name, 'airline');
    await seedBySlug({
      label: 'Airline',
      Model: Airline,
      slug,
      buildDoc: async () => ({
        name,
        logo: { url: '', thumbUrl: '', storage: '', path: '', publicId: '' },
        sortOrder: i + 1,
        published: true,
      }),
    });
  }

  // 9. Banners
  console.log('\n--- Banners ---');
  const banners = [
    {
      slug: 'your-journey-our-priority',
      title: 'Your Journey, Our Priority',
      subtitle: '',
      ctaLabel: 'Explore Services',
      ctaHref: '/services',
      published: true,
      sortOrder: 1,
      posterPrefix: '939704823_',
      demoFile: 'banner-journey.jpg',
    },
    {
      slug: 'air-ticketing-service',
      title: 'Air Ticketing Service',
      subtitle: '',
      ctaLabel: 'Request Fare',
      ctaHref: '/services/air-ticketing',
      published: true,
      sortOrder: 2,
      posterPrefix: '934257274_',
      demoFile: 'banner-air-ticket.jpg',
    },
    {
      slug: 'victory-day-offer',
      title: 'Victory Day Offer',
      subtitle: 'Special offer on domestic and international air tickets.',
      ctaLabel: '',
      ctaHref: '',
      published: false,
      sortOrder: 3,
      posterPrefix: '961467781_',
      demoFile: 'banner-victory-day.jpg',
    },
  ];

  for (const b of banners) {
    await seedBySlug({
      label: 'Banner',
      Model: Banner,
      slug: b.slug,
      emptyImageField: 'image',
      imageResolver: () =>
        resolveAndUploadImage({
          posterPrefix: b.posterPrefix,
          demoFile: b.demoFile,
          folder: 'banners',
          label: `Banner ${b.title}`,
          rootFiles,
        }),
      buildDoc: async () => ({
        title: b.title,
        subtitle: b.subtitle,
        badge: '',
        ctaLabel: b.ctaLabel,
        ctaHref: b.ctaHref,
        image: await resolveAndUploadImage({
          posterPrefix: b.posterPrefix,
          demoFile: b.demoFile,
          folder: 'banners',
          label: `Banner ${b.title}`,
          rootFiles,
        }),
        startDate: null,
        endDate: null,
        sortOrder: b.sortOrder,
        published: b.published,
        featured: b.published,
      }),
    });
  }

  // 10. Sample Blogs (max 2, UNPUBLISHED drafts, titled "Sample")
  console.log('\n--- Sample Blog Drafts ---');
  const sampleBlogs = [
    { slug: 'sample-blog-1', title: 'Sample', demoFile: 'blog-sample-1.jpg' },
    { slug: 'sample-blog-2', title: 'Sample', demoFile: 'blog-sample-2.jpg' },
  ];
  for (const b of sampleBlogs) {
    await seedBySlug({
      label: 'Blog (Draft)',
      Model: Blog,
      slug: b.slug,
      emptyImageField: 'coverImage',
      imageResolver: () =>
        resolveAndUploadImage({
          demoFile: b.demoFile,
          folder: 'blogs',
          label: `Blog ${b.slug}`,
          rootFiles,
        }),
      buildDoc: async () => ({
        title: b.title,
        excerpt: '',
        contentHtml: '',
        category: '',
        author: '',
        readMinutes: 3,
        coverImage: await resolveAndUploadImage({
          demoFile: b.demoFile,
          folder: 'blogs',
          label: `Blog ${b.slug}`,
          rootFiles,
        }),
        publishedAt: null,
        published: false,
        featured: false,
      }),
    });
  }

  // 11. Sample Operators (max 2, UNPUBLISHED drafts, titled "Sample", NO ratings/reviews/stats)
  console.log('\n--- Sample Operator Drafts ---');
  const sampleOperators = [
    { slug: 'sample-operator-1', name: 'Sample', demoFile: 'operator-sample-1.png' },
    { slug: 'sample-operator-2', name: 'Sample', demoFile: 'operator-sample-2.png' },
  ];
  for (const op of sampleOperators) {
    await seedBySlug({
      label: 'Operator (Draft)',
      Model: Operator,
      slug: op.slug,
      emptyImageField: 'logo',
      imageResolver: () =>
        resolveAndUploadImage({
          demoFile: op.demoFile,
          folder: 'operators',
          label: `Operator ${op.slug}`,
          rootFiles,
        }),
      buildDoc: async () => ({
        name: op.name,
        location: '',
        specialty: '',
        bio: '',
        logo: await resolveAndUploadImage({
          demoFile: op.demoFile,
          folder: 'operators',
          label: `Operator ${op.slug}`,
          rootFiles,
        }),
        rating: 0,
        yearsActive: 0,
        toursCompleted: 0,
        responseTime: '',
        verified: false,
        published: false,
        featured: false,
      }),
    });
  }

  // Save one-time seeded marker so subsequent runs do nothing
  await SeedMeta.create({
    key: SEED_KEY,
    seededAt: new Date(),
    summary: {
      createdCount: report.created.length,
      updatedEmptyFieldsCount: report.updatedEmptyFields.length,
      skippedCount: report.skipped.length,
      missingPosterCount: report.missingPosterFiles.length,
    },
  });

  console.log('\n========================================');
  console.log('SEED SUMMARY');
  console.log('========================================');
  console.log(`Created (${report.created.length}):`);
  report.created.forEach((x) => console.log(`  + ${x}`));
  if (report.updatedEmptyFields.length > 0) {
    console.log(`\nFilled empty fields (${report.updatedEmptyFields.length}):`);
    report.updatedEmptyFields.forEach((x) => console.log(`  ~ ${x}`));
  }
  console.log(`\nSkipped (${report.skipped.length}):`);
  report.skipped.forEach((x) => console.log(`  = ${x}`));
  if (report.missingPosterFiles.length > 0) {
    console.log(`\nMissing poster files — fell back to demo images (${report.missingPosterFiles.length}):`);
    report.missingPosterFiles.forEach((x) => console.log(`  ! ${x}`));
  }
  console.log(`\nMarker saved: "${SEED_KEY}" (running again will do nothing).`);

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('[ERROR] Seed failed:', err?.message || err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
