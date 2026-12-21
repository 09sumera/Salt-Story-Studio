# Handover

## Current state

Phases A through J (including Phase I client-brief content recovery) are complete while preserving the Next.js App Router, MongoDB Atlas/Mongoose foundation, global brand palette (`#FFF1B5`, `#C1DBE8`, `#43302E`), and typography stack. Server-rendered content uses client boundaries only where interaction, browser storage, or animation requires them. All project previews and portfolio studies use local typed conceptual/personal data; no commercial clients, testimonials, awards, results, or social URLs are fabricated.

### Homepage sections

1. Branded one-time intro: "Adding a pinch of creativity…"
2. Oversized ribbon-art hero with headline, copy, and CTAs
3. Continuous services marquee (pauses offscreen and under reduced motion)
4. Agency introduction with editorial copy
5. "What's cooking?" Creative Kitchen interactive exhibition with six independently selectable service objects
6. "Fresh from our kitchen." featured conceptual studies linked directly from the centralized `projectRegistry` to `/work/[slug]`
7. Six typography-led differentiators
8. Build Your Brand interactive recipe composer with versioned `localStorage` persistence and Contact route CTA
9. Closing CTA and footer

`src/config/site.ts` contains footer navigation and social channel entries with `null` URLs until client links are supplied.

## Phase D — Creative Kitchen

`CreativeKitchenSlot` is the shared client-side interaction controller. Typed service content lives in `serviceRegistry` (`src/data/kitchen-services.ts`); custom artwork lives in `src/components/kitchen/KitchenArtwork.tsx`. Focus panels intentionally display a curated subset (`deliverables.slice(0, 4)`) so the stage panel stays legible and usable while `/services/[slug]` exposes all 76 client-brief deliverables. Rapid transitions kill prior GSAP timelines with a transition token; Escape closes and returns focus to the originating trigger. Reduced motion skips entrance and layout travel animation.

## Phase E — Build Your Brand

`BrandRecipeSlot` reuses `serviceRegistry` (`kitchenServices`) and `KitchenArtwork`. `src/lib/brand-recipe.ts` manages registry validation, deduplication, deterministic summaries across all 64 ingredient combinations, and versioned `salt-story:brand-recipe:v1` storage with SSR-safe `useSyncExternalStore` and in-memory fallback. No personal data is stored or transmitted.

## Phase F + G — Homepage refinement and QA

- Cleared GSAP entrance transform on the Creative Kitchen heading so focus mode aligns cleanly above the selected artwork.
- Marquee pauses offscreen and stops under reduced motion; touch targets retain minimum 44px heights.
- Mobile Kitchen uses a distinct two-column, three-row composition verified free of overlap at 360px and 390px.

## Phase H — About, Process and Industries

- `/about` renders the editorial studio story, salt metaphor, **client-supplied Mission, Vision, and Founder's Note (Likhith P Arya)**, philosophy, six core values, labeled founder portrait placeholder, five departments, and Contact CTA. Provisional mission/vision wording has been replaced.
- `/process` presents Discover, Strategise, Create, Refine, Launch, and Grow with interactive GSAP stage transitions and persistent accessible descriptions.
- `/industries` covers all seven industries with local SVG studies and 35 links into the shared service registry.
- `teamMembers` in `src/data/about.ts` remains intentionally empty pending approved names, roles, and portraits.

## Phase I — Services + complete 76-deliverable content recovery

- `/services` renders the numbered editorial directory with excerpt counts from `serviceRegistry`.
- All six stable `/services/[slug]` routes render their recovered client-brief **heading**, **description**, and **complete deliverable list** (76 total):
  - `branding-strategy`: **12** deliverables
  - `social-media-marketing`: **13** deliverables
  - `content-creation`: **15** deliverables
  - `graphic-design`: **12** deliverables
  - `website-development-ui-ux`: **12** deliverables
  - `performance-marketing`: **12** deliverables
- `serviceDeliverableSourceAudit` reports `sourceListsLocated: true`, `expectedTotal: 76`, `currentlyListedTotal: 76`, `missingFromCurrentFiles: 0`.
- `docs/PROJECT_BRIEF.md` records the recovered client-brief service headings, descriptions, 76 deliverables, Mission, Vision, and Founder's Note.
- Unused legacy `src/data/services.ts` (`plannedServices`) was removed after verifying zero imports.
- `scripts/phase-i-browser-check.mjs` now accepts `TEST_BASE_URL` / `BASE_URL` instead of relying exclusively on `http://localhost:3101`.

## Phase J — Portfolio, centralized project registry & case studies (completed 2026-12-20)

### Implemented

- **Types:** `src/types/projects.ts` defines the 9 portfolio categories (`Branding`, `Graphic Design`, `Social Media`, `Photography`, `Videography`, `Packaging`, `UI/UX`, `Websites`, `Advertising Campaigns`), `ProjectRecord`, `ProjectMediaItem` (image/video/artwork ready for Cloudinary), and `ProjectVerifiedResult`.
- **Centralized registry:** `src/data/projects.ts` holds 5 published conceptual/personal studies plus 1 intentionally unpublished `draft` entry (`quiet-signal-draft`) to prove draft exclusion and HTTP 404 enforcement. Pure selectors/filter helpers live in `src/lib/projects.ts`.
- **Artwork system:** `src/components/ProjectArtwork.tsx` preserves the three homepage artworks (`weave`, `type`, `orbit`) and adds three local editorial compositions (`campaign`, `packaging`, `frame`) plus `ProjectMediaFrame` supporting responsive images, videos, captions, and alt text.
- **Portfolio (`/work`):** `src/app/work/page.tsx` + `src/components/PortfolioGallery.tsx` provide the editorial hero ("Fresh from our kitchen."), featured studies, asymmetric gallery, `All Projects` + 9 category filters with live counts, multi-category matching without duplicates, polite live announcements, keyboard/touch operation, empty filter state (`Videography` currently has 0 published studies, with reset action), reduced-motion safety, and Contact CTA.
- **Case studies (`/work/[slug]`):** `src/app/work/[slug]/page.tsx` uses `dynamicParams = false` and `generateStaticParams()` over published projects only. Includes conceptual badge disclosure, metadata grid (Client/Industry/Categories/Services), cover artwork, overview, problem statement, creative strategy, design direction, final deliverables, responsive gallery, conditional verified results (omitted/honestly noted for conceptual studies), related service links, cyclic Next Project navigation, and Contact CTA.
- **Homepage integration:** `src/app/page.tsx` and `src/components/ProjectPreview.tsx` now read featured studies from `getFeaturedProjects()` and link directly to `/work/[slug]` while preserving the exact homepage visual layout.
- **Backend boundaries respected:** MongoDB Atlas remains mandatory (`src/lib/db.ts`, `src/models/collections.ts`). Live Atlas connection, Mongoose schemas, APIs, Auth.js, admin dashboard, and Cloudinary are intentionally deferred to Phase K. No Sanity CMS, enquiry form, careers page, or resume upload was added.

### Phase J validation results (2026-12-20)

- **Git baseline:** Repository initialized with safe `.gitignore` excluding `node_modules/`, `.env*` (preserving `.env.example`), `.next*`, `.gravitas/`, `test-results/`, and credential files. Baseline commit created (`9e4bec7`) prior to edits.
- `npm run typecheck`: **passed**.
- `npm run lint`: **passed**.
- `npm test`: **13/13 passed** (`brand-recipe-logic.spec.ts` 5/5 including all 64 combinations, `service-registry.spec.ts` 4/4 verifying all 76 exact deliverables, `project-registry.spec.ts` 4/4 verifying IDs/slugs, categories, draft exclusion, featured selection, multi-category filtering, empty states, service cross-links, and conceptual disclosures).
- `NEXT_DIST_DIR=.next-phase-j-final npm run build`: **passed** (24/24 static routes generated, including `/work`, 5 published `/work/[slug]` SSG pages, `/services`, and 6 `/services/[slug]` SSG pages; unpublished draft excluded).
- **Production Headless Chrome (`scripts/phase-j-browser-check.mjs` against `http://localhost:3104`):**
  - **0 failures, 0 console errors**.
  - One transient cancelled favicon request (`icon.svg?icon.3v434n9rxvt2z.svg net::ERR_ABORTED`) occurred during rapid multi-viewport navigation.
  - All published routes returned HTTP 200; `/work/not-a-project`, `/work/quiet-signal-draft`, and `/services/not-a-service` returned HTTP 404.
  - Verified all **76/76** rendered service deliverables across the six detail pages.
  - Verified recovered `/about` Mission, Vision, and Founder's Note after scroll reveal (and confirmed provisional note removed).
  - Verified all 10 portfolio filter buttons, multi-category deduplication, `Videography` empty state + reset, keyboard Enter activation, reduced-motion filtering/content, homepage featured project links, Next Project navigation, related service links, Creative Kitchen curated 4-deliverable focus panel + Escape close, and Build Your Brand recipe persistence.
  - Responsive checks at **360, 390, 768, 1024, 1440, and 1920px**: zero horizontal overflow and zero clipped `h1` headings across `/work`, all 5 published case studies, `/about`, and `/services/content-creation`.
- **Screenshots captured & visually reviewed:**
  - `artifacts/work-desktop.png`
  - `artifacts/work-mobile.png`
  - `artifacts/work-filtered.png`
  - `artifacts/case-study-desktop.png`
  - `artifacts/case-study-mobile.png`
  - Visual polish fix applied after first review to `.project-campaign-art` card positioning/sizing so `Mood`, `Story frame.`, and `Signal` render cleanly without overlap on both desktop and mobile.

## Phase K1 — MongoDB Atlas, schemas, repositories, seed & read APIs (completed 2026-12-20)

### Implemented

- **All 9 Mongoose schemas (`src/models/`):** `admins` (`admin.ts`, `passwordHash` with `select: false`), `services` (`service.ts`), `projects` (`project.ts`), `articles` (`article.ts`), `team_members` (`team-member.ts`), `industries` (`industry.ts`), `site_settings` (`site-settings.ts`), `faqs` (`faq.ts`), `media` (`media.ts`), re-exported via `src/models/index.ts`.
- **Database repositories (`src/lib/repositories/`):** Server-only, lean-serialized DTO repositories for `services`, `projects`, `industries`, `articles`, `team_members`, `faqs`, `site_settings`, and `media`.
- **Idempotent seeding (`scripts/export-seed-payload.mjs`, `scripts/seed-payload.json`, `scripts/seed-mongodb.mjs`, `npm run db:seed`):** Generated directly from the single-source TypeScript registries; verified exact parity via `tests/seed-parity.spec.ts`. Created all 9 collections and unique indexes in MongoDB Atlas (`salt_story_studio`) and upserted:
  - `services`: 6 (**76 exact deliverables**)
  - `projects`: 6 (5 published + 1 draft `quiet-signal-draft`)
  - `industries`: 7
  - `site_settings`: 1 (includes recovered Mission, Vision, Founder's Note, values, departments, process stages)
  - `media`: 1 (local `/icon.svg`)
  - `admins`, `articles`, `team_members`, `faqs`: 0 (no fabricated records)
- **Secure read-only Route Handlers (`src/app/api/**`):** `GET`-only endpoints with slug/query validation, `X-Content-Type-Options: nosniff`, sanitized error responses (no stack traces or URI leaks): `/api/health`, `/api/services`, `/api/services/[slug]`, `/api/projects` (`?category=`, `?featured=`), `/api/projects/[slug]`, `/api/industries`, `/api/site-settings`, `/api/articles`, `/api/team-members`, `/api/faqs`. No public `/api/admins` or write endpoints exist.
- **Public pages connected to MongoDB (`src/lib/content.ts`):** `/`, `/work`, `/work/[slug]`, `/services`, `/services/[slug]`, `/industries`, `/about`, and `/process` run `dynamic = 'force-dynamic'` reading live from MongoDB Atlas while strictly returning HTTP 404 for unknown/draft slugs when connected and preserving safe local typed fallback only if `MONGODB_URI` is unset or unreachable. `ProcessJourney` accepts an optional `stages` prop with default fallback.

### Phase K1 validation results (2026-12-20)

- `npm run typecheck`: **passed**.
- `npm run lint`: **passed**.
- `npm test`: **15/15 passed** (includes `tests/seed-parity.spec.ts` verifying exact parity between `scripts/seed-payload.json` and TypeScript registries).
- Isolated production build (`NEXT_DIST_DIR=.next-phase-k1-wp npx next build --webpack`): **passed**. (Turbopack hit a Windows sandbox junction-point permission error externalizing `mongoose` inside the sandbox; `--webpack` built cleanly.)
- **Idempotent re-seed (`npm run db:seed` run twice):** second run reported **`upserted: 0`** across every seeded collection with unchanged document counts.
- **Live Atlas + API integration suite (`scripts/test-mongo-live.mjs` against `http://localhost:3106`):** **`ok: true`, `database: "salt_story_studio"`, `deliverableTotal: 76`, `failures: []`** (verified all 9 collections, unique indexes, exact counts, all GET endpoints, 400/404/405 enforcement, `nosniff` headers, zero secret leakage, and live SSR content).
- **Frontend regression Chrome QA (`scripts/phase-j-browser-check.mjs` against live MongoDB-backed `http://localhost:3106`):** **`failures: []`, `consoleErrors: []`, `failedRequests: []`**, all 76 rendered deliverables, all 10 filters + empty state reset, keyboard activation, reduced-motion, Creative Kitchen, Build Your Brand persistence, and 6 responsive widths (360–1920px).

## Client Demo Sprint — Secure Admin CMS, Cloudinary wiring, Remaining Pages, 3D Hero & Demo Editorial Palette (completed 2026-12-20)

### Completed features

- **Secure Admin CMS (`src/lib/auth.ts`, `src/lib/admin-validation.ts`, `/admin`, `/admin/login`, `/api/admin/**`):**
  - `crypto.scrypt` password hashing with random salt + `timingSafeEqual`, HMAC-SHA256 signed `HttpOnly` `SameSite=Lax` (`Secure` under prod HTTPS) session cookies, server-side DB verification on every request, Origin/Host CSRF validation, sliding-window login rate limiting, fail-closed `AUTH_SECRET` check (returns `503` and locks `/admin/login` until configured), and `scripts/provision-admin.mjs` (`npm run admin:provision`).
  - Protected APIs: `/api/admin/auth/login`, `/api/admin/auth/logout`, `/api/admin/auth/me`, `/api/admin/stats`, `/api/admin/[collection]`, `/api/admin/[collection]/[id]`, and `/api/admin/media/upload`.
  - Allowlisted collections (`projects`, `services`, `articles`, `industries`, `team_members`, `faqs`, `site_settings`, `media`) with strict field sanitization against NoSQL injection (`$`/`.` key checks), mass assignment, and XSS. No public `/api/admins` endpoint exists.
  - Note: uses zero-dependency Node crypto signed sessions (Auth.js v5 beta was intentionally avoided to preserve Next.js 16.5 / React 19 stability).
- **Cloudinary upload integration (`src/lib/cloudinary.ts`, `/api/admin/media/upload`):**
  - Server-only signed uploads validating MIME type (`JPEG/PNG/WebP/AVIF`) and max 5 MB size, saving media metadata to MongoDB. Fails honestly (`503`) listing missing env vars (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) without simulating uploads.
- **Journal pages (`/journal`, `/journal/[slug]`):** Live MongoDB-backed listing and article detail pages, strict draft isolation (`404` on unpublished/missing slugs), and editorial empty state.
- **Remaining public pages:** `/contact` (approved Bengaluru info only, no invented phone/address/social links, no enquiry form, live `SavedRecipeNotice` + MongoDB `FaqSection`), `/privacy-policy` & `/terms-conditions` (explicitly marked pending client & legal approval), elevated `/not-found`.
- **Premium Editorial UI & Interactive 3D Hero:**
  - Provisional demo editorial palette on `:root` (**warm ivory `#F6F2E9`, warm stone `#E8E1D3`, deep charcoal `#171614`, restrained burnt orange `#C85A32`**).
  - Exact original client palette preserved under `:root[data-palette="client"]` (`#FFF1B5`, `#C1DBE8`, `#43302E`) with a live footer `PaletteToggle` for one-click client comparison (also updates the 3D sculpture materials!).
  - Original interactive 3D hero sculpture (`src/components/HeroScene3D.tsx`) built with existing `@react-three/fiber`, `@react-three/drei`, and `three` — lazy-loaded (`ssr: false`), pointer-reactive, reduced-motion safe, wrapped in a WebGL ErrorBoundary with SVG fallback.
- **SEO:** Added `src/app/robots.ts` (disallowing `/admin` and `/api/admin`) and dynamic MongoDB-backed `src/app/sitemap.ts`.
- **AWS Deployment readiness:** Added multi-stage `Dockerfile` and `docs/AWS_DEPLOYMENT.md` (AWS App Runner / Amplify SSR compatible; static S3 explicitly avoided).

### Verified sprint results (2026-12-20)

- `npm run typecheck`: **passed**.
- `npm run lint`: **passed** (0 errors, 0 warnings).
- `npm test`: **15/15 passed**.
- Production build (`NEXT_DIST_DIR=.next-demo-sprint-final npx next build --webpack`): **passed** (all 35 routes compiled).
- **Live MongoDB + Demo Smoke Chrome QA (`scripts/demo-smoke-check.mjs` on `http://localhost:3109`):** **`ok: true`, `failures: []`, `consoleErrors: []`, `failedRequests: []`** (verified all public routes, `robots.txt`, `sitemap.xml`, draft/invalid 404s, `/admin` redirect & `/api/admin/stats` fail-closed rejection, Creative Kitchen curated 4 deliverables, Build Your Brand selection, palette toggle, mobile menu Escape, `Videography` empty state, and 390px overflow).
- **Fresh demo screenshots (visually reviewed):**
  - `artifacts/demo-homepage-desktop.png`
  - `artifacts/demo-homepage-mobile.png`
  - `artifacts/demo-homepage-client-palette.png`
  - `artifacts/demo-work-desktop.png`
  - `artifacts/demo-contact-desktop.png`
  - `artifacts/demo-journal-desktop.png`
  - `artifacts/demo-admin-login.png`

## Final Demo Activation — Auth Hardening, CMS Editors & Live Verification (2026-12-20)

- Safely appended cryptographically random `AUTH_SECRET` (64-char base64url) and `AUTH_URL=http://localhost:3000` to `.env.local` without modifying `MONGODB_URI` or `MONGODB_DB`.
- Hardened `src/lib/auth.ts`, `/api/admin/auth/login`, `/api/admin/[collection]/[id]`, `/admin`, and `/admin/login`:
  - Dual-key bounded login rate limiting (`ip` max 20/15m + `ip:email` max 8/15m) with expired-bucket pruning.
  - Constant-time dummy `scrypt` verification for unknown emails (prevents timing enumeration).
  - `Sec-Fetch-Site` check layered onto Origin/Host CSRF protection.
  - RBAC enforcement: `editor` role blocked from `DELETE` and `site_settings` mutations (`403`); `admin`/`super_admin` allowed.
  - Added `PUBLIC_DEMO_READONLY=true` tunnel isolation mode (returns `403` on admin auth/API routes and locks `/admin` + `/admin/login` while keeping public routes `200`).
- Added inline **Service editing** (title, heading, description, deliverables) and **Site Settings editing** (name, tagline, descriptor, location) inside `src/components/AdminDashboard.tsx`.
- **Verified results:**
  - `npm run typecheck`: passed.
  - `npm run lint`: passed (0 errors, 0 warnings).
  - `npm test`: 15/15 passed.
  - Build: `NEXT_DIST_DIR=.next-final-demo npx next build --webpack` passed.
  - `scripts/test-admin-security.mjs`: **11/11 passed** against live MongoDB Atlas (ephemeral test admins and draft project cleaned up automatically in `finally`).
  - `PUBLIC_DEMO_READONLY=true` probe: `HOME=200`, `ADMIN_LOCKED=True`, `LOGIN_API=403`, `STATS_API=403`.
- **Local production server:** Running at `http://localhost:3000` (`.next-final-demo`).
- **Pending user-supplied items:** First real admin account (`npm run admin:provision`), Cloudinary credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) for live image upload verification, and `cloudflared` installation for an external HTTPS tunnel URL (`cloudflared` is not installed locally). AWS remains the final production hosting platform.

## Phase K3 — Cloudinary live integration (completed 2026-12-20)

- Verified all 3 Cloudinary keys (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) are present in `.env.local`. Never printed or overwritten.
- Hardened `src/lib/cloudinary.ts` and `/api/admin/media/upload`:
  - Added binary **magic-byte validation** (`validateImageMagicBytes`) for JPEG, PNG, WebP, and AVIF alongside MIME type and 5 MB limit.
  - Added signed `destroyCloudinaryImage(publicId)`.
- Hardened `/api/admin/[collection]/[id]` `DELETE` for `media`:
  - Checks references in `projects.gallery`, `articles.coverImage`, and `team_members` (`portraitUrl` / `cloudinaryPublicId`); returns **`409 Conflict`** listing referencing records instead of deleting referenced assets.
  - Destroys remote Cloudinary asset first when deleting an unreferenced Cloudinary media doc.
- Updated `src/lib/admin-validation.ts` to validate `gallery` image entries on projects and `cloudinaryPublicId` on team members.
- Upgraded `src/components/AdminDashboard.tsx`:
  - Added real authenticated Cloudinary image upload form inside the `media` tab.
  - Added live media asset selector dropdowns for **Projects**, **Articles**, and **Team Members** create forms.
- **Static & build verification (passed):** `npm run typecheck` (passed), `npm run lint` (passed, 0 errors/warnings), `npm test` (15/15 passed), `NEXT_DIST_DIR=.next-phase-k3 npx next build --webpack` (passed).
- **Live end-to-end verification (`scripts/test-cloudinary-live.mjs` against `.next-phase-k3` on `http://localhost:3114`):** **`ok: true`, `failures: []`** (completed in 12s after Master Admin role and Atlas IP allowlist were updated):
  1. Cloudinary ping authentication: **`200 {"status":"ok"}`**.
  2. Unauthorized upload (`401`), invalid MIME (`400`), spoofed magic bytes (`400`), oversized >5 MB (`400`) all rejected.
  3. Real authenticated PNG upload (`201`), HTTPS `secureUrl` loaded (`secureUrlLoaded: true`), MongoDB `media` metadata persisted.
  4. Project, Journal article, and Team Member media attachments created cleanly; published article SSR rendered the Cloudinary image URL.
  5. Reference-protected media deletion returned **`409 Conflict`** listing all 3 references (`project`, `article`, `team_member`).
  6. After removing temporary referencing records, unreferenced media delete destroyed the remote Cloudinary asset (`remoteAssetCleanedUp: true`) and removed the MongoDB record.
  7. All temporary test admins, records, and Cloudinary assets were cleaned up automatically.
- **Local production server:** Restarted `.next-phase-k3` on **`http://localhost:3000`**.

## Phase N — Database stability hardening & verification (completed 2026-12-20)

- **Root cause identified & resolved:** Outbound IP (`152.57.18.137`) had rotated off the Atlas allowlist, causing `SSL alert number 80` on all 3 shards. After updating MongoDB Atlas Network Access, `/api/health` returned healthy immediately.
- **Application-side fixes implemented (committed in `0082250`):**
  - `src/lib/db.ts`: Checks `readyState === 1`, attaches one-time `disconnected`/`error` listeners to clear stale cached state, and configures explicit `serverSelectionTimeoutMS: 8000`, `connectTimeoutMS: 8000`, `socketTimeoutMS: 20000`, `heartbeatFrequencyMS: 10000`, `maxPoolSize: 10`, `minPoolSize: 0`.
  - `src/app/api/health/route.ts`: Executes an active `db.admin().ping()` and returns `latencyMs` with no credential exposure.
  - `src/lib/content.ts`: **Production fail-closed guarantee** — throws on DB errors in production instead of silently serving stale local data.
- **All live verification suites passed against `.next-phase-n` on `http://localhost:3000`:**
  - `scripts/phase-n-stability-check.mjs`: **`12/12 PASSED`**, `failed: 0`, median latency **~83 ms** (range 70–576 ms) over ~2 minutes.
  - `scripts/test-mongo-live.mjs`: **`ok: true`**, `deliverableTotal: 76`, `failures: []`.
  - `scripts/test-admin-security.mjs`: **`ok: true`**, **`11/11 PASSED`**, `failures: []` (updated check #10 to verify `400` magic-byte rejection when Cloudinary is configured, `503` when unconfigured).
  - `scripts/test-cloudinary-live.mjs`: **`ok: true`**, `pingStatus: 200`, `secureUrlLoaded: true`, `remoteAssetCleanedUp: true`, `failures: []`.
  - `scripts/demo-smoke-check.mjs`: **`ok: true`**, `consoleErrors: []`, `failedRequests: []`, `failures: []`.
  - **Final clean Atlas counts:** `{"admins":0,"services":6,"projects":6,"articles":0,"team_members":0,"industries":7,"site_settings":1,"faqs":0,"media":1}` (zero leftover temporary test records or assets).

## Phase O — Read-only demo server & tunnel preparation (2026-12-20)

- **Read-only demo server running:** `.next-phase-n` started on **`http://localhost:3010`** with `PUBLIC_DEMO_READONLY=true`.
- **Isolation verified on port 3010:** `HOME=200`, `WORK=200`, `SERVICES=200`, `ADMIN_DISABLED=True`, `LOGIN_LOCKED=True`, `API_LOGIN=403`, `API_STATS=403`, `API_UPLOAD=403`.
- **Full local server running:** `.next-phase-n` on **`http://localhost:3000`** (ready for local admin login after provisioning).
- **Cloudflare Tunnel status:** `cloudflared` is **not installed** on this workstation (checked PATH and Program Files). No external HTTPS URL was generated. Install via `winget install --id Cloudflare.cloudflared`, then run `cloudflared tunnel --url http://localhost:3010`.
- **Security item — Atlas Network Access:** Before final AWS production deployment, confirm Atlas Network Access restricts inbound access to specific authorized IPs / AWS VPC egress rather than keeping temporary developer or unrestricted (`0.0.0.0/0`) entries enabled.
- **Security item — Cloudinary API key:** Scope the `Salt-Story-Studio` API key back from Master Admin to least-privilege upload/destroy permissions before production launch.

## Remaining client assets, configuration & AWS status

- **Remaining optional/deployment items:** Provision the first real admin account (`npm run admin:provision`) if not yet created; install `cloudflared` if exposing a temporary HTTPS demo tunnel (with `PUBLIC_DEMO_READONLY=true`).
- **AWS CLI / deployment status:** `aws` CLI is **not installed** locally and no AWS credentials exist here; no billable AWS resources were created. Final deployment requires AWS account verification, App Runner / Amplify SSR setup, HTTPS certificate, MongoDB Atlas IP allowlisting, and provisioning the first admin account via `npm run admin:provision`.
- **Client content still required:** Licensed Argent Light font files, approved logo, direct contact details & social URLs, founder portrait, team member records, approved commercial case studies, videography footage, journal essays, FAQs, and legal counsel review of Privacy Policy / Terms. Enquiry forms and careers remain on hold.
- **Note:** Provisional demo editorial palette (`#F6F2E9` / `#171614` / `#C85A32`) requires client sign-off; original client palette remains one click away in the footer.

## Project cleanup & folder organization (2026-12-20)

- Removed 11 obsolete Next.js build directories (`.next`, `.next-demo-sprint`, `.next-demo-sprint-final`, `.next-final-demo`, `.next-phase-i`, `.next-phase-i-final`, `.next-phase-j`, `.next-phase-j-final`, `.next-phase-k1`, `.next-phase-k1-wp`, `.next-phase-k3`), freeing ~1.25 GB.
- Archived generated screenshots (`artifacts/` — 39 PNGs), test reports (`test-results/.last-run.json`), a `.gravitas/` workspace snapshot (16 files), and a reference copy of `docs/` (6 files) to `C:\Users\mdjun\OneDrive\Desktop\Salt-Story-Studio-Archive\`.
- Removed `artifacts/`, `test-results/`, and `tsconfig.tsbuildinfo` from the working tree (Git history preserves previously committed screenshots).
- Preserved runtime and private folders: `.next-phase-n/`, `node_modules/`, `.env.local`, `.git/`, `AGENTS.md`, and active `.gravitas/` (deferred until active session finishes).
- Updated `.gitignore` (added `artifacts/`, `*.zip`, explicit `.env`), added `.dockerignore` excluding generated builds, dependencies, tool data, docs, tests, archives, and secrets while keeping `.env.example`, and expanded `.env.example` with safe placeholders (`NEXT_PUBLIC_SITE_URL`, `PUBLIC_DEMO_READONLY`, and commented optional script vars).
- Created clean source-only archive at `C:\Users\mdjun\OneDrive\Desktop\Salt-Story-Studio-Source.zip` (excludes `node_modules`, `.next*`, `.gravitas`, `.git`, `.env.local`, `artifacts`, `test-results`, caches, logs, and ZIPs).
- Standardize future builds on `.next` unless isolation is explicitly required.
- Note on live servers during cleanup verification: no `node.exe` or `cloudflared.exe` processes were running on `localhost:3000` / `localhost:3010`; MongoDB Atlas direct health ping succeeded with exact baseline counts.

## Commands

- `npm run dev`
- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run db:seed`
- `npm run admin:provision`
- `npm run build` (or `NEXT_DIST_DIR=.next-<tag> npx next build --webpack` in sandboxed Windows environments)
- `TEST_BASE_URL=http://localhost:<port> node --env-file=.env.local scripts/test-mongo-live.mjs`
- `TEST_BASE_URL=http://localhost:<port> node --env-file=.env.local scripts/test-admin-security.mjs`
- `TEST_BASE_URL=http://localhost:<port> node --env-file=.env.local scripts/test-cloudinary-live.mjs`
- `TEST_BASE_URL=http://localhost:<port> node scripts/demo-smoke-check.mjs`
