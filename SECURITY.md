# Security Guide — Kathgolapi Tours and Travels

This document explains how this website is protected in simple words.

---

## 1. Security Headers (All Three Apps)

| Header | What it does | Where it is set |
|---|---|---|
| **Content-Security-Policy (CSP)** | Blocks unknown scripts and prevents attackers from putting the site inside another website (`frame-ancestors 'none'`). Allows Firebase Google sign-in on `/client`, email/password Firebase auth on `/admin`, your API images, Cloudinary images, Google Fonts, and Turnstile/reCAPTCHA. | `/client/next.config.mjs`, `/admin/next.config.mjs`, `/server/middleware/security.js` |
| **Strict-Transport-Security (HSTS)** | Tells browsers to always use HTTPS (`max-age=31536000; includeSubDomains; preload`) in production. | `/client/next.config.mjs`, `/admin/next.config.mjs`, `/server/middleware/security.js`, `/deployment/nginx.conf` |
| **X-Content-Type-Options: nosniff** | Stops browsers from guessing file types (helps stop script attacks). | All 3 apps + Nginx |
| **Referrer-Policy: strict-origin-when-cross-origin** | Shares less page URL info when clicking external links. | All 3 apps + Nginx |
| **X-Frame-Options: DENY** | Stops clickjacking (no site can embed your pages in an iframe). | All 3 apps + Nginx |
| **Cross-Origin-Opener-Policy** | `same-origin-allow-popups` on `/client` (keeps Google sign-in popup working) and `same-origin` on `/admin`. | `/client/next.config.mjs`, `/admin/next.config.mjs` |
| **Permissions-Policy** | Turns off camera, microphone, and location access. | All 3 apps + Nginx |
| **X-Robots-Tag / Cache-Control** | Stops search engines from indexing admin pages and prevents caching private admin data. | `/admin/next.config.mjs`, `/deployment/nginx.conf` (`admin.` block) |

### Separate `/admin` App Headers
`/admin/next.config.mjs` locks down `https://admin.kathgolapitoursandtravels.com` with strict headers:
- `X-Robots-Tag: noindex, nofollow, noarchive`
- `Cache-Control: no-store`
- `Cross-Origin-Opener-Policy: same-origin`
- CSP `frame-src 'none'` and `connect-src` restricted to `'self'`, `https://api.kathgolapitoursandtravels.com`, and Firebase email/password auth APIs (no Google popup or third-party scripts).

---

## 2. Rate Limits, Honeypot, and Proxy Setting

On `/server`:
- **Global API limit:** 300 requests per 15 minutes per IP.
- **Public enquiry forms (`POST /api/public/leads`):** 10 submissions per 15 minutes per IP.
- **Customer auth routes (`/api/auth/sync`, `/api/user/logout-all`):** 20 requests per 15 minutes per IP.
- **Admin sign-in / re-auth:** 15 attempts per 15 minutes per IP.
- **Admin invites:** 15 requests per 15 minutes per IP.
- **Image uploads:** 30 uploads per 15 minutes per IP.
- **Honeypot field:** Hidden spam trap field on public enquiry forms rejects bots automatically (`400 Submission rejected.`).
- **Hostinger `TRUST_PROXY`:** Set `TRUST_PROXY=1` in `/server/.env` so Express reads the real visitor IP from Hostinger's single reverse proxy (never spoofed blindly). For direct local testing with no proxy, set `TRUST_PROXY=false`.

---

## 3. No Stack Traces or Secrets

- The server error handler returns short, friendly messages only — **never** stack traces or internal database details.
- Malformed JSON returns `400 Invalid request body.`
- Duplicate database entries return `409 This item already exists.`
- `X-Powered-By` is turned off in both Express and Next.js.
- Secrets stay only inside server `.env` files. Real `.env` files and service keys are ignored in `.gitignore`.
- Customer Firebase ID tokens are sent as `Authorization: Bearer` headers and are **never** copied into `localStorage` or custom cookies.

---

## 4. Access Control & Data Isolation

- **Public forms:** Validated strictly with Zod `.strict()` (unknown fields rejected). Price fields are stripped from all public GET responses.
- **Customer routes (`/api/user/*`):** Require a verified Firebase ID token (`requireAuth`). Customers see only their own saved packages and their own enquiries. Enquiries match by email **only when the email is verified**. Internal staff notes (`internalNotes`) and old `budget` values are never returned to customers.
- **Customer logout everywhere:** `POST /api/user/logout-all` calls `revokeRefreshTokens` on Firebase and deletes any admin sessions for that user.
- **Admin routes (`/api/admin/*`):** Require the server-side HttpOnly cookie (`__Host-kt_admin` in production), strict `Origin === ADMIN_ORIGIN`, and per-session `X-CSRF-Token` on writes. Bearer tokens are rejected.
- **Owner protection:** Exactly one owner (`OWNER_EMAIL`). Nobody can change, demote, disable, or delete the owner through the API or UI. Only the owner can invite, promote, demote, or remove admins.

---

## 5. Firebase Console Checklist (Do Before Going Live)

Go to **Firebase Console → Authentication → Settings** (and Google Cloud Console for the API key):

- [ ] **Password policy (Require):** Turn on **Password Policy → Enforcement mode: Require**. Set minimum length to **12 characters** and require uppercase letter, lowercase letter, number, and special symbol.
- [ ] **Email enumeration protection:** Turn **ON** (*User actions → Email enumeration protection*) so attackers cannot guess which emails have accounts.
- [ ] **One account per email:** Set *Create multiple accounts for each identity provider* to **Link accounts that use the same email** (one account per email address).
- [ ] **Authorized domains:** Keep only the domains you actually use:
  - `www.kathgolapitoursandtravels.com`
  - `kathgolapitoursandtravels.com`
  - `admin.kathgolapitoursandtravels.com`
  - Remove temporary preview or test domains before going live.
- [ ] **Restrict Browser API key to your domains:** In **Google Cloud Console → APIs & Services → Credentials**, open your Firebase Web API key → **Application restrictions → Websites** and allow only:
  - `https://www.kathgolapitoursandtravels.com/*`
  - `https://kathgolapitoursandtravels.com/*`
  - `https://admin.kathgolapitoursandtravels.com/*`
  - (Add `http://localhost:3000/*` and `http://localhost:3001/*` only while developing locally, then remove them in production.)
- [ ] **Sign-in providers:** Keep **Email/Password** and **Google** enabled for customers. (Admin app code allows email + password only.)

---

## 6. Current Test & Rollback Note

- Static route checks and unit tests live in `/server/tests/stage3-auth.test.js`, `/server/tests/stage5-customer-auth.test.js`, and `/server/tests/stage6-route-security.test.js`.
- Run `node --test server/tests/*.test.js` after any auth or route change.
- Run `npm audit --omit=dev` inside `/client`, `/admin`, and `/server` before every production deploy.
- **Public site isolation:** `/client` contains no admin pages, admin components, or links to the admin site. `www.kathgolapitoursandtravels.com/admin` returns `404`, and the admin panel runs only on `admin.kathgolapitoursandtravels.com`.
