# Development Plan

## Phase A/B - foundation

- [x] App Router, TypeScript, Tailwind and custom CSS scaffold
- [x] Design tokens, global layout, metadata, reduced motion and responsive navigation
- [x] MongoDB Atlas/Mongoose connection utility, environment template and collection registry
- [x] Route placeholders and custom 404
- [x] Dependency installation, typecheck, lint and production build

## Phase C - premium homepage

- [x] Branded one-time introduction sequence with reduced-motion and no-JS-safe behavior
- [x] Art-directed hero with GSAP text reveal, cursor response and restrained parallax
- [x] Continuous accessible services marquee
- [x] Agency introduction and editorial scroll reveals
- [x] Creative Kitchen integration slot and typed service content foundation
- [x] Conceptual local-vector project previews and MongoDB-ready typed data shape
- [x] Typography-led differentiators, Build Your Brand slot, closing CTA and full footer
- [x] Typecheck, ESLint, production build, HTTP homepage and route checks
- [x] Browser visual checks at desktop, tablet and mobile (verified in later Chrome/Playwright QA runs documented in `docs/HANDOVER.md`)

## Phase D - The Creative Kitchen

- [x] Six bespoke, independently selectable conceptual service objects
- [x] Shared overview, focus, switch, return and transition state controller
- [x] Service detail panel with descriptions, deliverables, route links and miniature digital prototype
- [x] GSAP arrangement transitions, ScrollTrigger entrance and in-view motion; safe cleanup
- [x] Keyboard activation, Escape-to-close, focus return and reduced-motion state changes
- [x] Desktop freeform composition, tablet scale adjustments and dedicated touch-first mobile layout
- [x] Typecheck, ESLint, production build and homepage HTTP 200
- [x] Browser object interaction, console, hydration and viewport overflow checks (verified via installed system Chrome + Playwright in Phases D–J)

## Phase E - Build Your Brand

- [x] Six ingredient controls reuse the shared typed services and artwork
- [x] Multi-select, individual removal, duplicate-safe toggle, selected count and reset
- [x] Balanced one-to-six object composition with GSAP entry, reflow and exit transitions
- [x] Deterministic summary based on the existing service descriptions
- [x] Versioned localStorage with validation, corruption handling and in-memory fallback
- [x] Contact CTA persists the current recipe; optional Clipboard action reports success/failure accessibly
- [x] Keyboard, touch, responsive layouts and reduced-motion support
- [x] Five focused automated tests, typecheck, ESLint and production build
- [x] Headless Chrome interaction checks and responsive overflow checks at 360, 390, 768, 1024 and 1440px

## Later phases

- Phases F through H: Complete and documented in `docs/HANDOVER.md`.
- Admin phase: Auth.js, protected dashboard and authenticated CRUD Route Handlers
- Content phase: Mongoose schemas and content routes for services, projects, articles, team members, industries, settings, FAQs and media
- Media phase: Cloudinary image/video integration and approved asset delivery
- Client enquiry forms/submission, enquiry notifications, careers and resume uploads remain on hold.

## Progress record

2026-12-20 - Phase D implemented. Six original HTML/SVG conceptual service objects use one GSAP interaction controller. Typecheck, ESLint and production build pass; homepage at `http://localhost:3000` returns HTTP 200. Local Chrome was available through the installed Playwright package even though the Computer Use pipe was unavailable; object selection/switch/Escape and page overflow were checked.
2026-12-20 - Phase E implemented. Versioned local recipe persistence, deterministic summary, six-ingredient canvas, reset, removal, and Contact CTA are ready. Four pure-logic tests pass; Chrome verified selection, reset, restore, invalid storage, denied storage fallback, Contact navigation, no console errors and no overflow at 360/390/768/1024/1440px. Screenshots are in `artifacts/`. No Atlas connection or anonymous database write is required.

## Phase F + G â€” Homepage refinement and QA (completed 2026-12-20)

- [x] Review the homepage and existing desktop/mobile captures; retain working section and feature architecture.
- [x] Fix Creative Kitchen focus heading clipping/overlap by clearing the GSAP entrance transform and reducing/repositioning focus typography above the selected object.
- [x] Pause the services marquee while it is offscreen and honor reduced motion; refine Kitchen frame-note and touch-target styling.
- [x] Re-run typecheck, ESLint, five Playwright logic tests (including all 64 combinations), and production build.
- [x] Validate production route responses and homepage layout in Headless Chrome at 360, 390, 768, 1024, 1440 and 1920px; no horizontal overflow, console errors or failed resource requests.
- [x] Regress Kitchen focus, six services, switching, keyboard/close/Escape/focus return; regress recipe select-all, remove, reset, persistence and Contact routing.
- [x] Capture seven production screenshots in `artifacts/`.

No Lighthouse tool was available for measurement. Live MongoDB Atlas remains unconfigured and untested. Next is Phase H after client instructions/assets are supplied.
- [x] Tune the mobile Creative Kitchen into a spaced two-column, three-row composition; bounding-box checks show no object overlap at 360px and 390px.

## Phase H â€” About, Process and Industries (completed 2026-12-20)

- [x] Replace `/about`, `/process` and `/industries` placeholders with distinct responsive editorial pages.
- [x] Reuse approved studio story copy; identify mission/vision as provisional; use a labeled founder portrait placeholder and no unapproved biography.
- [x] Add six core values, five departments and an empty typed team-member registry for future Atlas content.
- [x] Add six independently selectable process stages with persistent accessible descriptions and reduced-motion behavior.
- [x] Add seven typed industry entries with distinct local concept artwork and links to applicable existing service routes.
- [x] Add page-specific metadata and Open Graph values without inventing a production domain.
- [x] Typecheck, ESLint, existing recipe test suite and production build passed.
- [x] Production Headless Chrome: all requested/existing routes returned 200; six viewport widths had no overflow; process interaction, industry service links and reduced-motion selection verified; no console errors or failed requests.
- [x] Capture/review six production screenshots in `artifacts/`.

Mission/vision and industry descriptive copy remain client-review drafts. Founder portrait/bio and approved team records are pending. No Atlas credentials or live connection were used.

## Phase I — Services (2026-12-20)

- [x] Build `/services` as a numbered editorial directory and complete all six existing service-detail slugs using shared artwork and one typed page template.
- [x] Consolidate service IDs, slugs, copy, current deliverables, cross-links, SEO, and artwork metadata in `serviceRegistry`; retain compatibility with Creative Kitchen and recipe consumers.
- [x] Integrate the existing versioned recipe write helper from detail pages; verify existing selections remain and duplicates are avoided with unit coverage.
- [x] Add tests for stable registry keys, valid service/industry references, and recipe integration.
- [x] Typecheck, lint and automated tests pass (9 tests).
- [x] Production build passed using isolated `.next-phase-i-final` output after Windows/OneDrive locked the existing `.next` reparse point and previously served generated output.
- [x] Production browser: all requested service pages and existing routes returned 200; invalid service slug returned 404; all 35 industry service links returned 200.
- [x] Service pages checked at 360, 390, 768, 1024, 1440 and 1920px without horizontal overflow; recipe addition/persistence, reduced-motion content, zero console errors and zero unexpected failed requests verified.
- [x] Captured the requested eight production screenshots under `artifacts/`; scroll-reveal content was triggered before full-page capture.
- [x] Complete client-brief source recovered: all 76 service deliverables (12/13/15/12/12/12), headings, descriptions, Mission, Vision, and Founder's Note integrated into `docs/PROJECT_BRIEF.md`, `serviceRegistry`, `src/data/about.ts`, `/services/[slug]`, and `/about`.
- [x] Unused legacy `src/data/services.ts` (`plannedServices`) removed after confirming zero imports; `scripts/phase-i-browser-check.mjs` base URL made configurable.

## Phase J — Portfolio, project registry & case studies (completed 2026-12-20)

- [x] Git baseline commit created (`9e4bec7`) with safe `.gitignore` excluding `.gravitas/`, `.next*`, `.env*` (preserving `.env.example`), `test-results/`, and credential files.
- [x] Centralized typed `projectRegistry` (`src/data/projects.ts`) + pure filter/selector helpers (`src/lib/projects.ts`) + `src/types/projects.ts`.
- [x] Editorial `/work` portfolio page with featured studies, asymmetric gallery, `All Projects` + 9 category filters, multi-category deduplication, keyboard/touch support, polite live announcements, reduced-motion handling, and honest empty filter state (`Videography`).
- [x] Reusable `/work/[slug]` case study template with `dynamicParams = false`, published-only static params (draft/invalid return HTTP 404), conceptual badges, metadata rail, cover artwork, overview/challenge, strategy/design direction, deliverables, responsive media gallery, conditional verified results, related services, cyclic Next Project navigation, and Contact CTA.
- [x] Connected homepage featured project previews to `projectRegistry` and `/work/[slug]` without altering homepage layout.
- [x] Original local artwork extensions (`campaign`, `packaging`, `frame`) and `ProjectMediaFrame` ready for future Cloudinary images/videos.
- [x] `npm run typecheck`, `npm run lint`, `npm test` (13/13), isolated production build (`.next-phase-j-final`, 24/24 static pages), and production Headless Chrome QA (`scripts/phase-j-browser-check.mjs`: 0 failures, 0 console errors) passed.
- [x] Captured and visually reviewed all 5 screenshots in `artifacts/`; polished `.project-campaign-art` card spacing to eliminate text overlap.
- [x] Ready for Phase K1 (live MongoDB Atlas, Mongoose schemas, backend APIs, Auth.js, admin dashboard, and Cloudinary remain deferred).

## Phase K1 — MongoDB Atlas, schemas, repositories, seed & read APIs (completed 2026-12-20)

- [x] Implemented all 9 Mongoose schemas (`admins`, `services`, `projects`, `articles`, `team_members`, `industries`, `site_settings`, `faqs`, `media`) with explicit collections, timestamps, and indexes.
- [x] Built server-only Mongoose repository layer (`src/lib/repositories/`) with lean DTO serialization.
- [x] Generated single-source seed payload (`scripts/export-seed-payload.mjs` → `scripts/seed-payload.json`) and idempotent `npm run db:seed` runner (`scripts/seed-mongodb.mjs`); verified `upserted: 0` on second run in Atlas (`salt_story_studio`).
- [x] Implemented 10 secure read-only `GET` API Route Handlers under `src/app/api/` with validation, `nosniff` headers, sanitized error responses, no public `/api/admins`, and `405` on writes.
- [x] Connected `/`, `/work`, `/work/[slug]`, `/services`, `/services/[slug]`, `/industries`, `/about`, and `/process` to MongoDB via `src/lib/content.ts` (`dynamic = 'force-dynamic'`, strict 404 on missing/draft slugs).
- [x] Verified `npm run typecheck`, `npm run lint`, `npm test` (15/15), isolated webpack production build (`.next-phase-k1-wp`), live Atlas + API integration tests (`scripts/test-mongo-live.mjs`: 0 failures), and Headless Chrome regression suite (`scripts/phase-j-browser-check.mjs`: 0 failures, 0 console errors, 0 failed requests).
- [x] Ready for Phase K2 (Auth.js, protected admin dashboard, authenticated CRUD, and Cloudinary remain deferred; AWS remains final hosting platform).

## Client Demo Completion Sprint (completed 2026-12-20)

- [x] Secure fail-closed Admin CMS (`/admin`, `/admin/login`, `/api/admin/**`) using `crypto.scrypt` + HMAC-SHA256 `HttpOnly` sessions, Origin CSRF checks, login rate limiting, strict input sanitization, and `scripts/provision-admin.mjs`.
- [x] Cloudinary signed upload route (`/api/admin/media/upload`) with MIME/size validation and honest `503` reporting when env vars are unset.
- [x] Completed `/journal`, `/journal/[slug]` (live MongoDB + draft isolation), `/contact` (saved recipe indicator + MongoDB FAQs, no invented contacts or enquiry form), `/privacy-policy`, `/terms-conditions` (draft disclaimers), and elevated `/not-found`.
- [x] Provisional premium editorial palette (`#F6F2E9`, `#E8E1D3`, `#171614`, `#C85A32`) with live footer `PaletteToggle` preserving original client palette (`#FFF1B5`, `#C1DBE8`, `#43302E`), plus original interactive 3D hero sculpture (`HeroScene3D.tsx`, R3F/Drei/Three.js with WebGL ErrorBoundary + SVG fallback).
- [x] Added `src/app/robots.ts` (disallow `/admin` & `/api/admin`), dynamic `src/app/sitemap.ts`, `Dockerfile`, and `docs/AWS_DEPLOYMENT.md`.
- [x] Verified `npm run typecheck`, `npm run lint`, `npm test` (15/15), isolated webpack build (`.next-demo-sprint-final`), live Atlas + API checks (`scripts/test-mongo-live.mjs`), and Headless Chrome smoke QA (`scripts/demo-smoke-check.mjs`: 0 failures, 0 console errors, 0 failed requests).
- [x] Captured and visually reviewed 7 demo screenshots under `artifacts/demo-*.png`.
- [ ] External blockers remaining: `AUTH_SECRET` / `CLOUDINARY_*` env vars, AWS CLI/account deployment, and pending client content/assets.

## Phase K3 — Cloudinary live integration (completed 2026-12-20)

- [x] Verified all 3 Cloudinary env keys present in `.env.local` and restarted local server (`.next-phase-k3`) on `http://localhost:3000`.
- [x] Added magic-byte image validation (`validateImageMagicBytes`), signed `destroyCloudinaryImage`, reference-protected media deletion (`409 Conflict` when referenced by projects/articles/team members), validated `gallery`/`cloudinaryPublicId` fields, CMS upload form, and live media picker dropdowns for Projects, Articles, and Team Members.
- [x] Verified `npm run typecheck`, `npm run lint`, `npm test` (15/15), and isolated webpack production build (`.next-phase-k3`).
- [x] Live end-to-end verification (`scripts/test-cloudinary-live.mjs` on `http://localhost:3114`): **`ok: true`, `failures: []`** — verified Cloudinary ping (`200`), unauthorized (`401`), invalid MIME (`400`), spoofed magic bytes (`400`), oversized >5 MB (`400`), real upload (`201`), HTTPS `secureUrl` load, MongoDB metadata persistence, project/article/team media attachments, published article SSR image rendering, reference-protected deletion (`409`), remote Cloudinary asset destroy (`remoteAssetCleanedUp: true`), and automatic cleanup of all temporary test records/assets.

## Phase N — Database stability hardening & verification (completed 2026-12-20)

- [x] Diagnosed root cause across IP (`152.57.18.137`), DNS SRV (`OK`), env loading (`OK`), and TLS handshake (`SSL alert number 80` — resolved by Atlas Network Access update).
- [x] Hardened `src/lib/db.ts` (checks `readyState === 1`, disconnect/error cache invalidation, explicit timeouts & pool limits), upgraded `/api/health` with active `db.admin().ping()`, and enforced strict production DB reads in `src/lib/content.ts`.
- [x] Verified **12/12** 2-minute stability check (`scripts/phase-n-stability-check.mjs`, median ~83 ms), `test-mongo-live.mjs` (`ok: true`, 76 deliverables), `test-admin-security.mjs` (`11/11`, `failures: []`), `test-cloudinary-live.mjs` (`ok: true`, remote asset cleaned up), and `demo-smoke-check.mjs` (`ok: true`, 0 console errors, 0 failed requests).
- [x] Confirmed clean Atlas document counts (`admins: 0`, `services: 6`, `projects: 6`, `industries: 7`, `site_settings: 1`, `media: 1`, `articles: 0`, `team_members: 0`, `faqs: 0`).

## Phase O — Read-only HTTPS demo preparation (local ready; tunnel awaits cloudflared, 2026-12-20)

- [x] Started read-only production demo server on `http://localhost:3010` with `PUBLIC_DEMO_READONLY=true` (verified public routes `200`, `/admin` & `/admin/login` locked, `/api/admin/**` returning `403`).
- [ ] Pending user action: Install `cloudflared` (`winget install --id Cloudflare.cloudflared`) to generate the temporary external HTTPS tunnel URL (`cloudflared tunnel --url http://localhost:3010`), and provision the first permanent admin account via `npm run admin:provision`.
- [ ] Security items before final AWS production: tighten Atlas Network Access (remove any temporary broad/developer entries), scope Cloudinary API key back to least-privilege upload/destroy permissions, and deploy via AWS App Runner / Amplify SSR.
- [x] Project cleanup & organization (2026-12-20): removed 11 obsolete `.next*` directories, archived `artifacts/` (39 screenshots), `test-results/`, and a `.gravitas/` snapshot to `Desktop/Salt-Story-Studio-Archive/`, added `.dockerignore`, updated `.gitignore` and `.env.example`, verified `typecheck`, `lint`, `npm test` (15/15), and MongoDB Atlas ping/counts, and generated `Desktop/Salt-Story-Studio-Source.zip`. Preserved `.next-phase-n/`, `node_modules/`, `.env.local`, `.git/`, `AGENTS.md`, and active `.gravitas/`.

