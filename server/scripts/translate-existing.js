/**
 * One-time Bangla content backfill script.
 *
 * SAFETY:
 * - Default mode is --dry-run (writes NOTHING).
 * - To actually write empty Bangla fields to MongoDB, pass --apply:
 *     npm run translate-existing -- --apply
 * - Never overwrites English fields.
 * - Never overwrites existing non-empty Bangla fields.
 * - Reports any database records that have no translation entry in translations-bn.json.
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import {
  Banner,
  Blog,
  Destination,
  Faq,
  MonthlyGuide,
  Package,
  PopularRoute,
  Service,
  SiteSettings,
  VisaService,
} from '../models/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TRANSLATIONS_PATH = path.resolve(__dirname, 'translations-bn.json');

export function isEmptyValue(val) {
  if (val === undefined || val === null) return true;
  if (typeof val === 'string') return val.trim().length === 0;
  if (Array.isArray(val)) return val.length === 0;
  return false;
}

/**
 * Pure helper: fills ONLY empty *Bn fields on `doc` from `entry`.
 * Never touches non-Bn keys, never overwrites existing non-empty *Bn values.
 * Returns the list of field names filled (empty array if no changes).
 */
export function applyTranslationsToDoc(doc, entry) {
  if (!doc || !entry || typeof entry !== 'object') return [];
  const filledFields = [];

  for (const [key, value] of Object.entries(entry)) {
    if (key === 'itinerary') {
      if (!Array.isArray(value) || !Array.isArray(doc.itinerary)) continue;
      const byDay = new Map(value.map((item) => [Number(item.day), item]));
      for (const dayItem of doc.itinerary) {
        const bnDay = byDay.get(Number(dayItem.day));
        if (!bnDay) continue;
        if (!isEmptyValue(bnDay.titleBn) && isEmptyValue(dayItem.titleBn)) {
          dayItem.titleBn = bnDay.titleBn;
          filledFields.push(`itinerary[day=${dayItem.day}].titleBn`);
        }
        if (!isEmptyValue(bnDay.descriptionBn) && isEmptyValue(dayItem.descriptionBn)) {
          dayItem.descriptionBn = bnDay.descriptionBn;
          filledFields.push(`itinerary[day=${dayItem.day}].descriptionBn`);
        }
      }
      continue;
    }

    // Strict safety guard: only ever populate *Bn fields
    if (!key.endsWith('Bn')) continue;
    if (isEmptyValue(value)) continue;
    if (!isEmptyValue(doc[key])) continue;

    doc[key] = Array.isArray(value) ? [...value] : value;
    filledFields.push(key);
  }

  return filledFields;
}

export function resolveRunMode(argv = process.argv) {
  const hasDryRun = argv.includes('--dry-run');
  const hasApply = argv.includes('--apply');
  return { isDryRun: hasDryRun || !hasApply };
}

async function processCollection({ label, Model, map, keyField = 'slug', isDryRun, report }) {
  const docs = await Model.find({});
  const safeMap = map && typeof map === 'object' ? map : {};

  for (const doc of docs) {
    const idKey = String(doc[keyField] || '').trim().toLowerCase();
    const entry = safeMap[idKey];
    if (!entry) {
      report.untranslated.push(`${label}: ${idKey || doc._id}`);
      continue;
    }

    const filled = applyTranslationsToDoc(doc, entry);
    if (filled.length > 0) {
      if (!isDryRun) {
        await doc.save();
      }
      report.updated.push(`${label}: ${idKey} (filled: ${filled.join(', ')})`);
    } else {
      report.skipped.push(`${label}: ${idKey} (already translated or empty source)`);
    }
  }
}

async function main() {
  const { isDryRun } = resolveRunMode(process.argv);

  const raw = await fs.readFile(TRANSLATIONS_PATH, 'utf8');
  const translations = JSON.parse(raw);

  if (!env.mongodbUri) {
    console.error('[ERROR] MONGODB_URI is not set in server/.env');
    process.exit(1);
  }

  console.log(
    isDryRun
      ? '\n[DRY RUN] Preview mode active — NO database changes will be written.\n'
      : '\n[APPLY] Live mode active — filling ONLY empty Bangla fields in MongoDB.\n'
  );

  await mongoose.connect(env.mongodbUri);

  const report = {
    updated: [],
    skipped: [],
    untranslated: [],
  };

  await processCollection({
    label: 'SiteSettings',
    Model: SiteSettings,
    map: translations.settings,
    keyField: 'key',
    isDryRun,
    report,
  });
  await processCollection({
    label: 'Package',
    Model: Package,
    map: translations.packages,
    isDryRun,
    report,
  });
  await processCollection({
    label: 'Destination',
    Model: Destination,
    map: translations.destinations,
    isDryRun,
    report,
  });
  await processCollection({
    label: 'Service',
    Model: Service,
    map: translations.services,
    isDryRun,
    report,
  });
  await processCollection({
    label: 'VisaService',
    Model: VisaService,
    map: translations.visaServices,
    isDryRun,
    report,
  });
  await processCollection({
    label: 'Blog',
    Model: Blog,
    map: translations.blogs,
    isDryRun,
    report,
  });
  await processCollection({
    label: 'Faq',
    Model: Faq,
    map: translations.faqs,
    isDryRun,
    report,
  });
  await processCollection({
    label: 'Banner',
    Model: Banner,
    map: translations.banners,
    isDryRun,
    report,
  });
  await processCollection({
    label: 'MonthlyGuide',
    Model: MonthlyGuide,
    map: translations.monthlyGuides,
    isDryRun,
    report,
  });
  await processCollection({
    label: 'PopularRoute',
    Model: PopularRoute,
    map: translations.popularRoutes,
    isDryRun,
    report,
  });

  console.log('===============================================');
  console.log(isDryRun ? 'TRANSLATE-EXISTING DRY-RUN SUMMARY' : 'TRANSLATE-EXISTING APPLIED SUMMARY');
  console.log('===============================================');
  console.log(`${isDryRun ? 'Would update' : 'Updated'} (${report.updated.length}):`);
  report.updated.forEach((line) => console.log(`  ~ ${line}`));

  console.log(`\nSkipped (${report.skipped.length}):`);
  report.skipped.forEach((line) => console.log(`  = ${line}`));

  console.log(`\nRecords without translation (${report.untranslated.length}):`);
  report.untranslated.forEach((line) => console.log(`  ! ${line}`));

  if (isDryRun) {
    console.log('\n[DRY RUN] Nothing was written to MongoDB. Run with --apply to save.');
  }

  await mongoose.disconnect();
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  main().catch(async (err) => {
    console.error('[ERROR] translate-existing failed:', err?.message || err);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
}
