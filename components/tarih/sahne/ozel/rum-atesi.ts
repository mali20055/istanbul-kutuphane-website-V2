// Rum ateşi: sifondan 15–20 m kavisle akan alev demeti (birkaç saniye püskürür, kesilir, yeniden püskürür), yanan gemiler ve suda yanan sıvı.
// Demet hacimdir, alevler benzetim kareleridir (ates.ts); yerleri zamandan hesaplanır, işlemci yalnız püskürtmenin başını ve sonunu yazar.
import * as T from 'three';
import { AlevDemeti, alevKur, alevUret, type AlevTur } from '../ates';
import { SIS } from '../isik';
import { PUF_PARCA, PUF_TEPE, pufDoku, pufUret } from '../puf';
import type { SahneOrnek } from '../sahne';
import type { OzelSahne } from '.';

export function* hazir(r: T.WebGLRenderer): Generator<unknown, void> {
  yield* pufUret(r);
  for (const t of ['buyuk', 'mesale', 'su'] as const) yield* alevUret(r, t);
}

/** Düzen (sn): dönem içinde püskürtme başı ve sonu. Kare t = 6'da alınır, orada alev açık olmalı. */
interface Sifon {
  agiz: T.Vector3;
  yon: T.Vector3;
  hiz: number;
  donem: number;
  bas: number;
  sure: number;
  kay: number;
  kucuk?: boolean;
}
const DER = Math.PI / 180;
const yon = (r: number, dik: number) => new T.Vector3(Math.sin(r * DER) * Math.cos(dik * DER), Math.sin(dik * DER), Math.cos(r * DER) * Math.cos(dik * DER));
// Gemi ekseni (tarifteki g(f, s) ile aynı): f metre ileri, s metre sancak
const RA = -146;
const gemi = (ox: number, oz: number, r: number) => {
  const i = yon(r, 0);
  return (f: number, s: number, y: number): [number, number, number] => [ox + i.x * f - i.z * s, y, oz + i.z * f + i.x * s];
};
const A = gemi(0, 0, RA);
const [bx, , bz] = A(34, -78, 0);
const B = gemi(bx, bz, RA + 8);
/** Vurulan gemiler: ortası ve yönü */
const [ax, , az] = A(34.5, -1, 0);
const H1 = gemi(ax, az, RA - 72);
const [cx, , cz] = A(73, -76, 0);
const H2 = gemi(cx, cz, RA + 118);
const [ex, , ez] = A(112, -14, 0);
const H3 = gemi(ex, ez, RA + 60);
const SIFONLAR: Sifon[] = [
  // Ağız: canavar başın içindeki delik (model: sifon), alev oradan çıkar
  { agiz: new T.Vector3(...A(15.9, 0, 3.53)), yon: yon(RA, 7.5), hiz: 18.6, donem: 11, bas: 3.4, sure: 5.2, kay: 0 },
  { agiz: new T.Vector3(...B(15.9, 0, 3.53)), yon: yon(RA + 8, 12), hiz: 23, donem: 14, bas: 9.5, sure: 4.4, kay: 0, kucuk: true },
];
const SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const GURULTU = `float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return gn(p)*.55+gn(p*2.1+7.)*.3+gn(p*4.3+3.)*.15;}`;
/** Püskürtme anında çıkan parçacığın yolu: yavaşlayan atış, yerçekimi, sönerken yükselen alev. */
const YOL = `uniform vec3 agiz,yonu;uniform vec2 pus;uniform float uZaman,hizi;attribute vec4 rs;
vec3 yer(float a,vec3 v){float s=hizi*(1.-exp(-.42*a))/.42;vec3 p=agiz+v*s;p.y-=3.7*a*a;return p;}
float acik(float te){return smoothstep(pus.x-.02,pus.x+.05,te)*(1.-smoothstep(pus.y-.35,pus.y,te));}`;

function levhalar(n: number, r: () => number) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = n;
  const v = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) v.set([(i + r()) / n, r(), r(), r()], i * 4);
  g.setAttribute('rs', new T.InstancedBufferAttribute(v, 4));
  return g;
}

export default function rumAtesi(s: SahneOrnek): OzelSahne {
  const kok = new T.Group();
  const at: { dispose: () => void }[] = [];
  let a = 717;
  const r = () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
  const az01 = s.seviye === 'hafif' ? 0.5 : 1;
  /** Yanan gemiler ve su yüzünde yanan sıvı: gemide yüksek, suda yayvan alçak alevler */
  const yangin = () => {
    const kur = (tur: AlevTur, boy: number, parlak: number, ruz: [number, number], kv: boolean, doldur: (ekle: (p: [number, number, number], k: number) => void) => void) => {
      const yerler: [number, number, number][] = [];
      const olcek: number[] = [];
      doldur((p, k) => (yerler.push(p), olcek.push(k)));
      const q = alevKur(s.r, s.u, s.seviye, { tur, yerler, olcek, boy, parlak, renk: new T.Color('#ff7420'), ruzgar: ruz, tohum: r, az: az01, kivilcim: kv });
      kok.add(q.ag);
      at.push(q.ag.geometry, q.ag.material);
    };
    // Teknenin güvertesi (m): kot ve yarı en (model: arap-yanik). Alevin dibi bordayı aşmaz
    const guverte = (f: number) => (f < -7 ? 3.05 : 1.7 + Math.max(0, f - 6.5) * 0.2);
    const yariEn = (f: number) => 3.1 * Math.sqrt(Math.max(0.05, 1 - ((f + 0.5) / 12.4) ** 2));
    const gemide = (ekle: (p: [number, number, number], k: number) => void, G: typeof A, n: number, k: number) => {
      for (let i = 0; i < n; i++) {
        const f = -9 + (17.5 * (i + 0.2 + 0.6 * r())) / n;
        const o = (0.5 + 0.55 * (1 - Math.abs(f - 1) / 11) * (0.55 + 0.9 * r())) * k;
        const w = Math.max(0, yariEn(f) - 0.25 - o * 1.35);
        ekle(G(f, (r() - 0.5) * 2 * w, guverte(f) - 0.05), o);
      }
    };
    kur('buyuk', 3.9, 2.6, [-0.1, -0.34], true, (ekle) => {
      gemide(ekle, H1, 10, 1);
      gemide(ekle, H2, 8, 1.15);
      gemide(ekle, H3, 5, 1.1);
    });
    // Direk ve serenden sarkan yelken parçaları
    kur('mesale', 2, 2.4, [-0.14, -0.4], false, (ekle) => {
      for (const G of [H1, H2]) for (const [f, y, k] of [[-4.6, 4.2, 1], [-4.5, 6.3, 0.8], [-4.3, 8.3, 0.6], [3.6, 4.4, 0.9], [-6.6, 8.6, 0.55]] as const) ekle(G(f, 0.1, y), k);
    });
    kur('su', 1.5, 2.4, [-0.1, -0.3], false, (ekle) => {
      const suda = (G: typeof A, n: number, f0: number, s0: number, rf: number, rs: number, k: number) => {
        for (let i = 0; i < n; i++) {
          const u = Math.sqrt((i + 0.5) / n);
          const v = i * 2.39996 + r() * 0.5;
          const parca = 0.72 + 0.28 * Math.sin(v * 3 + 1);
          const b = (0.6 + (1 - u) * 0.6 * (0.5 + r())) * k;
          // Her öbek birkaç alevdir: yan yana, yer yer birbirine değen alçak diller
          for (let j = 0, m = 2 + (i % 3); j < m; j++) ekle(G(f0 + Math.cos(v) * u * rf * parca + (r() - 0.5) * 1.5 * b, s0 + Math.sin(v) * u * rs * parca + (j - (m - 1) / 2) * 1.05 * b, -0.05), b * (0.6 + 0.4 * r()));
        }
      };
      suda(A, 13, 28.5, 1.5, 4.6, 8.5, 1);
      suda(A, 5, 24.5, -7.5, 2.4, 3.4, 0.8);
      suda(B, 9, 31, 0, 6, 10, 1.5);
      suda(H3, 5, 2, 5, 7, 5, 1.4);
    });
    // Suda yanan sıvının yaydığı ışık
    const pr = [A(28.5, 1.5, 0.16), B(31, 0, 0.16), H3(2, 5, 0.16)];
    const pg = new T.InstancedBufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3));
    pg.setIndex([0, 1, 2, 0, 2, 3]);
    pg.instanceCount = pr.length;
    pg.setAttribute('yr', new T.InstancedBufferAttribute(new Float32Array(pr.flat()), 3));
    pg.setAttribute('by', new T.InstancedBufferAttribute(new Float32Array([13, 1, 20, 0.7, 18, 0.7]), 2));
    ag(
      pg,
      new T.ShaderMaterial({
        uniforms: { ...s.u },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        // Dalga sırtı parıltıyı örtmesin
        polygonOffset: true,
        polygonOffsetFactor: -6,
        polygonOffsetUnits: -600,
        vertexShader: `attribute vec3 yr;attribute vec2 by;varying vec2 q,w;varying float g;void main(){q=position.xz;g=by.y;vec3 p=yr+position*by.x;w=p.xz;gl_Position=cameraPosition.y<p.y?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`, // su aynasında çizilmez
        fragmentShader: `varying vec2 q,w;varying float g;uniform float uZaman;${GURULTU}
void main(){float r=length(q);if(r>1.)discard;float n=fb(vec2(w.x*.9+uZaman*.35,w.y*.9-uZaman*.5)),m=fb(w*2.6+uZaman*vec2(-.8,.6));
 // Alevin sudaki kırık parıltısı: bakış boyunca uzayan ince pullar
 vec2 b=normalize(w-cameraPosition.xz);float pl=fb(vec2(dot(w,vec2(-b.y,b.x))*5.,dot(w,b)*1.3)+uZaman*vec2(.3,-1.1));float k=pow(1.-r,1.5)*(.05+1.5*pow(smoothstep(.45,.82,n*.3+m*.25+pl*.5),2.));gl_FragColor=vec4(mix(vec3(1.,.26,.035),vec3(1.,.55,.18),k*.4)*k*g*(.72+.08*sin(uZaman*11.)),1.);${SON}}`,
      }),
      9,
    );
  };
  const kur: { d: Sifon; pus: T.Vector2; isik: T.PointLight[]; guc: number; on: boolean }[] = [];
  const ag = (g: T.BufferGeometry, m: T.ShaderMaterial, sira: number) => {
    const q = new T.Mesh(g, m);
    q.frustumCulled = false;
    q.renderOrder = sira;
    kok.add(q);
    at.push(g, m);
  };
  const demet = (d: Sifon) => {
    const pus = new T.Vector2(-100, -90);
    const ort = { ...s.u, ...pufDoku(s.r), agiz: { value: d.agiz }, yonu: { value: d.yon }, pus: { value: pus }, hizi: { value: d.hiz }, isk: { value: s.gunes.color.clone().multiplyScalar(s.gunes.intensity * 0.16) } };
    s.hava!.hacimEkle(new AlevDemeti({ r: s.r, u: s.u, seviye: s.seviye, ortam: new T.Color('#8a7468') }, { agiz: d.agiz, yon: d.yon, hiz: d.hiz, omur: 1.6, parlak: 2.4, pus }).ag);
    // Demetin üstünde kalan kara duman
    ag(
      levhalar(Math.round((d.kucuk ? 22 : 46) * az01), r),
      new T.ShaderMaterial({
        uniforms: ort,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        vertexShader: `${YOL}uniform vec3 uGunesYon;varying float yas,isi;varying vec3 vY;${PUF_TEPE}
void main(){float om=4.4*(.8+.4*rs.y),t=fract(uZaman/om+rs.x),a=t*om,te=uZaman-a;yas=t;float g=acik(te),b=.25+1.0*rs.w;isi=max(0.,1.-a*.9);
 vec3 v=normalize(yonu+vec3(rs.y-.5,rs.z-.5,rs.w-.5)*.08);vec3 p=yer(min(a,b),v);float d=max(0.,a-b);p+=vec3(-.2*d,2.1*d-.14*d*d,-.9*d*d*.5-.5*d)+vec3(rs.y-.5,0.,rs.z-.5)*d*.8;
 float s=(.45+2.9*pow(t,.75))*(.7+.6*rs.y);vY=p;vec2 e=pufKur(position.xy,rs.w*6.28+t*(rs.y-.5)*2.,rs.z)*s;vec4 w=viewMatrix*vec4(p,1.);w.xy+=e;gl_Position=(g<.01||a<b)?vec4(2.,2.,2.,1.):projectionMatrix*w;}`,
        fragmentShader: `varying float yas,isi;varying vec3 vY;uniform vec3 isk;${SIS}${PUF_PARCA}
void main(){vec4 w=pufOku(yas*.8);float a=w.w*smoothstep(0.,.10,yas)*pow(1.-yas,1.3)*.85;if(a<.004)discard;
 vec3 c=vec3(.030,.026,.023)*(.35+.9*w.y)+vec3(.055,.046,.040)*isk*(.1+1.3*w.x)+vec3(1.5,.42,.07)*isi*isi*(.15+w.z);gl_FragColor=vec4(sisle(c,vY),a);${SON}}`,
      }),
      11,
    );
    // Demetin aydınlattığı yer: ağız ve çarpma noktası
    const isik = (d.kucuk ? [16] : [4.5, 15.5]).map((u) => {
      const q = new T.PointLight('#ff8a3c', 0, 60, 2);
      q.position.copy(d.agiz).addScaledVector(d.yon, u);
      q.position.y -= u * u * 0.011 - 0.5;
      kok.add(q);
      return q;
    });
    kur.push({ d, pus, isik, guc: 0, on: false });
  };
  return {
    kur() {
      yangin();
      for (const d of SIFONLAR) demet(d);
      s.kok.add(kok);
    },
    kare(dt, t) {
      const uz = s.u.uZaman.value as number;
      for (const k of kur) {
        const { d } = k;
        const f = (t + d.kay) % d.donem;
        const on = f >= d.bas && f < d.bas + d.sure;
        if (on && !k.on) {
          k.pus.set(uz - (f - d.bas), uz - (f - d.bas) + d.sure);
          if (!d.kucuk) s.ses?.patla(0.35);
        }
        k.on = on;
        // Alev ağza doldukça parlar, kesilince suda ve gemide biraz daha yanar
        const hedef = on ? Math.min(1, (f - d.bas) * 2.2) : 0;
        k.guc += (hedef - k.guc) * Math.min(1, dt * (hedef > k.guc ? 7 : 1.6));
        const tit = 0.82 + 0.12 * Math.sin(t * 23) + 0.1 * Math.sin(t * 37.7 + 1.3);
        k.isik[0]!.intensity = k.guc * tit * (d.kucuk ? 260 : 150);
        if (k.isik[1]) k.isik[1].intensity = (0.4 + k.guc) * (1.7 - tit) * 300;
        if (on && !d.kucuk) s.sarsinti = Math.max(s.sarsinti, 0.035);
      }
    },
    birak() {
      s.kok.remove(kok);
      for (const q of at) q.dispose();
      for (const k of kur) for (const i of k.isik) i.dispose();
    },
  };
}
