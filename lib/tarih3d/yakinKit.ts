// Yakın plan parçaları (Faz 18, K-79): sivri kemerli pencere, alem, pencere halkası ve duvar boyunca pencere sırası.
// Yalnız `ozel` ayrıntıda (kit.ts `ozelde()`) ve yalnız biçimi ayakta ya da belgeli hâlde kullanılır (haller.ts):
// pencere ve alem bugün yerinde duran yapıda kanıttır, varsayım hâlinde değil. Doku dosyası yok: maket dili
// köşe rengiyle (arastirma/13); ayrıntı geometride.
import { ExtrudeGeometry, IcosahedronGeometry, Shape, TorusGeometry, type BufferGeometry } from 'three';
import { M, merge, part, place, prism, type Mat } from './kit';

const pencereler = new Map<string, BufferGeometry>();

/**
 * Pencere (koyu cam): genişlik `w`, kemer dahil boy `h`, kalınlık `d`. Yerel +z dışa bakar, taban y = 0, kalınlığın
 * ortası z = 0: duvar düzlemine konunca yarısı dışarı taşar ve koyu bir açıklık gibi okunur (boolean kesim yok).
 */
export function pencere(w: number, h: number, d = 0.4, kemer = true): BufferGeometry {
  const key = `${w.toFixed(2)}:${h.toFixed(2)}:${d.toFixed(2)}:${kemer ? 1 : 0}`;
  let g = pencereler.get(key);
  if (!g) {
    const kh = kemer ? Math.min(w * 0.75, h * 0.4) : 0; // sivri kemerin boyu
    const dik = h - kh;
    const s = new Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, dik);
    if (kemer) {
      s.quadraticCurveTo(w / 2, dik + kh * 0.7, 0, h);
      s.quadraticCurveTo(-w / 2, dik + kh * 0.7, -w / 2, dik);
    } else s.lineTo(-w / 2, dik);
    s.lineTo(-w / 2, 0);
    const e = new ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 3 });
    e.translate(0, 0, -d / 2);
    g = part(e, M.pencere);
    pencereler.set(key, g);
  }
  return g.clone();
}

/** Yönü `ry` (yerel +z dışa) olan düzlemde, merkezi (x, z) noktasında, boyu `uzunluk` duvar boyunca `n` pencere. */
export function pencereSirasi(o: { x: number; z: number; ry: number; uzunluk: number; n: number; y: number; w: number; h: number; d?: number; kemer?: boolean }): BufferGeometry[] {
  const tx = Math.cos(o.ry);
  const tz = -Math.sin(o.ry);
  const out: BufferGeometry[] = [];
  for (let i = 0; i < o.n; i++) {
    const t = -o.uzunluk / 2 + ((i + 0.5) * o.uzunluk) / o.n;
    out.push(place(pencere(o.w, o.h, o.d, o.kemer ?? true), o.x + tx * t, o.y, o.z + tz * t, o.ry));
  }
  return out;
}

/** Merkezi (x, z), yarıçapı `R` olan halkada, verilen açılarda dışa bakan pencereler (açı yerel +z'den, `ry` gibi). */
export function pencereHalkasi(o: { x: number; z: number; R: number; acilar: readonly number[]; y: number; w: number; h: number; d?: number; kemer?: boolean }): BufferGeometry[] {
  return o.acilar.map((a) => place(pencere(o.w, o.h, o.d, o.kemer ?? true), o.x + Math.sin(a) * o.R, o.y, o.z + Math.cos(a) * o.R, a));
}

/** `n` eşit açı, `a0`'dan başlayarak (yarım adım kaydırmak için a0 = π / n). */
export function esitAcilar(n: number, a0 = 0): number[] {
  return Array.from({ length: n }, (_, i) => a0 + (i / n) * Math.PI * 2);
}

/** Küçük küre (alemin topları). */
export function kure(r: number, mat: Mat): BufferGeometry {
  return part(new IcosahedronGeometry(r, 1), mat);
}

/**
 * Alem: ince çubuk, iki top ve yukarı açık hilal. `boy` tabandan hilalin ucuna; taban y = 0. Camilerin kubbe, minare ve
 * ağırlık kulelerinin tepesinde (yaldızlı; renk kanalı bronz).
 */
export function alem(boy: number, mat: Mat = M.bronz): BufferGeometry {
  const parts = [prism(boy * 0.035, boy * 0.62, 6, mat), place(kure(boy * 0.1, mat), 0, boy * 0.3, 0), place(kure(boy * 0.075, mat), 0, boy * 0.52, 0)];
  const r = boy * 0.17;
  const hilal = new TorusGeometry(r, boy * 0.035, 4, 10, Math.PI * 1.35);
  // yay +x'ten başlar; ortası alta gelsin (hilal yukarı açık)
  hilal.rotateZ(-Math.PI / 2 - (Math.PI * 1.35) / 2);
  hilal.translate(0, boy - r * 0.1 - r, 0);
  parts.push(part(hilal, mat));
  return merge(parts);
}
