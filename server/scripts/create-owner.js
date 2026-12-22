import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { getFirebaseAuth } from '../config/firebase.js';
import { AuditLog, User } from '../models/index.js';

async function main() {
  if (!env.ownerEmail) {
    throw new Error('OWNER_EMAIL is not set in /server/.env');
  }

  await connectDatabase();
  const auth = getFirebaseAuth();

  const fbUser = await auth.getUserByEmail(env.ownerEmail);
  if (!fbUser.emailVerified) {
    console.warn(
      `Warning: ${env.ownerEmail} is not email-verified in Firebase yet. Verify it before signing in to the admin panel.`
    );
  }

  const existingOwner = await User.findOne({ role: 'owner' });
  if (existingOwner && existingOwner.firebaseUid !== fbUser.uid) {
    throw new Error(
      `An owner account already exists (${existingOwner.email}). Only one owner is allowed.`
    );
  }

  const user = await User.findOneAndUpdate(
    { firebaseUid: fbUser.uid },
    {
      $set: {
        email: fbUser.email.toLowerCase(),
        displayName: fbUser.displayName || existingOwner?.displayName || 'Owner',
        role: 'owner',
        emailVerified: Boolean(fbUser.emailVerified),
        disabled: false,
      },
    },
    { upsert: true, returnDocument: 'after' }
  );

  await AuditLog.create({
    adminUid: fbUser.uid,
    adminEmail: fbUser.email.toLowerCase(),
    action: 'bootstrap_owner',
    resource: 'users',
    resourceId: String(user._id),
    summary: 'Assigned single owner role via create-owner script',
    ip: 'cli',
  });

  console.log(`Owner role granted successfully for ${user.email}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Failed to create owner:', err.message);
  process.exit(1);
});
