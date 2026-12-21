import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { AuditLog, User } from '../models/index.js';

const apply = process.argv.includes('--apply');

function getActivityTime(user) {
  const ts = user.lastLoginAt || user.updatedAt || user.createdAt || 0;
  return new Date(ts).getTime() || 0;
}

function findDuplicateGroups(users) {
  const parent = users.map((_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };

  const byEmail = new Map();
  const byUid = new Map();

  users.forEach((user, idx) => {
    const email = String(user.email || '').trim().toLowerCase();
    const uid = String(user.firebaseUid || '').trim();
    if (email) {
      if (byEmail.has(email)) union(idx, byEmail.get(email));
      else byEmail.set(email, idx);
    }
    if (uid) {
      if (byUid.has(uid)) union(idx, byUid.get(uid));
      else byUid.set(uid, idx);
    }
  });

  const groups = new Map();
  users.forEach((user, idx) => {
    const root = find(idx);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(user);
  });

  return Array.from(groups.values()).filter((group) => group.length > 1);
}

function pickKeeper(group) {
  return [...group].sort((a, b) => {
    // Always keep the admin record first.
    const aAdmin = a.role === 'admin' ? 1 : 0;
    const bAdmin = b.role === 'admin' ? 1 : 0;
    if (aAdmin !== bAdmin) return bAdmin - aAdmin;

    // Otherwise keep the most recent sign-in.
    const timeDiff = getActivityTime(b) - getActivityTime(a);
    if (timeDiff !== 0) return timeDiff;

    // Stable tie-breaker.
    return String(a._id).localeCompare(String(b._id));
  });
}

async function main() {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI is missing in server environment variables.');
  }

  console.log(
    apply
      ? 'Running fix-duplicate-users with --apply (changes WILL be saved).'
      : 'Running fix-duplicate-users in DRY RUN mode (no changes will be saved). Pass --apply to merge duplicates.'
  );

  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongodbUri, {
    autoIndex: false,
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 10000,
  });

  const users = await User.find().lean();
  const duplicateGroups = findDuplicateGroups(users);

  console.log(`Scanned ${users.length} user record(s). Found ${duplicateGroups.length} duplicate group(s).`);

  for (const group of duplicateGroups) {
    const [keeper, ...extras] = pickKeeper(group);
    const mergedSavedPackages = Array.from(
      new Set(
        group
          .flatMap((u) => (Array.isArray(u.savedPackages) ? u.savedPackages : []))
          .filter((slug) => typeof slug === 'string' && slug.trim().length > 0)
      )
    );
    const extraIds = extras.map((u) => u._id);

    console.log('\n--- Duplicate Group ---');
    console.log(
      `KEEP:   _id=${keeper._id} email=${keeper.email} uid=${keeper.firebaseUid} role=${keeper.role} lastLoginAt=${keeper.lastLoginAt ? new Date(keeper.lastLoginAt).toISOString() : 'none'}`
    );
    for (const extra of extras) {
      console.log(
        `DELETE: _id=${extra._id} email=${extra.email} uid=${extra.firebaseUid} role=${extra.role} lastLoginAt=${extra.lastLoginAt ? new Date(extra.lastLoginAt).toISOString() : 'none'}`
      );
    }
    console.log(`Merged savedPackages (${mergedSavedPackages.length}): ${JSON.stringify(mergedSavedPackages)}`);

    if (apply) {
      await User.updateOne(
        { _id: keeper._id },
        {
          $set: {
            email: String(keeper.email || '').trim().toLowerCase(),
            savedPackages: mergedSavedPackages,
          },
        }
      );
      await User.deleteMany({ _id: { $in: extraIds } });
      await AuditLog.create({
        adminUid: 'cli',
        adminEmail: env.firstAdminEmail || 'cli',
        action: 'merge-duplicates',
        resource: 'users',
        resourceId: String(keeper._id),
        summary: `Merged ${extras.length} duplicate user(s) into ${keeper.email} (${keeper._id}); kept ${mergedSavedPackages.length} saved package(s).`,
        ip: 'cli',
      });
      console.log(`Applied merge for ${keeper.email}.`);
    }
  }

  if (apply) {
    console.log('\nCreating/verifying User unique indexes...');
    await User.createIndexes();
    console.log('User indexes created successfully.');
  } else if (duplicateGroups.length > 0) {
    console.log('\nDry run complete. Re-run with "npm run fix-duplicate-users -- --apply" to execute this plan.');
  } else {
    console.log('\nNo duplicate users found. You can run with --apply if you also want to ensure indexes exist.');
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('fix-duplicate-users failed:', err.message);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore disconnect errors
  }
  process.exit(1);
});
