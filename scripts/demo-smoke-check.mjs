import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const base = process.env.TEST_BASE_URL || 'http://localhost:3108';
const artifacts = new URL('../artifacts/', import.meta.url);
const browser = await chromium.launch({ headless: true, channel: 'chrome' });
const failures = [];
const consoleErrors = [];
const failedRequests = [];

async function revealAll(page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    const step = Math.max(480, Math.floor(window.innerHeight * 0.72));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
}

try {
  await mkdir(artifacts, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  page.on('console', (m) => {
    if (m.type() === 'error') {
      // Headless SwiftShader WebGL context warnings are allowed only if non-fatal; report everything else.
      consoleErrors.push(`${page.url()}: ${m.text()}`);
    }
  });
  page.on('pageerror', (e) => consoleErrors.push(`${page.url()}: ${e.message}`));
  page.on('requestfailed', (req) => {
    const cancelled = req.url().includes('_rsc=') && req.failure()?.errorText === 'net::ERR_ABORTED';
    if (!cancelled) failedRequests.push(`${req.url()} ${req.failure()?.errorText}`);
  });

  // 1. All public routes HTTP 200
  const routes = [
    '/', '/about', '/services', '/services/branding-strategy',
    '/work', '/work/a-softer-kind-of-structure',
    '/process', '/industries', '/journal', '/contact',
    '/privacy-policy', '/terms-conditions', '/admin/login',
  ];
  for (const route of routes) {
    const res = await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    if (res?.status() !== 200) failures.push(`${route}: expected 200, got ${res?.status()}`);
  }

  // 2. SEO robots + sitemap
  const robots = await page.request.get(`${base}/robots.txt`);
  if (robots.status() !== 200 || !(await robots.text()).includes('Disallow: /admin')) failures.push('robots.txt invalid or missing /admin disallow');
  const sitemap = await page.request.get(`${base}/sitemap.xml`);
  if (sitemap.status() !== 200 || !(await sitemap.text()).includes('/work/a-softer-kind-of-structure')) failures.push('sitemap.xml invalid');

  // 3. Draft & missing slug 404 isolation
  for (const bad of ['/work/quiet-signal-draft', '/work/not-a-project', '/journal/missing-draft', '/services/not-a-service']) {
    const res = await page.request.get(`${base}${bad}`);
    if (res.status() !== 404) failures.push(`${bad}: expected 404, got ${res.status()}`);
  }

  // 4. Admin fail-closed security check
  const statsRes = await page.request.get(`${base}/api/admin/stats`);
  if (statsRes.status() !== 401 && statsRes.status() !== 503) failures.push(`/api/admin/stats must reject unauthenticated requests (got ${statsRes.status()})`);
  const adminPageRes = await page.request.get(`${base}/admin`, { maxRedirects: 0 });
  if (adminPageRes.status() !== 307 && adminPageRes.status() !== 302 && adminPageRes.status() !== 303) {
    failures.push(`/admin must redirect unauthenticated users (got ${adminPageRes.status()})`);
  }

  // 5. Capture redesigned Demo Homepage (desktop + mobile + client palette toggle)
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1600);
  await page.screenshot({ path: fileURLToPath(new URL('demo-homepage-desktop.png', artifacts)), fullPage: false });
  await revealAll(page);

  // Creative Kitchen check
  await page.locator('[data-kitchen-object="branding-strategy"]').click();
  await page.waitForTimeout(450);
  if ((await page.locator('.kitchen-deliverables > li').count()) !== 4) failures.push('Creative Kitchen curated 4 deliverables failed');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(450);

  // Build Your Brand check
  await page.locator('.recipe-ingredient').first().click();
  await page.waitForTimeout(250);
  if ((await page.locator('.recipe-ingredient[aria-pressed="true"]').count()) !== 1) failures.push('Build Your Brand selection failed');

  // Toggle palette to client original & capture
  await page.locator('.palette-toggle').scrollIntoViewIfNeeded();
  await page.locator('.palette-toggle').click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  const activePalette = await page.evaluate(() => document.documentElement.dataset.palette);
  if (activePalette !== 'client') failures.push(`palette toggle expected 'client', got '${activePalette}'`);
  await page.screenshot({ path: fileURLToPath(new URL('demo-homepage-client-palette.png', artifacts)), fullPage: false });
  // Switch back to demo palette
  await page.locator('.palette-toggle').click();

  // Mobile homepage + mobile menu open/Escape
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  if (overflow) failures.push('homepage mobile 390px horizontal overflow');
  await page.screenshot({ path: fileURLToPath(new URL('demo-homepage-mobile.png', artifacts)), fullPage: false });
  await page.locator('.menu-toggle').click();
  if ((await page.locator('.menu-toggle').getAttribute('aria-expanded')) !== 'true') failures.push('mobile menu failed to open');
  await page.keyboard.press('Escape');
  if ((await page.locator('.menu-toggle').getAttribute('aria-expanded')) !== 'false') failures.push('mobile menu Escape failed');

  // Desktop captures of key pages
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/work`, { waitUntil: 'networkidle' });
  await revealAll(page);
  await page.screenshot({ path: fileURLToPath(new URL('demo-work-desktop.png', artifacts)), fullPage: false });
  await page.locator('.work-filter', { hasText: /^Videography/ }).click();
  await page.waitForTimeout(250);
  if (!(await page.locator('.work-empty').isVisible())) failures.push('Videography empty state missing');

  await page.goto(`${base}/contact`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: fileURLToPath(new URL('demo-contact-desktop.png', artifacts)), fullPage: true });

  await page.goto(`${base}/journal`, { waitUntil: 'networkidle' });
  await revealAll(page);
  await page.screenshot({ path: fileURLToPath(new URL('demo-journal-desktop.png', artifacts)), fullPage: true });

  await page.goto(`${base}/admin/login`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: fileURLToPath(new URL('demo-admin-login.png', artifacts)), fullPage: false });
} finally {
  await browser.close();
}

console.log(JSON.stringify({
  ok: failures.length === 0 && consoleErrors.length === 0,
  base,
  screenshots: [
    'artifacts/demo-homepage-desktop.png',
    'artifacts/demo-homepage-mobile.png',
    'artifacts/demo-homepage-client-palette.png',
    'artifacts/demo-work-desktop.png',
    'artifacts/demo-contact-desktop.png',
    'artifacts/demo-journal-desktop.png',
    'artifacts/demo-admin-login.png',
  ],
  consoleErrors,
  failedRequests,
  failures,
}, null, 2));

if (failures.length || consoleErrors.length) process.exitCode = 1;
