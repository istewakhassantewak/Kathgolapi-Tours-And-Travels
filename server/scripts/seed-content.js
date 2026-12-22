/**
 * ============================================================================
 * KATHGOLAPI ONE-TIME CONTENT SEED (content-v2) — REVIEW FACTS BEFORE --apply
 * ============================================================================
 *
 * SAFETY:
 * - Default mode is --dry-run (prints what would change; writes NOTHING).
 * - To actually write to MongoDB and upload images, pass --apply:
 *     npm run seed:content:apply
 * - Never overwrites non-empty fields you edited in the Admin Panel.
 * - Never re-creates v1 items you deleted (checks SeedMeta "content-v1").
 * - Never uploads demo/placeholder images. If a poster image is missing from
 *   server/seed-assets/, the image field is left empty.
 *
 * FACTS WRITTEN INTO THE DATABASE (check every line before running --apply):
 * - Brand Name:       Kathgolapi Tours and Travels
 * - Phone Numbers:    01600412502, 01600412503
 * - WhatsApp Numbers: 8801600412502, 8801600412503
 * - Email:            kathgolapitravels@gmail.com
 * - Office Address:   JCX Business Tower, Plot-1136/A, 5th Floor, Japan Street,
 *                     Block-I, Bashundhara R/A, Vatara, Dhaka-1229
 * - Packages (no prices stored):
 *     • maldives-sri-lanka-5-days (5 days / 4 nights)
 *     • maldives-sri-lanka-7-days (7 days / 6 nights)
 *     • Inclusions for both: Air ticket, Hotel, Breakfast, Transport, Sightseeing
 * - FAQ Answers about inclusions, contact, and visa policy (no prices):
 *     • Services offered: air ticketing, tour packages, Hajj & Umrah, student visa
 *     • Umrah inclusions: air ticket, hotel in Makkah & Madinah, local transport,
 *       Umrah visa assistance, guided support
 *     • Maldives & Sri Lanka: 5D/4N and 7D/6N (air ticket, hotel, breakfast,
 *       transport, sightseeing) — "Please contact us for details."
 *     • Flights: domestic (Sylhet, Cox's Bazar, Chattogram) & international
 *       (London, Dubai, Riyadh)
 *     • Contact: 01600412502 / 01600412503, WhatsApp +8801600412502 /
 *       +8801600412503, kathgolapitravels@gmail.com, office address above
 *     • Visa approval: NOT guaranteed; depends on the embassy or authority
 * - Stats (exact 3 items only):
 *     • 4   — Main Services
 *     • 24/7 — Assistance
 *     • 2   — Phone Lines
 * - Left intentionally EMPTY (fill from Admin Panel):
 *     • Site Settings: officeHours, facebookUrl, instagramUrl, youtubeUrl, termsText
 *     • Services: requiredDocuments, Hajj features
 *     • Visa Processing: processingTime, requiredDocuments
 *     • Packages: exclusions, rating, reviewCount
 *     • Airlines: logo (all 18 airlines; seeded as UNPUBLISHED with scope so you can check and publish)
 *     • Banners: startDate, endDate ("Victory Day Offer" stays unpublished draft)
 *     • Operator: rating, yearsActive, toursCompleted, responseTime, verified
 * ============================================================================
 */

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
  Faq,
  MonthlyGuide,
  Operator,
  Package,
  PopularRoute,
  SeedMeta,
  Service,
  SiteSettings,
  Stat,
  Theme,
  VisaService,
} from '../models/index.js';
import { makeSlug } from '../utils/sanitize.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HAS_DRY_RUN = process.argv.includes('--dry-run');
const HAS_APPLY = process.argv.includes('--apply');
// Fail-safe: dry-run is the default, and --dry-run overrides --apply if both are passed.
const IS_DRY_RUN = HAS_DRY_RUN || !HAS_APPLY;

const V1_SEED_KEY = 'content-v1';
const SEED_KEY = 'content-v2';
const ASSETS_DIR = path.resolve(__dirname, '../seed-assets');
const CLIENT_LOGO_FALLBACK = path.resolve(__dirname, '../../client/public/logo-header.png');

const OFFICE_ADDRESS =
  'JCX Business Tower, Plot-1136/A, 5th Floor, Japan Street, Block-I, Bashundhara R/A, Vatara, Dhaka-1229';

const EMPTY_ASSET = { url: '', thumbUrl: '', storage: '', path: '', publicId: '' };

const report = {
  created: [],
  updatedEmptyFields: [],
  skipped: [],
  missingPosterFiles: [],
};

const uploadedCache = new Map();

function hasAsset(asset) {
  return Boolean(asset && typeof asset.url === 'string' && asset.url.trim().length > 0);
}

function isEmptyValue(val) {
  if (val === undefined || val === null) return true;
  if (typeof val === 'string') return val.trim().length === 0;
  if (Array.isArray(val)) return val.length === 0;
  return false;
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
  if (IS_DRY_RUN) {
    console.log(`  [DRY RUN] Would upload ${label} from ${path.basename(absPath)} -> ${folder}/`);
    return { ...EMPTY_ASSET, dryRunFile: path.basename(absPath) };
  }
  if (uploadedCache.has(absPath)) {
    return uploadedCache.get(absPath);
  }
  const buffer = await fs.readFile(absPath);
  const asset = await saveUploadedImage({ buffer }, folder);
  uploadedCache.set(absPath, asset);
  console.log(`  [UPLOAD] ${label} -> ${asset.url} (${asset.storage})`);
  return asset;
}

async function resolveAndUploadImage({ posterPrefix, folder, label, rootFiles }) {
  if (posterPrefix) {
    const posterPath = await findPosterFile(posterPrefix, rootFiles);
    if (posterPath) {
      return uploadFromFile(posterPath, folder, label);
    }
    report.missingPosterFiles.push(`${posterPrefix}*.jpg (for ${label} — leaving image empty)`);
    console.warn(
      `  [MISSING] Poster file matching "${posterPrefix}*" not found in server/seed-assets/ — leaving image empty (no demo fallback).`
    );
  }
  return { ...EMPTY_ASSET };
}

/**
 * Fill empty fields on an existing document (never overwriting user edits).
 * If the doc doesn't exist:
 *  - When skipCreateIfMissing is true (v1 already ran once), do NOT recreate it
 *    because the admin may have intentionally deleted it.
 *  - Otherwise create the new document.
 */
async function upsertEmptyOnly({
  label,
  Model,
  slug,
  buildDoc,
  fillValues,
  emptyImageField,
  imageResolver,
  skipCreateIfMissing = false,
}) {
  const normalizedSlug = String(slug).toLowerCase();
  const existing = await Model.findOne({ slug: normalizedSlug });

  if (existing) {
    const filledFields = [];

    if (fillValues) {
      for (const [field, value] of Object.entries(fillValues)) {
        if (isEmptyValue(value)) continue;
        if (isEmptyValue(existing[field])) {
          existing[field] = value;
          filledFields.push(field);
        }
      }
    }

    if (emptyImageField && imageResolver && !hasAsset(existing[emptyImageField])) {
      const asset = await imageResolver();
      if (asset?.url) {
        existing[emptyImageField] = asset;
        filledFields.push(emptyImageField);
      } else if (IS_DRY_RUN && asset?.dryRunFile) {
        filledFields.push(`${emptyImageField} (from ${asset.dryRunFile})`);
      }
    }

    if (filledFields.length > 0) {
      if (!IS_DRY_RUN) {
        await existing.save();
      }
      report.updatedEmptyFields.push(`${label}: ${normalizedSlug} (filled: ${filledFields.join(', ')})`);
    } else {
      report.skipped.push(`${label}: ${normalizedSlug} (already populated)`);
    }
    return;
  }

  if (skipCreateIfMissing) {
    report.skipped.push(`${label}: ${normalizedSlug} (not found — skipped so deleted items are not re-created)`);
    return;
  }

  const data = await buildDoc();
  if (!IS_DRY_RUN) {
    await Model.create({ ...data, slug: normalizedSlug });
  }
  report.created.push(`${label}: ${normalizedSlug}`);
}

async function seedSiteSettings() {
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
    contactAddress: OFFICE_ADDRESS,
    aboutText:
      'Kathgolapi Tours and Travels offers domestic and international air ticketing, student visa consultancy, tour packages, and Hajj and Umrah packages.',
  };

  let changed = false;
  const filled = [];
  for (const [field, value] of Object.entries(defaults)) {
    const current = String(doc[field] || '').trim();
    const isDefaultBrand = field === 'brandName' && current === 'Kathgolapi Tours and Travels';
    const isDefaultAddress = field === 'contactAddress' && current === DEFAULT_OFFICE_ADDRESS;
    if (!current || isDefaultAddress || (isNew && isDefaultBrand)) {
      if (doc[field] !== value) {
        doc[field] = value;
        changed = true;
        filled.push(field);
      }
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
        filled.push('logo');
      } else if (IS_DRY_RUN && logoAsset.dryRunFile) {
        changed = true;
        filled.push(`logo (from ${logoAsset.dryRunFile})`);
      }
    } catch {
      console.warn('  [MISSING] client/public/logo-header.png not found for logo fallback.');
    }
  }

  if (isNew) {
    if (!IS_DRY_RUN) await doc.save();
    report.created.push('SiteSettings: main');
  } else if (changed) {
    if (!IS_DRY_RUN) await doc.save();
    report.updatedEmptyFields.push(`SiteSettings: main (filled: ${filled.join(', ')})`);
  } else {
    report.skipped.push('SiteSettings: main (already populated)');
  }
}

async function main() {
  if (!env.mongodbUri) {
    console.error('[ERROR] MONGODB_URI is not set in server/.env');
    process.exit(1);
  }

  console.log(
    IS_DRY_RUN
      ? '\n[DRY RUN] Preview mode active — NO database changes or image uploads will be made.\n'
      : '\n[APPLY] Live write mode active — applying changes to MongoDB and image storage.\n'
  );

  await mongoose.connect(env.mongodbUri);
  console.log(`[INFO] Connected to MongoDB. Storage mode: ${env.imageStorage}`);

  const existingV2 = await SeedMeta.findOne({ key: SEED_KEY }).lean();
  if (existingV2) {
    console.log(
      `[INFO] Content seed "${SEED_KEY}" already ran on ${new Date(existingV2.seededAt).toISOString()}. Doing nothing.`
    );
    await mongoose.disconnect();
    return;
  }

  const v1AlreadyRan = Boolean(await SeedMeta.findOne({ key: V1_SEED_KEY }).lean());
  if (v1AlreadyRan) {
    console.log(
      `[INFO] Previous seed "${V1_SEED_KEY}" detected. Existing v1 items will NOT be re-created if deleted; only empty fields will be filled.`
    );
  }

  const rootFiles = await listAssetsDir();

  // 1. Site Settings (fill empty/default fields only — never fills termsText, officeHours, social URLs)
  console.log('\n--- Site Settings ---');
  await seedSiteSettings(rootFiles);

  // 2. Services (published — Student Visa lives under Visa Processing)
  console.log('\n--- Services ---');
  const services = [
    {
      slug: 'air-ticketing',
      title: 'Air Ticketing',
      type: 'air-ticket',
      summary:
        'Domestic and international air ticketing with easy and flexible booking, reliable support, and 24/7 assistance.',
      contentHtml:
        '<p>Kathgolapi Tours and Travels assists travelers with domestic and international flight bookings from Dhaka and beyond. Whether you are planning a family visit, business trip, study journey, or holiday, our desk helps you explore available options across popular routes and partner airlines.</p>' +
        '<h3>What You Can Expect</h3>' +
        '<ul><li>Available flight options shared clearly before confirmation</li><li>Easy and flexible booking process for one-way and round-trip travel</li><li>Reliable booking support for schedule inquiries and passenger details</li><li>24/7 assistance via phone or WhatsApp for urgent travel requests</li></ul>' +
        '<p>Share your travel route, preferred dates, and passenger count using the enquiry form on this page to ask for details.</p>',
      features: ['Domestic and international flights', 'Easy and flexible booking', 'Reliable support', '24/7 assistance'],
      sortOrder: 1,
      posterPrefix: '933412912_',
      demoFile: 'service-air-ticketing.jpg',
    },
    {
      slug: 'tour-packages',
      title: 'Tour Packages',
      type: 'other',
      summary:
        'Domestic and international tour packages arranged with air ticket, hotel, local transport, and sightseeing.',
      contentHtml:
        '<p>Our tour packages are designed to bring essential travel arrangements together in one smooth plan. From relaxing island getaways to scenic trips across Bangladesh, we coordinate the core elements so you can focus on enjoying your journey.</p>' +
        '<h3>Typical Package Elements</h3>' +
        '<ul><li>Air ticket arrangements matching your travel schedule</li><li>Hotel accommodation suited to your package plan</li><li>Local transport for airport transfers and planned movement</li><li>Guided or scheduled sightseeing highlights</li></ul>' +
        '<p>Browse our published tour packages or send a custom enquiry with your destination, travel month, and group size.</p>',
      features: ['Air ticket', 'Hotel', 'Local transport', 'Sightseeing'],
      sortOrder: 2,
      posterPrefix: '932451867_',
      demoFile: 'service-tour-packages.jpg',
    },
    {
      slug: 'umrah',
      title: 'Umrah Package',
      type: 'umrah',
      summary:
        'Umrah package arrangements including air ticket, hotel in Makkah and Madinah, local transport, Umrah visa assistance, and guided support.',
      contentHtml:
        '<p>Perform Umrah with calm preparation and coordinated travel arrangements. Kathgolapi Tours and Travels assists individuals, couples, and families with essential Umrah planning from Dhaka to Makkah and Madinah.</p>' +
        '<h3>Included Arrangements</h3>' +
        '<ul><li>Air ticket coordination</li><li>Hotel accommodation in Makkah and Madinah</li><li>Local ground transport</li><li>Umrah visa processing assistance (approval depends on the relevant authority)</li><li>Guided support throughout your journey</li></ul>' +
        '<p>Contact our desk with your preferred travel month, number of pilgrims, and room-sharing preference to receive a tailored Umrah plan.</p>',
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
      summary:
        'A blessed journey — thoughtful planning and enquiry support for Hajj pilgrims from Bangladesh.',
      contentHtml:
        '<p>Hajj is a deeply meaningful spiritual journey that requires early planning and dependable coordination. Our team welcomes enquiries from intending pilgrims and families looking for guidance and structured travel arrangements.</p>' +
        '<p>Reach out with your expected travel timeframe and number of pilgrims so our desk can discuss upcoming availability and next steps.</p>',
      features: [],
      sortOrder: 4,
      demoFile: 'service-hajj.jpg',
    },
  ];

  for (const item of services) {
    const imgResolver = () =>
      resolveAndUploadImage({
        posterPrefix: item.posterPrefix,
        demoFile: item.demoFile,
        folder: 'services',
        label: `Service ${item.title}`,
        rootFiles,
      });

    await upsertEmptyOnly({
      label: 'Service',
      Model: Service,
      slug: item.slug,
      skipCreateIfMissing: v1AlreadyRan,
      fillValues: {
        summary: item.summary,
        contentHtml: item.contentHtml,
        features: item.features,
      },
      emptyImageField: 'coverImage',
      imageResolver: imgResolver,
      buildDoc: async () => ({
        title: item.title,
        type: item.type,
        summary: item.summary,
        contentHtml: item.contentHtml,
        features: item.features,
        requiredDocuments: [],
        coverImage: await imgResolver(),
        sortOrder: item.sortOrder,
        published: true,
        featured: true,
      }),
    });
  }

  // 3. Visa Processing (1 published item: Student Visa Consultancy)
  console.log('\n--- Visa Processing ---');
  const studentVisaImg = () =>
    resolveAndUploadImage({
      demoFile: 'visa-student.jpg',
      folder: 'visa',
      label: 'Visa Student Consultancy',
      rootFiles,
    });
  await upsertEmptyOnly({
    label: 'VisaService',
    Model: VisaService,
    slug: 'student-visa-consultancy',
    skipCreateIfMissing: v1AlreadyRan,
    fillValues: {
      summary:
        'Study abroad support and student visa consultancy from Kathgolapi Tours and Travels.',
      notes:
        'Visa approval depends on the embassy or authority and is not guaranteed. Contact our office for consultation tailored to your study plans.',
    },
    emptyImageField: 'image',
    imageResolver: studentVisaImg,
    buildDoc: async () => ({
      country: 'Any',
      visaType: 'student',
      summary:
        'Study abroad support and student visa consultancy from Kathgolapi Tours and Travels.',
      requiredDocuments: [],
      processingTime: '',
      notes:
        'Visa approval depends on the embassy or authority and is not guaranteed. Contact our office for consultation tailored to your study plans.',
      image: await studentVisaImg(),
      sortOrder: 1,
      published: true,
      featured: true,
    }),
  });

  // 4. Destinations (published)
  console.log('\n--- Destinations ---');
  const destinations = [
    {
      slug: 'maldives',
      name: 'Maldives',
      country: 'Maldives',
      scope: 'international',
      demoFile: 'dest-maldives.jpg',
      tagline: 'Clear lagoons, white-sand islands, and peaceful seaside escapes.',
      description:
        'The Maldives is known for its calm turquoise waters, coral islands, and relaxing beach atmosphere. It is a favorite getaway for couples, families, and travelers looking to unwind by the ocean and enjoy island sightseeing.',
      bestMonths: ['November', 'December', 'January', 'February', 'March', 'April'],
      highlights: [
        'Crystal-clear lagoon views and island beaches',
        'Boat rides and coastal sightseeing',
        'Calm resorts and relaxed island atmosphere',
      ],
    },
    {
      slug: 'sri-lanka',
      name: 'Sri Lanka',
      country: 'Sri Lanka',
      scope: 'international',
      demoFile: 'dest-sri-lanka.jpg',
      tagline: 'Scenic coastlines, green hills, rich heritage, and warm hospitality.',
      description:
        'Sri Lanka offers an inviting mix of vibrant cities, peaceful beaches, lush hill country, and cultural heritage sites within compact travel distances. It pairs seamlessly with a Maldives island holiday.',
      bestMonths: ['December', 'January', 'February', 'March', 'April'],
      highlights: [
        'Coastal drives and seaside towns',
        'Green tea hills and cool mountain scenery',
        'Historic landmarks and cultural city tours',
      ],
    },
    {
      slug: 'dubai',
      name: 'Dubai',
      country: 'United Arab Emirates',
      scope: 'international',
      demoFile: 'dest-dubai.jpg',
      tagline: 'Modern cityscapes, shopping districts, and Arabian desert experiences.',
      description:
        'Dubai connects South Asia with the world through its busy aviation hub while welcoming visitors with iconic modern architecture, waterfront dining, family attractions, and desert excursions.',
      bestMonths: ['November', 'December', 'January', 'February', 'March'],
      highlights: [
        'Modern skyline and waterfront boulevards',
        'Global dining and shopping districts',
        'Desert landscapes and evening tours',
      ],
    },
    {
      slug: 'london',
      name: 'London',
      country: 'United Kingdom',
      scope: 'international',
      demoFile: 'dest-london.jpg',
      tagline: 'Historic landmarks, riverside walks, museums, and vibrant neighborhoods.',
      description:
        'London is one of the most popular international routes from Dhaka, visited for family reunions, higher education, business travel, and classic British sightseeing along the River Thames.',
      bestMonths: ['May', 'June', 'July', 'August', 'September'],
      highlights: [
        'River Thames bridges and historic landmarks',
        'Public parks, museums, and cultural districts',
        'Well-connected city transport across neighborhoods',
      ],
    },
    {
      slug: 'riyadh',
      name: 'Riyadh',
      country: 'Saudi Arabia',
      scope: 'international',
      demoFile: 'dest-riyadh.jpg',
      tagline: 'A major hub connecting Dhaka with Saudi Arabia for travel and pilgrimage.',
      description:
        'Riyadh is the capital of Saudi Arabia and a key gateway on flights from Bangladesh. Visitors travel through Riyadh for family visits, business schedules, and onward journeys across the Kingdom.',
      bestMonths: ['November', 'December', 'January', 'February', 'March'],
      highlights: [
        'Modern capital skyline and city boulevards',
        'Traditional markets and cultural heritage areas',
        'Frequent air connections with Dhaka',
      ],
    },
    {
      slug: 'sylhet',
      name: 'Sylhet',
      country: 'Bangladesh',
      scope: 'domestic',
      demoFile: 'dest-sylhet.jpg',
      tagline: 'Rolling tea gardens, misty hills, rivers, and peaceful green valleys.',
      description:
        'Sylhet is one of Bangladesh’s most scenic regions, celebrated for lush tea estates, clear streams, wetlands, and cool hill breezes. It is well suited for short weekend escapes and family trips.',
      bestMonths: ['October', 'November', 'December', 'January', 'February', 'March'],
      highlights: [
        'Expansive green tea gardens and rolling hills',
        'Scenic rivers, streams, and nature spots',
        'Easy domestic air connection from Dhaka',
      ],
    },
    {
      slug: 'coxs-bazar',
      name: "Cox's Bazar",
      country: 'Bangladesh',
      scope: 'domestic',
      demoFile: 'dest-coxs-bazar.jpg',
      tagline: 'Long sandy shoreline, sea breezes, and relaxing coastal sunsets.',
      description:
        "Cox's Bazar is Bangladesh's signature seaside destination, featuring a sweeping natural sea beach, coastal drives, fresh seafood, and scenic viewpoints ideal for family and group trips.",
      bestMonths: ['November', 'December', 'January', 'February', 'March'],
      highlights: [
        'Expansive natural sea beach and sunset views',
        'Scenic coastal road flanked by hills and sea',
        'Convenient direct flights from Dhaka',
      ],
    },
    {
      slug: 'chattogram',
      name: 'Chattogram',
      country: 'Bangladesh',
      scope: 'domestic',
      demoFile: 'dest-chattogram.jpg',
      tagline: 'Port city charm surrounded by green hills, lakes, and the Bay of Bengal.',
      description:
        'Chattogram blends bustling commercial energy with coastal views, hilltop greenery, and gateway access to the scenic hill tracts and southern shoreline of Bangladesh.',
      bestMonths: ['November', 'December', 'January', 'February', 'March'],
      highlights: [
        'Coastal viewpoints and bay breezes',
        'Green hills and peaceful lakeside spots',
        'Frequent daily domestic flights from Dhaka',
      ],
    },
  ];

  for (const item of destinations) {
    const imgResolver = () =>
      resolveAndUploadImage({
        demoFile: item.demoFile,
        folder: 'destinations',
        label: `Destination ${item.name}`,
        rootFiles,
      });

    await upsertEmptyOnly({
      label: 'Destination',
      Model: Destination,
      slug: item.slug,
      skipCreateIfMissing: v1AlreadyRan,
      fillValues: {
        tagline: item.tagline,
        description: item.description,
        bestMonths: item.bestMonths,
        highlights: item.highlights,
      },
      emptyImageField: 'image',
      imageResolver: imgResolver,
      buildDoc: async () => ({
        name: item.name,
        country: item.country,
        scope: item.scope,
        tagline: item.tagline,
        description: item.description,
        image: await imgResolver(),
        bestMonths: item.bestMonths,
        highlights: item.highlights,
        published: true,
        featured: true,
      }),
    });
  }

  // 5. Packages (published, international, Maldives & Sri Lanka)
  console.log('\n--- Packages ---');
  const pkgCover = () =>
    resolveAndUploadImage({
      posterPrefix: '935414033_',
      demoFile: 'pkg-maldives-srilanka.jpg',
      folder: 'packages',
      label: 'Package Maldives and Sri Lanka',
      rootFiles,
    });
  const pkgGallery = async () => [];

  const packages = [
    {
      slug: 'maldives-sri-lanka-5-days',
      title: 'Maldives & Sri Lanka — 5 Days / 4 Nights',
      days: 5,
      nights: 4,
      summary:
        'A 5-day, 4-night dual-country holiday combining the Maldives and Sri Lanka, with air ticket, hotel, breakfast, transport, and sightseeing included.',
      overviewHtml:
        '<p>Experience two distinct South Asian favorites in one coordinated 5-day, 4-night trip from Dhaka. Enjoy relaxing island moments in the Maldives alongside vibrant city and coastal sightseeing in Sri Lanka.</p>' +
        '<p>This package includes air ticket, hotel accommodation, daily breakfast, local transport, and planned sightseeing. Exact travel schedule and room details are shared upon enquiry based on your preferred departure dates.</p>',
      itinerary: [
        {
          day: 1,
          title: 'Departure from Dhaka & Arrival in Maldives',
          description:
            'Depart from Dhaka and arrive in the Maldives. Complete arrival formalities, transfer to your hotel, check in, and relax after your journey.',
        },
        {
          day: 2,
          title: 'Maldives Island Sightseeing & Leisure',
          description:
            'Enjoy breakfast followed by sightseeing around the island and lagoon views. Spend the afternoon at leisure enjoying the coastal scenery.',
        },
        {
          day: 3,
          title: 'Transfer to Sri Lanka & City Arrival',
          description:
            'After breakfast, transfer to the airport for your onward journey to Sri Lanka. On arrival, transfer to your hotel and unwind.',
        },
        {
          day: 4,
          title: 'Sri Lanka Sightseeing & Local Exploration',
          description:
            'Start the day with breakfast before heading out for scheduled sightseeing covering local landmarks, coastal views, and city highlights.',
        },
        {
          day: 5,
          title: 'Breakfast & Return to Dhaka',
          description:
            'Enjoy breakfast, check out from the hotel, and transfer to the airport for your return journey to Dhaka.',
        },
      ],
    },
    {
      slug: 'maldives-sri-lanka-7-days',
      title: 'Maldives & Sri Lanka — 7 Days / 6 Nights',
      days: 7,
      nights: 6,
      summary:
        'A relaxed 7-day, 6-night dual-country holiday across the Maldives and Sri Lanka, with air ticket, hotel, breakfast, transport, and sightseeing included.',
      overviewHtml:
        '<p>Take extra time to soak in both island tranquility and cultural discovery on this 7-day, 6-night journey across the Maldives and Sri Lanka.</p>' +
        '<p>The package includes air ticket, hotel accommodation, daily breakfast, local transport, and scheduled sightseeing. Send an enquiry with your preferred travel month and traveler count to confirm availability.</p>',
      itinerary: [
        {
          day: 1,
          title: 'Departure from Dhaka & Arrival in Maldives',
          description:
            'Depart from Dhaka for the Maldives. On arrival, transfer to your hotel, check in, and enjoy a restful evening by the sea.',
        },
        {
          day: 2,
          title: 'Maldives Sightseeing',
          description:
            'After breakfast, enjoy scheduled sightseeing around the island surroundings and turquoise coastline with time to take photos and unwind.',
        },
        {
          day: 3,
          title: 'Maldives Leisure Day',
          description:
            'Wake up to breakfast and spend a relaxed full day enjoying the calm beach atmosphere and island surroundings at your own pace.',
        },
        {
          day: 4,
          title: 'Transfer to Sri Lanka',
          description:
            'After breakfast, check out and head to the airport for your journey to Sri Lanka. Transfer to your hotel upon arrival and rest.',
        },
        {
          day: 5,
          title: 'Sri Lanka Cultural & Coastal Sightseeing',
          description:
            'Enjoy breakfast followed by a full day of guided sightseeing highlighting Sri Lanka’s heritage, scenic viewpoints, and coastal charm.',
        },
        {
          day: 6,
          title: 'Sri Lanka Scenic Exploration & Free Time',
          description:
            'After breakfast, continue exploring local highlights and scenic spots with time in the afternoon for shopping or relaxing before your return.',
        },
        {
          day: 7,
          title: 'Breakfast & Return to Dhaka',
          description:
            'Have breakfast, complete check-out, and transfer to the airport for your return journey to Dhaka.',
        },
      ],
    },
  ];

  for (const p of packages) {
    await upsertEmptyOnly({
      label: 'Package',
      Model: Package,
      slug: p.slug,
      skipCreateIfMissing: v1AlreadyRan,
      fillValues: {
        summary: p.summary,
        overviewHtml: p.overviewHtml,
        itinerary: p.itinerary,
      },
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
        rating: 0,
        reviewCount: 0,
        coverImage: await pkgCover(),
        gallery: await pkgGallery(),
        summary: p.summary,
        overviewHtml: p.overviewHtml,
        itinerary: p.itinerary,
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
    {
      slug: 'beach',
      name: 'Beach',
      iconName: 'Waves',
      demoFile: 'theme-beach.jpg',
      sortOrder: 1,
      description: 'Calm shorelines, island breezes, and relaxing seaside holidays in Bangladesh and abroad.',
    },
    {
      slug: 'religious',
      name: 'Religious',
      iconName: 'Landmark',
      demoFile: 'theme-religious.jpg',
      sortOrder: 2,
      description: 'Thoughtfully planned Hajj and Umrah journeys with guided support and coordinated arrangements.',
    },
    {
      slug: 'family',
      name: 'Family',
      iconName: 'Compass',
      demoFile: 'theme-family.jpg',
      sortOrder: 3,
      description: 'Comfortable itineraries designed with balanced pacing and convenient transfers for all ages.',
    },
    {
      slug: 'honeymoon',
      name: 'Honeymoon',
      iconName: 'Sun',
      demoFile: 'theme-honeymoon.jpg',
      sortOrder: 4,
      description: 'Scenic coastal escapes and peaceful multi-day getaways tailored for couples.',
    },
    {
      slug: 'adventure',
      name: 'Adventure',
      iconName: 'Mountain',
      demoFile: 'theme-adventure.jpg',
      sortOrder: 5,
      description: 'Hills, nature trails, and memorable outdoor journeys across scenic destinations.',
    },
  ];

  for (const t of themes) {
    const imgResolver = () =>
      resolveAndUploadImage({
        demoFile: t.demoFile,
        folder: 'themes',
        label: `Theme ${t.name}`,
        rootFiles,
      });
    await upsertEmptyOnly({
      label: 'Theme',
      Model: Theme,
      slug: t.slug,
      skipCreateIfMissing: v1AlreadyRan,
      fillValues: {
        description: t.description,
      },
      emptyImageField: 'image',
      imageResolver: imgResolver,
      buildDoc: async () => ({
        name: t.name,
        description: t.description,
        iconName: t.iconName,
        image: await imgResolver(),
        sortOrder: t.sortOrder,
        published: true,
        featured: true,
      }),
    });
  }

  // 7. Popular Routes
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
    await upsertEmptyOnly({
      label: 'PopularRoute',
      Model: PopularRoute,
      slug,
      skipCreateIfMissing: v1AlreadyRan,
      buildDoc: async () => ({
        from: r.from,
        to: r.to,
        scope: r.scope,
        sortOrder: r.sortOrder,
        published: true,
      }),
    });
  }

  // 8. Airlines (names + scope only, NO logos, UNPUBLISHED so admin checks & publishes)
  console.log('\n--- Airlines ---');
  const airlinesToSeed = [
    { name: 'Biman Bangladesh', scope: 'both' },
    { name: 'US-Bangla', scope: 'both' },
    { name: 'NOVOAIR', scope: 'domestic', isNewInV2: true },
    { name: 'Air Astra', scope: 'domestic', isNewInV2: true },
    { name: 'Emirates', scope: 'international' },
    { name: 'Qatar Airways', scope: 'international' },
    { name: 'flydubai', scope: 'international' },
    { name: 'Air Arabia', scope: 'international' },
    { name: 'Saudia', scope: 'international' },
    { name: 'Turkish', scope: 'international' },
    { name: 'Etihad', scope: 'international' },
    { name: 'Kuwait Airways', scope: 'international' },
    { name: 'Oman Air', scope: 'international' },
    { name: 'Malaysia', scope: 'international' },
    { name: 'Singapore', scope: 'international' },
    { name: 'Thai', scope: 'international' },
    { name: 'Cathay Pacific', scope: 'international' },
    { name: 'AirAsia', scope: 'international' },
  ];

  for (let i = 0; i < airlinesToSeed.length; i += 1) {
    const entry = airlinesToSeed[i];
    const slug = makeSlug(entry.name, 'airline');
    await upsertEmptyOnly({
      label: 'Airline',
      Model: Airline,
      slug,
      skipCreateIfMissing: entry.isNewInV2 ? false : v1AlreadyRan,
      buildDoc: async () => ({
        name: entry.name,
        scope: entry.scope,
        logo: { url: '', thumbUrl: '', storage: '', path: '', publicId: '' },
        sortOrder: i + 1,
        published: false,
      }),
    });
  }

  // 9. Banners
  console.log('\n--- Banners ---');
  const banners = [
    {
      slug: 'your-journey-our-priority',
      title: 'Your Journey, Our Priority',
      subtitle: 'Air tickets, student visa consultancy, tour packages, Hajj and Umrah packages.',
      badge: 'Kathgolapi Travels',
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
      subtitle: 'Domestic and international flights with reliable support and 24/7 assistance.',
      badge: 'Air Ticketing',
      ctaLabel: 'Send enquiry',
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
      badge: 'Draft Offer',
      ctaLabel: 'Enquire Now',
      ctaHref: '/services/air-ticketing',
      published: false,
      sortOrder: 3,
      posterPrefix: '961467781_',
      demoFile: 'banner-victory-day.jpg',
    },
  ];

  for (const b of banners) {
    const imgResolver = () =>
      resolveAndUploadImage({
        posterPrefix: b.posterPrefix,
        demoFile: b.demoFile,
        folder: 'banners',
        label: `Banner ${b.title}`,
        rootFiles,
      });

    await upsertEmptyOnly({
      label: 'Banner',
      Model: Banner,
      slug: b.slug,
      skipCreateIfMissing: v1AlreadyRan,
      fillValues: {
        subtitle: b.subtitle,
        badge: b.badge,
        ctaLabel: b.ctaLabel,
        ctaHref: b.ctaHref,
      },
      emptyImageField: 'image',
      imageResolver: imgResolver,
      buildDoc: async () => ({
        title: b.title,
        subtitle: b.subtitle,
        badge: b.badge,
        ctaLabel: b.ctaLabel,
        ctaHref: b.ctaHref,
        image: await imgResolver(),
        startDate: null,
        endDate: null,
        sortOrder: b.sortOrder,
        published: b.published,
        featured: b.published,
      }),
    });
  }

  // 10. FAQs (8, published)
  console.log('\n--- FAQs ---');
  const faqs = [
    {
      slug: 'what-services-does-kathgolapi-offer',
      question: 'What services does Kathgolapi Tours and Travels offer?',
      answer:
        'We offer domestic and international air ticketing, tour packages, Hajj and Umrah packages, and student visa consultancy.',
      sortOrder: 1,
    },
    {
      slug: 'how-to-book-or-request-a-quote',
      question: 'How can I book a package or send an enquiry?',
      answer:
        'Open any package, service, or visa page and submit the enquiry form with your phone number and preferred travel dates, or call/WhatsApp our Dhaka desk directly.',
      sortOrder: 2,
    },
    {
      slug: 'where-is-your-office-located',
      question: 'Where is your office located?',
      answer: `Our office is located at ${OFFICE_ADDRESS}.`,
      sortOrder: 3,
    },
    {
      slug: 'what-are-your-contact-numbers',
      question: 'What are your contact and WhatsApp numbers?',
      answer:
        'You can reach us on 01600412502 or 01600412503 by phone or WhatsApp (+8801600412502 / +8801600412503), or email us at kathgolapitravels@gmail.com.',
      sortOrder: 4,
    },
    {
      slug: 'what-does-the-umrah-package-include',
      question: 'What does the Umrah package include?',
      answer:
        'Our Umrah package arrangements cover air ticket, hotel in Makkah and Madinah, local transport, Umrah visa assistance, and guided support.',
      sortOrder: 5,
    },
    {
      slug: 'maldives-and-sri-lanka-package-inclusions-and-cost',
      question: 'What do the Maldives and Sri Lanka packages include?',
      answer:
        'We offer two options: 5 days / 4 nights and 7 days / 6 nights. Both include air ticket, hotel, breakfast, transport, and sightseeing. Please contact us for details.',
      sortOrder: 6,
    },
    {
      slug: 'do-you-book-domestic-and-international-tickets',
      question: 'Do you book both domestic and international air tickets?',
      answer:
        'Yes. We assist with both domestic routes (such as Dhaka to Sylhet, Cox\'s Bazar, and Chattogram) and international routes (such as Dhaka to London, Dubai, and Riyadh) across major airlines.',
      sortOrder: 7,
    },
    {
      slug: 'is-visa-approval-guaranteed',
      question: 'Is visa approval guaranteed?',
      answer:
        'No. Visa approval depends entirely on the embassy or relevant authority and is not guaranteed. We provide guidance and consultancy support to help you prepare.',
      sortOrder: 8,
    },
  ];

  for (const faq of faqs) {
    await upsertEmptyOnly({
      label: 'FAQ',
      Model: Faq,
      slug: faq.slug,
      buildDoc: async () => ({
        question: faq.question,
        answer: faq.answer,
        sortOrder: faq.sortOrder,
        published: true,
      }),
    });
  }

  // 11. Blogs (3, published, author "Kathgolapi" — general advice only, no fees or visa rules)
  console.log('\n--- Blogs ---');
  const blogs = [
    {
      slug: 'umrah-preparation-with-parents',
      title: 'Preparing for Umrah with Parents: A Practical Guide',
      category: 'Hajj & Umrah',
      author: 'Kathgolapi',
      readMinutes: 4,
      demoFile: 'service-umrah.jpg',
      excerpt:
        'Simple ways to plan a calmer, more comfortable Umrah journey when traveling with elderly parents.',
      contentHtml:
        '<p>Traveling for Umrah with parents is a deeply rewarding experience. With thoughtful pacing and light packing, you can help them stay comfortable and focused on worship throughout the trip.</p>' +
        '<h3>Plan a Comfortable Pace</h3>' +
        '<p>Allow extra rest time between travel days and prayers. Avoid rushing right after arrival, and schedule meals and local transport calmly so everyone has time to recharge.</p>' +
        '<h3>Pack Light and Practical</h3>' +
        '<ul><li>Comfortable, well-broken-in footwear suitable for walking</li><li>Light breathable clothing along with a soft layer for cooler indoor spaces</li><li>Personal daily essentials and clearly labeled prescription medicines in hand luggage</li><li>A small reusable water bottle and compact crossbody bag for essentials</li></ul>' +
        '<h3>Keep Group Coordination Simple</h3>' +
        '<p>Share hotel details and meeting points with family members, stay hydrated, and use guided group support whenever moving between Makkah and Madinah.</p>',
    },
    {
      slug: 'maldives-sri-lanka-trip-guide',
      title: 'Maldives and Sri Lanka Trip Guide for Bangladeshi Travelers',
      category: 'Destination Guides',
      author: 'Kathgolapi',
      readMinutes: 4,
      demoFile: 'pkg-maldives-srilanka.jpg',
      excerpt:
        'How to enjoy both island relaxation in the Maldives and scenic exploration in Sri Lanka on a single trip.',
      contentHtml:
        '<p>Combining the Maldives and Sri Lanka lets you enjoy two very different travel moods in one holiday: peaceful ocean views on coral islands and vibrant coastal and cultural sightseeing.</p>' +
        '<h3>Choosing 5 Days vs 7 Days</h3>' +
        '<p>A 5-day, 4-night plan works well when you want a crisp highlights trip with shorter leave from work. A 7-day, 6-night plan adds extra breathing room for leisure hours and unhurried sightseeing in both countries.</p>' +
        '<h3>Packing for Two Destinations</h3>' +
        '<ul><li>Light tropical clothing, sunglasses, and sun protection for beach hours</li><li>Comfortable walking shoes for city and heritage sightseeing</li><li>A modest, versatile layer for visiting cultural sites and air-conditioned spaces</li><li>Universal travel adapter and basic personal essentials</li></ul>' +
        '<h3>Smooth Transfers</h3>' +
        '<p>Keep travel documents neatly organized in one pouch and leave comfortable margins between airport check-ins and hotel transfers.</p>',
    },
    {
      slug: 'air-ticket-booking-tips',
      title: 'Air Ticket Booking Tips for Domestic and International Flights',
      category: 'Travel Tips',
      author: 'Kathgolapi',
      readMinutes: 3,
      demoFile: 'service-air-ticketing.jpg',
      excerpt:
        'Practical habits to check before confirming domestic or international flight bookings from Dhaka.',
      contentHtml:
        '<p>Whether you are flying within Bangladesh to Sylhet, Cox\'s Bazar, or Chattogram, or heading abroad to London, Dubai, or Riyadh, a few careful checks make booking much smoother.</p>' +
        '<h3>Double-Check Passenger Details</h3>' +
        '<p>Always make sure the passenger name on your booking request matches the exact spelling on the passport or national ID being used for travel.</p>' +
        '<h3>Compare Dates and Timings</h3>' +
        '<ul><li>Share flexible travel dates when possible so you can review more flight options</li><li>Check total travel duration and layover comfort on international routes</li><li>Confirm baggage allowance preferences before finalizing your ticket</li><li>Keep your phone number active for any airline schedule updates</li></ul>' +
        '<h3>Ask Early During Peak Seasons</h3>' +
        '<p>Holiday weeks and school breaks fill up faster. Reaching out early gives your travel desk more options to compare for your preferred route and airline.</p>',
    },
  ];

  const now = new Date();
  for (let i = 0; i < blogs.length; i += 1) {
    const b = blogs[i];
    const imgResolver = () =>
      resolveAndUploadImage({
        demoFile: b.demoFile,
        folder: 'blogs',
        label: `Blog ${b.title}`,
        rootFiles,
      });

    await upsertEmptyOnly({
      label: 'Blog',
      Model: Blog,
      slug: b.slug,
      emptyImageField: 'coverImage',
      imageResolver: imgResolver,
      buildDoc: async () => ({
        title: b.title,
        excerpt: b.excerpt,
        contentHtml: b.contentHtml,
        category: b.category,
        author: b.author,
        readMinutes: b.readMinutes,
        coverImage: await imgResolver(),
        publishedAt: new Date(now.getTime() - i * 86_400_000),
        published: true,
        featured: i < 2,
      }),
    });
  }

  // 12. Monthly Guides (12, published — using only seeded destinations)
  console.log('\n--- Monthly Guides ---');
  const monthlyGuides = [
    {
      month: 'January',
      summary: 'Cool, dry winter weather makes January pleasant across Bangladesh and sunny South Asian coasts.',
      tips: 'Pack a light jacket for early mornings in Sylhet and comfortable warm-weather layers for beach days.',
      recommendedDestinationSlugs: ['coxs-bazar', 'sylhet', 'maldives', 'sri-lanka'],
    },
    {
      month: 'February',
      summary: 'Comfortable temperatures continue across both domestic escapes and warm-weather international hubs.',
      tips: 'Ideal timing for pairing coastal sightseeing with calm outdoor walks in Dubai or Riyadh.',
      recommendedDestinationSlugs: ['maldives', 'sri-lanka', 'dubai', 'riyadh'],
    },
    {
      month: 'March',
      summary: 'Transitional spring weather offers clear days for beach trips and pleasant evenings inland.',
      tips: 'Start sightseeing earlier in the afternoon and carry sun protection for seaside drives.',
      recommendedDestinationSlugs: ['coxs-bazar', 'chattogram', 'maldives', 'sri-lanka'],
    },
    {
      month: 'April',
      summary: 'Warm days settle in locally while island destinations continue to attract beach travelers.',
      tips: 'Stay hydrated, schedule midday breaks indoors, and look for lighter breathable clothing.',
      recommendedDestinationSlugs: ['maldives', 'sri-lanka', 'sylhet'],
    },
    {
      month: 'May',
      summary: 'Early summer brings lush greenery and mild late-spring days in Europe.',
      tips: 'A comfortable window to visit London with longer daylight hours for city sightseeing.',
      recommendedDestinationSlugs: ['london', 'sylhet'],
    },
    {
      month: 'June',
      summary: 'Monsoon greenery returns across Bangladesh while London enters peak summer weather.',
      tips: 'Pack a compact umbrella for local trips and comfortable walking shoes for longer city days abroad.',
      recommendedDestinationSlugs: ['london', 'sylhet', 'chattogram'],
    },
    {
      month: 'July',
      summary: 'Lush rain-washed hills mark domestic travel while summer draws visitors to London.',
      tips: 'Keep travel plans flexible around local rainfall and plan indoor cultural stops on busier afternoons.',
      recommendedDestinationSlugs: ['london', 'sylhet'],
    },
    {
      month: 'August',
      summary: 'Warm summer days continue abroad alongside green landscapes across northeastern Bangladesh.',
      tips: 'Light layers and quick-dry essentials help make monsoon-season trips comfortable.',
      recommendedDestinationSlugs: ['london', 'sylhet', 'chattogram'],
    },
    {
      month: 'September',
      summary: 'Early autumn brings calmer pacing and comfortable city temperatures in London.',
      tips: 'Start checking options early if you are planning winter holiday travel in the coming months.',
      recommendedDestinationSlugs: ['london', 'sylhet', 'dubai'],
    },
    {
      month: 'October',
      summary: 'Clearer skies return across Bangladesh as outdoor travel season begins to open up.',
      tips: 'Carry light cotton clothes for daytime sightseeing and a thin extra layer for breezier evenings.',
      recommendedDestinationSlugs: ['sylhet', 'chattogram', 'coxs-bazar', 'dubai'],
    },
    {
      month: 'November',
      summary: 'Pleasant cooler air makes November a comfortable month for beach, city, and desert travel.',
      tips: 'Plan early for busy late-year travel weeks across both domestic and international routes.',
      recommendedDestinationSlugs: ['coxs-bazar', 'maldives', 'dubai', 'riyadh'],
    },
    {
      month: 'December',
      summary: 'Cool winter comfort across Bangladesh pairs nicely with sunny island and Gulf escapes.',
      tips: 'Request air tickets and tour plans well ahead of peak winter holiday dates.',
      recommendedDestinationSlugs: ['coxs-bazar', 'sylhet', 'maldives', 'sri-lanka', 'dubai'],
    },
  ];

  for (let i = 0; i < monthlyGuides.length; i += 1) {
    const g = monthlyGuides[i];
    const slug = g.month.toLowerCase();
    await upsertEmptyOnly({
      label: 'MonthlyGuide',
      Model: MonthlyGuide,
      slug,
      buildDoc: async () => ({
        month: g.month,
        summary: g.summary,
        tips: g.tips,
        recommendedDestinationSlugs: g.recommendedDestinationSlugs,
        sortOrder: i + 1,
        published: true,
      }),
    });
  }

  // 13. Operator — ONLY ONE: Kathgolapi Tours and Travels (real address, NO rating or review numbers)
  console.log('\n--- Operator ---');
  const logoResolver = async () => {
    try {
      await fs.access(CLIENT_LOGO_FALLBACK);
      return uploadFromFile(CLIENT_LOGO_FALLBACK, 'operators', 'Operator Logo (Kathgolapi)');
    } catch {
      return { url: '', thumbUrl: '', storage: '', path: '', publicId: '' };
    }
  };
  await upsertEmptyOnly({
    label: 'Operator',
    Model: Operator,
    slug: 'kathgolapi-tours-and-travels',
    emptyImageField: 'logo',
    imageResolver: logoResolver,
    fillValues: {
      location: OFFICE_ADDRESS,
      specialty: 'Air Ticketing, Tour Packages, Hajj, Umrah & Student Visa Consultancy',
      bio: 'Kathgolapi Tours and Travels offers domestic and international air ticketing, student visa consultancy, tour packages, and Hajj and Umrah packages from our Dhaka office.',
    },
    buildDoc: async () => ({
      name: 'Kathgolapi Tours and Travels',
      location: OFFICE_ADDRESS,
      specialty: 'Air Ticketing, Tour Packages, Hajj, Umrah & Student Visa Consultancy',
      bio: 'Kathgolapi Tours and Travels offers domestic and international air ticketing, student visa consultancy, tour packages, and Hajj and Umrah packages from our Dhaka office.',
      logo: await logoResolver(),
      rating: 0,
      yearsActive: 0,
      toursCompleted: 0,
      responseTime: '',
      verified: false,
      published: true,
      featured: true,
    }),
  });

  // 14. Stats — ONLY these three exact factual items
  console.log('\n--- Stats ---');
  const stats = [
    {
      slug: '4-main-services',
      value: '4',
      label: 'Main Services',
      detail: 'Air tickets, tours, Hajj/Umrah & student visa',
      sortOrder: 1,
    },
    {
      slug: '24-7-assistance',
      value: '24/7',
      label: 'Assistance',
      detail: 'Support for bookings and travel enquiries',
      sortOrder: 2,
    },
    {
      slug: '2-phone-lines',
      value: '2',
      label: 'Phone Lines',
      detail: 'Call or WhatsApp our Dhaka office',
      sortOrder: 3,
    },
  ];

  for (const s of stats) {
    await upsertEmptyOnly({
      label: 'Stat',
      Model: Stat,
      slug: s.slug,
      buildDoc: async () => ({
        value: s.value,
        label: s.label,
        detail: s.detail,
        sortOrder: s.sortOrder,
        published: true,
      }),
    });
  }

  // Save one-time seeded marker only in --apply mode
  if (!IS_DRY_RUN) {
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
  }

  console.log('\n========================================');
  console.log(IS_DRY_RUN ? 'SEED DRY-RUN PLAN (NO CHANGES WRITTEN)' : 'SEED SUMMARY (APPLIED)');
  console.log('========================================');
  console.log(`${IS_DRY_RUN ? 'Would create' : 'Created'} (${report.created.length}):`);
  report.created.forEach((x) => console.log(`  + ${x}`));
  if (report.updatedEmptyFields.length > 0) {
    console.log(`\n${IS_DRY_RUN ? 'Would fill empty fields' : 'Filled empty fields'} (${report.updatedEmptyFields.length}):`);
    report.updatedEmptyFields.forEach((x) => console.log(`  ~ ${x}`));
  }
  console.log(`\nSkipped (${report.skipped.length}):`);
  report.skipped.forEach((x) => console.log(`  = ${x}`));
  if (report.missingPosterFiles.length > 0) {
    console.log(`\nMissing poster files — left empty (${report.missingPosterFiles.length}):`);
    report.missingPosterFiles.forEach((x) => console.log(`  ! ${x}`));
  }
  if (IS_DRY_RUN) {
    console.log('\n[DRY RUN] Nothing was written to MongoDB or image storage.');
    console.log('Review the facts at the top of this file, then run: npm run seed:content:apply');
  } else {
    console.log(`\nMarker saved: "${SEED_KEY}" (running again will do nothing).`);
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('[ERROR] Seed failed:', err?.message || err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
