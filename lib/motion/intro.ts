// İlk yüklemede açılış töreni (H16). Sayfa sunucuda çizildiği için tören kararı boyamadan önce verilmeli: yoksa
// son hâl görünür, JavaScript gelince silinip yeniden oynar. Karar, tema betiğiyle aynı satır içi betikte verilir
// (lib/settings-script.ts) ve <html data-intro="…"> olarak yazılır:
//   • sayfa başlığı (PageHead): tören yalnız CSS; ilk boyamada başlar, hidrasyon sonrası data-played aynı
//     animasyonu sürdürür (aynı animation değeri, yeniden başlamaz);
//   • ana sayfa açılışı (NameHero): tören JavaScript ile; o gelene dek son hâl gizli kalır.
// Yalnız sunucuda çizilen başlıklar burada. Öteki sayfaların başlığı istemcide takılır, karar useCeremony'de.
export const INTRO_ROUTES: Readonly<Record<string, string>> = {
  '/': 'ad-kokeni',
  '/katalog': 'baslik:envanter',
  '/istatistik': 'baslik:istatistik',
  '/ayarlar': 'baslik:ayarlar',
};

/** Oturumda bir kez: sessionStorage anahtarı (useCeremony ile aynı biçim). */
export const ceremonyFlag = (key: string) => `tören:${key}`;
