import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { getFirebaseAuth } from '../config/firebase.js';
import { AuditLog, User } from '../models/index.js';
import mongoose from 'mongoose';

async function main() {
  if (!env.firstAdminEmail) {
    throw new Error('FIRST_ADMIN_EMAIL is not set in /server/.env');
  }

  await connectDatabase();
  const auth = getFirebaseAuth();

  const fbUser = await auth.getUserByEmail(env.firstAdminEmail);
  if (!fbUser.emailVerified) {
    console.warn(`Warning: ${env.firstAdminEmail} is not email-verified in Firebase yet. Verify it before signing into /admin/login.`);
  }

  const existing = await User.findOne({ firebaseUid: fbUser.uid });
  if (existing?.role === 'owner') {
    console.log(`${existing.email} already has the owner role. No changes made.`);
    await mongoose.disconnect();
    return;
  }

  const user = await User.findOneAndUpdate(
    { firebaseUid: fbUser.uid },
    {
      $set: {
        email: fbUser.email.toLowerCase(),
        displayName: fbUser.displayName || 'Admin',
        role: 'admin',
        emailVerified: Boolean(fbUser.emailVerified),
        disabled: false,
      },
    },
    { upsert: true, returnDocument: 'after' }
  );

  await AuditLog.create({
    adminUid: fbUser.uid,
    adminEmail: fbUser.email.toLowerCase(),
    action: 'bootstrap',
    resource: 'users',
    resourceId: String(user._id),
    summary: 'Created/promoted initial admin via create-admin script',
    ip: 'cli',
  });

  console.log(`Admin role granted successfully for ${user.email}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Failed to create admin:', err.message);
  process.exit(1);
});
