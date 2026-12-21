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
/client/public       # logo-header.png (website), logo.png (original), and favicons (favicon.ico, PNG icons)
/server              # Express REST API + Mongoose 9 models + Firebase Admin + Cloudinary uploads
/deployment          # Deployment configs (Nginx, MongoDB schema reference)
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

## Image Storage on Hostinger

By default (`IMAGE_STORAGE=local`), uploaded images are saved on the backend server disk inside `UPLOAD_DIR/YYYY/MM/` and served at `https://api.kathgolapitoursandtravels.com/uploads/...`. Old Cloudinary image links keep working.

- **Important Hostinger note:** When you redeploy a Node.js Web App, Hostinger may clear files inside the app folder. If Hostinger provides a persistent folder outside the deployed app folder, set `UPLOAD_DIR` in `/server/.env` to that full path (for example, `/home/<user>/kathgolapi-uploads`).
- **How to test persistence:** Upload a test image in `/admin`, confirm it opens on the website, then redeploy `/server` and refresh the page to confirm the image is still there. Also check `https://api.kathgolapitoursandtravels.com/api/health` and verify `"imageStorage": "local"` and `"uploadsWritable": true`.
- **Backup uploads:** Run `cd server && npm run backup-uploads` to create a timestamped backup archive inside `backups/` next to `UPLOAD_DIR`.
- **Switch back to Cloudinary:** Set `IMAGE_STORAGE=cloudinary` along with `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `/server/.env`, then restart `/server`.

---

## Troubleshooting

- **`NEXT_PUBLIC_*` variables must be set before building `/client`:** Next.js embeds these values into the frontend bundle during `npm run build`. If you add or change any `NEXT_PUBLIC_*` variable later, rebuild and redeploy `/client`.
- **Deploy `/server` first:** Start the backend app first and confirm `https://api.kathgolapitoursandtravels.com/api/health` returns `{ "ok": true }` before building or testing `/client`.
- **Keep captcha settings matched:** `CAPTCHA_PROVIDER` (on `/server`) and `NEXT_PUBLIC_CAPTCHA_PROVIDER` (on `/client`) must match—both `none` by default, or both `turnstile` only after setting both `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.

---

## Security Checklist

- [x] Firebase ID token verified server-side with `firebase-admin` (`verifyIdToken(token, true)`) + MongoDB role check on every protected route.
- [x] Separate `/admin/login` with no public admin sign-up; one-time `create-admin` script reads `FIRST_ADMIN_EMAIL`.
- [x] Strict Zod `.strict()` input validation rejecting unknown fields on all write endpoints.
- [x] `express-mongo-sanitize` prevents NoSQL injection.
- [x] `sanitize-html` cleans rich text both before saving (server) and before rendering (client).
- [x] `helmet` with Content Security Policy and `X-Powered-By` disabled (`poweredByHeader: false` in Next.js too).
- [x] Strict CORS allow-list (`www.`, apex, `http://localhost:3000`) — never `*`.
- [x] Rate limiting on auth, uploads, and public form endpoints + honeypot & real Cloudflare Turnstile widget (`NEXT_PUBLIC_CAPTCHA_PROVIDER=turnstile` + `NEXT_PUBLIC_TURNSTILE_SITE_KEY`; server logs a startup warning if `CAPTCHA_PROVIDER` is `turnstile`/`recaptcha` without its secret key).
- [x] Admin-only image uploads (`IMAGE_STORAGE=local` default or `cloudinary`), checked by real file bytes (JPG/PNG/WebP, max 5 MB), random filenames inside `UPLOAD_DIR/YYYY/MM/`, path-traversal protection, optional `sharp` WebP resizing + thumbnails, and automatic cleanup on replace/delete.
- [x] Package currency is locked to `BDT` (`৳`) on both admin UI and server; numbers and animated counters use `en-IN` grouping.
- [x] Admin audit log recording every create, update, delete, and upload action.
- [x] `.env*` (except `.env.example`) and service account keys excluded in `.gitignore`.
- [x] Server upgraded to `multer` 2.x, `zod` 4.x, and `mongoose` 9.x (`npm audit` inside `/server`: 0 critical, 0 high, 8 moderate transitive advisories from `firebase-admin` 13.x). Run `npm audit` inside `/client` after installing client dependencies before going live.
