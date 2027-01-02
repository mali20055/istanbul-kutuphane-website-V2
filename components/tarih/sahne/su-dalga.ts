// Suyun dalga tayfı: rüzgârın yönü ve gücünden Gerstner dalgaları. Aynı dizi hem köşeyi hem pikselin eğimini hem de
// (işlemcide) gemilerin inip kalkışını verir; her şey sahne saatinin fonksiyonudur.
import * as T from 'three';

const G = 9.81;
export interface Tayf {
  n: number;
  /** yön x, yön z, dalga sayısı k, açısal hız ω */
  a: T.Vector4[];
  /** genlik, yatay itiş (sivrilik), o andaki evre, dalga boyu */
  b: T.Vector4[];
  evre: number[];
  /** Belirgin dalga yüksekliği (m) ve dalgaların toplam eğim değişintisi */
  hs: number;
  egim: number;
  /** Kısa kırışıkların eğim değişintisi (rüzgâra göre, dalgalardan artakalan) */
  kisa: number;
  /** Köpük eşiği: yüzey bundan çok katlanınca (Jacobi) tepe kırılır */
  esik: number;
}
/** `dalga`: tarifteki sertlik (0,01 sarnıç · 0,1 Haliç · 0,24 Boğaz'da poyraz); `yon`: dalganın gittiği yön (radyan, +x'ten +z'ye). */
export function tayfKur(dalga: number, yon: number, n: number): Tayf {
  const ruz = 30 * dalga; // suya etkiyen rüzgâr (m/sn)
  const hs = 1.55 * dalga;
  const kp = (2 * Math.PI) / (1.15 + 29 * dalga);
  let s = 3217;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const a: T.Vector4[] = [];
  const b: T.Vector4[] = [];
  const evre: number[] = [];
  // Logaritmik aralıkla örneklenen tek tepeli tayf; kısa dalga rüzgâr yönünden daha çok sapar
  const alt = Math.log(0.62);
  const ust = Math.log(7.5);
  let top = 0;
  for (let i = 0; i < n; i++) {
    const q = Math.exp(alt + ((ust - alt) * (i + 0.25 + 0.5 * r())) / n);
    const k = kp * q;
    const g = Math.sqrt((Math.exp(-1.25 / (q * q)) / (q * q)) * (1 + 1.4 * Math.exp(-((q - 1) ** 2) / 0.08)));
    const yay = 0.38 + 0.62 * Math.min(1, Math.max(0, (q - 0.7) / 3));
    const y = yon + yay * (((i * 0.618034 + 0.31) % 1) * 2 - 1) * 1.15;
    a.push(new T.Vector4(Math.cos(y), Math.sin(y), k, Math.sqrt(G * k)));
    b.push(new T.Vector4(g, 0, 0, (2 * Math.PI) / k));
    evre.push(r() * Math.PI * 2);
    top += (g * g) / 2;
  }
  const c = hs / 4 / Math.sqrt(top);
  let dik = 0;
  let egim = 0;
  for (let i = 0; i < n; i++) {
    b[i]!.x *= c;
    const e = b[i]!.x * a[i]!.z;
    dik += e;
    egim += (e * e) / 2;
  }
  // Tepeler sivrilsin ama kendi içinden geçmesin
  const q = Math.min(1.35, 0.92 / Math.max(dik, 1e-4));
  for (const x of b) x.y = q * x.x;
  // Beyaz köpüğün kapladığı oran (Monahan): eşik, yüzey gerilmesinin Gauss dağılımından
  const kap = Math.min(0.04, 3.84e-6 * Math.pow(ruz + 1.2, 3.41));
  const z = Math.sqrt(Math.max(0, -2 * Math.log(Math.max(kap, 1e-9) * 2.2)));
  return { n, a, b, evre, hs, egim, kisa: Math.max(0.0007, 0.0006 + 0.0052 * ruz - egim), esik: 1 - z * q * Math.sqrt(egim) };
}

export const DALGA_BIRIM = (n: number) => `uniform vec4 dA[${n}],dB[${n}];`;
/** Tepeler sonsuz düz çizgi olmasın: dalganın okuduğu yer, iri ve durağan bir kıvrımla kayar (işlemcide de aynısı) */
export const KIVIR = /* glsl */ `vec2 kivir(vec2 p){return p+vec2(2.3*sin(p.y*.061+1.3*sin(p.x*.027))+.8*sin(p.x*.19+p.y*.11),2.3*sin(p.x*.053+1.7*sin(p.y*.031))+.8*sin(p.y*.17-p.x*.13));}`;
const kivX = (x: number, z: number) => x + 2.3 * Math.sin(z * 0.061 + 1.3 * Math.sin(x * 0.027)) + 0.8 * Math.sin(x * 0.19 + z * 0.11);
const kivZ = (x: number, z: number) => z + 2.3 * Math.sin(x * 0.053 + 1.7 * Math.sin(z * 0.031)) + 0.8 * Math.sin(z * 0.17 - x * 0.13);
export const DALGA_GLSL = (n: number) => /* glsl */ `${DALGA_BIRIM(n)}
${KIVIR}
/** Durgun noktadan (p) yüzeydeki noktaya kayma; süzgeç: köşe aralığının taşıyamadığı kısa dalga atlanır */
vec3 dalgaKay(vec2 p,float aralik){vec3 q=vec3(0.);p=kivir(p);for(int i=0;i<${n};i++){vec4 a=dA[i],b=dB[i];float s=1.-smoothstep(.22,.5,aralik/b.w);if(s<=0.)continue;float f=a.z*dot(a.xy,p)+b.z;q.xz+=a.xy*(b.y*s*cos(f));q.y+=b.x*s*sin(f);}return q;}`;

/** Evreler işlemcide, tam duyarlıkla ilerler (gölgelendiricide büyük sayı birikmez). */
export const evrele = (d: Tayf, t: number) => {
  for (let i = 0; i < d.n; i++) d.b[i]!.z = (d.evre[i]! - d.a[i]!.w * t) % (2 * Math.PI);
};

const SON = [0, 1, 2, 3].map(() => ({ y: 0, nx: 0, nz: 0 }));
let sira = 0;
/** İşlemcide yüzey: gemiler, şamandıralar. Sonuç nesnesi dört çağrıda bir yeniden kullanılır (karede bellek ayrılmaz). */
export function yuzeyOku(d: Tayf, y: number, x: number, z: number, t: number, guc: number) {
  let px = x;
  let pz = z;
  let h = 0;
  let nx = 0;
  let nz = 0;
  for (let tur = 0; tur < 2; tur++) {
    let qx = 0;
    let qz = 0;
    h = nx = nz = 0;
    const kx = kivX(px, pz);
    const kz = kivZ(px, pz);
    for (let i = 0; i < d.n; i++) {
      const a = d.a[i]!;
      const b = d.b[i]!;
      const f = a.z * (a.x * kx + a.y * kz) - a.w * t + d.evre[i]!;
      const c = Math.cos(f);
      h += b.x * Math.sin(f);
      qx += a.x * b.y * c;
      qz += a.y * b.y * c;
      nx -= a.x * a.z * b.x * c;
      nz -= a.y * a.z * b.x * c;
    }
    px = x - qx * guc;
    pz = z - qz * guc;
  }
  const s = SON[sira++ & 3]!;
  s.y = y + h * guc;
  s.nx = nx * guc;
  s.nz = nz * guc;
  return s;
}
