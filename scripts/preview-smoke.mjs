import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const previewUrl = process.env.PREVIEW_URL;
assert.ok(previewUrl, 'PREVIEW_URL is required');

await mkdir('preview-screenshots', { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const pageErrors = [];
const failedLocalResponses = [];

page.on('pageerror', error => pageErrors.push(error.message));
page.on('response', response => {
  if (response.url().startsWith(previewUrl) && response.status() >= 400) {
    failedLocalResponses.push(`${response.status()} ${response.url()}`);
  }
});

try {
  const response = await page.goto(previewUrl, { waitUntil: 'domcontentloaded' });
  assert.equal(response?.status(), 200, 'Preview homepage should return HTTP 200');
  await page.locator('#nav .nav-item').first().waitFor();

  const locale = await page.locator('html').evaluate(element => ({
    lang: element.lang,
    dir: element.dir
  }));
  assert.deepEqual(locale, { lang: 'ar', dir: 'rtl' }, 'Preview should render the Arabic RTL interface');
  await page.screenshot({ path: 'preview-screenshots/desktop-home.png', fullPage: true });

  const navigation = await page.locator('#nav .nav-item').evaluateAll(items =>
    items.map(item => ({
      id: item.dataset.page,
      label: item.innerText.trim().replace(/\s+/g, ' ')
    }))
  );
  const uniquePages = [...new Map(navigation.map(item => [item.id, item])).values()];
  const missingPages = [];

  for (const item of uniquePages) {
    const target = page.locator(`#main .page[id="${item.id}"]`);
    if (await target.count() !== 1) {
      missingPages.push(`${item.label} (${item.id}): target missing`);
      continue;
    }

    await page.locator(`#nav .nav-item[data-page="${item.id}"]`).first().click();
    try {
      await target.waitFor({ state: 'visible', timeout: 5000 });
    } catch {
      missingPages.push(`${item.label} (${item.id}): navigation did not reveal target`);
    }
  }
  assert.deepEqual(missingPages, [], 'Every navigation destination should resolve');

  for (const [id, filename] of [
    ['quantity', 'desktop-quantity.png'],
    ['daily', 'desktop-daily-report.png'],
    ['settings', 'desktop-settings.png']
  ]) {
    await page.locator(`#nav .nav-item[data-page="${id}"]`).first().click();
    await page.locator(`#main .page[id="${id}"]`).waitFor({ state: 'visible' });
    await page.screenshot({ path: `preview-screenshots/${filename}`, fullPage: true });
  }

  const authControls = await page.evaluate(() => ({
    email: Boolean(document.querySelector('#cloudEmail')),
    otp: Boolean(document.querySelector('#cloudOtp')),
    sendOtp: Boolean(document.querySelector('#cloudSendOtp'))
  }));

  const backend = await page.evaluate(async () => {
    const config = window.REP_CONFIG || {};
    if (!config.supabaseUrl || !config.supabaseKey) return { configured: false };
    try {
      const response = await fetch(`${config.supabaseUrl.replace(/\/$/, '')}/rest/v1/`, {
        headers: { apikey: config.supabaseKey }
      });
      return { configured: true, httpStatus: response.status };
    } catch {
      return { configured: true, reachable: false };
    }
  });

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await mobile.goto(previewUrl, { waitUntil: 'domcontentloaded' });
  await mobile.locator('#nav .nav-item').first().waitFor();
  await mobile.screenshot({ path: 'preview-screenshots/mobile-home.png', fullPage: true });
  await mobile.locator('#nav .nav-item[data-page="settings"]').click();
  await mobile.locator('#main .page[id="settings"]').waitFor({ state: 'visible' });
  await mobile.screenshot({ path: 'preview-screenshots/mobile-settings.png', fullPage: true });
  const mobileLayout = await mobile.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth
  }));

  assert.ok(pageErrors.length === 0, `Browser JavaScript errors: ${pageErrors.join('; ')}`);
  assert.deepEqual(failedLocalResponses, [], `Failed preview assets: ${failedLocalResponses.join('; ')}`);

  console.log(JSON.stringify({
    result: 'passed',
    locale,
    navigationButtons: navigation.length,
    uniqueNavigationPages: uniquePages.length,
    missingPages,
    authControls,
    backend,
    mobileLayout,
    pageErrors,
    failedLocalResponses,
    screenshots: [
      'desktop-home.png',
      'desktop-quantity.png',
      'desktop-daily-report.png',
      'desktop-settings.png',
      'mobile-home.png',
      'mobile-settings.png'
    ]
  }, null, 2));
} finally {
  await browser.close();
}
