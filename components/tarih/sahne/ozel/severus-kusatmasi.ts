// Severus'un kuşatması: 22 saniyede bir savunanlar bronz bir heykeli yıkık korkuluktan aşağı yuvarlar. İki heykel sırayla düşer;
// yere yatan heykel, sonrakinin tozu kalkınca toplanır. Koçbaşı sallanır, taş atarların kolu iner kalkar, taşları surun üstünden aşar.
import * as T from 'three';
import type { GrupDenetim } from '../kalabalik';
import type { Yap } from '../tipler';
import type { OzelKur } from './index';

const P = 22; // bir heykelin dönemi (sn)
const DEV = 6.6; // devrilme başlar
const UC = 7.9; // surdan kopar
const VUR = 9.15; // yere vurur
const YOL = 9.43 + 0.17; // tahta kızağın üstü
const KENAR = -1.5; // kızağın durduğu yer (x)
const GER = 3.7; // heykelin bekletildiği yer (x)
const ZH = -1; // yıkık korkuluğun ortası
const PT = 13; // taş atarın dönemi

const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
interface Heykel {
  /** Ağırlık merkezinin yüksekliği (m) */
  my: number;
  dus: T.Vector3;
  son: T.Quaternion;
  ucus: T.Quaternion;
  devrik: T.Quaternion;
}

const kur: OzelKur = (s) => {
  const E = new T.Euler(0, 0, 0, 'YXZ');
  const q4 = (y: number, x: number, z: number) => new T.Quaternion().setFromEuler(E.set((x * Math.PI) / 180, (y * Math.PI) / 180, (z * Math.PI) / 180, 'YXZ'));
  const dik = q4(-90, 0, 0);
  // Atlı heykel yan yatar; ayakta duran tanrıça yüzüstü, hafif dönük kalır
  const H: Heykel[] = [
    { my: 1.75, dus: new T.Vector3(-4.7, 0.98, -0.9), devrik: q4(-90, 62, 0), ucus: q4(-84, 128, 18), son: q4(-62, 14, 97) },
    { my: 1.35, dus: new T.Vector3(-4.9, 0.52, -1.2), devrik: q4(-90, 68, 0), ucus: q4(-100, 142, -14), son: q4(-118, 96, -8) },
  ];
  const q = new T.Quaternion();
  const c = new T.Vector3();
  const v = new T.Vector3();
  const heykel = s.hareketli.get('heykel') ?? [];
  const kizak = s.hareketli.get('kizak')?.[0];
  const blok = s.hareketli.get('blok') ?? [];
  const koc = s.hareketli.get('koc')?.[0];
  const kol = s.hareketli.get('kol') ?? [];
  const gulle = s.hareketli.get('gulle') ?? [];
  const toz = s.hava?.bul('dusus-tozu') ?? [];
  const blokToz = s.hava?.bul('blok-tozu') ?? [];
  const G = (ad: string) => s.kisi?.gruplar.get(ad);
  const iten = G('iten');
  const itenYer = iten?.kisiler.map((k) => [k.x - GER, k.z] as const) ?? [];
  const gozcu = G('gozcu');
  // Çarpmada geri tepen kaplumbağa düzeni: herkes yerinden, darbeye uzaklığına göre gecikerek
  const kap = ['kapOn', 'kapSag', 'kapSol', 'kapUst'].flatMap((ad) => G(ad)?.kisiler ?? []);
  const kapX = kap.map((k) => k.x);
  const kapG = kap.map((k) => Math.max(0, Math.hypot(k.x + 5, k.z + 1) - 3.5) * 0.055);
  const lagim = G('lagimci');
  const lagimS = lagim?.kisiler.map((k) => k.s) ?? [];
  const topcu = kol.map((_, i) => G(`topcu${i}`));
  const kocX = koc?.kok.position.x ?? 0;
  const blokZ = blok.map((b) => b.kok.position.z);
  let t0 = 0;
  let onceU = 0;
  let onceKoc = 0;
  const oncePt = kol.map(() => 0);
  const durum = new Map<GrupDenetim, Yap>();
  const yap = (g: GrupDenetim | undefined, y: Yap, gecis: number, dagit: number) => {
    if (!g || durum.get(g) === y) return;
    durum.set(g, y);
    g.yap(y, { gecis, dagit });
  };

  /** v: heykelin kendi saati (−10 … 34). Devrilene kadar kızakta, sonra kenarda döner, düşer, yatar. */
  const heykelKare = (i: number, a: number) => {
    const o = heykel[i]?.kok;
    const h = H[i];
    if (!o || !h) return;
    o.visible = a < P + VUR + 0.12;
    if (!o.visible) return;
    if (a < DEV) {
      q.copy(dik);
      const x = itisX(a);
      c.set(x, YOL + h.my, ZH);
      c.y += 0.012 * Math.sin(a * 9);
    } else if (a < UC) {
      // Kızağın ucunda öne devrilir: önce ağır, sonra hızla
      const k = ((a - DEV) / (UC - DEV)) ** 2;
      q.slerpQuaternions(dik, h.devrik, k);
      v.set(0.42, h.my, 0);
      const u = (k * 64 * Math.PI) / 180;
      c.set(KENAR - 0.42 + v.x * Math.cos(u) - v.y * Math.sin(u), YOL - 0.1 + v.x * Math.sin(u) + v.y * Math.cos(u), ZH);
    } else if (a < VUR) {
      const k = (a - UC) / (VUR - UC);
      const u = (64 * Math.PI) / 180;
      const x0 = KENAR - 0.42 + 0.42 * Math.cos(u) - h.my * Math.sin(u);
      const y0 = YOL - 0.1 + 0.42 * Math.sin(u) + h.my * Math.cos(u);
      q.slerpQuaternions(h.devrik, h.ucus, k);
      c.set(x0 + (h.dus.x + 0.35 - x0) * k, y0 + (h.dus.y + 0.35 - y0) * (0.34 * k + 0.66 * k * k), ZH + (h.dus.z - ZH) * k);
    } else {
      const k = Math.min(1, (a - VUR) / 0.62);
      q.slerpQuaternions(h.ucus, h.son, yum(k, 0, 1));
      c.copy(h.dus);
      c.x += 0.35 * (1 - k);
      c.y += 0.35 * (1 - k) + 0.42 * Math.sin(Math.PI * k) * (1 - k * 0.5);
    }
    v.set(0, h.my, 0).applyQuaternion(q);
    o.quaternion.copy(q);
    o.position.copy(c).sub(v);
  };
  /** Kızağın yeri: 12 saniyede bekletme yerinden, soluk soluğa itişlerle kenara */
  const itisX = (a: number) => {
    const k = Math.min(1, Math.max(0, (a + 8.5) / (DEV + 8.5)));
    const adim = k * 9;
    const n = Math.floor(adim);
    return GER + (KENAR - GER) * Math.min(1, (n + yum(adim - n, 0.25, 1)) / 9);
  };

  /** Tiyatro taşı: iki yerden, heykelden ayrı saatlerde bırakılır */
  const blokKare = (i: number, a: number) => {
    const o = blok[i]?.kok;
    if (!o) return;
    const z = blokZ[i]!;
    if (a < 1.1) {
      const k = yum(a, 0, 1.1);
      o.position.set(-0.75 - 0.75 * k, 9.92 + 0.12 * Math.sin(k * 3), z);
      o.rotation.set(0.5 * k * k, -Math.PI / 2, 0);
    } else if (a < 2.38) {
      const k = (a - 1.1) / 1.28;
      o.position.set(-1.5 - 2.0 * k, 9.92 + (0.35 - 9.92) * (0.12 * k + 0.88 * k * k), z + 0.4 * k);
      o.rotation.set(0.5 + 5.2 * k, -Math.PI / 2 + 0.7 * k, 0.8 * k);
    } else {
      const k = Math.min(1, (a - 2.38) / 0.5);
      o.position.set(-3.5 - 0.9 * k, 0.35 - 0.2 * k + 0.35 * Math.sin(Math.PI * k), z + 0.4 + 0.3 * k);
      o.rotation.set(5.7 + 0.75 * k, -Math.PI / 2 + 0.7 + 0.3 * k, 0.8 - 0.55 * k);
    }
    blokToz[i]?.guc(a < 2.35 ? 0 : yum(a, 2.35, 2.5) * (1 - yum(a, 2.8, 4.6)));
  };

  const itenKare = (u: number) => {
    if (!iten) return;
    // Sıradaki heykel u ≥ 13,5'te hazırdır
    const a = u >= 13.5 ? u - P : u;
    if (a < DEV + 0.5) {
      yap(iten, 'kurek', 0.4, 0.5);
      const x = itisX(a);
      iten.kisiler.forEach((k, i) => {
        k.x = x + itenYer[i]![0];
        k.hr = ((i === 2 ? -78 : i === 3 ? -102 : -90) * Math.PI) / 180;
      });
    } else if (a < DEV + 4.6) yap(iten, 'alkis', 0.3, 0.9);
    else {
      const k = yum(a, DEV + 4.6, 13.3);
      yap(iten, k < 0.98 ? 'yuru' : 'dur', 0.3, 0.2);
      iten.kisiler.forEach((n, i) => {
        n.x = KENAR + (GER - KENAR) * k + itenYer[i]![0];
        n.hr = ((k < 0.96 ? 90 : -90) * Math.PI) / 180;
      });
    }
  };
  /** Sur dibinde kazma sallayanlar: devrilen heykeli görünce kaçar, toz dağılınca döner */
  const lagimKare = (u: number) => {
    if (!lagim) return;
    const L = lagim.toplam;
    const s0 = lagim.kisiler[0]?.s ?? 0;
    const taban = lagimS[0] ?? 0;
    if (u < DEV + 0.15) {
      if (s0 >= 2 * L + taban - 0.02 || durum.get(lagim) !== 'yuru') {
        // Yüzleri sura dönük: yolun dönüş ucunda beklerler
        lagim.kisiler.forEach((k, i) => (k.s = 2 * L - (lagimS[i] ?? 0) - 0.01));
        lagim.oran = 0;
        yap(lagim, 'vur', 0.4, 0.8);
      }
    } else if (u < 13) {
      if (durum.get(lagim) === 'vur') {
        lagim.kisiler.forEach((k, i) => (k.s = lagimS[i] ?? 0));
        lagim.oran = 1.25;
        yap(lagim, 'kos', 0.2, 0.25);
      } else if (durum.get(lagim) === 'kos' && s0 > L * 0.86) {
        lagim.oran = 0;
        yap(lagim, 'egil', 0.3, 0.6);
      }
    } else if (durum.get(lagim) !== 'yuru' && durum.get(lagim) !== 'vur') {
      lagim.kisiler.forEach((k, i) => (k.s = L + (L * 0.14 - (lagimS[i] ?? 0))));
      lagim.oran = 0.5;
      yap(lagim, 'yuru', 0.4, 0.4);
    } else if (durum.get(lagim) === 'yuru' && s0 > 2 * L - 0.35) {
      lagim.kisiler.forEach((k, i) => (k.s = 2 * L - (lagimS[i] ?? 0) - 0.01));
      lagim.oran = 0;
      yap(lagim, 'vur', 0.4, 0.8);
    }
  };

  const tasAtar = (i: number, t: number) => {
    const o = kol[i]?.kok;
    const g = gulle[i]?.kok;
    if (!o || !g) return;
    const a = (t + 4.2 + i * 4.4) % PT;
    // 0…0,22 fırlar; dayanağa çarpıp titrer; 2,5…9 bocurgatla geri çekilir
    const yat = (-80 * Math.PI) / 180;
    const on = (17 * Math.PI) / 180;
    o.rotation.x = a < 0.22 ? yat + (on - yat) * (a / 0.22) ** 1.6 : a < 2.5 ? on - Math.abs(Math.sin((a - 0.22) * 13)) * 0.22 * Math.exp(-(a - 0.22) * 2.6) : on + (yat - on) * yum(a, 2.5, 9);
    if (oncePt[i]! > a) {
      s.ses?.patla?.(0.25);
      if (topcu[i]) yap(topcu[i], 'dur', 0.25, 0.4);
    }
    if (a > 2.3 && a < 9) yap(topcu[i], 'cek', 0.4, 0.8);
    else if (a > 9.2) yap(topcu[i], 'egil', 0.5, 0.8);
    oncePt[i] = a;
    if (a < 0.17 || a > 9.4) {
      v.set(0, 2.3, -0.2).applyQuaternion(o.quaternion);
      g.position.copy(o.position).add(v);
      g.visible = true;
    } else if (a < 3.0) {
      // Surun üstünden aşan yay
      const k = (a - 0.17) / 2.83;
      g.position.set(o.position.x + 0.7 + 52 * k, 2.9 + 4 * 11.5 * k * (1 - k) + 1.5 * k, o.position.z + (i - 1) * -3 * k);
      g.rotation.x = k * 9;
      g.visible = true;
    } else g.visible = false;
  };

  const kare = (dt: number, t: number) => {
    const u = (((t - t0) % P) + P) % P;
    const tur = Math.floor((t - t0) / P);
    const etkin = ((tur % 2) + 2) % 2;
    // Etkin heykel bu dönemde düşer; öbürü ya yerde yatar ya da sırasını bekler
    heykelKare(etkin, u);
    heykelKare(1 - etkin, u >= 13.5 ? u - P : u + P);
    if (kizak) {
      const a = u >= 13.5 ? u - P : u;
      const k = kizak.kok;
      const geri = yum(a, UC + 2.6, 13.2);
      k.position.set(a < DEV ? itisX(a) : KENAR + (GER - KENAR) * geri, 9.43, ZH);
      const e = a > DEV && a < UC + 1.2 ? Math.sin(Math.PI * yum(a, DEV, UC + 1.2)) * 0.2 : 0;
      k.rotation.x = e;
      k.position.y += e * 0.35;
    }
    itenKare(u);
    lagimKare(u);
    if (u > DEV + 0.2 && u < 10.5) yap(gozcu, 'dur', 0.3, 0);
    else yap(gozcu, 'alkis', 0.4, 0.6);
    // Çarpma: kamera sarsılır, toz kalkar, kaplumbağa düzeni çöker ve toparlanır
    if (onceU < VUR && u >= VUR && dt > 0) {
      s.sarsinti = Math.max(s.sarsinti, 0.62);
      s.ses?.patla?.(0.8);
    }
    for (let i = 0; i < kap.length; i++) {
      const a = u - VUR - kapG[i]!;
      kap[i]!.x = kapX[i]! - (a < 0 ? 0 : 0.42 * yum(a, 0, 0.28) * (1 - yum(a, 2.2, 5.5)));
    }
    const g = u < VUR ? 0 : yum(u, VUR, VUR + 0.16) * (1 - yum(u, VUR + 0.9, VUR + 5.2));
    for (const o of toz) o.guc(g);
    onceU = u;
    blokKare(0, (u + P - 14.2) % P);
    blokKare(1, (u + P - 3.4) % P);
    // Koçbaşı: ağır geri, hızlı ileri
    if (koc) {
      const a = (t / 3.4) % 1;
      const x = a < 0.68 ? -0.95 * yum(a, 0, 0.68) : -0.95 + 1.1 * ((a - 0.68) / 0.14) ** 2;
      koc.kok.position.x = kocX + (a < 0.82 ? x : 0.15 * Math.exp(-(a - 0.82) * 14));
      koc.kok.position.y = 1.32 + 0.1 * Math.max(0, -x);
      if (onceKoc < 0.82 && a >= 0.82) s.ses?.patla?.(0.18);
      onceKoc = a;
    }
    for (let i = 0; i < kol.length; i++) tasAtar(i, t);
  };
  return {
    kur: () => {
      for (const o of toz) o.guc(0);
      for (const o of blokToz) o.guc(0);
    },
    an: () => {
      t0 = s.t;
    },
    kare,
  };
};
export default kur;
