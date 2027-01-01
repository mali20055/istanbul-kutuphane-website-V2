// Duman testi (K-26): ana sayfa herkese açık ve düzenleme öğesi göstermez; yönetim paneli parola ister;
// /tarih belgeseli açılır, izleme modu ve fon müziği çalışır (K-37, K-38).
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
  // Fotoğrafla sayımın denemesi de yalnız sahibin (K-53): künye okuma Gemini'ye gider.
  await page.goto('/panel/sayim/fotograf/demo');
  await page.waitForURL(/\/giris\?sonra=%2Fpanel%2Fsayim%2Ffotograf%2Fdemo/);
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

test('tarih belgeseli: açılır, izleme modu ve klavye çalışır (K-37)', async ({ page }, testInfo) => {
  const errors = collectErrors(page);
  // Fon müziği (K-38, döngüde) ve anlatıcı (K-86): çalan ses öğelerini yakala
  await page.addInitScript(() => {
    const w = window as unknown as { __audio?: HTMLAudioElement; __soz?: HTMLAudioElement };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      if (this instanceof HTMLAudioElement) w[this.loop ? '__audio' : '__soz'] = this;
      return play.call(this);
    };
  });
  const soz = () =>
    page.evaluate(() => {
      const a = (window as unknown as { __soz?: HTMLAudioElement }).__soz;
      return a ? { caliyor: !a.paused && a.currentTime > 0.3 && a.duration > 2 } : null;
    });
  const audio = () =>
    page.evaluate(() => {
      const a = (window as unknown as { __audio?: HTMLAudioElement }).__audio;
      return a ? { paused: a.paused, loop: a.loop, src: a.currentSrc } : null;
    });
  await page.goto('/tarih');
  await expect(page.getByRole('heading', { level: 1, name: 'Şehrin Hikâyesi' })).toBeVisible();
  const bar = page.getByRole('toolbar', { name: 'Oynatma' });
  await expect(bar).toBeVisible();
  // Dokunma hedefleri ≥ 44px (CLAUDE.md §5)
  for (const b of await bar.getByRole('button').all()) {
    if (!(await b.isVisible())) continue;
    const box = await b.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);
  }

  await page.locator('.film-bigplay').click();
  await expect(bar.getByRole('button', { name: 'Duraklat (boşluk)' })).toBeVisible();
  // İzlerken müzik döngüde çalar, duraklatınca durur
  await expect.poll(audio, { timeout: 10_000 }).toMatchObject({ paused: false, loop: true, src: expect.stringContaining('fon-muzigi') });
  // Anlatıcı perdenin metnini okur; duraklatınca susar
  await expect.poll(soz, { timeout: 15_000 }).toEqual({ caliyor: true });
  await page.keyboard.press('Space');
  await expect(bar.getByRole('button', { name: 'İzle (boşluk)' })).toContainText('Devam');
  await expect.poll(soz, { timeout: 5_000 }).toEqual({ caliyor: false });
  const anlatim = bar.getByRole('button', { name: 'Sesli anlatım (S)' });
  await expect(anlatim).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('s');
  await expect(anlatim).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => localStorage.getItem('tarih-anlatim'))).toBe('0');
  await page.keyboard.press('s');
  await expect.poll(audio, { timeout: 5_000 }).toMatchObject({ paused: true });
  // Müzik düğmesi: kapatılınca tercih saklanır
  const music = bar.getByRole('button', { name: 'Fon müziği (M)' });
  await expect(music).toHaveAttribute('aria-pressed', 'true');
  await music.click();
  await expect(music).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => localStorage.getItem('tarih-muzik'))).toBe('0');
  await page.keyboard.press('m');
  await expect(music).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(audio, { timeout: 5_000 }).toMatchObject({ paused: false });
  await page.keyboard.press('m');
  await expect.poll(audio, { timeout: 5_000 }).toMatchObject({ paused: true });

  // Oklar sahne sahne ilerler; bölüme girilince adres çubuğu o bölümü gösterir
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#bolum-[a-z0-9-]+$/, { timeout: 10_000 });
  // Canlandırma videosu (K-89): düğmeyle açılır, metin çekilir, Esc ile kapanıp metne dönülür
  await page.evaluate(() => document.getElementById('hipodrom')!.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.locator('#hipodrom').getByRole('button', { name: /^Videoyu izle/ }).click();
  await expect(page.locator('.canli[data-canli=hipodrom][data-acik]')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.canli[data-acik] .canli-not')).toContainText('yapay zekâ ile üretildi');
  await page.keyboard.press('Escape');
  await expect(page.locator('.canli[data-acik]')).toHaveCount(0);
  await expect(page.locator('#hipodrom').getByRole('button', { name: /^Videoyu izle/ })).toBeVisible();
  await page.keyboard.press('End');
  await expect(page.getByRole('heading', { level: 2, name: 'Şehrin haritası' })).toBeInViewport({ timeout: 15_000 });

  // Kapanış: şehrin haritası (K-39). Dönem seçilir, listeden ya da haritadan bir yer seçilince bilgisi açılır.
  const eras = page.getByRole('group', { name: 'Dönem' });
  await eras.getByRole('button', { name: /Kostantiniyye/ }).click();
  await expect(eras.getByRole('button', { name: /Kostantiniyye/ })).toHaveAttribute('aria-pressed', 'true');
  const place = page.getByRole('button', { name: 'Süleymaniye', exact: true });
  await place.click();
  await expect(page.getByRole('heading', { level: 3, name: 'Süleymaniye' })).toBeVisible();
  await expect(place).toHaveAttribute('aria-pressed', 'true');
  for (const b of [...(await eras.getByRole('button').all()), place, page.getByRole('button', { name: 'Belgeselde izle' })]) {
    const box = await b.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  // Haritadaki levha da seçilir (sahnede, ekran okuyucuya kapalı). Ekran kartı olmayan makinede harita hazır karedir,
  // levhası yoktur: orada yer listeden seçilir.
  const pin = page.locator('.gl[data-pick="topkapi"][data-on]');
  const kare = page.locator('.gl-kare');
  await expect(pin.or(kare).first()).toBeAttached({ timeout: 15_000 });
  if (await kare.count()) await page.getByRole('button', { name: 'Topkapı Sarayı', exact: true }).click();
  else await pin.dispatchEvent('click');
  await expect(page.getByRole('heading', { level: 3, name: 'Topkapı Sarayı' })).toBeVisible();
  await page.getByRole('button', { name: 'Dönemin haritasına dön' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Şehrin haritası' })).toBeVisible();

  await page.keyboard.press('Home');
  await expect(page.getByRole('heading', { level: 1, name: 'Şehrin Hikâyesi' })).toBeInViewport({ timeout: 15_000 });

  // Paylaşılan bağlantı doğrudan bölüme açılır
  await page.goto('/tarih#bolum-fetih');
  await expect(page.getByRole('heading', { level: 2, name: 'Elli üç gün' })).toBeInViewport({ timeout: 15_000 });

  await noOverflow(page);
  await page.screenshot({ path: testInfo.outputPath('tarih.png'), fullPage: false });
  expect(errors, 'konsol hatası olmamalı').toEqual([]);
});
