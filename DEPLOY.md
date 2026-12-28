# Deploying ClearPL Site ($0 Static Hosting)

This site compiles to pure static files in `dist/` with relative paths (`base: "./"`) and hash deep-linking (`#support`, `#privacy`, `#terms`, `#pricing`), so it works on any free static host with zero server configuration.

## 1. Before Deploying: Update Your Real Contact & Domain
Edit a single file: `src/config/siteConfig.ts`
- `companyName`
- `supportEmail`
- `siteUrl`
- `pricing` (`proMonthly`, `proAnnual`)

## 2. Option A — GitHub Pages (Recommended, $0, Auto-Deploy)
1. Create a public GitHub repository (e.g. `clearpl-ibcs-site`) and push this folder:
   ```powershell
   git remote add origin https://github.com/<your-user>/clearpl-ibcs-site.git
   git branch -M main
   git push -u origin main
   ```
2. In GitHub: **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. The included `.github/workflows/deploy-pages.yml` automatically builds and publishes to:
   - `https://<your-user>.github.io/clearpl-ibcs-site/`

## 3. Option B — Cloudflare Pages ($0, Global CDN)
1. Push this repo to GitHub (or upload `dist/` via Cloudflare Dashboard → Workers & Pages → Create → Pages).
2. Build settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Security headers from `public/_headers` are applied automatically.

## 4. URLs to Paste into Microsoft Partner Center (AppSource)
Replace `<BASE_URL>` with your deployed URL (e.g. `https://<your-user>.github.io/clearpl-ibcs-site/` or `https://clearpl.app/`):
- **Support URL:** `<BASE_URL>#support`
- **Privacy Policy URL:** `<BASE_URL>#privacy`
- **Terms / EULA URL:** `<BASE_URL>#terms`
- **Pricing / Demo URL:** `<BASE_URL>#pricing`
