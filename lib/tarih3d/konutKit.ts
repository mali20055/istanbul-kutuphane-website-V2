// Konut kiti (Faz 6, K-67): konut.ts'deki her stilin örnek geometrisi. Ölçüler metre; ev yerelinde cephe x
// boyunca, sokağa bakan yüz +z'de, zemin y = 0. Şehirde aynı geometri örneklenir (InstancedMesh), ölçek ≈ 1.
// Üçgenler elle yazılır (kutunun altı yok): uzak ayrıntıda bir ev 10–30 üçgen. Pencere sırası yalnız biçimi
// güçlü tahmin olan stilde ve yalnız yakın ayrıntıda (16 kural 8: temsilî evde pencere ve süs yok).
import { BufferAttribute, BufferGeometry, Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, uzakta, type Mat } from './kit';
import { KONUT_STILLERI, catiBoyu, duvarBoyu, nominal, type KonutStili, type KonutTuru } from './konut';

type P3 = readonly [number, number, number];

/** Üçgen biriktirici: konum + malzeme kanalı; normaller yüz başına. */
class Yap {
  p: number[] = [];
  m: number[] = [];

  tri(a: P3, b: P3, c: P3, mat: Mat) {
    this.p.push(...a, ...b, ...c);
    this.m.push(mat, mat, mat);
  }

  /** Dışarıdan bakınca saat yönünün tersine dört köşe. */
  quad(a: P3, b: P3, c: P3, d: P3, mat: Mat) {
    this.tri(a, b, c, mat);
    this.tri(a, c, d, mat);
  }

  /** Eksene hizalı kutu; altı yok (yere oturur). `alt` ile alt yüz de çizilir (çıkmanın altı). */
  kutu(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: Mat, alt = false) {
    this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], mat); // üst
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], mat); // ön (+z)
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], mat); // arka
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], mat); // sağ (+x)
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], mat); // sol
    if (alt) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], mat);
  }

  /**
   * Beşik çatı: mahya x boyunca. Duvar üstü `yT`, duvar çizgisi z = cz ± d/2; saçak `s` kadar taşar ve çatı düzlemi
   * duvar çizgisinden geçer (saçak ucu duvar üstünden biraz aşağıda). Alınlıklar duvarla bir hizada.
   */
  besik(cx: number, cz: number, w: number, d: number, yT: number, s: number, egim: number, mat: Mat, duvar: Mat) {
    const t = Math.tan((egim * Math.PI) / 180);
    const yR = yT + (d / 2) * t;
    const yE = yT - s * t;
    const W = w / 2 + s;
    const D = d / 2 + s;
    this.quad([cx - W, yE, cz + D], [cx + W, yE, cz + D], [cx + W, yR, cz], [cx - W, yR, cz], mat);
    this.quad([cx + W, yE, cz - D], [cx - W, yE, cz - D], [cx - W, yR, cz], [cx + W, yR, cz], mat);
    this.tri([cx + w / 2, yT, cz + d / 2], [cx + w / 2, yT, cz - d / 2], [cx + w / 2, yR, cz], duvar);
    this.tri([cx - w / 2, yT, cz - d / 2], [cx - w / 2, yT, cz + d / 2], [cx - w / 2, yR, cz], duvar);
  }

  /** Kırma çatı: dört eğim, mahya uzun kenar boyunca (kare planda piramit). */
  kirma(cx: number, cz: number, w: number, d: number, yT: number, s: number, egim: number, mat: Mat) {
    const t = Math.tan((egim * Math.PI) / 180);
    const yE = yT - s * t;
    const W = w / 2 + s;
    const D = d / 2 + s;
    if (W >= D) {
      const r = W - D;
      const yR = yE + D * t;
      this.quad([cx - W, yE, cz + D], [cx + W, yE, cz + D], [cx + r, yR, cz], [cx - r, yR, cz], mat);
      this.quad([cx + W, yE, cz - D], [cx - W, yE, cz - D], [cx - r, yR, cz], [cx + r, yR, cz], mat);
      this.tri([cx + W, yE, cz + D], [cx + W, yE, cz - D], [cx + r, yR, cz], mat);
      this.tri([cx - W, yE, cz - D], [cx - W, yE, cz + D], [cx - r, yR, cz], mat);
    } else {
      const r = D - W;
      const yR = yE + W * t;
      this.quad([cx + W, yE, cz + D], [cx + W, yE, cz - D], [cx, yR, cz - r], [cx, yR, cz + r], mat);
      this.quad([cx - W, yE, cz - D], [cx - W, yE, cz + D], [cx, yR, cz + r], [cx, yR, cz - r], mat);
      this.tri([cx - W, yE, cz + D], [cx + W, yE, cz + D], [cx, yR, cz + r], mat);
      this.tri([cx + W, yE, cz - D], [cx - W, yE, cz - D], [cx, yR, cz - r], mat);
    }
  }

  /** Cephede (z = zf düzlemi, +z'ye bakan) bir kat boyunca pencere sırası. */
  pencereler(w: number, zf: number, y0: number, n: number, pw: number, ph: number) {
    const z = zf + 0.03;
    const adim = w / n;
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + adim * (i + 0.5);
      this.quad([cx - pw / 2, y0, z], [cx + pw / 2, y0, z], [cx + pw / 2, y0 + ph, z], [cx - pw / 2, y0 + ph, z], M.pencere);
    }
  }

  geo(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('mat', new BufferAttribute(new Float32Array(this.m), 1));
    g.computeVertexNormals();
    return g;
  }
}

/** Bir kattaki pencere sayısı: ~1,5 m'de bir, en az bir. */
function pencereSayisi(w: number): number {
  return Math.max(1, Math.floor((w - 0.6) / 1.5));
}

function kur(s: KonutStili, w: number, d: number): BufferGeometry {
  const y = new Yap();
  const yakin = !uzakta();
  const pen = yakin && s.pencere;
  const H = duvarBoyu(s);
  const x0 = -w / 2;
  const x1 = w / 2;
  const z0 = -d / 2;
  const z1 = d / 2;
  switch (s.tur) {
    case 'bizans-tek':
    case 'galata-tas':
      y.kutu(x0, x1, 0, H, z0, z1, M.tas);
      y.besik(0, 0, w, d, H, s.sacak, s.egim, M.kiremit, M.tas);
      break;
    case 'bizans-gurfe': {
      // yığma ev, düz dam; damın ön yarısında ahşap oda (gurfe), kendi küçük beşik çatısıyla
      y.kutu(x0, x1, 0, H, z0, z1, M.tas);
      const gw = w * 0.55;
      const gd = d * 0.5;
      const gx = x0 + 0.4 + gw / 2;
      const gz = z1 - 0.5 - gd / 2;
      y.kutu(gx - gw / 2, gx + gw / 2, H, H + 2.6, gz - gd / 2, gz + gd / 2, M.ahsap);
      y.besik(gx, gz, gw, gd, H + 2.6, 0.25, s.egim, M.kiremit, M.ahsap);
      break;
    }
    case 'bizans-avlu': {
      // arkada iki katlı ev, önde sokağa kapanan avlu duvarı (yakında yan duvarlarıyla)
      const dh = d * 0.55;
      y.kutu(x0, x1, 0, H, z0, z0 + dh, M.tas);
      y.besik(0, z0 + dh / 2, w, dh, H, s.sacak, s.egim, M.kiremit, M.tas);
      y.kutu(x0, x1, 0, 2.4, z1 - 0.5, z1, M.tas);
      if (yakin) {
        y.kutu(x0, x0 + 0.5, 0, 2.4, z0 + dh, z1 - 0.5, M.tas);
        y.kutu(x1 - 0.5, x1, 0, 2.4, z0 + dh, z1 - 0.5, M.tas);
      }
      break;
    }
    case 'osmanli-tek': {
      // taş subasman üstünde ahşap gövde (uzakta tek kutu), kırma çatı, geniş saçak
      if (yakin) {
        y.kutu(x0, x1, 0, 0.7, z0, z1, M.tas);
        y.kutu(x0, x1, 0.7, H, z0, z1, M.cephe);
      } else y.kutu(x0, x1, 0, H, z0, z1, M.cephe);
      y.kirma(0, 0, w, d, H, s.sacak, s.egim, M.kiremit);
      break;
    }
    case 'osmanli-iki':
    case 'osmanli-uc': {
      // kâgir zemin kat; ahşap üst katlar sokağa `cikma` kadar taşar (altı kapalı); kırma çatı çıkmayı da örter
      const k = s.katYuk;
      const c = s.cikma;
      y.kutu(x0, x1, 0, k, z0, z1, M.tas);
      y.kutu(x0, x1, k, H, z0, z1 + c, M.cephe, true);
      y.kirma(0, c / 2, w, d + c, H, s.sacak, s.egim, M.kiremit);
      if (pen) {
        const n = pencereSayisi(w);
        for (let i = 1; i < s.kat; i++) y.pencereler(w, z1 + c, i * k + 0.75, n, 0.8, 1.45);
        y.pencereler(w * 0.6, z1, 1.6, Math.max(1, n - 1), 0.7, 0.9); // zemin katta yüksek, küçük pencereler
      }
      break;
    }
    case 'kagir-sira': {
      y.kutu(x0, x1, 0, H, z0, z1, M.tas);
      y.kutu(x0 - 0.15, x1 + 0.15, H - 0.35, H, z0 - 0.15, z1 + 0.15, M.tas); // saçak silmesi
      y.kirma(0, 0, w, d, H, s.sacak, s.egim, M.kiremit);
      if (pen) {
        const n = pencereSayisi(w);
        for (let i = 0; i < s.kat; i++) y.pencereler(w, z1, i * s.katYuk + (i === 0 ? 1.2 : 0.9), n, 0.9, 1.75);
      }
      break;
    }
    case 'apartman': {
      y.kutu(x0, x1, 0, H, z0, z1, M.tas);
      y.kutu(x0 - 0.1, x1 + 0.1, H, H + 0.9, z0 - 0.1, z1 + 0.1, M.tas); // korkuluk duvarı (tek kütle)
      y.kutu(-1.6, 1.6, H + 0.9, H + 3.4, z0 + 2, z0 + 5, M.tas); // merdiven kulesi
      break;
    }
    case 'harabe': {
      // çatısız, yer yer yıkılmış duvarlar
      const t = 0.55;
      y.kutu(x0, x1, 0, 3.1, z0, z0 + t, M.tas);
      y.kutu(x0, x0 + t, 0, 2.2, z0 + t, z1, M.tas);
      y.kutu(x0 + t, x0 + w * 0.45, 0, 1.4, z1 - t, z1, M.tas);
      if (yakin) y.kutu(x1 - t, x1, 0, 0.9, z0 + t, z0 + d * 0.5, M.tas);
      break;
    }
  }
  return y.geo();
}

/** Stilin örnek geometrisi, nominal ölçüde (konut.ts `nominal`). Ayrıntı `ayrintiyla` bağlamından okunur. */
export function konutGeo(tur: KonutTuru, w?: number, d?: number): BufferGeometry {
  const s = KONUT_STILLERI[tur];
  const n = nominal(s);
  return kur(s, w ?? n.w, d ?? n.d);
}

/** Stilin nominal ölçüde en yüksek noktası (duvar + çatı, gurfe ve merdiven kulesi dahil). */
export function konutTepe(tur: KonutTuru): number {
  const s = KONUT_STILLERI[tur];
  const { w, d } = nominal(s);
  const H = duvarBoyu(s);
  if (tur === 'bizans-gurfe') return H + 2.6 + catiBoyu({ ...s, cati: 'besik', sacak: 0.25 }, w * 0.55, d * 0.5);
  if (tur === 'bizans-avlu') return H + catiBoyu(s, w, d * 0.55);
  if (tur === 'apartman') return H + 3.4;
  if (tur === 'harabe') return 3.1;
  return H + catiBoyu(s, w, d);
}

/** Örnek dizisini ([x, y, z, ry, sx, sy, sz, ton] × n) tek geometriye çevir (vitrin ve uzak semt için). */
export function dokuKutlesi(evler: Partial<Record<KonutTuru, Float32Array>>, stride = 8): BufferGeometry {
  const parcalar: BufferGeometry[] = [];
  const m = new Matrix4();
  const q = new Quaternion();
  const e = new Euler();
  const p = new Vector3();
  const sc = new Vector3();
  for (const [tur, dizi] of Object.entries(evler) as [KonutTuru, Float32Array][]) {
    if (!dizi?.length) continue;
    const sablon = konutGeo(tur);
    for (let i = 0; i < dizi.length; i += stride) {
      const g = sablon.clone();
      g.applyMatrix4(m.compose(p.set(dizi[i], dizi[i + 1], dizi[i + 2]), q.setFromEuler(e.set(0, dizi[i + 3], 0)), sc.set(dizi[i + 4], dizi[i + 5], dizi[i + 6])));
      parcalar.push(g);
    }
    sablon.dispose();
  }
  if (!parcalar.length) return new Yap().geo();
  const g = mergeGeometries(parcalar);
  for (const x of parcalar) x.dispose();
  if (!g) throw new Error('konutKit: birleştirme başarısız');
  return g;
}
