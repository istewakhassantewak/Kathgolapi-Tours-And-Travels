# Kathgolapi Tours and Travels

Full-stack tour & travel website for **Kathgolapi Tours and Travels** (`www.kathgolapitoursandtravels.com`).

- **Office Address:** JCX Business Tower, 5th Floor, Japan Street, Block-I, Bashundhara R/A, Dhaka-1229, Bangladesh
- **Production Public Site:** `https://www.kathgolapitoursandtravels.com` (`/client` — Next.js 15 App Router + React 19 + Tailwind CSS v4)
- **Production Admin Panel:** `https://admin.kathgolapitoursandtravels.com` (`/admin` — separate Next.js 15 App Router app, `noindex`, locked behind session cookie)
- **Production Backend API:** `https://api.kathgolapitoursandtravels.com` (`/server` — Node.js + Express + MongoDB Atlas/Mongoose + Firebase Admin + local/Cloudinary uploads)

> **Zero Demo Data:** All dynamic content (packages, destinations, themes, operators, blogs, banners, FAQs, monthly guides, stats, and contact info) comes strictly from **Admin Panel → Express API → MongoDB → Public Pages**. Empty sections stay hidden or show a clean empty state. Only fixed UI labels and the official Bashundhara R/A office address start in code.

---

## Project Structure

```
/client              # Public Next.js 15 site (no admin code or /admin route — returns 404)
/client/public       # logo-header.png (website), logo.png (original), and favicons
/admin               # Separate Next.js 15 Admin Panel (port 3001 local, admin.kathgolapitoursandtravels.com prod)
/server              # Express REST API + Mongoose 9 models + Firebase Admin + uploads
/deployment          # Deployment configs (Nginx, MongoDB schema reference)
```

---

## Local Setup

### 1. Start the Backend (`/server`)
```bash
cd server
cp .env.example .env
# Fill in MONGODB_URI, FIREBASE_*, OWNER_EMAIL, ADMIN_ORIGIN, CORS_ORIGINS
npm install
npm start
```
Verify: `GET http://localhost:5000/api/health` returns `{ "ok": true }`.

### 2. Set the Owner (Safe One-Time Script)
There is **no public admin sign-up** and **no Google sign-in on `/admin`**. Create the owner account in Firebase Authentication (email + password, verified email), set `OWNER_EMAIL` in `server/.env`, and run:
```bash
cd server
npm run create-owner
```
Then add additional admins from **Team** in the admin panel (invite-only, owner only).

### 3. Start the Public Site (`/client`)
```bash
cd client
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000 and NEXT_PUBLIC_FIREBASE_*
npm install
npm run dev
```
Open `http://localhost:3000`.

### 4. Start the Separate Admin App (`/admin`)
```bash
cd admin
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000 and NEXT_PUBLIC_FIREBASE_*
npm install
npm run dev
```
Open `http://localhost:3001`.

---

## Environment Variables Reference

### `/server/.env` (see `server/.env.example`)
| Variable | Purpose |
|---|---|
| `NODE_ENV` | `production` or `development` |
| `PORT` | Server port (Hostinger injects this automatically; default `5000`) |
| `APP_URL` | `https://www.kathgolapitoursandtravels.com` |
| `API_URL` | `https://api.kathgolapitoursandtravels.com` |
| `ADMIN_ORIGIN` | `https://admin.kathgolapitoursandtravels.com` (strict single origin for admin CORS + CSRF Origin check; default `http://localhost:3001` in dev) |
| `CORS_ORIGINS` | Comma-separated public allow-list (`https://www.kathgolapitoursandtravels.com,https://kathgolapitoursandtravels.com,http://localhost:3000`) — never `*` |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `FIREBASE_PROJECT_ID` | Firebase Admin project ID |
| `FIREBASE_CLIENT_EMAIL` | Firebase Admin service account email |
| `FIREBASE_PRIVATE_KEY` | Firebase Admin private key (keep `\n` escapes intact) |
| `OWNER_EMAIL` | Exact email of the single Owner account (`npm run create-owner`) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | Optional SMTP settings for lead notifications and admin invite emails |
| `IMAGE_STORAGE` | `local` (default, saves to server disk) or `cloudinary` |
| `UPLOAD_DIR` | Folder path for local uploads (default `./uploads`; can be any absolute path) |
| `PUBLIC_UPLOAD_PATH` | Public URL prefix for served uploads (default `/uploads`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (only when `IMAGE_STORAGE=cloudinary`) |
| `CLOUDINARY_API_KEY` | Cloudinary API key (only when `IMAGE_STORAGE=cloudinary`) |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (only when `IMAGE_STORAGE=cloudinary`) |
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

### `/admin/.env.local` (see `admin/.env.example`)
| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://api.kathgolapitoursandtravels.com` |
| `NEXT_PUBLIC_ADMIN_URL` | `https://admin.kathgolapitoursandtravels.com` |
| `NEXT_PUBLIC_PUBLIC_SITE_URL` | `https://www.kathgolapitoursandtravels.com` |
| `NEXT_PUBLIC_UPLOAD_PATH` | `/uploads` |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Web API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase app ID |

---

## Deploying to Hostinger Node.js Web Apps (from GitHub)

Deploy **`/server`**, **`/client`**, and **`/admin`** as **three separate Node.js Web Apps** linked to the same GitHub repository:

### A) Backend API (`api.kathgolapitoursandtravels.com`)
- **Root Directory:** `server`
- **Node Version:** 20+
- **Install Command:** `npm ci --omit=dev`
- **Start Command:** `node server.js`
- **Env Vars:** Add all variables from `server/.env.example` (including `OWNER_EMAIL`, `ADMIN_ORIGIN`, and `CORS_ORIGINS`).
- Verify `https://api.kathgolapitoursandtravels.com/api/health`.

### B) Public Website (`www.kathgolapitoursandtravels.com`)
- **Root Directory:** `client`
- **Node Version:** 20+
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Start Command:** `npm start`
- **Env Vars:** Add all `NEXT_PUBLIC_*` variables from `client/.env.example`.

### C) Admin Panel (`admin.kathgolapitoursandtravels.com`) — Third Hostinger Web App
- **Root Directory:** `admin`
- **Node Version:** 20+
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Start Command:** `npm start` (set `PORT` or let Hostinger inject `PORT`; default local port is `3001`)
- **Env Vars:** Add all `NEXT_PUBLIC_*` variables from `admin/.env.example`.
- `admin/next.config.mjs` already sends `X-Robots-Tag: noindex, nofollow, noarchive`, `X-Frame-Options: DENY`, and `Cache-Control: no-store`.

> **Fallback if your Hostinger plan does not allow a third Node.js Web App:** You can serve the admin app from the client app using Next.js hostname middleware (`admin.kathgolapitoursandtravels.com` vs `www.kathgolapitoursandtravels.com`) with the exact same security rules (cookie session, CSRF, `noindex`, no link from `www`, and 404 on `www/admin`). Ask before enabling this fallback.

### D) Firebase Authorized Domains
In **Firebase Console → Authentication → Settings → Authorized domains**, add:
- `www.kathgolapitoursandtravels.com`
- `kathgolapitoursandtravels.com`
- `admin.kathgolapitoursandtravels.com`

---

## Image Storage on Hostinger

By default (`IMAGE_STORAGE=local`), uploaded images are saved on the backend server disk inside `UPLOAD_DIR/YYYY/MM/` and served at `https://api.kathgolapitoursandtravels.com/uploads/...`. Old Cloudinary image links keep working.

- **Important Hostinger note:** When you redeploy a Node.js Web App, Hostinger may clear files inside the app folder. If Hostinger provides a persistent folder outside the deployed app folder, set `UPLOAD_DIR` in `/server/.env` to that full path (for example, `/home/<user>/kathgolapi-uploads`).
- **How to test persistence:** Upload a test image in the admin panel, confirm it opens on the website, then redeploy `/server` and refresh the page to confirm the image is still there. Also check `https://api.kathgolapitoursandtravels.com/api/health` and verify `"imageStorage": "local"` and `"uploadsWritable": true`.
- **Backup uploads:** Run `cd server && npm run backup-uploads` to create a timestamped backup archive inside `backups/` next to `UPLOAD_DIR`.
- **Switch back to Cloudinary:** Set `IMAGE_STORAGE=cloudinary` along with `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `/server/.env`, then restart `/server`.

---

## Troubleshooting

- **`NEXT_PUBLIC_*` variables must be set before building `/client` and `/admin`:** Next.js embeds these values into the frontend bundle during `npm run build`. If you add or change any `NEXT_PUBLIC_*` variable later, rebuild and redeploy that app.
- **Deploy `/server` first:** Start the backend app first and confirm `https://api.kathgolapitoursandtravels.com/api/health` returns `{ "ok": true }` before building or testing `/client` or `/admin`.
- **Admin cookie across subdomains:** Admin sessions use an HttpOnly `SameSite=Strict` cookie (`__Host-kt_admin` in production, `kt_admin_dev` on localhost). Make sure both `admin.kathgolapitoursandtravels.com` and `api.kathgolapitoursandtravels.com` share the same root domain over HTTPS.
- **Keep captcha settings matched:** `CAPTCHA_PROVIDER` (on `/server`) and `NEXT_PUBLIC_CAPTCHA_PROVIDER` (on `/client`) must match—both `none` by default, or both `turnstile` only after setting both `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.

---

## Security Checklist

- [x] Separate `/admin` Next.js app on `admin.kathgolapitoursandtravels.com` with `noindex`, `no-store`, and `X-Frame-Options: DENY`. Public `/client` has zero admin code, zero admin links, and returns `404` on `/admin`.
- [x] Exactly one Owner (`OWNER_EMAIL`, `npm run create-owner`). Only the Owner can invite, promote, demote, or remove admins. No API or UI can alter or delete the Owner.
- [x] Admin sign-in is email + password only (no Google sign-in, no public sign-up). Firebase uses `inMemoryPersistence` and signs out immediately after creating the server session cookie.
- [x] Server-side HttpOnly session cookie (`__Host-kt_admin` in prod, `kt_admin_dev` on localhost; `SameSite=Strict`, `Path=/`, no `Domain`, no `Max-Age`), SHA-256 hash stored in MongoDB with TTL, 30-min idle / 8-hr max timeout. Admin routes reject Bearer tokens.
- [x] Per-session CSRF token kept in memory and sent via `X-CSRF-Token` on writes, plus strict `Origin === ADMIN_ORIGIN` check and path-scoped CORS.
- [x] Step-up password re-check (`REAUTH_REQUIRED` if last sign-in was over 10 minutes ago) for sensitive/destructive actions.
- [x] Strict Zod `.strict()` input validation rejecting unknown fields on all write endpoints.
- [x] `express-mongo-sanitize` prevents NoSQL injection; `sanitize-html` cleans rich text on server and public client.
- [x] `helmet` with Content Security Policy and `X-Powered-By` disabled (`poweredByHeader: false` in both Next.js apps).
- [x] Rate limiting on auth, uploads, and public form endpoints + honeypot & optional Cloudflare Turnstile.
- [x] Admin-only image uploads (`IMAGE_STORAGE=local` default or `cloudinary`), checked by real file bytes (JPG/PNG/WebP, max 5 MB), path-traversal protection, and automatic cleanup on replace/delete.
- [x] No prices, fares, fees, or budgets shown or collected anywhere on the public site, forms, emails, CSV exports, or admin forms.
- [x] Admin audit log recording every create, update, delete, invite, session, and upload action.
- [x] `.env*` (except `.env.example`) and service account keys excluded in `.gitignore`.
