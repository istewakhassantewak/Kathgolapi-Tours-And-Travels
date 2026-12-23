import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  bannerSchema,
  blogSchema,
  destinationSchema,
  faqSchema,
  monthlyGuideSchema,
  packageSchema,
  popularRouteSchema,
  serviceSchema,
  siteSettingsSchema,
  visaServiceSchema,
} from '../utils/validators.js';
import {
  applyTranslationsToDoc,
  isEmptyValue,
  resolveRunMode,
} from '../scripts/translate-existing.js';

const basePkg = {
  title: 'Maldives Holiday',
  slug: 'maldives-holiday',
  scope: 'international',
  days: 4,
  nights: 3,
};

const baseDest = {
  name: 'Maldives',
  slug: 'maldives',
  scope: 'international',
};

const baseService = {
  title: 'Air Ticketing',
  slug: 'air-ticketing',
};

const baseVisa = {
  country: 'Malaysia',
  slug: 'malaysia-tourist',
};

const baseBlog = {
  title: 'Travel Guide',
  slug: 'travel-guide',
};

const baseBanner = {
  title: 'Winter Offer',
  slug: 'winter-offer',
};

const baseRoute = {
  from: 'Dhaka',
  to: 'Dubai',
  slug: 'dhaka-dubai',
};

const baseFaq = {
  question: 'How do I book a tour?',
  answer: 'Send us an enquiry online or call our office.',
  slug: 'how-to-book',
};

const baseMonthly = {
  month: 'January',
  slug: 'january',
};

const baseSettings = {
  brandName: 'Kathgolapi Tours and Travels',
  contactAddress: 'JCX Business Tower, Dhaka',
};

test('validators accept optional *Bn fields and enforce matching length limits', () => {
  // All 10 schemas pass cleanly without *Bn fields and default them to empty
  assert.equal(packageSchema.parse(basePkg).titleBn, '');
  assert.equal(destinationSchema.parse(baseDest).nameBn, '');
  assert.equal(serviceSchema.parse(baseService).titleBn, '');
  assert.equal(visaServiceSchema.parse(baseVisa).countryBn, '');
  assert.equal(blogSchema.parse(baseBlog).titleBn, '');
  assert.equal(bannerSchema.parse(baseBanner).titleBn, '');
  assert.equal(popularRouteSchema.parse(baseRoute).fromBn, '');
  assert.equal(faqSchema.parse(baseFaq).questionBn, '');
  assert.equal(monthlyGuideSchema.parse(baseMonthly).summaryBn, '');
  assert.equal(siteSettingsSchema.parse(baseSettings).brandNameBn, '');

  // Valid Bangla strings succeed
  const okPkg = packageSchema.safeParse({
    ...basePkg,
    titleBn: 'মালদ্বীপ ছুটি',
    routeBn: 'ঢাকা - মালে',
    summaryBn: 'সংক্ষিপ্ত বিবরণ',
    itinerary: [
      {
        day: 1,
        title: 'Arrival',
        titleBn: 'আগমন',
        description: 'Hotel check-in',
        descriptionBn: 'হোটেলে চেক-ইন',
      },
    ],
  });
  assert.equal(okPkg.success, true);

  // Over-max-length *Bn fields are rejected with the exact same limits as English
  assert.equal(packageSchema.safeParse({ ...basePkg, titleBn: 'অ'.repeat(141) }).success, false);
  assert.equal(packageSchema.safeParse({ ...basePkg, routeBn: 'অ'.repeat(221) }).success, false);
  assert.equal(packageSchema.safeParse({ ...basePkg, summaryBn: 'অ'.repeat(801) }).success, false);
  assert.equal(
    packageSchema.safeParse({
      ...basePkg,
      itinerary: [{ day: 1, title: 'Day 1', titleBn: 'অ'.repeat(161) }],
    }).success,
    false
  );
  assert.equal(destinationSchema.safeParse({ ...baseDest, nameBn: 'অ'.repeat(121) }).success, false);
  assert.equal(destinationSchema.safeParse({ ...baseDest, taglineBn: 'অ'.repeat(221) }).success, false);
  assert.equal(serviceSchema.safeParse({ ...baseService, titleBn: 'অ'.repeat(141) }).success, false);
  assert.equal(serviceSchema.safeParse({ ...baseService, summaryBn: 'অ'.repeat(801) }).success, false);
  assert.equal(visaServiceSchema.safeParse({ ...baseVisa, countryBn: 'অ'.repeat(121) }).success, false);
  assert.equal(visaServiceSchema.safeParse({ ...baseVisa, summaryBn: 'অ'.repeat(1001) }).success, false);
  assert.equal(blogSchema.safeParse({ ...baseBlog, titleBn: 'অ'.repeat(181) }).success, false);
  assert.equal(blogSchema.safeParse({ ...baseBlog, excerptBn: 'অ'.repeat(601) }).success, false);
  assert.equal(bannerSchema.safeParse({ ...baseBanner, titleBn: 'অ'.repeat(141) }).success, false);
  assert.equal(bannerSchema.safeParse({ ...baseBanner, badgeBn: 'অ'.repeat(61) }).success, false);
  assert.equal(popularRouteSchema.safeParse({ ...baseRoute, fromBn: 'অ'.repeat(101) }).success, false);
  assert.equal(popularRouteSchema.safeParse({ ...baseRoute, toBn: 'অ'.repeat(101) }).success, false);
  assert.equal(faqSchema.safeParse({ ...baseFaq, questionBn: 'অ'.repeat(261) }).success, false);
  assert.equal(faqSchema.safeParse({ ...baseFaq, answerBn: 'অ'.repeat(2001) }).success, false);
  assert.equal(monthlyGuideSchema.safeParse({ ...baseMonthly, summaryBn: 'অ'.repeat(601) }).success, false);
  assert.equal(monthlyGuideSchema.safeParse({ ...baseMonthly, tipsBn: 'অ'.repeat(1201) }).success, false);
  assert.equal(siteSettingsSchema.safeParse({ ...baseSettings, brandNameBn: 'অ'.repeat(121) }).success, false);
  assert.equal(siteSettingsSchema.safeParse({ ...baseSettings, contactAddressBn: 'অ'.repeat(301) }).success, false);
});

test('translations-bn.json contains only *Bn keys and covers all 10 content groups', () => {
  const raw = readFileSync(resolve(process.cwd(), 'server/scripts/translations-bn.json'), 'utf8');
  const data = JSON.parse(raw);

  const expectedGroups = [
    'settings',
    'services',
    'visaServices',
    'destinations',
    'packages',
    'popularRoutes',
    'banners',
    'faqs',
    'blogs',
    'monthlyGuides',
  ];

  for (const group of expectedGroups) {
    assert.ok(data[group] && typeof data[group] === 'object', `Missing group: ${group}`);
    const entries = Object.entries(data[group]);
    assert.ok(entries.length > 0, `Group ${group} must not be empty`);

    for (const [slug, fields] of entries) {
      assert.ok(fields && typeof fields === 'object', `Invalid entry ${group}.${slug}`);
      for (const [key, val] of Object.entries(fields)) {
        if (key === 'itinerary') {
          assert.ok(Array.isArray(val), `itinerary must be array in ${group}.${slug}`);
          for (const dayItem of val) {
            for (const dayKey of Object.keys(dayItem)) {
              assert.ok(
                dayKey === 'day' || dayKey.endsWith('Bn'),
                `Non-Bn key "${dayKey}" found in ${group}.${slug}.itinerary`
              );
            }
          }
          continue;
        }
        assert.ok(key.endsWith('Bn'), `Non-Bn key "${key}" found in ${group}.${slug}`);
      }
    }
  }

  assert.ok(data.settings.main, 'Expected settings.main entry');
  assert.equal(Object.keys(data.monthlyGuides).length, 12, 'Expected all 12 monthly guides');
});

test('applyTranslationsToDoc fills only empty *Bn fields and never overwrites existing or English fields', () => {
  assert.equal(isEmptyValue(''), true);
  assert.equal(isEmptyValue('   '), true);
  assert.equal(isEmptyValue([]), true);
  assert.equal(isEmptyValue('বাংলা'), false);
  assert.equal(isEmptyValue(['ক']), false);

  const doc = {
    title: 'Original English Title',
    titleBn: 'আগেই থাকা বাংলা শিরোনাম',
    summary: 'Original Summary',
    summaryBn: '',
    inclusions: ['Hotel'],
    inclusionsBn: [],
    itinerary: [
      { day: 1, title: 'Arrival', titleBn: 'পুরানো শিরোনাম', description: 'Check-in', descriptionBn: '' },
      { day: 2, title: 'Tour', titleBn: '', description: 'City tour', descriptionBn: '' },
    ],
  };

  const entry = {
    title: 'Should NEVER overwrite English',
    titleBn: 'নতুন শিরোনাম যা লেখা উচিত নয়',
    summaryBn: 'নতুন সংক্ষিপ্ত বিবরণ',
    inclusionsBn: ['হোটেল'],
    itinerary: [
      { day: 1, titleBn: 'ওভাররাইট হওয়া উচিত নয়', descriptionBn: 'হোটেলে চেক-ইন' },
      { day: 2, titleBn: 'ভ্রমণ', descriptionBn: 'সিটি ট্যুর' },
    ],
  };

  const filled = applyTranslationsToDoc(doc, entry);

  assert.equal(doc.title, 'Original English Title');
  assert.equal(doc.titleBn, 'আগেই থাকা বাংলা শিরোনাম');
  assert.equal(doc.summary, 'Original Summary');
  assert.equal(doc.summaryBn, 'নতুন সংক্ষিপ্ত বিবরণ');
  assert.deepEqual(doc.inclusionsBn, ['হোটেল']);
  assert.equal(doc.itinerary[0].titleBn, 'পুরানো শিরোনাম');
  assert.equal(doc.itinerary[0].descriptionBn, 'হোটেলে চেক-ইন');
  assert.equal(doc.itinerary[1].titleBn, 'ভ্রমণ');
  assert.equal(doc.itinerary[1].descriptionBn, 'সিটি ট্যুর');

  assert.deepEqual(filled.sort(), [
    'inclusionsBn',
    'itinerary[day=1].descriptionBn',
    'itinerary[day=2].descriptionBn',
    'itinerary[day=2].titleBn',
    'summaryBn',
  ]);
});

test('resolveRunMode defaults to dry-run and --dry-run overrides --apply', () => {
  assert.equal(resolveRunMode(['node', 'translate-existing.js']).isDryRun, true);
  assert.equal(resolveRunMode(['node', 'translate-existing.js', '--dry-run']).isDryRun, true);
  assert.equal(resolveRunMode(['node', 'translate-existing.js', '--apply', '--dry-run']).isDryRun, true);
  assert.equal(resolveRunMode(['node', 'translate-existing.js', '--apply']).isDryRun, false);
});

test('server/package.json defines translate-existing and preserves overrides', () => {
  const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'server/package.json'), 'utf8'));
  assert.equal(pkg.scripts['translate-existing'], 'node scripts/translate-existing.js');
  assert.equal(pkg.overrides?.uuid, '^11.1.1');
});

test('client i18n dictionaries exist with matching top-level sections', () => {
  const enSrc = readFileSync(resolve(process.cwd(), 'client/lib/i18n/en.ts'), 'utf8');
  const bnSrc = readFileSync(resolve(process.cwd(), 'client/lib/i18n/bn.ts'), 'utf8');

  for (const key of ['skipToContent', 'lang', 'nav', 'common', 'enums', 'home', 'packages', 'destinations', 'services', 'visa', 'blogs', 'airTicket', 'hotel', 'planTrip', 'about', 'contact', 'terms', 'form', 'auth', 'footer', 'floating']) {
    assert.ok(enSrc.includes(`${key}:`), `Missing "${key}" in en.ts`);
    assert.ok(bnSrc.includes(`${key}:`), `Missing "${key}" in bn.ts`);
  }
  assert.match(bnSrc, /[\u0980-\u09FF]/, 'bn.ts must contain Bangla script');
});
