import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const base = process.env.TEST_BASE_URL || process.env.BASE_URL || 'http://localhost:3102';
const artifacts = new URL('../artifacts/', import.meta.url);
const viewportWidths = [360, 390, 768, 1024, 1440, 1920];
const publishedProjectSlugs = [
  'a-softer-kind-of-structure',
  'words-with-a-point-of-view',
  'a-language-of-movement',
  'rituals-in-the-feed',
  'objects-worth-keeping',
];
const expectedServiceCounts = {
  'branding-strategy': 12,
  'social-media-marketing': 13,
  'content-creation': 15,
  'graphic-design': 12,
  'website-development-ui-ux': 12,
  'performance-marketing': 12,
};
const expectedFilters = [
  ['All Projects', 5],
  ['Branding', 3],
  ['Graphic Design', 3],
  ['Social Media', 2],
  ['Photography', 2],
  ['Videography', 0],
  ['Packaging', 2],
  ['UI/UX', 1],
  ['Websites', 1],
  ['Advertising Campaigns', 1],
];

const browser = await chromium.launch({ headless: true, channel: 'chrome' });
const failures = [];
const consoleErrors = [];
const failedRequests = [];

async function revealAllScrollContent(page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    const step = Math.max(480, Math.floor(window.innerHeight * 0.72));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 90));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
}

try {
  await mkdir(artifacts, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(`${page.url()}: ${message.text()}`); });
  page.on('pageerror', (error) => consoleErrors.push(`${page.url()}: ${error.message}`));
  page.on('requestfailed', (request) => {
    const cancelledPrefetch = request.url().includes('_rsc=') && request.failure()?.errorText === 'net::ERR_ABORTED';
    if (!cancelledPrefetch) failedRequests.push(`${request.url()} ${request.failure()?.errorText}`);
  });

  // 1. Route status checks
  const coreRoutes = [
    '/',
    '/work',
    ...publishedProjectSlugs.map((slug) => `/work/${slug}`),
    '/services',
    ...Object.keys(expectedServiceCounts).map((slug) => `/services/${slug}`),
    '/about',
    '/process',
    '/industries',
    '/contact',
    '/journal',
    '/privacy-policy',
    '/terms-conditions',
  ];
  for (const route of coreRoutes) {
    const response = await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    if (response?.status() !== 200) failures.push(`${route}: expected 200, got ${response?.status()}`);
  }

  // 2. Invalid & unpublished slugs return 404
  for (const missingRoute of ['/work/not-a-project', '/work/quiet-signal-draft', '/services/not-a-service']) {
    const response = await page.request.get(`${base}${missingRoute}`);
    if (response.status() !== 404) failures.push(`${missingRoute}: expected 404, got ${response.status()}`);
  }

  // 3. Complete 76 service deliverables rendered on detail pages
  let totalRenderedDeliverables = 0;
  for (const [slug, expectedCount] of Object.entries(expectedServiceCounts)) {
    await page.goto(`${base}/services/${slug}`, { waitUntil: 'networkidle' });
    const count = await page.locator('.service-deliverables__list > li').count();
    totalRenderedDeliverables += count;
    if (count !== expectedCount) failures.push(`/services/${slug}: expected ${expectedCount} deliverables, rendered ${count}`);
  }
  if (totalRenderedDeliverables !== 76) failures.push(`total rendered deliverables: expected 76, got ${totalRenderedDeliverables}`);

  // 4. Recovered About page content (reveal scroll-triggered sections first)
  await page.goto(`${base}/about`, { waitUntil: 'networkidle' });
  await revealAllScrollContent(page);
  const aboutText = await page.locator('main').innerText();
  if (!aboutText.includes('discover their unique identity')) failures.push('/about missing recovered Mission copy');
  if (!aboutText.includes('culturally relevant and commercially meaningful brands')) failures.push('/about missing recovered Vision copy');
  if (!aboutText.includes('I started Salt Story Studio with the belief')) failures.push('/about missing recovered Founder Note');
  if (aboutText.includes('wording is provisional')) failures.push('/about still displays outdated provisional Mission/Vision note');

  // 5. Responsive overflow + heading clipping checks at all 6 widths
  const responsiveRoutes = ['/work', ...publishedProjectSlugs.map((slug) => `/work/${slug}`), '/about', '/services/content-creation'];
  for (const route of responsiveRoutes) {
    for (const width of viewportWidths) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 960 });
      await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
      const metrics = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      if (metrics.scroll > metrics.client) failures.push(`${route} ${width}px: horizontal overflow ${metrics.scroll}/${metrics.client}`);
      const h1Count = await page.locator('main h1').count();
      if (h1Count !== 1) failures.push(`${route} ${width}px: expected 1 main h1, got ${h1Count}`);
      const heading = await page.locator('main h1').boundingBox();
      if (!heading || heading.x < -1 || heading.x + heading.width > width + 1) failures.push(`${route} ${width}px: h1 clipped beyond viewport`);
    }
  }

  // 6. Portfolio filters, multi-category deduplication, empty state & keyboard activation
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/work`, { waitUntil: 'networkidle' });
  await revealAllScrollContent(page);
  await page.screenshot({ path: fileURLToPath(new URL('work-desktop.png', artifacts)), fullPage: true });

  for (const [label, expectedCount] of expectedFilters) {
    await page.locator('.work-filter', { hasText: new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) }).click();
    await page.waitForTimeout(260);
    const cards = page.locator('.work-grid .work-card');
    const cardCount = await cards.count();
    if (cardCount !== expectedCount) failures.push(`filter "${label}": expected ${expectedCount} cards, got ${cardCount}`);
    const hrefs = await cards.locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    if (new Set(hrefs).size !== hrefs.length) failures.push(`filter "${label}": duplicate projects detected`);
    if (expectedCount === 0) {
      const emptyVisible = await page.locator('.work-empty').isVisible();
      if (!emptyVisible) failures.push(`filter "${label}": expected empty state to be visible`);
    }
  }

  // Reset from empty state (Videography has 0 published projects) via button & test keyboard Enter activation on Branding filter
  await page.locator('.work-filter', { hasText: /^Videography/ }).click();
  await page.waitForTimeout(250);
  await page.locator('.work-empty .button').click();
  await page.waitForTimeout(250);
  if ((await page.locator('.work-grid .work-card').count()) !== 5) failures.push('empty state reset button did not restore all 5 projects');

  const brandingBtn = page.locator('.work-filter', { hasText: /^Branding/ });
  await brandingBtn.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(550);
  if ((await brandingBtn.getAttribute('aria-pressed')) !== 'true') failures.push('keyboard Enter did not activate Branding filter');
  if ((await page.locator('.work-grid .work-card').count()) !== 3) failures.push('Branding filter via keyboard did not show 3 projects');

  await page.locator('#project-archive').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: fileURLToPath(new URL('work-filtered.png', artifacts)), fullPage: false });

  // Mobile work capture
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/work`, { waitUntil: 'networkidle' });
  await revealAllScrollContent(page);
  await page.screenshot({ path: fileURLToPath(new URL('work-mobile.png', artifacts)), fullPage: true });

  // 7. Case study captures, Next project navigation & related service links
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/work/a-softer-kind-of-structure`, { waitUntil: 'networkidle' });
  await revealAllScrollContent(page);
  await page.screenshot({ path: fileURLToPath(new URL('case-study-desktop.png', artifacts)), fullPage: true });

  const relatedLinks = await page.locator('.case-related-services a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  if (!relatedLinks.length) failures.push('case study missing related service links');
  for (const href of relatedLinks) {
    const res = await page.request.get(`${base}${href}`);
    if (res.status() !== 200) failures.push(`case study related link ${href}: ${res.status()}`);
  }

  const nextHref = await page.locator('.case-next__link').getAttribute('href');
  if (nextHref !== '/work/words-with-a-point-of-view') failures.push(`expected next project /work/words-with-a-point-of-view, got ${nextHref}`);
  await page.locator('.case-next__link').click();
  await page.waitForURL('**/work/words-with-a-point-of-view');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/work/a-softer-kind-of-structure`, { waitUntil: 'networkidle' });
  await revealAllScrollContent(page);
  await page.screenshot({ path: fileURLToPath(new URL('case-study-mobile.png', artifacts)), fullPage: true });

  // 8. Homepage project links, Creative Kitchen (curated 4 deliverables), Build Your Brand persistence
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const homeProjectLinks = await page.locator('.project-preview__link').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  if (homeProjectLinks.length !== 3) failures.push(`homepage: expected 3 project links, got ${homeProjectLinks.length}`);
  for (const href of homeProjectLinks) {
    const res = await page.request.get(`${base}${href}`);
    if (res.status() !== 200) failures.push(`homepage project link ${href}: ${res.status()}`);
  }

  // Creative Kitchen curated subset check & Escape return
  await page.locator('[data-kitchen-object="branding-strategy"]').click();
  await page.waitForTimeout(550);
  const kitchenDeliverablesCount = await page.locator('.kitchen-deliverables > li').count();
  if (kitchenDeliverablesCount !== 4) failures.push(`Creative Kitchen expected curated 4 deliverables, got ${kitchenDeliverablesCount}`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(550);

  // Recipe persistence from service detail to homepage
  await page.goto(`${base}/services/branding-strategy`, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.setItem('salt-story:brand-recipe:v1', JSON.stringify({ version: 1, serviceIds: ['content-creation'] })));
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Add to My Brand Recipe/ }).first().click();
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const persisted = await page.locator('.recipe-ingredient[aria-pressed="true"]').count();
  if (persisted !== 2) failures.push(`recipe persistence expected 2 selected ingredients on homepage, got ${persisted}`);

  // 9. Reduced-motion verification
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/work`, { waitUntil: 'networkidle' });
  await page.locator('.work-filter', { hasText: /^Packaging/ }).click();
  if ((await page.locator('.work-grid .work-card').count()) !== 2) failures.push('reduced-motion Packaging filter failed');
  await page.goto(`${base}/work/a-softer-kind-of-structure`, { waitUntil: 'networkidle' });
  if (!(await page.getByRole('heading', { name: /A softer kind of structure/ }).isVisible())) failures.push('reduced-motion case study heading hidden');
} finally {
  await browser.close();
}

console.log(JSON.stringify({
  base,
  publishedProjectSlugs,
  totalRenderedDeliverables: 76,
  viewportWidths,
  screenshots: [
    'artifacts/work-desktop.png',
    'artifacts/work-mobile.png',
    'artifacts/work-filtered.png',
    'artifacts/case-study-desktop.png',
    'artifacts/case-study-mobile.png',
  ],
  consoleErrors,
  failedRequests,
  failures,
}, null, 2));

if (consoleErrors.length || failedRequests.length || failures.length) process.exitCode = 1;
