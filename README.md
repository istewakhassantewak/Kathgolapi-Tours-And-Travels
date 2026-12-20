# Kathgolapi Tours and Travels

Full-stack tour & travel website for **Kathgolapi Tours and Travels** (`www.kathgolapitoursandtravels.com`).

- **Office Address:** JCX Business Tower, 5th Floor, Japan Street, Block-I, Bashundhara R/A, Dhaka-1229, Bangladesh
- **Production Frontend:** `https://www.kathgolapitoursandtravels.com` (`/client` — Next.js 15 App Router + React 19 + Tailwind CSS v4)
- **Production Backend API:** `https://api.kathgolapitoursandtravels.com` (`/server` — Node.js + Express + MongoDB Atlas/Mongoose + Firebase Admin + Cloudinary)

> **Zero Demo Data:** In `/client` and `/server`, all dynamic content (packages, destinations, themes, operators, blogs, banners, FAQs, monthly guides, stats, and contact info) comes strictly from **Admin Panel → Express API → MongoDB → Public Pages**. Empty sections stay hidden or show a clean empty state. Only fixed UI labels and the official Bashundhara R/A office address start in code.

---

## Project Structure

```
/client              # Next.js 15 App Router frontend + /admin panel + /account area
/server              # Express REST API + Mongoose models + Firebase Admin + Cloudinary uploads
/src                 # Live preview SPA (AI Studio preview environment)
/public/logo.jpg     # Official Kathgolapi Tours and Travels logo
```

---

## Local Setup

### 1. Start the Backend (`/server`)
```bash
cd server
cp .env.example .env
# Fill in MONGODB_URI, FIREBASE_*, CLOUDINARY_*, FIRST_ADMIN_EMAIL
npm install
npm start
```
Verify: `GET http://localhost:5000/api/health` returns `{ "ok": true }`.

### 2. Create the First Admin (Safe One-Time Script)
There is **no public admin sign-up**. Create the user in Firebase Authentication first (and verify their email), then set `FIRST_ADMIN_EMAIL` in `server/.env` and run:
```bash
cd server
npm run create-admin
```
Then sign in at `/admin/login`.

### 3. Start the Frontend (`/client`)
```bash
cd client
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000 and NEXT_PUBLIC_FIREBASE_*
npm install
npm run dev
```
Open `http://localhost:3000`.

---

## Environment Variables Reference

### `/server/.env` (see `server/.env.example`)
| Variable | Purpose |
|---|---|
| `NODE_ENV` | `production` or `development` |
| `PORT` | Server port (Hostinger injects this automatically; default `5000`) |
| `APP_URL` | `https://www.kathgolapitoursandtravels.com` |
| `API_URL` | `https://api.kathgolapitoursandtravels.com` |
| `CORS_ORIGINS` | Comma-separated allow-list (`https://www.kathgolapitoursandtravels.com,https://kathgolapitoursandtravels.com,http://localhost:3000`) — never `*` |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `FIREBASE_PROJECT_ID` | Firebase Admin project ID |
| `FIREBASE_CLIENT_EMAIL` | Firebase Admin service account email |
| `FIREBASE_PRIVATE_KEY` | Firebase Admin private key (keep `\n` escapes intact) |
| `FIRST_ADMIN_EMAIL` | Email promoted once by `npm run create-admin` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `CLOUDINARY_FOLDER` | Upload folder prefix (default `kathgolapi`) |
| `CAPTCHA_PROVIDER` | `turnstile`, `recaptcha`, or `none` |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret (when enabled) |
| `RECAPTCHA_SECRET_KEY` | Google reCAPTCHA v3 secret (when enabled) |
| `RECAPTCHA_MIN_SCORE` | Minimum reCAPTCHA score (default `0.5`) |

### `/client/.env.local` (see `client/.env.example`)
| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://www.kathgolapitoursandtravels.com` |
| `NEXT_PUBLIC_API_URL` | `https://api.kathgolapitoursandtravels.com` |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Web API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase app ID |
| `NEXT_PUBLIC_CAPTCHA_PROVIDER` | Must match server (`turnstile`, `recaptcha`, or `none`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public Turnstile site key |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | Public reCAPTCHA site key |

---

## Deploying to Hostinger Node.js Web Apps (from GitHub)

Deploy **`/server`** and **`/client`** as two separate Node.js Web Apps linked to the same GitHub repository:

### A) Backend API (`api.kathgolapitoursandtravels.com`)
- **Root Directory:** `server`
- **Node Version:** 20+
- **Install Command:** `npm ci --omit=dev`
- **Start Command:** `node server.js`
- **Env Vars:** Add all variables from `server/.env.example`.
- Verify `https://api.kathgolapitoursandtravels.com/api/health`.

### B) Frontend Website (`www.kathgolapitoursandtravels.com`)
- **Root Directory:** `client`
- **Node Version:** 20+
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Start Command:** `npm start`
- **Env Vars:** Add all `NEXT_PUBLIC_*` variables from `client/.env.example`.

### C) Firebase Authorized Domains
In **Firebase Console → Authentication → Settings → Authorized domains**, add:
- `www.kathgolapitoursandtravels.com`
- `kathgolapitoursandtravels.com`

---

## Security Checklist

- [x] Firebase ID token verified server-side with `firebase-admin` (`verifyIdToken(token, true)`) + MongoDB role check on every protected route.
- [x] Separate `/admin/login` with no public admin sign-up; one-time `create-admin` script reads `FIRST_ADMIN_EMAIL`.
- [x] Strict Zod `.strict()` input validation rejecting unknown fields on all write endpoints.
- [x] `express-mongo-sanitize` prevents NoSQL injection.
- [x] `sanitize-html` cleans rich text both before saving (server) and before rendering (client).
- [x] `helmet` with Content Security Policy and `X-Powered-By` disabled (`poweredByHeader: false` in Next.js too).
- [x] Strict CORS allow-list (`www.`, apex, `http://localhost:3000`) — never `*`.
- [x] Rate limiting on auth, uploads, and public form endpoints + honeypot & optional Turnstile/reCAPTCHA v3.
- [x] Backend-only Cloudinary uploads (admin only, JPG/PNG/WebP, max 5 MB) with automatic cleanup on replace/delete.
- [x] Admin audit log recording every create, update, delete, and upload action.
- [x] `.env*` (except `.env.example`) and service account keys excluded in `.gitignore`.
- [ ] Before going live, run `npm audit` inside both `/server` and `/client` after installing dependencies.
