import { Router } from 'express';
import { env } from '../config/env.js';
import { getFirebaseAuth } from '../config/firebase.js';
import {
  clearAdminCookieHeader,
  requireAdminOrigin,
  requireAdminSession,
  revokeUserAdminSessions,
  setAdminCookieHeader,
} from '../middleware/auth.js';
import { adminInviteLimiter, adminSessionLimiter } from '../middleware/security.js';
import { AdminInvite, AdminSession, AuditLog, User } from '../models/index.js';
import {
  evaluateInviteState,
  generateOpaqueToken,
  isAdminOrOwnerRole,
  isOwnerEmail,
  REAUTH_MAX_AGE_MS,
  serializeAdminUser,
  serializeSessionSummary,
  SESSION_MAX_MS,
  sha256Hex,
  validateAdminFirebaseClaims,
} from '../utils/adminAuth.js';
import { evaluatePassword, PASSWORD_POLICY_MESSAGE } from '../utils/password.js';
import { isValidObjectId, stripPlainText, writeAuditLog } from '../utils/sanitize.js';
import {
  adminInviteAcceptSchema,
  adminInviteInspectSchema,
  adminSessionLoginSchema,
} from '../utils/validators.js';

const router = Router();

function safeAuditDirect({ uid, email, action, resource, resourceId = '', summary = '', ip = '' }) {
  return AuditLog.create({
    adminUid: String(uid || 'anonymous').slice(0, 120),
    adminEmail: String(email || 'unknown').slice(0, 180),
    action: stripPlainText(action).slice(0, 40),
    resource: stripPlainText(resource).slice(0, 60),
    resourceId: String(resourceId || '').slice(0, 120),
    summary: stripPlainText(summary).slice(0, 300),
    ip: String(ip || '').slice(0, 80),
  }).catch(() => {
    console.warn('Audit log write skipped.');
  });
}

function getSafeUserAgent(req) {
  return stripPlainText(String(req.headers['user-agent'] || '')).slice(0, 260);
}

// POST /api/admin/auth/session — email+password Firebase ID token -> HttpOnly server session cookie
router.post('/session', adminSessionLimiter, requireAdminOrigin, async (req, res, next) => {
  try {
    const parsed = adminSessionLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Sign-in token is required.' });
    }

    const auth = getFirebaseAuth();
    let decoded;
    try {
      decoded = await auth.verifyIdToken(parsed.data.idToken, true);
    } catch {
      return res.status(401).json({ error: 'Your sign-in token is invalid or expired. Please sign in again.' });
    }

    const claims = validateAdminFirebaseClaims(decoded);
    if (!claims.ok) {
      return res.status(claims.status).json({ error: claims.error });
    }

    let fbUser;
    try {
      fbUser = await auth.getUser(claims.uid);
    } catch {
      return res.status(401).json({ error: 'Could not verify your account. Please sign in again.' });
    }
    if (fbUser.disabled) {
      return res.status(403).json({ error: 'This account has been disabled.' });
    }

    const user = await User.findOne({ firebaseUid: claims.uid });
    if (!user || !isAdminOrOwnerRole(user.role)) {
      return res.status(403).json({ error: 'Admin access is required to sign in here.' });
    }
    if (user.disabled) {
      return res.status(403).json({ error: 'This account has been disabled.' });
    }
    if (user.email.toLowerCase() !== claims.email) {
      return res.status(403).json({ error: 'Account email does not match. Please contact the owner.' });
    }
    if (user.role === 'owner' && env.ownerEmail && !isOwnerEmail(user.email, env.ownerEmail)) {
      return res.status(403).json({ error: 'Owner account configuration mismatch.' });
    }

    const now = new Date();
    const rawSessionId = generateOpaqueToken(32);
    const tokenHash = sha256Hex(rawSessionId);
    const csrfToken = generateOpaqueToken(32);
    const expiresAt = new Date(now.getTime() + SESSION_MAX_MS);

    const session = await AdminSession.create({
      tokenHash,
      csrfToken,
      userId: user._id,
      firebaseUid: user.firebaseUid,
      email: user.email,
      role: user.role,
      lastActivityAt: now,
      reauthAt: new Date(claims.authTimeMs),
      expiresAt,
      ip: String(req.ip || '').slice(0, 80),
      userAgent: getSafeUserAgent(req),
    });

    user.emailVerified = true;
    user.lastLoginAt = now;
    await user.save();

    setAdminCookieHeader(res, rawSessionId);

    await safeAuditDirect({
      uid: user.firebaseUid,
      email: user.email,
      action: 'login',
      resource: 'admin_session',
      resourceId: String(session._id),
      summary: `Signed in to admin panel (${user.role})`,
      ip: req.ip,
    });

    res.status(201).json({
      ok: true,
      user: serializeAdminUser(user),
      csrfToken,
      session: {
        id: String(session._id),
        createdAt: session.createdAt,
        lastActivityAt: session.lastActivityAt,
        expiresAt: session.expiresAt,
        reauthAt: session.reauthAt,
        reauthExpiresAt: new Date(session.reauthAt.getTime() + REAUTH_MAX_AGE_MS),
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/auth/invite/inspect — check invite status without consuming it
router.post('/invite/inspect', adminInviteLimiter, requireAdminOrigin, async (req, res, next) => {
  try {
    const parsed = adminInviteInspectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid invite link.' });
    }

    const tokenHash = sha256Hex(parsed.data.token);
    const invite = await AdminInvite.findOne({ tokenHash }).lean();
    const state = evaluateInviteState(invite);
    if (!state.ok) {
      return res.status(400).json({ ok: false, reason: state.reason, error: state.error });
    }

    let hasFirebaseAccount = false;
    let emailVerified = false;
    try {
      const fbUser = await getFirebaseAuth().getUserByEmail(invite.email);
      hasFirebaseAccount = true;
      emailVerified = Boolean(fbUser.emailVerified);
    } catch (err) {
      if (err?.code !== 'auth/user-not-found') throw err;
    }

    res.json({
      ok: true,
      email: invite.email,
      role: invite.role,
      expiresAt: invite.expiresAt,
      hasFirebaseAccount,
      emailVerified,
      emailSent: Boolean(invite.emailSent),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/auth/invite/accept — single-use invite acceptance
router.post('/invite/accept', adminInviteLimiter, requireAdminOrigin, async (req, res, next) => {
  try {
    const parsed = adminInviteAcceptSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstMsg = parsed.error.issues?.[0]?.message || 'Please check the invite form and try again.';
      return res.status(400).json({ error: firstMsg });
    }

    const { token, displayName, password, idToken } = parsed.data;
    const tokenHash = sha256Hex(token);
    const invite = await AdminInvite.findOne({ tokenHash });
    const state = evaluateInviteState(invite);
    if (!state.ok) {
      return res.status(400).json({ error: state.error });
    }

    const auth = getFirebaseAuth();
    let existingFbUser = null;
    try {
      existingFbUser = await auth.getUserByEmail(invite.email);
    } catch (err) {
      if (err?.code !== 'auth/user-not-found') throw err;
    }

    const now = new Date();

    if (existingFbUser) {
      // Never overwrite an existing account's password through an invite.
      if (!idToken) {
        return res.status(409).json({
          error: 'An account already exists for this email. Please sign in with your existing password to accept this invite.',
          code: 'EXISTING_ACCOUNT_SIGNIN_REQUIRED',
        });
      }

      let decoded;
      try {
        decoded = await auth.verifyIdToken(idToken, true);
      } catch {
        return res.status(401).json({ error: 'Please sign in again with your existing password.' });
      }

      const claims = validateAdminFirebaseClaims(decoded);
      if (!claims.ok) {
        return res.status(claims.status).json({ error: claims.error });
      }
      if (claims.email !== invite.email || claims.uid !== existingFbUser.uid) {
        return res.status(403).json({ error: 'Signed-in account does not match this invite email.' });
      }
      if (existingFbUser.disabled) {
        return res.status(403).json({ error: 'This account has been disabled.' });
      }

      const existingDbUser = await User.findOne({ firebaseUid: existingFbUser.uid });
      if (existingDbUser?.disabled) {
        return res.status(403).json({ error: 'This account has been disabled.' });
      }

      const claimed = await AdminInvite.findOneAndUpdate(
        {
          _id: invite._id,
          usedAt: null,
          revokedAt: null,
          expiresAt: { $gt: now },
        },
        {
          $set: { usedAt: now, usedByUid: existingFbUser.uid },
        },
        { returnDocument: 'after' }
      );
      if (!claimed) {
        return res.status(400).json({ error: 'This invite link has already been used or expired.' });
      }

      if (existingDbUser) {
        if (existingDbUser.role !== 'owner') {
          existingDbUser.role = 'admin';
        }
        existingDbUser.emailVerified = true;
        await existingDbUser.save();
      } else {
        await User.create({
          firebaseUid: existingFbUser.uid,
          email: invite.email,
          displayName: stripPlainText(displayName || existingFbUser.displayName || invite.email.split('@')[0]),
          role: 'admin',
          emailVerified: true,
          disabled: false,
        });
      }

      await safeAuditDirect({
        uid: existingFbUser.uid,
        email: invite.email,
        action: 'invite_accept',
        resource: 'admin_invites',
        resourceId: String(invite._id),
        summary: `Existing account accepted admin invite (${invite.email})`,
        ip: req.ip,
      });

      return res.json({
        ok: true,
        email: invite.email,
        requiresEmailVerification: false,
      });
    }

    // No Firebase account exists yet: strong password is required to create one
    if (!password) {
      return res.status(400).json({ error: PASSWORD_POLICY_MESSAGE });
    }
    const pwCheck = evaluatePassword(password, invite.email);
    if (!pwCheck.isValid) {
      return res.status(400).json({ error: pwCheck.error });
    }

    const claimed = await AdminInvite.findOneAndUpdate(
      {
        _id: invite._id,
        usedAt: null,
        revokedAt: null,
        expiresAt: { $gt: now },
      },
      {
        $set: { usedAt: now },
      },
      { returnDocument: 'after' }
    );
    if (!claimed) {
      return res.status(400).json({ error: 'This invite link has already been used or expired.' });
    }

    const safeName = stripPlainText(displayName || invite.email.split('@')[0]).slice(0, 120);
    // Mark email verified ONLY if the invite link was actually delivered by email.
    const markEmailVerified = Boolean(claimed.emailSent);

    let createdFbUser;
    try {
      createdFbUser = await auth.createUser({
        email: invite.email,
        password,
        displayName: safeName,
        emailVerified: markEmailVerified,
      });
    } catch (err) {
      // Revert single-use claim if Firebase account creation failed
      await AdminInvite.updateOne({ _id: claimed._id }, { $set: { usedAt: null, usedByUid: '' } });
      if (err?.code === 'auth/email-already-exists') {
        return res.status(409).json({
          error: 'An account already exists for this email. Please sign in with your existing password.',
          code: 'EXISTING_ACCOUNT_SIGNIN_REQUIRED',
        });
      }
      if (err?.code === 'auth/invalid-password') {
        return res.status(400).json({ error: PASSWORD_POLICY_MESSAGE });
      }
      throw err;
    }

    claimed.usedByUid = createdFbUser.uid;
    await claimed.save();

    await User.findOneAndUpdate(
      { firebaseUid: createdFbUser.uid },
      {
        $setOnInsert: {
          firebaseUid: createdFbUser.uid,
          email: invite.email,
        },
        $set: {
          displayName: safeName,
          role: 'admin',
          emailVerified: markEmailVerified,
          disabled: false,
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    await safeAuditDirect({
      uid: createdFbUser.uid,
      email: invite.email,
      action: 'invite_accept',
      resource: 'admin_invites',
      resourceId: String(claimed._id),
      summary: `New admin account created via invite (${invite.email}, verified=${markEmailVerified})`,
      ip: req.ip,
    });

    res.status(201).json({
      ok: true,
      email: invite.email,
      requiresEmailVerification: !markEmailVerified,
    });
  } catch (err) {
    next(err);
  }
});

// Authenticated admin session routes below
router.use(requireAdminSession);

router.get('/me', (req, res) => {
  res.json({
    user: serializeAdminUser(req.user),
    csrfToken: req.adminSession.csrfToken,
    session: {
      id: String(req.adminSession._id),
      createdAt: req.adminSession.createdAt,
      lastActivityAt: req.adminSession.lastActivityAt,
      expiresAt: req.adminSession.expiresAt,
      reauthAt: req.adminSession.reauthAt,
      reauthExpiresAt: new Date(new Date(req.adminSession.reauthAt).getTime() + REAUTH_MAX_AGE_MS),
    },
  });
});

// POST /api/admin/auth/reauth — refresh password confirmation timestamp (within 10-min step-up window)
router.post('/reauth', adminSessionLimiter, async (req, res, next) => {
  try {
    const parsed = adminSessionLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Sign-in token is required.' });
    }

    const auth = getFirebaseAuth();
    let decoded;
    try {
      decoded = await auth.verifyIdToken(parsed.data.idToken, true);
    } catch {
      return res.status(401).json({ error: 'Could not verify your password. Please try again.' });
    }

    const claims = validateAdminFirebaseClaims(decoded);
    if (!claims.ok) {
      return res.status(claims.status).json({ error: claims.error });
    }
    if (claims.uid !== req.user.firebaseUid || claims.email !== req.user.email.toLowerCase()) {
      return res.status(403).json({ error: 'Please confirm using your own account password.' });
    }

    req.adminSession.reauthAt = new Date(claims.authTimeMs);
    await req.adminSession.save();

    await writeAuditLog(req, 'reauth', 'admin_session', req.adminSession._id, 'Password confirmed');

    res.json({
      ok: true,
      reauthAt: req.adminSession.reauthAt,
      reauthExpiresAt: new Date(req.adminSession.reauthAt.getTime() + REAUTH_MAX_AGE_MS),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    await AdminSession.deleteOne({ _id: req.adminSession._id });
    clearAdminCookieHeader(res);
    await writeAuditLog(req, 'logout', 'admin_session', req.adminSession._id, 'Signed out of admin panel');
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/logout-all', async (req, res, next) => {
  try {
    await revokeUserAdminSessions(req.user.firebaseUid);
    clearAdminCookieHeader(res);
    await writeAuditLog(
      req,
      'logout_all',
      'admin_session',
      req.user.firebaseUid,
      'Signed out of all admin sessions and revoked tokens'
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/sessions', async (req, res, next) => {
  try {
    const now = new Date();
    const sessions = await AdminSession.find({
      firebaseUid: req.user.firebaseUid,
      expiresAt: { $gt: now },
    })
      .sort({ lastActivityAt: -1 })
      .limit(50)
      .lean();
    res.json({
      items: sessions.map((s) => serializeSessionSummary(s, req.adminSession._id)),
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/sessions/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid session ID.' });
    }
    const deleted = await AdminSession.findOneAndDelete({
      _id: req.params.id,
      firebaseUid: req.user.firebaseUid,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    const isCurrent = String(deleted._id) === String(req.adminSession._id);
    if (isCurrent) {
      clearAdminCookieHeader(res);
    }
    await writeAuditLog(req, 'session_revoke', 'admin_session', deleted._id, 'Revoked admin session');
    res.json({ ok: true, currentRevoked: isCurrent });
  } catch (err) {
    next(err);
  }
});

export default router;
