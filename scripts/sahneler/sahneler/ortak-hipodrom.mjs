// Konstantinopolis Hipodromu: bütün sahnelerin ortak düzeni (390, ~500, 532 Nika, 1582 At Meydanı…).
//
//   import { hipodrom, koltuklar, OLCU } from './ortak-hipodrom.mjs';
//   const H = hipodrom({ odak: [6, 80], dikilitas: true });      // yapilar: () => [...H.yapilar, …],  esya: () => [...H.seyirci, …]
//
// EKSEN  Y yukarı, metre; y = 0 pist kumu.  +Z = kuzeydoğu, carceres (başlangıç kapıları, Ayasofya yönü);  −Z = güneybatı, sphendone (yarım daire uç).
//        −X = doğu tribünü: kathisma (imparator locası) ve saray;  +X = batı tribünü (seyirciye göre kathisma'nın karşısı).
//        Gerçek pusula açısı A → sahnenin gunes.az değeri = A − 216 (sabah güneşi −X'ten, ikindi güneşi −Z/+X'ten gelir).
// ÖLÇÜ   pist içi 79 → 76 m, dış ölçü ~430 × 120 m; tribün: 2,5 m podyum, 0,4 × 0,7 m'lik 20 sıra, arkasında sütunlu revak (kot 10,5), dış duvar 17 m.
//        Kaynak: istanbul-donemler-referans/donemler/2-nova-roma-330/yapilar/hipodrom/YAKIN-PLAN.md (Bardill 2010 ölçüsü).
// YÖN    Araba yarışı saat yönünün tersine döner: batı pistinde (+X) −Z'ye, doğu pistinde (−X) +Z'ye koşulur; spina hep solda kalır.
//
// SEÇENEKLER (hepsi isteğe bağlı)
//   odak: [x, z]            yakın düzey seçimi (tribünler tek modül olduğundan hep yakın; öteki yapılar ve seyirci dilimleri uzaklığa göre)
//   dikilitas: true | false | 'kaide'    Theodosius Dikilitaşı (390'dan sonra). 'kaide': yalnız kaidesi (taş sahnede ayrıca durur)
//   orme: true | false      Örme Dikilitaş (kesin tarihi bilinmez; 500 için temsilî)
//   yilanli: true           Yılanlı Sütun
//   spina: true | false     spina havuzları ve anıtları (1582'de false, yalnız üç anıt kalır)
//   heykeller: true         spina yontuları
//   santiye: [z0, z1]       spinanın bu aralığı boş bırakılır (390: taş dikilirken; örnek [-8.8, 32])
//   porphyrios: false       iki Porphyrios anıtı (~500 ve sonrası)
//   kathisma, carceres, sfendone, bati, dogu: true    parçaları aç / kapat (1582: hepsi false)
//   Yıl ayrı bir seçenek değildir; hazır ayarlar: 390 → { dikilitas: 'kaide', orme: false, santiye }, ~500 → { porphyrios: true }, 532 → { porphyrios: true },
//   1582 → { spina: false, heykeller: false, kathisma: false, carceres: false, sfendone: false, bati: false, dogu: false } (zemin yükseldi: anıtlara eksi y verilmeli)
//   seyirci: { bati, dogu, yay } (z, i) → 'mavi' | 'yesil' | 'karma' | 'mavi-ust' | 'yesil-ust' | null    dilim başına uzak kalabalık ('-ust': ilk 7 sıra boş, gerçek figür için)
// DÖNEN  { yapilar, seyirci, yasak }   seyirci `esya` listesine, yasak `gez.yasak`a eklenir.
export const OLCU = { z0: -155, z1: 207, xBati: 39.5, R: 38, sira: 20, podyum: 2.5, basamak: [0.4, 0.7], revakKot: 10.5, revak: [15, 20], dis: 20.5, spina: { x: 3, z0: -141.5, z1: 85.5, h: 1.6 }, meta: [88.4, -144.4], dikilitasZ: 25, yilanliZ: -12.4, ormeZ: -56, kathisma: [-50, -12.4] };
const BOY = OLCU.z1 - OLCU.z0, EGIK = (Math.atan2(1.5, BOY) * 180) / Math.PI, rad = Math.PI / 180;
/** Pist kenarının x'i (taraf: 'bati' +1, 'dogu' −1) */
export const kenar = (taraf, z) => { const x = OLCU.R + (1.5 * Math.min(1, Math.max(0, (z - OLCU.z0) / BOY))); return taraf === 'bati' ? x : -x; };
/** Tribün dilimleri: { taraf, z, x, r, sx, en }. Merdivenler dilim ortasındadır. */
export const DILIM = (() => {
  const o = [], kol = (taraf, a, b, n) => { const w = (b - a) / n; for (let j = 0; j < n; j++) { const z = OLCU.z1 - (a + w * (j + 0.5)); o.push({ taraf, z, x: kenar(taraf, z), r: taraf === 'bati' ? -90 + EGIK : 90 - EGIK, sx: w / 7, en: w }); } };
  for (let i = 0; i < 4; i++) kol('bati', (BOY * i) / 4, (BOY * (i + 1)) / 4, 13);
  const k0 = BOY - (155 - 12.4 - 15.06), k1 = BOY - (155 - 12.4 + 15.06);           // kathisma boşluğu
  kol('dogu', k0, BOY, 18); kol('dogu', (0 + k1) / 2, k1, 15); kol('dogu', 0, (0 + k1) / 2, 14);
  return o;
})();
export const YAY = Array.from({ length: 25 }, (_, i) => { const a = 180 * (i + 0.5) / 25; return { a, x: OLCU.R * Math.cos(a * rad), z: OLCU.z0 - OLCU.R * Math.sin(a * rad), r: a - 90 }; });
/** Bir sıradaki kişinin ayak yeri: [x, z, yön, y]. sira 0..19; −1: podyum yürüyüş yolu (ayakta), 20+: revak. */
export function yer(taraf, z, sira) {
  const s = taraf === 'bati' ? 1 : -1, d = sira < 0 ? 0.55 : sira >= 20 ? 15.9 + (sira - 20) * 0.9 : 1.03 + 0.7 * sira, y = sira < 0 ? 2.5 : sira >= 20 ? 10.5 : 2.5 + 0.4 * sira;
  return [kenar(taraf, z) + s * d, z, s > 0 ? -90 : 90, y];
}
/** z0..z1 arasında oturan gerçek figür yerleri; merdivenler boş kalır. f: rastgele() */
export function koltuklar(taraf, z0, z1, siralar, f, { ara = 0.56, dolu = 0.86 } = {}) {
  const o = [], M = DILIM.filter((d) => d.taraf === taraf).map((d) => d.z);
  for (const s of siralar) for (let z = z0 + f() * 0.2; z <= z1; z += ara) { if (f() > dolu || M.some((m) => Math.abs(m - z) < 0.72)) continue; const p = yer(taraf, z + (f() - 0.5) * 0.12, s); p[2] += (f() - 0.5) * 26; o.push(p); }
  return o;
}
export const sec = (L, n, f) => { const G = Array.from({ length: n }, () => []); L.forEach((p) => G[Math.floor(f() * n)].push(p)); return G; };

export function hipodrom(o = {}) {
  const { odak = [0, 60], dikilitas = true, orme = true, yilanli = true, spina = true, heykeller = true, porphyrios = false, kathisma = true, carceres = true, sfendone = true, bati = true, dogu = true, santiye = null } = o, S = o.seyirci ?? {};
  const uz = (x, z) => Math.hypot(x - odak[0], z - odak[1]), lod = (x, z, a, b) => (uz(x, z) < a ? 'yakin' : uz(x, z) < b ? 'orta' : 'uzak');
  const yapilar = [], seyirci = [], yasak = [];
  const T = DILIM.filter((d) => (d.taraf === 'bati' ? bati : dogu));
  T.forEach((d, i) => {
    yapilar.push({ m: '2/hipodrom-tribun-dilimi', x: d.x, y: 0, z: d.z, r: d.r, sx: d.sx, lod: 'yakin', modul: true });
    const t = S[d.taraf]?.(d.z, i); if (t) seyirci.push({ m: `#hipodrom/seyirci-${t}`, x: d.x, y: 0, z: d.z, r: d.r, sx: d.sx, lod: lod(d.x, d.z, 62, 120) });
  });
  if (sfendone) YAY.forEach((d, i) => { yapilar.push({ m: '2/hipodrom-sphendone-dilimi', x: d.x, y: 0, z: d.z, r: d.r, lod: 'yakin', modul: true }); if (S.yay?.(d.a, i)) seyirci.push({ m: '#hipodrom/seyirci-yay', x: d.x, y: 0, z: d.z, r: d.r, lod: lod(d.x, d.z, 62, 120) }); });
  if (carceres) yapilar.push({ m: '#hipodrom/carceres', x: 0, y: 0, z: 0, lod: lod(0, 207, 175, 400) });
  if (kathisma) yapilar.push({ m: '2/kathisma', x: OLCU.kathisma[0], y: 0, z: OLCU.kathisma[1], r: 90, lod: lod(-50, -12.4, 130, 400) });
  // ---- spina: [z, tür]; tür başına anıt. Dikilitaş ve Örme Dikilitaş yerde durur, havuzlar onlarda kesilir.
  const { dikilitasZ: dz, yilanliZ: yz, ormeZ: oz } = OLCU, A = [];
  if (spina) A.push([76, 'tripod'], [58, 'yumurta'], [dz, 'dik'], [yz, 'yilan'], [oz, 'orme'], [-104, 'yunus'], [-128, 'tripod']);
  if (spina && heykeller) A.push([41, 'aslan'], [-34, 'herakles'], [-82, 'kurt'], [6, 'nike'], [-116, 'heykel2']);
  if (spina && porphyrios) A.push([-22.6, 'porph'], [67, 'porph2']);
  const bos = (z) => santiye && z > santiye[0] - 2.6 && z < santiye[1] + 2.6;
  for (let i = A.length - 1; i >= 0; i--) if (bos(A[i][0])) A.splice(i, 1);
  if (spina && santiye) A.push([(santiye[0] + santiye[1]) / 2, 'bos']);
  if (spina) {
    A.sort((a, b) => b[0] - a[0]);
    const yari = (t) => (t === 'bos' ? (santiye[1] - santiye[0]) / 2 - 1.2 : t === 'dik' ? 3.7 : t === 'orme' ? 4.7 : 2.6), dolu = (t) => t !== 'bos' && !((t === 'dik' && dikilitas) || (t === 'orme' && orme));
    let z = OLCU.spina.z1; const uc = (z, r) => yapilar.push({ m: '#hipodrom/spina-uc', x: 0, y: 0, z, r });
    uc(z - 0.6, 0); z -= 1.2;
    const havuz = (a, b) => { const n = Math.max(1, Math.round((a - b) / 10)), w = (a - b) / n; for (let i = 0; i < n; i++) yapilar.push({ m: '#hipodrom/spina-havuz', x: 0, y: 0, z: a - w * (i + 0.5), sz: w / 10, modul: true }); };
    for (const [az, t] of A) {
      if (dolu(t) && (t === 'dik' || t === 'orme')) continue;
      const y = yari(t);
      if (dolu(t)) { if (z - (az + 2.6) > 0.5) havuz(z, az + 2.6); yapilar.push({ m: '#hipodrom/spina-dolu', x: 0, y: 0, z: az, modul: true }); z = az - 2.6; }
      else { havuz(z, az + y + 1.2); uc(az + y + 0.6, 180); uc(az - y - 0.6, 0); z = az - y - 1.2; }
    }
    havuz(z, OLCU.spina.z0 + 1.2); uc(OLCU.spina.z0 + 0.6, 180);
    yapilar.push({ m: '2/hipodrom-meta', x: 0, y: 0, z: 87.4, r: 0, lod: 'yakin' }, { m: '2/hipodrom-meta', x: 0, y: 0, z: -143.4, r: 180, lod: lod(0, -143, 120, 200) });
    yasak.push([[-3.3, 90.2], [3.3, 90.2], [3.3, -146.2], [-3.3, -146.2]]);
  }
  const H = 1.6, koy = (m, z, y = H, ek = {}) => yapilar.push({ m, x: 0, y: spina ? y : 0, z, lod: lod(0, z, 90, 220), ...ek });
  for (const [z, t] of A) {
    if (['tripod', 'yumurta', 'yunus'].includes(t)) koy(`#hipodrom/anit-${t}`, z);
    if (t === 'nike') koy('#hipodrom/anit-sutun', z, H, { r: 90 });
    if (['aslan', 'herakles', 'kurt', 'heykel2'].includes(t)) koy('#hipodrom/anit-kaide', z);
    if (t === 'aslan') koy('@2-spina-aslan', z, H + 1.7, { r: 90, boy: 1.9, lod: 'yakin' });
    if (t === 'herakles') koy('@2-spina-herakles', z, H + 1.7, { r: 90, s: 0.8, lod: 'yakin' });
    if (t === 'kurt') koy('@2-spina-disikurt', z, H + 1.7, { r: -90, lod: 'yakin' });
    if (t === 'heykel2') koy('@2-zeuxippos-savasci', z, H + 1.7, { r: 90, lod: 'yakin' });
    if (t === 'porph') koy('#hipodrom/porphyrios', z, H, { r: 90 });
    if (t === 'porph2') koy('#hipodrom/porphyrios', z, H, { r: -90 });
  }
  if (dikilitas === true) koy('3/theodosius-dikilitasi', dz, 0, { r: 0, lod: 'yakin' }); else if (dikilitas === 'kaide') koy('#dikilitas/kaide', dz, 0, { lod: 'yakin' });
  if (yilanli) koy('2/yilanli-sutun', yz, H, { lod: lod(0, yz, 150, 400) });
  if (orme) koy('3/orme-dikilitas', oz, 0, { lod: 'yakin' });
  return { yapilar, seyirci, yasak };
}
