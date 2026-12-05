// Duman testi: ana sayfa açılıyor, konsol hatası yok, yatay taşma yok.
import { expect, test } from '@playwright/test';

test('ana sayfa açılıyor', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('/');
  await expect(page).toHaveTitle(/İstanbul Kitaplığı/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await expect(page.locator('body')).toBeVisible();

  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, 'yatay taşma olmamalı').toBeLessThanOrEqual(innerWidth);

  await page.screenshot({ path: testInfo.outputPath('ana-sayfa.png'), fullPage: false });
  expect(errors, 'konsol hatası olmamalı').toEqual([]);
});
