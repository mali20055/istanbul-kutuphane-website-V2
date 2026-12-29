// Ayasofya'nın içi: '#ayasofya-ic/*' parçalarının hazır dizilimi (537, 1054, rünler). Apsis −Z (gerçekte ~123°, doğu-güneydoğu), batı kapısı +Z, sahnenin +X'i yapının güney yanı.
// Gerçek pusula yönü → sahne yönü: az = gerçek − 123. Kubbe merkezi (0, 0), döşeme 0; galeri 12,3; templon ve bema zemini 0,16.
const S = (m, o = {}) => ({ m: `#ayasofya-ic/${m}`, x: 0, y: 0, z: 0, r: 0, modul: false, lod: 'yakin', ...o });
export const EX = 12.298, EZ = 24.158, GALERI = 12.3, BEMA = 0.16, SUNAK_Z = -30.2;
/** Yapı parçaları. kubbe: 537 (ilk, basık) | 562 (bugünkü yükseklik); apsis: 'hac' | 'meryem' (867 sonrası). */
export const ayasofya = ({ kubbe = 562, apsis = 'hac' } = {}) => [
  S('yan'), S('yan', { r: 180 }), S('timpan'), S('timpan', { r: 180 }),
  S('yan-nef-d'), S('yan-nef-b'), S('yan-nef-b', { r: 180 }), S('yan-nef-d', { r: 180 }),
  ...[0, 90, 180, 270].flatMap((r) => [S('pandantif', { r }), S(`kubbe-${kubbe}`, { r })]), S(`tepe-${kubbe}`),
  S('yarim'), S('yarim', { r: 180 }),
  S('eksedra', { x: EX, z: -EZ, r: -60.5 }), S('eksedra', { x: -EX, z: -EZ, r: 60.5 }), S('eksedra', { x: -EX, z: EZ, r: 119.5 }), S('eksedra', { x: EX, z: EZ, r: -119.5 }),
  S('bema'), S(`apsis-${apsis}`), S('bati'),
  ...DOSEME,
  S('ambon', { z: -5.4 }), S('solea'), S('templon'), S('sunak', { z: SUNAK_Z }), S('synthronon', { z: -38.3 }),
];
/** Döşeme: 10,4 m'lik mermer kuşaklar, aralarında dört yeşil şerit. */
const DOSEME = (() => { const o = [], X = [-24.8, -12.4, 0, 12.4, 24.8]; let y = -38.4; for (let k = 0; k < 8; k++) { for (const x of k === 7 ? [0] : X) o.push(S('doseme', { x, z: -(y + 5.2), r: (k + X.indexOf(x)) % 2 ? 180 : 0 })); y += 10.4; if (k < 4) { for (const x of X) o.push(S('bant', { x, z: -(y + 0.5) })); y += 1; } } return o; })();
