# Deploying IMA Far East Ltd. to Cloudflare

This project is fully configured for **Cloudflare Workers (Static Assets + API Worker)** and **Cloudflare Pages (Static Assets + Pages Functions)**.
The **IFEL AI Assistant** runs server-side at the Cloudflare edge via the shared handler in `shared/assistant.ts` so `GEMINI_API_KEY` stays encrypted and is never exposed to the browser.

All 444 static assets (WebP/PNG renders, PDF catalogs, and MP4 video) are verified under Cloudflare's 25 MiB per-file limit (largest file is 9.1 MB).

---

## Option 1: Cloudflare Workers + Git Integration (Recommended)

1. Push this repository to **GitHub** or **GitLab**.
2. Open **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Import a repository**.
3. Use these settings:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Node version:** `22` (auto-detected via `.node-version` / `.nvmrc`)
4. Add your encrypted secret so **IFEL AI** works live:
   - Open your Worker → **Settings** → **Variables and Secrets** → **Add**
   - Type: **Secret**
   - Name: `GEMINI_API_KEY`
   - Value: *(your Gemini API key from Google AI Studio)*
5. Click **Save and Deploy**.

`wrangler.jsonc` automatically:
- Runs `worker/index.ts` first for `/api/*` (`GET /api/health`, `POST /api/assistant/chat`)
- Serves `./dist` from Cloudflare's edge with `"not_found_handling": "single-page-application"` so deep routes (`/machines/890b-phoenix`, `/brands/nexia`, `/about`, `/gallery`, `/solutions`, `/service`, `/contact`) work on direct refresh.

### Deploy via CLI (Workers)
```bash
npm install
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npm run deploy:cloudflare
```

---

## Option 2: Cloudflare Pages (Git or Direct Upload)

1. Open **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Use these build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment Variable:** `NODE_VERSION` = `22`
3. Add your encrypted secret:
   - **Pages Project** → **Settings** → **Variables and Secrets** → **Add** (Production & Preview)
   - Type: **Secret**
   - Name: `GEMINI_API_KEY`
   - Value: *(your Gemini API key)*
4. Click **Save and Deploy**.

Cloudflare Pages automatically picks up:
- `functions/api/health.ts` → `GET /api/health`
- `functions/api/assistant/chat.ts` → `POST /api/assistant/chat`
- `public/_routes.json` → routes only `/api/*` to Functions (all static images/PDFs/videos stay on the CDN)
- `public/_redirects` → SPA fallback for client routes
- `public/_headers` → edge caching and security headers (`Cache-Control: no-store` on `/api/*`)

### Deploy via CLI (Pages)
```bash
npm install
npx wrangler login
npm run deploy:pages
```
*(Remember to add `GEMINI_API_KEY` as a Secret in the Pages Dashboard under Settings → Variables and Secrets.)*

---

## Custom Domain & SEO (Optional)

Set `SITE_URL` (for example `https://imabangla.com`) in your Cloudflare build environment variables so `scripts/generate-seo.mjs` builds `sitemap.xml` and `robots.txt` for your live domain.

## Quick Verification After Deploy

1. Open `https://<your-domain>/api/health` — confirm `"ok": true` and `"aiConnected": true`.
2. Open the **IFEL AI** bot in the bottom-right corner and ask about any machine or contact person.
3. Refresh a deep route such as `https://<your-domain>/machines/typhoon-70` to confirm SPA routing works.

## Troubleshooting: "Could not detect a directory containing static files"

If Cloudflare's build log shows `No dependencies detected to cache`, an empty `Detected the following tools from environment:`, and `Could not detect a directory containing static files`:

1. **Push the project files at the root of your GitHub repo** (so `package.json` and `wrangler.jsonc` are at the top level — or set **Settings → Build → Root directory** in Cloudflare to the subfolder that contains them).
2. In **Settings → Build → Build configuration**, set:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
3. Confirm the Worker name matches `wrangler.jsonc` (`imafarestltd`).
4. Add `GEMINI_API_KEY` under **Settings → Variables and Secrets** as a **Secret** so the IFEL AI chatbot connects live.
