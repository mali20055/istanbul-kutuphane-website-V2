// Duman testi (K-26): ana sayfa herkese açık ve düzenleme öğesi göstermez; yönetim paneli parola ister.
// Konsol hatası ve yatay taşma yok. E2E üretim derlemesine karşı koşar; üretimde veri kaynağı daima `live`.
// .env.local yoksa katalog boş kalır ve giriş ekranı "yapılandırma eksik" uyarısını gösterir: beklenen durum.
import { expect, test } from '@playwright/test';

function collectErrors(page: import('@playwright/test').Page) {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

async function noOverflow(page: import('@playwright/test').Page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, 'yatay taşma olmamalı').toBeLessThanOrEqual(innerWidth);
}

test('ana sayfa parolasız açılır, ziyaretçiye ekleme göstermez', async ({ page }, testInfo) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await expect(page.getByRole('heading', { level: 1, name: 'İstanbul Kitaplığı' })).toBeVisible();
  // K-35: açılış, adın kökeninden (εἰς τὴν Πόλιν) doğar
  await expect(page.locator('p[lang="grc"]').first()).toContainText('εἰς τὴν Πόλιν');
  await expect(page.getByRole('search').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Envantere göz at' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Kitap Ekle/i })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Kitap ekle' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Yönetim paneli' })).toHaveCount(0);
  await noOverflow(page);
  await page.screenshot({ path: testInfo.outputPath('ana-sayfa.png'), fullPage: false });
  expect(errors, 'konsol hatası olmamalı').toEqual([]);
});

test('yönetim paneli ve eski ekleme adresi parola ekranına yönlenir', async ({ page }, testInfo) => {
  const errors = collectErrors(page);
  await page.goto('/ekle');
  await page.waitForURL(/\/giris\?sonra=%2Fpanel%2Fekle/);
  await page.goto('/panel');
  await page.waitForURL(/\/giris/);
  await expect(page).toHaveTitle(/Yönetim girişi · İstanbul Kitaplığı/);
  await expect(page.getByRole('heading', { name: 'İstanbul Kitaplığı' })).toBeVisible();
  await expect(page.getByLabel('Parola', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Kapıyı aç' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kitaplığa dön' })).toBeVisible();

  // Dokunma hedefleri ≥ 44px (CLAUDE.md §5)
  for (const name of ['Kapıyı aç', 'Parolayı göster']) {
    const box = await page.getByRole('button', { name }).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  await noOverflow(page);
  await page.screenshot({ path: testInfo.outputPath('giris.png'), fullPage: false });
  expect(errors, 'konsol hatası olmamalı').toEqual([]);
});

test('olmayan sayfa: kendi 404 ekranı, iki yol önerir (K-36)', async ({ page }) => {
  const errors = collectErrors(page);
  const res = await page.goto('/olmayan-bir-sayfa');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Bu sokak haritada yok.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ana sayfaya dön' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Envanterde ara' })).toBeVisible();
  await noOverflow(page);
  // Belgenin kendisi 404 döner; tarayıcı bunu konsola yazar. Başka hata olmamalı.
  expect(errors.filter((e) => !/status of 404/.test(e)), 'konsol hatası olmamalı').toEqual([]);
});

test('noindex ve güvenlik başlıkları', async ({ request }) => {
  for (const path of ['/', '/giris']) {
    const res = await request.get(path);
    expect(res.headers()['x-robots-tag']).toContain('noindex');
    expect(res.headers()['x-frame-options']).toBe('DENY');
  }
});
