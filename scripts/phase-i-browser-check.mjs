import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const base = process.env.TEST_BASE_URL || process.env.BASE_URL || 'http://localhost:3101';
const artifacts = new URL('../artifacts/', import.meta.url);
const viewportWidths = [360, 390, 768, 1024, 1440, 1920];
const services = [
  ['branding-strategy', 'service-branding.png'],
  ['social-media-marketing', 'service-social-media.png'],
  ['content-creation', 'service-content-creation.png'],
  ['graphic-design', 'service-graphic-design.png'],
  ['website-development-ui-ux', 'service-web-uiux.png'],
  ['performance-marketing', 'service-performance-marketing.png'],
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
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1000);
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

  const routes = ['/services', ...services.map(([slug]) => `/services/${slug}`), '/', '/about', '/process', '/industries', '/work', '/contact', '/journal', '/privacy-policy', '/terms-conditions'];
  for (const route of routes) {
    const response = await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    if (response?.status() !== 200) failures.push(`${route}: expected 200, got ${response?.status()}`);
    if (route === '/services' || route.startsWith('/services/')) {
      const h1Count = await page.locator('main h1').count();
      if (h1Count !== 1) failures.push(`${route}: expected one main h1, got ${h1Count}`);
    }
  }
  const invalid = await page.request.get(`${base}/services/not-a-service`);
  if (invalid.status() !== 404) failures.push(`invalid service slug: expected 404, got ${invalid.status()}`);

  // Every service route remains within the viewport at all requested widths.
  for (const route of ['/services', ...services.map(([slug]) => `/services/${slug}`)]) {
    for (const width of viewportWidths) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 960 });
      await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
      const metrics = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      if (metrics.scroll > metrics.client) failures.push(`${route} ${width}px: horizontal overflow ${metrics.scroll}/${metrics.client}`);
      const heading = await page.locator('main h1').boundingBox();
      if (!heading || heading.x < 0 || heading.x + heading.width > width + 1) failures.push(`${route} ${width}px: h1 clipped beyond viewport`);
    }
  }

  // Production captures, requested desktop and mobile directory plus all six detail pages.
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/services`, { waitUntil: 'networkidle' });
  await revealAllScrollContent(page);
  await page.screenshot({ path: fileURLToPath(new URL('services-desktop.png', artifacts)), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/services`, { waitUntil: 'networkidle' });
  await revealAllScrollContent(page);
  await page.screenshot({ path: fileURLToPath(new URL('services-mobile.png', artifacts)), fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const [slug, file] of services) {
    await page.goto(`${base}/services/${slug}`, { waitUntil: 'networkidle' });
    await revealAllScrollContent(page);
    await page.screenshot({ path: fileURLToPath(new URL(file, artifacts)), fullPage: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [slug] of services) {
    await page.goto(`${base}/services/${slug}`, { waitUntil: 'networkidle' });
    await revealAllScrollContent(page);
    await page.screenshot({ path: fileURLToPath(new URL(`service-${slug}-mobile.png`, artifacts)), fullPage: true });
  }

  // Recipe integration preserves existing IDs, adds once, and exposes accessible feedback.
  await page.goto(`${base}/services/branding-strategy`, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.setItem('salt-story:brand-recipe:v1', JSON.stringify({ version: 1, serviceIds: ['content-creation'] })));
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Add to My Brand Recipe/ }).first().click();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('salt-story:brand-recipe:v1') || '{}'));
  if (JSON.stringify(stored.serviceIds) !== JSON.stringify(['branding-strategy', 'content-creation'])) failures.push(`recipe add did not preserve/deduplicate: ${JSON.stringify(stored)}`);
  if (!(await page.getByText('Branding & Strategy added to your recipe.').count())) failures.push('recipe add feedback not announced');
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const persistedSelections = await page.locator('.recipe-ingredient[aria-pressed="true"]').count();
  if (persistedSelections !== 2) failures.push(`homepage did not restore both recipe selections: ${persistedSelections}`);

  // Check all 35 current industry service links for 200 responses.
  await page.goto(`${base}/industries`, { waitUntil: 'networkidle' });
  const industryLinks = await page.locator('.industry-services a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  if (industryLinks.length !== 35) failures.push(`industries: expected 35 service links, got ${industryLinks.length}`);
  for (const href of new Set(industryLinks)) {
    const response = await page.request.get(`${base}${href}`);
    if (response.status() !== 200) failures.push(`industry link ${href}: ${response.status()}`);
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/services/content-creation`, { waitUntil: 'networkidle' });
  if (!(await page.getByRole('heading', { name: /Content Creation/ }).count())) failures.push('reduced-motion service content unavailable');
} finally {
  await browser.close();
}

  console.log(JSON.stringify({ routesChecked: 16, widths: viewportWidths, screenshotFiles: ['services-desktop.png', 'services-mobile.png', ...services.map(([, file]) => file), ...services.map(([slug]) => `service-${slug}-mobile.png`)], industryServiceLinks: 35, consoleErrors, failedRequests, failures }, null, 2));
if (consoleErrors.length || failedRequests.length || failures.length) process.exitCode = 1;
