// Duman testi: oturumsuz açılış /giris'e yönlenir, parola ekranı düzgün, konsol hatası ve yatay taşma yok.
// E2E üretim derlemesine karşı koşar; üretimde veri kaynağı daima `live`. .env.local yoksa giriş ekranı
// "yapılandırma eksik" uyarısını gösterir: bu da beklenen ve test edilen bir durum.
import { expect, test } from '@playwright/test';

test('oturumsuz açılış parola ekranına yönlenir', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('/');
  await page.waitForURL(/\/giris/);
  await expect(page).toHaveTitle(/Giriş · İstanbul Kitaplığı/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await expect(page.getByRole('heading', { name: 'İstanbul Kitaplığı' })).toBeVisible();
  await expect(page.getByLabel('Parola', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Kapıyı aç' })).toBeVisible();

  // Dokunma hedefleri ≥ 44px (CLAUDE.md §5)
  for (const name of ['Kapıyı aç', 'Parolayı göster']) {
    const box = await page.getByRole('button', { name }).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }

  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, 'yatay taşma olmamalı').toBeLessThanOrEqual(innerWidth);

  await page.screenshot({ path: testInfo.outputPath('giris.png'), fullPage: false });
  expect(errors, 'konsol hatası olmamalı').toEqual([]);
});

test('noindex ve güvenlik başlıkları', async ({ request }) => {
  const res = await request.get('/giris');
  expect(res.headers()['x-robots-tag']).toContain('noindex');
  expect(res.headers()['x-frame-options']).toBe('DENY');
});
