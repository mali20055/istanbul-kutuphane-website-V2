// Kalabalık: her figür türü tek ağdır, yüzlerce kişi tek çizim çağrısıyla ayrı ayrı kıpırdar.
// Hareketler (duruş, yürüyüş, kürek, alkış…) kemik matrisi olarak bir dokuya yazılır; köşe gölgelendiricisi okur.
import * as T from 'three';
import type { AksesuarTanim, Grup, Rig, SahneVeri, V3, Yap } from './tipler';
import { bagla, type IsikBirimleri } from './isik';
import { BONES, HAREKET, gait, pisir, yerinde } from './pozlar';
import { aksesuarSekli } from './sekiller';
import type { YuruIzgara } from './yuru';
import type { YeniInsanlar, YeniKisi } from './parcali';

const TEPE = /* glsl */ `
attribute vec4 _kemik,_agirlik;attribute vec4 aKlip,aKlip2,aRenk;
uniform highp sampler2D uKlip;uniform float uSatir,uZaman;uniform vec4 uBoyun;uniform float uBakar,uYon;
varying vec3 vTon;
mat4 kSatir(float k,float r){float s=1./${(BONES * 3).toFixed(1)},x=(k*3.+.5)*s,y=(r+.5)/uSatir;vec4 a=textureLod(uKlip,vec2(x,y),0.),b=textureLod(uKlip,vec2(x+s,y),0.),c=textureLod(uKlip,vec2(x+2.*s,y),0.);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
float kAn(vec4 q){float t=(uZaman-q.w)*q.z;return q.y<0.?q.x-q.y*clamp(t,0.,1.):q.x+q.y*fract(t);}
mat4 kPoz(float r){mat4 m=kSatir(_kemik.x,r)*_agirlik.x;if(_agirlik.y>0.)m+=kSatir(_kemik.y,r)*_agirlik.y;if(_agirlik.z>0.)m+=kSatir(_kemik.z,r)*_agirlik.z;return m;}
mat4 kisiMatris(){
  mat4 m=kPoz(kAn(aKlip));if(aRenk.w<.999)m=m*aRenk.w+kPoz(kAn(aKlip2))*(1.-aRenk.w);
  // Yakına gelene bakarlar: yalnız baş kemiği döner
  float bas=(_kemik.x==2.?_agirlik.x:0.)+(_kemik.y==2.?_agirlik.y:0.)+(_kemik.z==2.?_agirlik.z:0.);
  if(uBakar>0.&&bas>0.){vec3 d=cameraPosition-instanceMatrix[3].xyz;float u=length(d.xz);vec3 q=transpose(mat3(instanceMatrix))*d;float a=mod(atan(q.x,q.z)-uYon+9.42477796,6.2831853)-3.14159265,sev=fract(aRenk.x*91.7+aRenk.y*37.3);
    float w=smoothstep(6.5,3.,u)*step(.35,sev)*(1.-smoothstep(1.5,2.2,abs(a)));a=clamp(a,-1.05,1.05)*w*bas*uBakar;
    if(abs(a)>.003){float c=cos(a),s=sin(a);vec3 o=uBoyun.xyz;m=m*mat4(c,0.,-s,0.,0.,1.,0.,0.,s,0.,c,0.,o.x-c*o.x-s*o.z,0.,o.z+s*o.x-c*o.z,1.);}}
  return m;}
`;
const tepeEkle = (v: string) =>
  (TEPE + v)
    .replace(/void main\(\) ?\{/, 'void main(){mat4 kM=kisiMatris();vTon=aRenk.xyz;')
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal=mat3(kM)*objectNormal;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed=(kM*vec4(transformed,1.)).xyz;');
const PARCA = (f: string) =>
  ('varying vec3 vTon;\n' + f).replace(
    '#include <color_fragment>',
    `#include <color_fragment>
  { // En koyu kumaş bile ışıkta dokusunu gösterir; ten korunur, giysi kişiden kişiye değişir
    float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),ten=smoothstep(.14,.28,l)*smoothstep(1.20,1.50,diffuseColor.r/max(diffuseColor.g,.001));
    float tb=.036*(.55+.45*smoothstep(0.,.036,l));if(l<tb)diffuseColor.rgb=mix(vec3(tb),diffuseColor.rgb*(tb/max(l,.0005)),smoothstep(.0005,.008,l));
    diffuseColor.rgb*=mix(vTon,vec3(.84,.92,.88),ten);
  }`,
  );

export interface KisiKaynak {
  k: string;
  rig: Rig;
  duzey: { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[][];
}
interface Kisi {
  kaynak: number;
  grup: GrupDenetim;
  x: number;
  y: number;
  z: number;
  /** radyan */
  r: number;
  hr: number;
  olcek: number;
  klip: [number, number, number, number];
  klip2: [number, number, number, number];
  kar: number;
  karHiz: number;
  ton: V3;
  yap: Yap;
  aks: string | null;
  gor: boolean;
  /** yol durumu */
  s: number;
  yan: number;
  sure: number;
  hedef: [number, number] | null;
  hiz: number;
  /** Yeni insan: gövdesini parcali.ts çizer */
  yn?: YeniKisi;
}
/** Sahne yönetmeninin bir gruba verdiği komutlar. */
export class GrupDenetim {
  kisiler: Kisi[] = [];
  yol: V3[] | null = null;
  boylar: number[] = [];
  toplam = 0;
  oran = 1;
  constructor(
    public g: Grup,
    private k: Kalabalik,
  ) {
    if (g.yol) this.yolla(g.yol);
  }
  yolla(y: V3[]) {
    this.yol = y;
    this.boylar = [0];
    for (let i = 1; i < y.length; i++) this.boylar.push(this.boylar[i - 1]! + Math.hypot(y[i]![0] - y[i - 1]![0], y[i]![1] - y[i - 1]![1]));
    this.toplam = this.boylar.at(-1)!;
  }
  /** Hepsi bu harekete geçer. gecis: karışma süresi (sn), dagit: kişiler arası gecikme (sn). */
  yap(y: Yap, o: { gecis?: number; dagit?: number; kim?: (i: number) => boolean } = {}) {
    this.kisiler.forEach((q, i) => {
      if (!o.kim || o.kim(i)) this.k.hareket(q, y, o.gecis ?? 0.35, o.dagit ? ((i * 0.618) % 1) * o.dagit : 0);
    });
  }
  goster(v: boolean) {
    for (const q of this.kisiler) q.gor = v;
  }
}
interface Cizim {
  mesh: T.InstancedMesh[];
  klip: T.InstancedBufferAttribute;
  klip2: T.InstancedBufferAttribute;
  renk: T.InstancedBufferAttribute;
  mat: T.InstancedBufferAttribute;
  n: number;
}
const rast = (a: number) => () => {
  a = (a + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export class Kalabalik {
  kok = new T.Group();
  gruplar = new Map<string, GrupDenetim>();
  kisiler: Kisi[] = [];
  private turler: { kay: KisiKaynak; klipler: Map<Yap, { bas: number; n: number }>; doku: T.DataTexture; satir: number; ciz: Cizim[]; aks: Map<string, Cizim>; bir: Record<string, { value: unknown }>; adet: number }[] = [];
  private taban: T.InstancedMesh | null = null;
  private zaman = 0;
  private tasindi = true;
  constructor(
    private veri: SahneVeri,
    private kaynaklar: Map<string, KisiKaynak>,
    private u: IsikBirimleri,
    private yuru: YuruIzgara | null,
    private aksModel: Map<string, { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[]>,
    private oran = 1,
    /** Atama dosyası olan sahnede yeni insanlar; null: herkes eski figür */
    readonly yeni: YeniInsanlar | null = null,
  ) {}

  /** Parça parça kurulum: her `yield` bir kare arası verilebilecek yer. */
  *kur(): Generator<void> {
    const { veri } = this;
    const ihtiyac = new Map<string, Set<Yap>>();
    for (const [gi, g] of veri.kalabalik.entries()) {
      const d = new GrupDenetim(g, this);
      this.gruplar.set(g.ad, d);
      const r = rast((g.tohum ?? gi * 977 + 13) >>> 0);
      let yerler: [number, number, number, number][] = [];
      const yuruyor = !!g.yol;
      const kos = g.yap === 'kos';
      const n0 = g.yerler ? g.yerler.length : (g.n ?? 1);
      const n = g.yerler || g.sira ? n0 : Math.max(1, Math.round(n0 * this.oran));
      if (g.yerler) yerler = g.yerler;
      else if (g.alan) {
        const [x0, z0, x1, z1] = g.alan;
        for (let i = 0; i < n; i++)
          for (let k = 0; k < 40; k++) {
            const x = x0 + (x1 - x0) * r();
            const z = z0 + (z1 - z0) * r();
            const y = this.yuru ? this.yuru.y(x, z) : 0;
            if (y === null) continue;
            if (k < 25 && yerler.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.75)) continue;
            yerler.push([x, z, r() * 360, y]);
            break;
          }
      } else for (let i = 0; i < n; i++) yerler.push([0, 0, 0, 0]);
      yerler.forEach((q, i) => {
        const kim = g.kim.length === 1 ? g.kim[0]! : g.kim[Math.floor(r() * g.kim.length)]!;
        const at = this.yeni?.atamasi(g, i);
        if (at) {
          this.yeniKisi(d, g, at, i, n, q, kos, r);
          return;
        }
        const kay = this.kaynaklar.get(kim);
        if (!kay) return;
        let ti = this.turler.findIndex((t) => t.kay === kay);
        if (ti < 0) {
          ti = this.turler.length;
          this.turler.push({ kay, klipler: new Map(), doku: null!, satir: 0, ciz: [], aks: new Map(), bir: {}, adet: 0 });
        }
        const w = gait(kay.rig, kos);
        const yap: Yap = yuruyor ? (kos ? 'kos' : w.walks ? 'yuru' : (g.yap ?? 'dur')) : (g.yap ?? 'dur');
        const s = ihtiyac.get(kim) ?? new Set<Yap>();
        ihtiyac.set(kim, s);
        s.add('dur').add(yap);
        g.klipler?.forEach((k) => s.add(k));
        if (g.alan && yap === 'yuru') s.add('dur');
        const t = this.turler[ti]!;
        t.adet++;
        const L = 0.86 + 0.28 * r();
        const a = (r() - 0.5) * 0.1;
        const ton = new T.Color(g.renk ?? '#ffffff').multiplyScalar(L);
        const kisi: Kisi = {
          kaynak: ti,
          grup: d,
          x: q[0],
          z: q[1],
          y: q[3],
          r: ((q[2] ?? 0) * Math.PI) / 180,
          hr: ((q[2] ?? 0) * Math.PI) / 180,
          olcek: (g.olcek ?? 1) * (0.965 + 0.07 * r()),
          klip: [0, 1, 0, 0],
          klip2: [0, 1, 0, 0],
          kar: 1,
          karHiz: 0,
          ton: [ton.r + a, ton.g, ton.b - a],
          yap,
          aks: g.aksesuar?.length && r() < (g.oran ?? 1) ? g.aksesuar[Math.floor(r() * g.aksesuar.length)]! : null,
          gor: !g.gizle,
          s: 0,
          yan: 0,
          sure: r() * 6,
          hedef: null,
          hiz: (g.hiz ?? w.speed) * (g.sira ? 1 : 0.92 + 0.16 * r()),
        };
        if (d.yol) {
          if (g.sira) {
            const sut = i % g.sira;
            const st = Math.floor(i / g.sira);
            kisi.s = (g.bas ?? 0) + st * (g.aralik ?? 1.3) + (r() - 0.5) * 0.18;
            kisi.yan = (sut - (g.sira - 1) / 2) * ((g.yay ?? 0.9) as number) + (r() - 0.5) * 0.14;
          } else {
            kisi.s = ((i + 0.5 * r()) / n) * d.toplam * (g.dongu === 'gitgel' ? 2 : 1);
            kisi.yan = (r() - 0.5) * 2 * (g.yay ?? 0.8);
          }
        }
        d.kisiler.push(kisi);
        this.kisiler.push(kisi);
      });
      yield;
    }
    yield;
    if (this.yeni) {
      yield* this.yeni.kur(this.u);
      this.kok.add(this.yeni.kok);
    }
    for (const t of this.turler) {
      if ('k2' in t) continue;
      const L = [...ihtiyac.get(t.kay.k)!];
      let sat = 0;
      for (const y of L) {
        t.klipler.set(y, { bas: sat, n: HAREKET[y].n });
        sat += HAREKET[y].n + 1;
      }
      t.satir = sat;
      const veriD = new Uint16Array(sat * BONES * 12);
      for (const y of L) yield* pisir(t.kay.rig, y, veriD, t.klipler.get(y)!.bas);
      const tex = new T.DataTexture(veriD, BONES * 3, sat, T.RGBAFormat, T.HalfFloatType);
      tex.minFilter = tex.magFilter = T.LinearFilter;
      tex.needsUpdate = true;
      t.doku = tex;
      const rg = t.kay.rig;
      const b = yerinde(rg, rg.bas);
      t.bir = {
        uKlip: { value: tex },
        uSatir: { value: sat },
        uBoyun: { value: new T.Vector4(b.x, b.y, b.z, 0) },
        uBakar: { value: rg.yuk || rg.uyu || rg.otla || rg.yat ? 0 : rg.tur === 'insan' ? 1 : 0.5 },
        uYon: { value: ((rg.yon || 0) * Math.PI) / 180 },
      };
      t.kay.duzey.forEach((parcalar, di) => t.ciz.push(this.cizim(parcalar, t, t.adet, di)));
      yield;
      // Aksesuarlar: figürün eline, başına ya da sırtına bağlı
      const kull = new Set(this.kisiler.filter((q) => q.kaynak === this.turler.indexOf(t) && q.aks).map((q) => q.aks!));
      for (const a of kull) {
        const A = this.veri.aksesuar[a];
        if (!A) continue;
        t.aks.set(a, this.cizim(this.aksesuarGeo(A, a, rg), t, this.kisiler.filter((q) => q.aks === a && q.kaynak === this.turler.indexOf(t)).length, 1));
        yield;
      }
    }
    for (const q of this.kisiler) {
      this.klipYaz(q, q.klip, q.yap, 0, true);
      if (q.grup.yol) this.yolda(q, 0);
    }
    // Ayak altı gölgesi: kapalı havada da yere basarlar
    const g = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
      vertexShader: `varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 q;void main(){float r=length(q);gl_FragColor=vec4(.02,.018,.015,.5*pow(1.-min(r,1.),1.6));}`,
    });
    this.taban = new T.InstancedMesh(g, m, this.kisiler.length || 1);
    this.taban.frustumCulled = false;
    this.taban.renderOrder = 3;
    this.kok.add(this.taban);
  }

  /** Yeni insan: yeri, yolu ve zamanlaması buradan, gövdesi ve hareketi parcali.ts'ten. */
  private yeniKisi(d: GrupDenetim, g: Grup, at: NonNullable<ReturnType<YeniInsanlar['atamasi']>>, i: number, n: number, q: [number, number, number, number], kos: boolean, r: () => number) {
    const yap: Yap = g.yol ? (kos ? 'kos' : (g.yap ?? 'yuru')) : (g.yap ?? 'dur');
    const ton = new T.Color(g.renk ?? '#ffffff');
    const a = ((q[2] ?? 0) * Math.PI) / 180;
    const kisi: Kisi = { kaynak: -1, grup: d, x: q[0], z: q[1], y: q[3], r: a, hr: a, olcek: (g.olcek ?? 1) * (0.965 + 0.07 * r()), klip: [0, 1, 0, 0], klip2: [0, 1, 0, 0], kar: 1, karHiz: 0, ton: [ton.r, ton.g, ton.b], yap, aks: g.aksesuar?.length && r() < (g.oran ?? 1) ? g.aksesuar[Math.floor(r() * g.aksesuar.length)]! : null, gor: !g.gizle, s: 0, yan: 0, sure: r() * 6, hedef: null, hiz: 0 };
    const y = this.yeni!.kisi(kisi, g, i, at, [...new Set<Yap>(['dur', yap, ...(g.klipler ?? [])])]);
    if (!y) return;
    kisi.kaynak = this.turler.findIndex((t) => (t as unknown) === y.tur);
    if (kisi.kaynak < 0) kisi.kaynak = this.turler.push(y.tur as unknown as (typeof this.turler)[number]) - 1;
    const dogal = (y.klip.get(yap)?.[0]?.hiz || 1.15) * kisi.olcek;
    kisi.hiz = (g.hiz ?? dogal) * (g.sira ? 1 : 0.94 + 0.12 * r());
    if (d.yol) {
      if (g.sira) {
        kisi.s = (g.bas ?? 0) + Math.floor(i / g.sira) * (g.aralik ?? 1.3) + (r() - 0.5) * 0.18;
        kisi.yan = ((i % g.sira) - (g.sira - 1) / 2) * ((g.yay ?? 0.9) as number) + (r() - 0.5) * 0.14;
      } else {
        kisi.s = ((i + 0.5 * r()) / n) * d.toplam * (g.dongu === 'gitgel' ? 2 : 1);
        kisi.yan = (r() - 0.5) * 2 * (g.yay ?? 0.8);
      }
    }
    d.kisiler.push(kisi);
    this.kisiler.push(kisi);
  }

  private aksesuarGeo(A: AksesuarTanim, ad: string, r: Rig) {
    const kemik = { elSag: 10, elSol: 12, bas: 2, govde: 1, sirt: 1 }[A.kemik];
    const kol = A.kemik === 'elSag' ? r.kol?.[0] : A.kemik === 'elSol' ? r.kol?.[1] : null;
    const y: V3 = kol ? kol.el : A.kemik === 'elSag' ? [r.kalca[0] - 0.17, 0.5, r.kalca[2] + 0.09] : A.kemik === 'elSol' ? [r.kalca[0] + 0.17, 0.5, r.kalca[2] + 0.09] : A.kemik === 'bas' ? [r.bas[0], 0.995, r.bas[2]] : A.kemik === 'sirt' ? [r.kalca[0], 0.72, r.kalca[2] - 0.1] : [r.kalca[0], 0.68, r.kalca[2] + 0.08];
    const p = yerinde(r, y);
    const M = new T.Matrix4()
      .makeTranslation(p.x, p.y, p.z)
      .multiply(new T.Matrix4().makeRotationY(((r.yon || 0) * Math.PI) / 180))
      .multiply(new T.Matrix4().makeTranslation(...(A.yer ?? [0, 0, 0])))
      .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...((A.don ?? [0, 0, 0]).map((v) => (v * Math.PI) / 180) as V3))))
      .multiply(new T.Matrix4().makeScale(A.olcek ?? 1, A.olcek ?? 1, A.olcek ?? 1));
    const L = A.sekil ? aksesuarSekli(A.sekil, A.renk) : (this.aksModel.get(ad) ?? []);
    return L.map(({ geo, mat }) => {
      const g = geo.clone();
      for (const k of ['position', 'normal']) {
        const a = g.attributes[k]!;
        const f = new Float32Array(a.count * 3);
        for (let i = 0; i < a.count; i++) {
          f[3 * i] = a.getX(i);
          f[3 * i + 1] = a.getY(i);
          f[3 * i + 2] = a.getZ(i);
        }
        g.setAttribute(k, new T.BufferAttribute(f, 3));
      }
      g.applyMatrix4(M);
      const n = g.attributes.position!.count;
      const b = new Float32Array(n * 4);
      const w = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        b[4 * i] = kol || kemik < 9 ? kemik : 1;
        w[4 * i] = 1;
      }
      g.setAttribute('_kemik', new T.BufferAttribute(b, 4));
      g.setAttribute('_agirlik', new T.BufferAttribute(w, 4));
      return { geo: g, mat };
    });
  }

  private cizim(parcalar: { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[], t: (typeof this.turler)[number], n: number, duzey: number): Cizim {
    n = Math.max(1, n);
    const dy = (w: number) => {
      const a = new T.InstancedBufferAttribute(new Float32Array(n * w), w);
      a.setUsage(T.DynamicDrawUsage);
      return a;
    };
    const o: Cizim = { mesh: [], klip: dy(4), klip2: dy(4), renk: dy(4), mat: dy(16), n: 0 };
    for (const { geo, mat } of parcalar) {
      const g = new T.BufferGeometry();
      for (const [k, a] of Object.entries(geo.attributes)) g.setAttribute(k, a);
      g.setIndex(geo.index);
      g.setAttribute('aKlip', o.klip);
      g.setAttribute('aKlip2', o.klip2);
      g.setAttribute('aRenk', o.renk);
      const m = mat.clone();
      m.userData = {};
      const isikli = mat.name === 'isikli';
      bagla(m, this.u, { canli: true, ad: isikli ? 'kisi-isik' : 'kisi', birim: t.bir, tepe: tepeEkle, parca: isikli ? (f) => f.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=vColor.rgb*vColor.rgb*(7.+2.*sin(uZaman*17.+vDunya.x*9.)+1.5*sin(uZaman*29.+vDunya.z*7.));') : PARCA });
      const im = new T.InstancedMesh(g, m, n);
      im.instanceMatrix = o.mat;
      im.count = 0;
      im.frustumCulled = false;
      im.receiveShadow = true;
      im.castShadow = duzey < 2;
      const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
      dm.customProgramCacheKey = () => 'sahne3|kisi-derin';
      dm.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, { uZaman: this.u.uZaman }, t.bir);
        s.vertexShader = tepeEkle(s.vertexShader.includes('#include <beginnormal_vertex>') ? s.vertexShader : s.vertexShader);
      };
      im.customDepthMaterial = dm;
      o.mesh.push(im);
      this.kok.add(im);
    }
    return o;
  }

  private klipYaz(q: Kisi, hedef: Kisi['klip'], y: Yap, gecikme: number, ilk = false) {
    if (q.yn) return this.yeni!.klipYaz(q, hedef, y, gecikme, this.zaman, ilk);
    const t = this.turler[q.kaynak]!;
    const k = t.klipler.get(y) ?? t.klipler.get('dur')!;
    const h = HAREKET[t.klipler.has(y) ? y : 'dur'];
    const w = gait(t.kay.rig, y === 'kos');
    const yuruyus = y === 'yuru' || y === 'kos';
    const boy = q.olcek;
    hedef[0] = k.bas;
    hedef[1] = h.bir ? -k.n : k.n;
    hedef[2] = yuruyus ? (q.hiz || w.speed) / (w.cycle * boy) : 1 / (h.sn * (0.9 + 0.2 * ((q.sure * 7.3) % 1)));
    // Döngüde rastgele evre, bir kerelikte başlama anı
    hedef[3] = h.bir ? this.zaman + gecikme : ilk ? -q.sure * 13.7 : this.zaman - ((q.sure * 3.1) % 1) * (yuruyus ? 1 : 0.4) - gecikme;
  }
  hareket(q: Kisi, y: Yap, gecis = 0.35, gecikme = 0) {
    if (q.yap === y && !HAREKET[y].bir) return;
    q.klip2 = [...q.klip];
    this.klipYaz(q, q.klip, y, gecikme);
    q.yap = y;
    q.kar = 0;
    q.karHiz = 1 / Math.max(0.05, gecis);
  }
  /** Yoldaki kişinin yerini hesaplar. */
  private yolda(q: Kisi, dt: number) {
    const d = q.grup;
    const Y = d.yol!;
    if (q.yap !== 'dur' && q.yap !== 'dus') q.s += q.hiz * dt * d.oran;
    let s = q.s;
    let ters = false;
    const dg = d.g.dongu ?? 'sar';
    if (dg === 'sar') s = ((s % d.toplam) + d.toplam) % d.toplam;
    else if (dg === 'gitgel') {
      s = s % (2 * d.toplam);
      if (s > d.toplam) {
        s = 2 * d.toplam - s;
        ters = true;
      }
    } else if (s >= d.toplam) {
      s = d.toplam;
      if (q.yap === 'yuru' || q.yap === 'kos') this.hareket(q, 'dur', 0.4);
    }
    let i = 1;
    while (i < d.boylar.length - 1 && d.boylar[i]! < s) i++;
    const a = Y[i - 1]!;
    const b = Y[i]!;
    const L = d.boylar[i]! - d.boylar[i - 1]! || 1;
    const f = (s - d.boylar[i - 1]!) / L;
    // Köşeyi yumuşat: sonraki parçanın yönüne doğru dön
    const c = Y[Math.min(Y.length - 1, i + 1)]!;
    let ux = (b[0] - a[0]) / L;
    let uz = (b[1] - a[1]) / L;
    const son = d.boylar[i]! - s;
    if (son < 1.5 && i < Y.length - 1) {
      const L2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
      const w = (1 - son / 1.5) * 0.5;
      ux = ux * (1 - w) + ((c[0] - b[0]) / L2) * w;
      uz = uz * (1 - w) + ((c[1] - b[1]) / L2) * w;
    }
    const n = Math.hypot(ux, uz) || 1;
    q.x = a[0] + (b[0] - a[0]) * f + (-uz / n) * q.yan;
    q.z = a[1] + (b[1] - a[1]) * f + (ux / n) * q.yan;
    const by = a[2] + (b[2] - a[2]) * f;
    const h = this.yuru?.y(q.x, q.z);
    const hy = h != null && Math.abs(h - by) < 0.9 ? h : by;
    q.y = dt ? q.y + (hy - q.y) * Math.min(1, dt * 9) : hy;
    q.hr = Math.atan2(ux, uz) + (ters ? Math.PI : 0);
    if (!dt) q.r = q.hr;
  }
  private gezin(q: Kisi, dt: number) {
    const [x0, z0, x1, z1] = q.grup.g.alan!;
    if (!q.hedef) {
      q.sure -= dt;
      if (q.sure > 0) return;
      const x = x0 + (x1 - x0) * Math.random();
      const z = z0 + (z1 - z0) * Math.random();
      // Yol açık mı: aradaki noktalar yürünür olmalı
      const L = Math.hypot(x - q.x, z - q.z);
      let y = q.y;
      for (let s = 0.4; s <= L; s += 0.4) {
        const h = this.yuru?.y(q.x + ((x - q.x) * s) / L, q.z + ((z - q.z) * s) / L);
        if (this.yuru && (h == null || Math.abs(h - y) > 0.45)) {
          q.sure = 0.3;
          return;
        }
        y = h ?? y;
      }
      q.hedef = [x, z];
      this.hareket(q, 'yuru', 0.4);
    }
    const dx = q.hedef[0] - q.x;
    const dz = q.hedef[1] - q.z;
    const L = Math.hypot(dx, dz);
    if (L < 0.15) {
      q.hedef = null;
      q.sure = 2 + Math.random() * 9;
      this.hareket(q, 'dur', 0.4);
      return;
    }
    q.hr = Math.atan2(dx, dz);
    q.x += (dx / L) * q.hiz * dt;
    q.z += (dz / L) * q.hiz * dt;
    const h = this.yuru?.y(q.x, q.z);
    if (h != null) q.y += (h - q.y) * Math.min(1, dt * 9);
  }

  private kure = new T.Sphere();
  private onk = new T.Frustum();
  private pm = new T.Matrix4();
  /** Her karede: yürüyenleri ilerlet, görünenleri düzeylerine dağıt. `dt` sn; `olcum` düzey uzaklığı çarpanı. */
  kare(dt: number, zaman: number, kam: T.PerspectiveCamera, olcum = 1) {
    this.zaman = zaman;
    for (const q of this.kisiler) {
      if (!q.gor) continue;
      if (dt > 0) {
        if (q.grup.yol) this.yolda(q, dt);
        else if (q.grup.g.alan && q.grup.g.yap === 'yuru') this.gezin(q, dt);
      }
      if (q.kar < 1) q.kar = Math.min(1, q.kar + q.karHiz * dt);
      if (q.yn && dt > 0) this.yeni!.degis(q, dt, zaman);
      const f = ((q.hr - q.r + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      q.r += f * Math.min(1, dt * 5 + (dt ? 0 : 1));
    }
    this.onk.setFromProjectionMatrix(this.pm.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));
    const c = kam.position;
    const kisalt = Math.tan((kam.fov * Math.PI) / 360) / 0.4;
    for (const t of this.turler) {
      for (const z of t.ciz) z.n = 0;
      for (const z of t.aks.values()) z.n = 0;
    }
    this.yeni?.basla(kam);
    let tn = 0;
    const tm = this.taban?.instanceMatrix.array as Float32Array | undefined;
    for (const q of this.kisiler) {
      if (!q.gor) continue;
      const t = this.turler[q.kaynak]!;
      const H = t.kay.rig.H * q.olcek;
      const d = Math.hypot(q.x - c.x, q.y + H * 0.5 - c.y, q.z - c.z) * kisalt;
      this.kure.center.set(q.x, q.y + H * 0.55, q.z);
      this.kure.radius = H * 0.95 + 2.5;
      if (!this.onk.intersectsSphere(this.kure)) continue;
      if (q.yn) this.yeni!.koy(q, d, olcum);
      const L = t.ciz.length;
      const di = Math.min(L - 1, d < 11 * olcum * H * 0.6 ? 0 : d < 34 * olcum * H * 0.6 ? 1 : 2);
      const co = Math.cos(q.r) * q.olcek;
      const si = Math.sin(q.r) * q.olcek;
      const yaz = (z: Cizim) => {
        const i = z.n++;
        if (i * 16 >= z.mat.array.length) {
          z.n--;
          return;
        }
        const m = z.mat.array as Float32Array;
        const o = i * 16;
        m[o] = co;
        m[o + 1] = 0;
        m[o + 2] = -si;
        m[o + 3] = 0;
        m[o + 4] = 0;
        m[o + 5] = q.olcek;
        m[o + 6] = 0;
        m[o + 7] = 0;
        m[o + 8] = si;
        m[o + 9] = 0;
        m[o + 10] = co;
        m[o + 11] = 0;
        m[o + 12] = q.x;
        m[o + 13] = q.y;
        m[o + 14] = q.z;
        m[o + 15] = 1;
        (z.klip.array as Float32Array).set(q.klip, i * 4);
        (z.klip2.array as Float32Array).set(q.klip2, i * 4);
        const r = z.renk.array as Float32Array;
        r[i * 4] = q.ton[0];
        r[i * 4 + 1] = q.ton[1];
        r[i * 4 + 2] = q.ton[2];
        r[i * 4 + 3] = q.kar * q.kar * (3 - 2 * q.kar);
      };
      if (!q.yn) yaz(t.ciz[di]!);
      if (q.aks && !q.yn && d < 160) {
        const a = t.aks.get(q.aks);
        if (a) yaz(a);
      }
      if (tm && d < 60 && q.yap !== 'dus' && t.kay.rig.H < 2.6) {
        const o = tn++ * 16;
        const R = (t.kay.rig.tur === 'insan' ? 0.42 : t.kay.rig.H * 0.5) * q.olcek;
        tm.fill(0, o, o + 16);
        tm[o] = tm[o + 10] = R;
        tm[o + 5] = 1;
        tm[o + 12] = q.x;
        tm[o + 13] = q.y + 0.015;
        tm[o + 14] = q.z;
        tm[o + 15] = 1;
      }
    }
    this.yeni?.bitir();
    for (const t of this.turler)
      for (const z of 'k2' in t ? [] : [...t.ciz, ...t.aks.values()]) {
        for (const m of z.mesh) {
          m.count = z.n;
          m.visible = z.n > 0;
        }
        if (!z.n) continue;
        for (const [a, w] of [
          [z.mat, 16],
          [z.klip, 4],
          [z.klip2, 4],
          [z.renk, 4],
        ] as const) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, z.n * w);
          a.needsUpdate = true;
        }
      }
    if (this.taban) {
      this.taban.count = tn;
      this.taban.visible = tn > 0;
      this.taban.instanceMatrix.needsUpdate = true;
    }
    this.tasindi = false;
  }
  birak() {
    this.yeni?.birak();
    for (const t of this.turler) {
      t.doku?.dispose();
      for (const z of [...t.ciz, ...t.aks.values()])
        for (const m of z.mesh) {
          (m.material as T.Material).dispose();
          m.customDepthMaterial?.dispose();
          m.geometry.dispose();
          m.dispose();
        }
    }
    this.taban?.geometry.dispose();
    (this.taban?.material as T.Material | undefined)?.dispose();
    this.kok.clear();
  }
}
