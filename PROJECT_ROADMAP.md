# Brand Vault (`aetherdynamics.net`) — SEO & Revenue Growth Project

## Project Goal
Turn `https://www.aetherdynamics.net` from an unindexed multi-theme sandbox into a focused, trustworthy, search-indexed conversion funnel for **PDF-to-Excel / Bank Statement Conversion**, **StatementVault ($67)**, and **ReconVault ($47)**.

---

## Completed Technical & Conversion Fixes (Codebase: `E:\brand-vault`)

### 1. Crawlability, Canonicalization & Indexing
- Added permanent 308 host redirect in `next.config.ts`: `aetherdynamics.net/*` → `https://www.aetherdynamics.net/*` (eliminates apex vs `www` duplicate indexing).
- Expanded `app/sitemap.ts` to index all live routes: `/`, `/shop`, `/tools`, `/tools/pdf-to-excel`, `/tools/pain-point-builder`, `/tools/ein`, `/tools/compliance`, `/tools/operating-agreement`, `/tools/registered-agent`, `/forms`, `/blog`, all `/blog/[slug]` articles, all `/convert/[bank]` guides, all 50 `/llc-search/[state]` pages, `/about`, `/privacy-policy`, `/terms`.
- Added `public/llms.txt` for AI search discovery.
- Normalized Stripe fallback `origin` URLs across all `/api/checkout/*` routes to `https://www.aetherdynamics.net`.

### 2. On-Page Metadata & Structured Data
- Removed duplicate `| Brand Vault` suffixes on all child routes (since `app/layout.tsx` applies `template: '%s | Brand Vault'`).
- Added `alternates.canonical` across all indexable routes.
- Added SSR `layout.tsx` metadata wrappers for `'use client'` routes:
  - `app/shop/layout.tsx` (`SoftwareApplication` JSON-LD + keyword-aligned title/description)
  - `app/shop/success/layout.tsx` (`noindex, nofollow`)
  - `app/tools/pdf-to-excel/layout.tsx` (`SoftwareApplication` JSON-LD)
  - `app/tools/pain-point-builder/layout.tsx`
- Marked `/support` as `noindex, follow` and kept `/start` as `noindex, nofollow`.
- Added `Organization` + `WebSite` JSON-LD on `app/page.tsx` and `Article` JSON-LD on `app/blog/[slug]/page.tsx`.
- Removed `<AdBanner>` from `app/page.tsx` so AdSense does not compete with conversion spotlights.

### 3. High-Intent Programmatic SEO Pages
- Created `lib/bank-converters.ts` + `app/convert/[bank]/page.tsx` targeting 7 commercial-intent queries (`Chase`, `Bank of America`, `Wells Fargo`, `Citibank`, `Capital One`, `Mercury`, `Amex`) with `FAQPage` + `SoftwareApplication` JSON-LD and direct CTAs into `/tools/pdf-to-excel` and `/shop`.

### 4. Revenue Leak & Trust Fixes
- Moved `statement-vault-v1.0.zip` and `recon-vault-v1.0.zip` out of `public/downloads/` into `private-downloads/` (no longer publicly downloadable at `/downloads/*.zip`).
- Added `app/api/checkout/shop-verify/route.ts` and `app/api/download/route.ts` to verify `session.payment_status === 'paid'` and purchased product/price ID via Stripe before serving `.zip` files.
- Rewrote `app/shop/success/page.tsx` to verify payment on load and handle `concierge` subscriptions cleanly without triggering fake zip downloads.
- Added live sample output table + mathematical balance audit proof + *"Test Your PDF Free (3 Uses)"* CTA on `app/shop/page.tsx`.

---

## Remaining Manual / External Steps (Next Conversation Checklist)

1. **Deploy & Verify Live:**
   - Review `git status` and `git diff` in `E:\brand-vault`.
   - Commit and `git push origin main` (currently live Vercel is behind local commits, so `/tools/pdf-to-excel` was 404).
   - Verify in Vercel Dashboard → Domains that `brandvault.aetherdynamics.net` (currently returning 502) is either configured or removed, and apex `aetherdynamics.net` redirects cleanly to `https://www.aetherdynamics.net`.
2. **Google Search Console:**
   - Verify property `https://www.aetherdynamics.net` in GSC (Google verification meta tag is already in `app/layout.tsx`).
   - Submit `https://www.aetherdynamics.net/sitemap.xml` and request indexing on `/`, `/shop`, `/tools/pdf-to-excel`, and `/convert/*`.
3. **Product & Distribution:**
   - Upgrade `StatementVault-Desktop.html` (or bundle a local Node/Tauri/Electron binary using `pdf-parse` / `pdf.js`) so desktop offline parsing handles compressed `FlateDecode` bank PDFs automatically without needing copy-paste fallback.
   - Record a 15-second demo GIF/video showing a redacted Chase/Mercury PDF converting to Excel/QuickBooks with `0¢ Discrepancy` and embed it on `/shop` and `/tools/pdf-to-excel`.
   - Start targeted distribution: Reddit (`r/bookkeeping`, `r/QuickBooks`, `r/smallbusiness` via helpful workflow demos) and direct outreach to 20 bookkeepers/CPAs offering free batch testing.
