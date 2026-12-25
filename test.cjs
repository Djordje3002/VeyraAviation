// Optional browser smoke test. See README for setup.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs/promises');
const path = require('node:path');

async function check(browser, width, height, reducedMotion) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(6000);
  await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href);
  assert.equal(await page.evaluate(() => [...document.images].every(img => img.naturalWidth > 0)), true);
  await page.click('#discover');
  await page.getByRole('button', { name: 'View cabin plan' }).click();
  await page.getByRole('button', { name: 'View exterior' }).waitFor();
  await page.keyboard.press('End');
  await page.click('#next');
  await page.click('.cta');
  assert.equal(await page.inputValue('[name=origin]'), 'Paris');
  const tomorrow = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  await page.fill('[name=date]', tomorrow);
  const [download] = await Promise.all([
    page.waitForEvent('download'), page.click('form button')
  ]);
  assert.match(await fs.readFile(await download.path(), 'utf8'), /Paris → Dubai/);
  await page.keyboard.press('Escape');
  await page.click('footer a');
  await page.waitForFunction(() => scrollY === 0);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('Passed', width, height, reducedMotion);
}

(async () => {
  const browser = await chromium.launch();
  try {
    await check(browser, 1440, 900, 'no-preference');
    await check(browser, 390, 844, 'no-preference');
    await check(browser, 1366, 768, 'reduce');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
