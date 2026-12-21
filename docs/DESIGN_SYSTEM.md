# Design System

## Tokens

CSS variables in `src/app/globals.css` define `--buttermilk: #FFF1B5`, `--pastel-blue: #C1DBE8`, and `--burgundy: #43302E`. Space tokens use responsive `clamp()` values. The content width is capped at 1440px.

## Type

`--font-editorial` is the Argent Light replacement point with serif fallbacks. `--font-sans` is the Open Sans replacement point with Arial fallback. Display sizes use `clamp()`.

## Components and behavior

- `.container`, `.editorial`, `.button`, `.grain` are shared primitives.
- `EditorialSection` supports the three client-approved background tones.
- Navigation is semantic and keyboard-operable, closes on Escape and route changes, and locks body scrolling while open.
- GSAP powers the one-time intro, hero text/art reveals, desktop pointer response and scroll reveals. `HomeMotion` and each interactive component revert their GSAP contexts and listeners on unmount. The marquee disables movement for reduced-motion users.
- Focus-visible styling and a skip link are global.

## Homepage composition

- `HomeMotion` wraps server-rendered section components and animates elements marked with `data-reveal` or `data-stagger`; content remains visible when JavaScript is unavailable.
- `Hero` uses a custom inline SVG ribbon composition and never needs WebGL or external image assets.
- `ProjectPreview` uses local SVG/typographic concept art and typed data in `src/data/homepage.ts`; these are explicitly not client case studies.
- `IntroLoader` is a decorative, pointer-transparent overlay shown once per session and skipped when reduced motion is requested.
- Mobile art/layout changes are implemented at 767px and 390px; tablet and desktop retain the editorial grid with separate spacing and type scales.

## Creative Kitchen (Phase D)

- `CreativeKitchenSlot` owns the interaction state and a single GSAP timeline for all six independently selectable objects. Service copy, deliverables, palette theme and responsive overview positions are typed in `src/data/kitchen-services.ts`; `KitchenArtwork` composes each visual from HTML and SVG.
- Object motifs: layered letterform identity, campaign post stack, conceptual photographic viewfinder, editorial poster stack, responsive desktop/mobile website prototype and abstract audience signal network. They are intentionally original studio concepts and use only the approved palette.
- Focus mode places the chosen object at scale, rearranges the other services into a switch rail, changes to a brand tone and reveals service copy, deliverables and an existing detail route. The digital experience adds an interactive miniature page toggle. No service depends on scroll position.
- Desktop uses the large freeform stage, tablet scales the same exhibition, and mobile uses independently authored object positions plus a fixed in-stage detail region. The section keeps native scrolling and does not force scroll position.
- Escape returns to the overview; focus is restored to the selected trigger. Service buttons are keyboard operable, details are announced politely, and the selected view offers an explicit return control. Reduced-motion users receive immediate state changes and no floating/entrance movement.
- ScrollTrigger reveals the heading and objects and enables CSS floating only while in view. One timeline is killed before subsequent transitions; a token prevents stale completion callbacks. The implementation uses no WebGL scene, external image, paid plugin, or animation loop.
- Code verification: typecheck, ESLint and production build passed on 2026-12-20. The Computer Use pipe is unavailable, but local Chrome via Playwright verified object selection, service switching, Escape close and page-wide responsive overflow.

## Build Your Brand (Phase E)

- `BrandRecipeSlot` is the only interactive builder component. It uses the shared service registry and `KitchenArtwork`, but gives the controls their own compact typographic marks. The main composition remains an editorial canvas rather than a card grid.
- `src/lib/brand-recipe.ts` owns normalization, toggle semantics, deterministic personalized summaries, text copy formatting and versioned persistence (`salt-story:brand-recipe:v1`). IDs are checked against the service registry and stored in registry order. `useSyncExternalStore` uses an empty server snapshot to avoid hydration mismatch; browser storage reads/writes are guarded, with an in-memory fallback if storage access is denied.
- The GSAP canvas arranges one through six selected artworks on a balanced ellipse, with count-based radius and scale. Add, remove and reset transitions reuse one timeline; rapid changes kill and replace the timeline. Resizing reflows selected objects. Reduced motion applies the final arrangement without travel animation.
- The ingredient list uses semantic toggle buttons with `aria-pressed`, accessible action names, visible focus styling and a live count. Service contributions are shown in the live recipe summary. Touch selection is direct and does not require hover.
- Desktop pairs the ingredient list with the canvas; tablet narrows both columns; mobile stacks the list before a resized composition. Tested 360, 390, 768, 1024 and 1440px widths without horizontal overflow.
- The primary CTA navigates to `/contact` after persisting the current selection. Clipboard copy is optional and announces success or fallback. No personal information is collected, no recipe is transmitted, and no MongoDB connection or anonymous collection is used.
- Four Playwright-runner tests cover selection normalization, toggling, recipe summaries and storage parsing. Headless Chrome also verified builder interactions, storage restore/error cases, Contact navigation, Creative Kitchen switching/Escape, no console errors and responsive overflow on 2026-12-20. Captures: `artifacts/brand-recipe-desktop.png` and `artifacts/brand-recipe-mobile.png`.

## Phase F + G QA refinements (2026-12-20)

- Kitchen intro transforms are cleared after the GSAP reveal so its layout uses the responsive CSS focus composition. The focus heading now sits above the selected artwork and preserves clear space around the service panel.
- The frame note is an intentionally inset label rather than flush to the stage edge. Kitchen controls (including close/switch actions) and Build Your Brand ingredient controls retain touch-friendly sizing.
- The services marquee pauses outside the visible viewport and is disabled for reduced-motion users. Kitchen focus applies immediately when reduced motion is requested.
- Production review covered 360, 390, 768, 1024, 1440 and 1920px. Screenshots are in `artifacts/`. Refer to `docs/HANDOVER.md` for test and interaction results.

## Phase H page patterns

- About, Process and Industries share the global navigation/footer, token palette, editorial face, `.container`, section spacing and `HomeMotion` scroll reveals while using distinct compositions per route.
- `EditorialArtwork` is a local SVG concept-study system in the approved palette. It is labeled as conceptual and has no remote or client asset dependency.
- Process stages use semantic buttons with `aria-pressed`; all six descriptions remain visible in the stage index so the content does not depend on the animated panel. GSAP transitions only the active composition, and reduced-motion preferences skip movement.
- Industry rows alternate alignment and approved surface colors instead of using repeated cards. Service links come from `kitchenServices`, preserving a single service registry.
- Mission/vision working copy is explicitly marked provisional. The founder image is a labeled design placeholder; team-member data is typed but empty pending client approval.
- Production QA covered 360, 390, 768, 1024, 1440 and 1920px. See `docs/HANDOVER.md` for route, interaction and screenshot results.

## Phase I service page patterns

- `/services` uses a numbered editorial directory with alternating palette surfaces and asymmetrical visual/text balance. Detail routes share one server-rendered template keyed to the existing stable service slugs.
- `ServiceArtwork` adapts the six local KitchenArtwork compositions as conceptual studies. It uses no remote or client imagery and keeps each visual type distinct.
- Service detail pages expose their current complete registry list in an editorial numbered list (no hover-only content), connect to the six-stage process, derive industry references from the industry registry, and link complementary registered services.
- The Add to My Brand Recipe control uses existing versioned browser persistence and accessible live feedback. It does not create another storage key or transmit recipe selections.
- Service full-description/business-need wording is provisional and should be confirmed by the client. The brief's expected 76 deliverables are not present in checked-in source: 24 entries are available (4/service), with 52 still requiring client source material. Do not expand the lists with guessed scope.
- The production browser check spans 360, 390, 768, 1024, 1440 and 1920px; scroll reveal elements are activated before taking full-page screenshots. Actual captures and route results are tracked in `docs/HANDOVER.md`.
- `next.config.ts` supports `NEXT_DIST_DIR` to isolate production output if Windows/OneDrive locks the default `.next`; server and build must use the same value.

## Phase I content recovery & Phase J portfolio patterns (2026-12-20)

- Service detail pages now display all 76 recovered client-brief deliverables in an editorial numbered index along with each service's recovered heading and description; Creative Kitchen focus panels retain a curated 4-item subset (`slice(0, 4)`) so panels remain scannable.
- About page renders the client-supplied Mission, Vision, and Founder's Note (`founder-note`) without provisional caveats, adjusting `.mission-vision__grid h2` slightly so longer client statements stay balanced.
- `/work` preserves the three approved palette tones (`#FFF1B5`, `#C1DBE8`, `#43302E`) and editorial serif/sans pairing with zero SaaS card rounding: flat bordered filter buttons with live counts, inverted active state, polite live announcements, asymmetric two-column gallery, subtle perspective hover shifts, and an honest editorial empty filter state (`Videography`).
- `ProjectArtwork` extends the three existing homepage compositions (`weave`, `type`, `orbit`) with three original local studies (`campaign`, `packaging`, `frame`). `ProjectMediaFrame` prepares responsive image, video, caption, and accessible alt slots for future Cloudinary delivery.
- `/work/[slug]` alternates approved surfaces across hero + metadata rail, overview/problem statement, split strategy/design direction, numbered deliverables, media gallery, conditional verified results, related services, cyclic Next Project link, and closing CTA. Conceptual and personal studies carry explicit disclosure labels.
- Reduced-motion media rules disable hover tilt, filter transitions, and card shifts cleanly.
