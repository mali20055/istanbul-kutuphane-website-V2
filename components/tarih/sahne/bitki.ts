// Bitki: gerçek yaprak dallarıyla örülmüş ağaçların malzemesi ve düzey seçimi (modeller scripts/sahneler/modeller/agac).
// Yaprak ışığı geçirir, üç ölçekte (gövde, dal, yaprak) sallanır; her şey uZaman'ın işlevidir, film kare kare aynı çıkar.
import * as T from 'three';
import type { Ornekler, SahneVeri } from './tipler';
import { ucusAlani } from './hacim';
import { bagla, type EkGolge, type IsikBirimleri } from './isik';
import type { Parca } from './yukle';
import type { Seviye } from '@/components/tarih3d/kalite';

/**
 * Dallı türler (esya/ag-<tür>[-b][-orta|-uzak].glb). cesit: yerine göre seçilen ayrı ağaç sayısı · gecirgen: yaprağın ışığı geçirmesi
 * (ince meşe yaprağı 1, derimsi zeytin ve iğne yaprak az) · uzaksiz: uzun sıra, uzakta da orta modeliyle durur.
 */
const TUR: Record<string, { cesit?: number; gecirgen?: number; uzaksiz?: boolean }> = {
  mese: { cesit: 3 },
  'mese-yasli': {},
  zeytin: { cesit: 2, gecirgen: 0.45 },
  'zeytin-genc': { gecirgen: 0.45 },
  'zeytin-yasli': { gecirgen: 0.45 },
  'servi-olgun': { cesit: 2, gecirgen: 0.35 },
  'servi-genc': { gecirgen: 0.35 },
  'servi-yasli': { gecirgen: 0.35 },
  'fistik-cami-olgun': { cesit: 2, gecirgen: 0.5 },
  'cinar-olgun': { cesit: 2 },
  'cinar-genc': {},
  dut: { cesit: 2 },
  'ak-sogut': {},
  'ayva-cicekli': {},
  'defne-agaccigi': { gecirgen: 0.6 },
  'alcak-cali': { cesit: 2, gecirgen: 0.6 },
  'maki-kume': { gecirgen: 0.6 },
  'cali-tasli': { gecirgen: 0.6 },
  'asma-sira': { uzaksiz: true },
  'sazlik-serit': { uzaksiz: true },
};
/** Eski tek parça model yerine geçen tür ve ölçeği. */
const YERINE: Record<string, [string, number]> = { 'k-0-agac-servi-koru': ['0-servi-olgun', 0.69] };
/**
 * yakin, orta: uzaklık çarpanı · enCok: bir türden en çok kaç ağaç yakın / orta modeliyle durur · ucgen: bütün ağaçların kare bütçesi ·
 * golge: sabit gölgeyi dallı modeliyle düşüren ağaç (türde), kalanınki uzak kartın · ortu: uzak yamaçlara eklenen çalı ve fidan ·
 * kb: ağaçların indirme payı (başka başka ağaçlar bu paydan alınır)
 */
const DUZEY: Record<Seviye, { yakin: number; orta: number; enCok: [number, number]; ucgen: number; golge: number; ortu: number; kb: number }> = {
  hafif: { yakin: 0, orta: 0.4, enCok: [0, 20], ucgen: 9e4, golge: 8, ortu: 1800, kb: 0 },
  dengeli: { yakin: 0.7, orta: 0.7, enCok: [4, 40], ucgen: 26e4, golge: 30, ortu: 5000, kb: 2000 },
  yuksek: { yakin: 1, orta: 1, enCok: [8, 80], ucgen: 5e5, golge: 60, ortu: 9000, kb: 3000 },
};
/** Bir türün ortalama dosya boyları (KB): orta ve yakın model, yaprak ve kabuk dokuları, uzak kart. */
const KB = { orta: 90, yakin: 260, doku: 320, uzak: 95 };
/** Uzak kartı olmayan türün orta modeli hiç sönmez (m). */
const UZAKSIZ = 1e5;
/** Geçiş payı: bu aralıkta iki düzey birlikte çizilir, kartlar tek tek belirir. */
const PAY = 0.16;

const degis = (s: string, a: string, b: string) => {
  if (!s.includes(a)) throw new Error(`gölgelendiricide yok: ${a.slice(0, 60)}`);
  return s.replace(a, b);
};

/** Rüzgâr: yön ve sağanak dünyada, yer değiştirme örneğin kendi ekseninde. Gövdenin salınımı ve ağacın kendi tonu bütün düzeylerde aynıdır. */
const ESINTI = /* glsl */ `
uniform float uZaman,uRuzgar;uniform vec4 uDuzey;varying vec2 vYap;
float gHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float saganak(vec3 k){return .62+.38*sin(uZaman*.33-dot(k.xz,vec2(.031,.019)))+.22*sin(uZaman*.81-dot(k.xz,vec2(.047,-.033))+1.7);}
vec3 govdeSal(float h,vec3 k){return vec3(.86,0.,.51)*h*h*.00042*(saganak(k)+.45*sin(uZaman*1.05+gHash(k.xz)*6.2831853));}
vec3 yerele(vec3 d,mat3 M){return d*uRuzgar*M/max(dot(M[0],M[0]),1e-4);}
float agacNo(vec3 k){return fract(sin(dot(k.xz,vec2(39.346,11.135)))*24634.634);}`;
const TON = /* glsl */ `vec3 agacTon(float h){return vec3(.93+.16*fract(h*7.31),1.,1.)*(.86+.28*h);}`;
const ORNEK = /* glsl */ `vec3 k=vec3(0.);mat3 M=mat3(1.);
  #ifdef USE_INSTANCING
   k=instanceMatrix[3].xyz;M=mat3(instanceMatrix);
  #endif`;
/** _ruzgar: dal salınımı, evre (kartın numarası), yaprak titremesi, göğü görme. */
const TEPE = (yaprak: boolean) => (v: string) =>
  degis(
    `attribute vec4 _ruzgar;${yaprak ? 'flat varying float vKartNo;' : ''}${ESINTI}${TON}
vec3 ruzgarla(vec3 p,vec3 n,vec3 k){
  float t=uZaman,h=max(p.y,0.),f=_ruzgar.y*6.2831853,s=saganak(k),kis=min(1.,h*.45);
  vec3 d=govdeSal(h,k)+vec3(.86*sin(t*1.62+f),.62*sin(t*1.31+f*1.7),.51*sin(t*1.49+f+.8))*_ruzgar.x*.085*kis*s;
  float q=t*5.3+f*5.+dot(p,vec3(2.1,1.3,1.7));
  return d+n*(sin(q)+.5*sin(q*1.93+.6))*.016*_ruzgar.z*(.35+.65*s)*min(1.,kis+.25);
}
${v}`,
    '#include <begin_vertex>',
    `#include <begin_vertex>
  {${ORNEK}
  transformed+=yerele(ruzgarla(transformed,objectNormal,k),M);
  #if defined(USE_COLOR)||defined(USE_COLOR_ALPHA)
   vColor.rgb*=agacTon(agacNo(k));
  #endif
  float u=distance(k,cameraPosition),g=isOrthographic?1.:smoothstep(uDuzey.x,uDuzey.y,u)*(1.-smoothstep(uDuzey.z,uDuzey.w,u));
  ${yaprak ? '// Kartlar tek tek belirir ve söner: eşik kartın kendi numarasından\n  vKartNo=_ruzgar.y;g=clamp(g*1.6-gHash(vec2(_ruzgar.y)+k.xz)*.6,0.,1.);' : ''}
  vYap=vec2(g,_ruzgar.w);if(g<=0.)transformed=vec3(0.);}`,
  );
/** Gövde ve dal: yaprakla aynı aralıkta belirir ve söner (piksel piksel elenir); tacı gidince çıplak kalmaz. */
const GOVDE = (f: string) =>
  degis(`varying vec2 vYap;\n${f}`, '#include <alphatest_fragment>', '#include <alphatest_fragment>\n  if(vYap.x<.999&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=vYap.x)discard;');

/** Alfa: küçülen dokuda yaprak erimesin diye düzeyle büyür; kenar bir piksel genişliğinde, çoklu örneklemeye kapsama olarak yazılır. */
const ALFA = (oran: string, ince: string, belir: string) => /* glsl */ `#ifdef USE_MAP
  {vec2 q=vMapUv*vec2(textureSize(map,0));float d=sqrt(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q))))*${ince},b=diffuseColor.a*${oran},g=${belir};
  #ifdef ALPHA_TO_COVERAGE
   diffuseColor.a=clamp((b*(1.+.05*min(log2(max(d,1.)),5.))-.5)/clamp(d,.1,.95)+.5,0.,1.)*g;if(diffuseColor.a<.06)discard;
  #else
   if(b*(1.+.18*min(log2(max(d,1.)),5.))*g<.5)discard;diffuseColor.a=1.;
  #endif
  }
#endif`;
const ESKI_ALFA = /#if defined\(USE_ALPHATEST\)&&defined\(ALPHA_TO_COVERAGE\)[\s\S]*?#include <alphatest_fragment>\n#endif/;
const alfaKoy = (f: string, oran: string, ince: string, belir: string) => {
  if (!ESKI_ALFA.test(f)) throw new Error('gölgelendiricide yok: alfa');
  return f.replace(ESKI_ALFA, ALFA(oran, ince, belir));
};

/**
 * Yaprağın ışığı. Yansıyan: yaprağın bakana dönük yüzü güneşi görüyorsa. Geçen: güneş yaprağın arkasındaysa; klorofil kırmızı ve maviyi
 * tuttuğundan doygun sarı-yeşil, güneşe doğru bakarken belirgin, üst sınırlı (ton eşlemesinde solmaz). Ortam: taç içi kapanmanın tabanı
 * vardır ve tacın altı ufku da görür; yalnız yerden yansıyanla kararmaz. Ak çiçeğin yaprağı ışığı rengini bozmadan geçirir. Komşu yapraklardan süzülen ışık ortama eklenir.
 */
const YAPRAK_ISIK = /* glsl */ `
vec3 yaprakGunes(vec3 isik,vec3 c,float on,float tac,vec3 L,vec3 V){
  float yuz=smoothstep(-.3,.3,on),e=.42+.58*abs(on),b=pow(max(dot(-V,L),0.),5.);
  float ak=smoothstep(.72,.95,c.b/max(c.g,1e-3));
  vec3 gecen=mix(min(vec3(c.r*1.05,c.g*1.18,c.b*.3)*(e+b*.8),vec3(.15,.18,.03)),c*.8,ak)*uGecirgen;
  return isik*mix(gecen,c*e,yuz)*mix(1.,smoothstep(-.7,.7,tac),.5)*RECIPROCAL_PI;
}
vec3 yaprakOrtam(vec3 yer,vec3 n,float ao){
  return mix(ortamIsik(yer,n),ortamIsik(yer,vec3(0.,.45,0.)),.5)*mix(.5,1.,sqrt(clamp(ao*1.25,0.,1.)))*(.84+vec3(.3,.42,.1)*uGecirgen);
}`;
/**
 * Sinema hattının ekran karartması (GTAO) delik deşik tacı bir kez daha karartır; kapanma köşede zaten pişmiştir. Karanlık bölgenin payı
 * geri verilir (HDR yüzeye çizilirken ton eşlemesi kapalıdır).
 */
const SON = (f: string) => degis(f, '#include <opaque_fragment>', '#include <opaque_fragment>\n#ifndef TONE_MAPPING\n  gl_FragColor.rgb*=1.18;\n#endif');

const YAPRAK = (f: string) => {
  f = `varying vec2 vYap;flat varying float vKartNo;uniform float uGecirgen;\n${f}`;
  f = degis(f, 'void main() {', `${YAPRAK_ISIK}\nfloat tane(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\nvec3 gTac,gYuz;float gKucuk=0.,gKenar=1.;\nvoid main() {`);
  // Bir düzey ince doku: tek tek yapraklar seçilir. Yaprak bir pikselden küçülünce kartın kenarı ve rengi iki piksellik tanelerle hafifçe
  // bölünür (iki düzey arasında yumuşak geçer, kamera yaklaşırken titremez). Kenardan görünen kart çizgi olmasın diye söner; göze değen de.
  f = degis(
    f,
    '#include <map_fragment>',
    `gYuz=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));gKenar=smoothstep(.09,.32,abs(dot(gYuz,normalize(vViewPosition))))*smoothstep(.2,.7,vViewPosition.z);
  #ifdef USE_MAP
  {diffuseColor*=texture2D(map,vMapUv,-1.);vec2 q=vMapUv*vec2(textureSize(map,0));float l=log2(max(length(fwidth(q)),1e-3));gKucuk=smoothstep(.4,2.8,l);
  if(gKucuk>0.){float a=max(l+.5,0.),k=exp2(floor(a)),e=floor(vKartNo*255.+.5);float f=fract(a),t=mix(tane(floor(q/k)+e),tane(floor(q/k*.5)+e*1.7+9.),f)-.5;
   diffuseColor.a=clamp(diffuseColor.a*(1.+.05*gKucuk)+t*.9*gKucuk*step(.06,diffuseColor.a),0.,1.);diffuseColor.rgb*=1.+t*.55*gKucuk;}}
  #endif`,
  );
  f = alfaKoy(f, '1.', 'mix(.55,1.,gKucuk)', 'vYap.x*gKenar');
  // Yüz normali kartın kendisinden (hep bakana), taç normali köşeden (hep dışa): arka yüz kararmaz
  f = degis(
    f,
    '#include <normal_fragment_maps>',
    `gTac=normalize(vNormal);
  #ifdef USE_NORMALMAP_TANGENTSPACE
  {vec3 m=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;vec3 p0=dFdx(vViewPosition),p1=dFdy(vViewPosition);vec2 a=dFdx(vNormalMapUv),b=dFdy(vNormalMapUv);
   vec3 q1=cross(p1,gYuz),q0=cross(gYuz,p0),X=-(q1*a.x+q0*b.x),Y=-(q1*a.y+q0*b.y);float s=max(dot(X,X),dot(Y,Y));
   if(s>0.)gYuz=normalize((X*m.x-Y*m.y)*inversesqrt(s)+gYuz*max(m.z,.25));}
  #endif
  // Kart küçüldükçe tek bir yaprak gibi parlamasın: yüz normali taca yaklaşır
  gYuz=normalize(mix(gYuz,gTac+gYuz*.2,gKucuk*.94));
  normal=normalize(gYuz*.55+gTac*.6);`,
  );
  f = degis(f, 'gSabit=sabitGolge(vDunya,normalize(vDunyaN)*(gl_FrontFacing?1.:-1.))', 'gSabit=mix(.15,1.,sabitGolge(vDunya+uGunesYon*.3,vec3(0.)))');
  f = degis(
    f,
    '#include <lights_fragment_begin>',
    `#include <lights_fragment_begin>
  #if NUM_DIR_LIGHTS>0
   reflectedLight.directDiffuse=yaprakGunes(directLight.color,diffuseColor.rgb,dot(gYuz,directionalLights[0].direction),dot(gTac,directionalLights[0].direction),directionalLights[0].direction,geometryViewDir);
   reflectedLight.directSpecular*=(.25+.75*vYap.y)*mix(.6,.12,gKucuk);
  #endif`,
  );
  f = degis(f, 'irradiance+=dolayli;', 'dolayli=yaprakOrtam(vDunya,dunyaN,vYap.y);irradiance+=dolayli;');
  // Mum parlaklığı göğü aynalamasın diye kısılır
  return SON(degis(f, '#include <lights_fragment_end>', '#include <lights_fragment_end>\n  reflectedLight.indirectSpecular*=mix(.3,.1,gKucuk)*vYap.y;'));
};
/** Uzak kart: normal dokusu kartın ekseninde (sağ, yukarı, bakana); ışığı yaprağınkiyle aynı, parlaklığı orta modelin ortalamasına ayarlı. */
const UZAK = (f: string) => {
  f = `varying vec3 vKart;varying vec2 vYap;uniform float uGecirgen;${TON}\n${f}`;
  f = degis(f, 'void main() {', `${YAPRAK_ISIK}\nvec3 gTac;\nvoid main() {`);
  f = alfaKoy(f, '2.95', '1.', 'vYap.x');
  // Gölgeye ağacın kendisi de düşmüştür: kart kendi gölgesinde kalmasın diye tacın üstünden, güneşe doğru bakılır
  f = degis(f, 'gSabit=sabitGolge(vDunya+uGunesYon*12.,normalize(vDunyaN)*(gl_FrontFacing?1.:-1.))', 'gSabit=mix(.2,1.,sabitGolge(vDunya+uGunesYon*28.,vec3(0.)))');
  f = degis(
    f,
    '#include <normal_fragment_maps>',
    `{vec3 m=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;vec3 w=vec3(vKart.y,0.,-vKart.x)*m.x*vKart.z+vec3(0.,m.y,0.)+vec3(vKart.x,0.,vKart.y)*max(m.z,.1);normal=gTac=normalize((viewMatrix*vec4(w,0.)).xyz);}
  diffuseColor.rgb*=agacTon(vYap.y);`,
  );
  f = degis(
    f,
    '#include <lights_fragment_begin>',
    `#include <lights_fragment_begin>
  #if NUM_DIR_LIGHTS>0
   {float d=dot(gTac,directionalLights[0].direction);
   // Arkadan ışıkta gerçek tacın her yana bakan yapraklarından bir bölümü yine güneşi yansıtır
   reflectedLight.directDiffuse=mix(yaprakGunes(directLight.color,diffuseColor.rgb,d,d,directionalLights[0].direction,geometryViewDir),directLight.color*diffuseColor.rgb*RECIPROCAL_PI*.6,.45*smoothstep(.3,-.5,d));
   reflectedLight.directSpecular*=0.;}
  #endif`,
  );
  f = degis(f, 'irradiance+=dolayli;', 'dolayli=yaprakOrtam(vDunya,dunyaN,.7);irradiance+=dolayli;');
  // Göğün mavisi kartta aynalanmasın
  return SON(degis(f, '#include <lights_fragment_end>', '#include <lights_fragment_end>\n  reflectedLight.indirectSpecular*=.07;'));
};
const UZAK_TEPE = (v: string) =>
  degis(
    `varying vec3 vKart;${ESINTI}\n${v}`,
    '#include <begin_vertex>',
    `#include <begin_vertex>
  {${ORNEK}
  vKart=kartYon;vYap=vec2(isOrthographic?1.:smoothstep(uDuzey.x,uDuzey.y,distance(k,cameraPosition)),agacNo(k));
  transformed+=yerele(govdeSal(max(transformed.y,0.),k),M);if(vYap.x<=0.)transformed=vec3(0.);}`,
  );

/** Parçanın malzemesini sahneye bağlar. `duzey`: (belirme başı, sonu, sönme başı, sonu) m; verilmezse hep görünür. */
export function bitkiMalzeme(p: Parca, u: IsikBirimleri, duzey = new T.Vector4(-2, -1, 1e8, 2e8), a: NonNullable<SahneVeri['bitki']> = {}) {
  const birim = { uDuzey: { value: duzey }, uRuzgar: { value: a.ruzgar ?? 1 }, uGecirgen: { value: a.gecirgen ?? 1 } };
  const m = p.mat.clone();
  const uzak = m.alphaTest > 0 && m.alphaTest < 0.2;
  const ek: EkGolge = uzak ? { ad: 'uzak-yaprak', tepe: UZAK_TEPE, parca: UZAK, birim } : m.alphaTest > 0 ? { ad: 'yaprak', tepe: TEPE(true), parca: YAPRAK, birim } : { ad: 'govde', tepe: TEPE(false), parca: GOVDE, birim };
  return bagla(m, u, ek);
}

interface Kova {
  ag: T.InstancedMesh[];
  /** Son çizilen örnekler */
  son: Int32Array;
  n: number;
  ucgen: number;
}
/** Bir türün sahnedeki bütün ağaçları (listeleri birleşir: tür başına en çok beş çizim). */
interface Obek {
  n: number;
  M: Float32Array;
  /** x, y, z, kapsayan yarıçap */
  yer: Float32Array;
  cesit: Uint8Array;
  uzaklik: Float32Array;
  /** Kameraya en yakın ağaçların uzaklığı, küçükten büyüğe; y1 içindekilerin sayısı */
  enAz: Float32Array;
  icte: number;
  cizilen: number;
  yakin: Kova[];
  orta: Kova[];
  /** Yakın ve orta modelin bittiği uzaklık (m) */
  d: [number, number];
  /** Belirme ve sönme uzaklıkları (gölgelendiriciyle paylaşılır) */
  dy: T.Vector4;
  do: T.Vector4;
  du: T.Vector4;
}
const ucgenSay = (P: Parca[]) => P.reduce((t, p) => t + (p.geo.index?.count ?? 0) / 3, 0);
const hash = (x: number, z: number, n: number) => {
  const h = Math.sin(x * 12.9898 + z * 78.233 + n * 37.719) * 43758.5453;
  return h - Math.floor(h);
};
/** Sık dikilmiş bu türlerin arasında kendi fidanları da çıkar; hepsinin dibinde çalı olur. */
const ORMAN = new Set(['mese', 'mese-yasli', 'fistik-cami-olgun', 'defne-agaccigi', 'cinar-olgun', 'dut']);

/** Sahnenin ağaçları: her karede kameraya uzaklığına göre yakın ve orta modele ayrılır, çerçevenin yanında kalan çizilmez; uzak kartlar hep durur, yakındakini gölgelendirici söndürür. */
export class Koru {
  private L: Obek[] = [];
  private dz = new T.Frustum();
  private pv = new T.Matrix4();
  private orta = new T.Vector3();
  constructor(
    private v: SahneVeri,
    private u: IsikBirimleri,
    private seviye: Seviye,
    private o: {
      ekle: (o: T.InstancedMesh) => void;
      birakilan: (f: () => void) => void;
      al: (yol: string) => Promise<Parca[]>;
      is: (g: Generator<unknown>) => Promise<void>;
      /** Arazinin yüksekliği; arazi yoksa null */
      zemin: ((x: number, z: number) => number) | null;
    },
  ) {}
  /** Kameranın, yürüyenin ya da uçuşun her ağaca en çok ne kadar yaklaştığı (m). */
  private yaklasma(Y: Ornekler['y']) {
    const K = Object.values(this.v.cekim)
      .flatMap((c) => [c, ...(c.planlar ?? [])])
      .flatMap((c) => [c.yol, c.dar ?? []])
      .flatMap((D) => D.flatMap((d, i) => [0, 0.25, 0.5, 0.75].map((f) => d.p.map((x, j) => x + ((D[i + 1] ?? d).p[j]! - x) * f) as [number, number, number])));
    const A = ['', ...Object.keys(this.v.gez?.alanlar ?? {})].map((an) => ucusAlani(this.v, an));
    return Float32Array.from(Y, (q) => {
      let e = 1e9;
      for (const p of K) e = Math.min(e, Math.hypot(q[0]! - p[0], q[1]! - p[1], q[2]! - p[2]));
      for (const a of A) e = Math.min(e, Math.hypot(Math.max(a.x0 - q[0]!, 0, q[0]! - a.x1), Math.max(a.z0 - q[2]!, 0, q[2]! - a.z1)));
      return e;
    });
  }
  /**
   * Yamaç örtüsü: yanına hiç gidilmeyen uzak ağaçların dibine çalı, sık korunun arasına fidan. Yalnız ağaçtan oluşan yamaç, aralıklı
   * dizilmiş toplar gibi görünür; gerçek bir korunun altı doludur, boyu ve tonu karışıktır. Yerleri ağacın yerinden çıkar (belirlenimci).
   */
  private ortu(G: Map<string, Ornekler['y']>) {
    const z = this.o.zemin;
    const guc = this.v.bitki?.ortu ?? 1;
    if (!z || guc <= 0) return;
    const su = this.v.deniz?.y ?? -1e9;
    const aday: [string, Ornekler['y'][number], boolean][] = [];
    for (const [tur, Y] of G) {
      if (!ORMAN.has(tur) && !/^(zeytin|servi)/.test(tur)) continue;
      const e = this.yaklasma(Y);
      const g = new Map<string, number>();
      const hucre = (x: number, y: number) => `${Math.floor(x / 20)},${Math.floor(y / 20)}`;
      for (const q of Y) g.set(hucre(q[0]!, q[2]!), (g.get(hucre(q[0]!, q[2]!)) ?? 0) + 1);
      Y.forEach((q, i) => {
        if (e[i]! > 55 && Math.abs(z(q[0]!, q[2]!) - q[1]!) < 0.8) aday.push([tur, q, ORMAN.has(tur) && g.get(hucre(q[0]!, q[2]!))! > 1]);
      });
    }
    const pay = guc * Math.min(1, DUZEY[this.seviye].ortu / Math.max(1, aday.length * 1.9));
    const ek = (tur: string, q: number[], n: number, r0: number, r1: number, s0: number, s1: number) => {
      const a = hash(q[0]!, q[2]!, n) * 6.2832;
      const r = r0 + (r1 - r0) * hash(q[0]!, q[2]!, n + 1);
      const x = q[0]! + Math.cos(a) * r;
      const y = q[2]! + Math.sin(a) * r;
      const h = z(x, y);
      if (h < su + 0.5 || Math.abs(h - q[1]!) > r * 1.2) return;
      const s = s0 + (s1 - s0) * hash(q[0]!, q[2]!, n + 2);
      const L = G.get(tur) ?? [];
      G.set(tur, L);
      L.push([x, h - 0.15 * s, y, hash(q[0]!, q[2]!, n + 3) * 360, s * (0.9 + 0.35 * hash(q[0]!, q[2]!, n + 4)), s, s, 0, 0]);
    };
    for (const [tur, q, sik] of aday) {
      const [x, , y] = q as [number, number, number];
      if (sik && hash(x, y, 1) < 0.6 * pay) ek(tur, q, 10, 3.5, 8, 0.42, 0.72);
      if (hash(x, y, 2) < 0.85 * pay) ek('maki-kume', q, 20, 1.8, 5.5, 1.2, 2.3);
      if (hash(x, y, 3) < 0.6 * pay) ek('maki-kume', q, 30, 4, 13, 0.9, 1.9);
      if (sik && hash(x, y, 4) < 0.6 * pay) ek('maki-kume', q, 40, 5, 16, 1.1, 2.1);
    }
  }
  /** Ağaç listelerinden dallı modelle çizilebilenleri türlerine göre birleştirip kurar; kalanları döndürür (sahne onları eskisi gibi çizer). */
  kur(L: Ornekler[]): { kalan: Ornekler[]; isler: Promise<void>[] } {
    const G = new Map<string, Ornekler['y']>();
    const kalan: Ornekler[] = [];
    for (const o of L) {
      const [ad, olcek] = YERINE[o.k] ?? [o.k, 1];
      const tur = ad.replace(/^0-|-(orta|uzak)$/g, '');
      if (!TUR[tur]) kalan.push(o);
      else G.set(tur, [...(G.get(tur) ?? []), ...(olcek === 1 ? o.y : o.y.map((q) => q.map((v, i) => (i > 3 && i < 7 ? v * olcek : v)) as typeof q))]);
    }
    this.ortu(G);
    const olcu = Promise.all([...G].map(([tur, Y]) => this.olc(tur, Y))).then((O) => this.sec(O));
    return { kalan, isler: [...G.keys()].map((_, i) => olcu.then((O) => this.turKur(O[i]!))) };
  }
  /** Türün boyu, düzey uzaklıkları ve bu uzaklıklara kaç ağacın girebileceği. */
  private async olc(tur: string, Y: Ornekler['y']) {
    const t = TUR[tur]!;
    const A = DUZEY[this.seviye];
    const al = this.o.al;
    const e = this.yaklasma(Y);
    // Uzaklıklar ağacın boyuyla ölçülür: küçük çalı daha yakında yalınlaşır
    const U = t.uzaksiz ? [] : await al(`esya/ag-${tur}-uzak.glb`);
    const kutu = new T.Box3();
    for (const p of t.uzaksiz ? await al(`esya/ag-${tur}-orta.glb`) : U) kutu.union(p.geo.boundingBox ?? (p.geo.computeBoundingBox(), p.geo.boundingBox!));
    const H = kutu.max.y;
    const d1 = t.uzaksiz ? UZAKSIZ : Math.min(120, 12 + H * 5) * A.orta;
    const say = (u: number) => e.reduce((n, q) => n + (q < u ? 1 : 0), 0);
    const d0 = Math.min(30, 7 + H) * A.yakin;
    return { tur, t, Y, e, U, kutu, H, d1, d0: say(d0 * 1.2) ? d0 : 0, say, orta: say(d1 * 1.1) > 0, cesit: 1 };
  }
  /** Türün ikinci, üçüncü ayrı ağacı, indirme payı yettikçe yanına en çok gidilen türden başlayarak alınır; gerisini dönüş, boy ve ton ayırır. */
  private sec(O: Awaited<ReturnType<Koru['olc']>>[]) {
    const yuk = (o: (typeof O)[number]) => (o.orta ? KB.orta : 0) + (o.d0 > 0 ? KB.yakin : 0);
    let kalan = DUZEY[this.seviye].kb - O.reduce((n, o) => n + yuk(o) + (o.orta ? KB.doku : 0) + KB.uzak, 0);
    // Pay aşılırsa yanına en az yaklaşılan türler hep uzak kartıyla durur
    for (const o of O.filter((o) => o.orta && !o.d0 && !o.say(o.d1 / 3)).sort((a, b) => a.say(a.d1) - b.say(b.d1)))
      if (kalan < 0) {
        o.orta = false;
        kalan += yuk({ ...o, orta: true }) + KB.doku;
      }
    for (let c = 2; c < 4; c++)
      for (const o of [...O].sort((a, b) => b.say(b.d1 * 0.6) - a.say(a.d1 * 0.6)))
        if ((o.t.cesit ?? 1) >= c && o.cesit === c - 1 && o.say(o.d1 * 0.6) > c && yuk(o) <= kalan) {
          o.cesit = c;
          kalan -= yuk(o);
        }
    return O;
  }
  private async turKur({ tur, t, Y, e, U, kutu, H, d1, d0, say, orta, cesit }: Awaited<ReturnType<Koru['olc']>>) {
    const { al, is } = this.o;
    const A = DUZEY[this.seviye];
    const ayar = this.v.bitki ?? {};
    const dosya = (lod: string) => Promise.all(Array.from({ length: cesit }, (_, i) => al(`esya/ag-${tur}${i ? `-${'bcd'[i - 1]}` : ''}${lod}.glb`)));
    const [O, Yk] = await Promise.all([orta ? dosya('-orta') : [], d0 > 0 ? dosya('') : []]);
    // Sabit gölge: yanına gidilen ağaçlar (sınırlı sayıda) dallı modelleriyle, ötekiler uzak kartlarıyla düşürür. Kartın dizisinde önce onlar durur.
    const sira = Array.from(Y, (_, i) => i).sort((a, b) => e[b]! - e[a]! || a - b);
    const dalli = !O.length ? 0 : t.uzaksiz ? Y.length : Math.min(A.golge, say(70));
    // Uçulan alandaki her ağacın gövdesi engeldir
    const engel = Math.max(dalli, O.length ? say(2) : 0);
    const n = Y.length;
    const ob: Obek = { n, M: new Float32Array(16 * n), yer: new Float32Array(4 * n), cesit: new Uint8Array(n), uzaklik: new Float32Array(n), enAz: new Float32Array(A.enCok[1] + 1), icte: 0, cizilen: 1, yakin: [], orta: [], d: [d0, d1], dy: new T.Vector4(), do: new T.Vector4(), du: new T.Vector4(-2, -1, 0, 0) };
    const q = new T.Matrix4();
    const eu = new T.Euler();
    const qu = new T.Quaternion();
    const R = Math.hypot(H, kutu.max.x) * 0.62;
    const rad = Math.PI / 180;
    sira.forEach((s, i) => {
      const [x, yy, z, r, sx, sy, sz, ex, ez] = Y[s]! as [number, number, number, number, number, number, number, number, number];
      eu.set(ex * rad, r * rad, -ez * rad, 'YXZ');
      q.compose(new T.Vector3(x, yy, z), qu.setFromEuler(eu), new T.Vector3(sx, sy, sz)).toArray(ob.M, i * 16);
      ob.yer.set([x, yy, z, R * Math.max(sx, sy, sz)], i * 4);
      ob.cesit[i] = Math.floor(hash(x, z, 0) * cesit);
    });
    if (O.length) araligiYaz(ob, d0, d1);
    const ag = (geo: T.BufferGeometry, m: T.Material, kac: number, ne: string, golge: boolean) => {
      const im = new T.InstancedMesh(geo, m, kac);
      im.name = `agac:${tur}:${ne}`;
      this.o.ekle(im);
      // Gölgeyi yalnız gölge ağı düşürür: çizilenler kameraya göre değişir, sabit gölge değişmez
      im.userData.golgeAtar = golge;
      return im;
    };
    const malzeme = (p: Parca, dz: T.Vector4) => {
      const m = bitkiMalzeme(p, this.u, dz, { ...ayar, gecirgen: (ayar.gecirgen ?? 1) * (t.gecirgen ?? 1) });
      if (this.seviye === 'hafif' && m.alphaTest > 0.2) m.normalMap = null;
      this.o.birakilan(() => m.dispose());
      return m;
    };
    const kova = (P: Parca[], dz: T.Vector4, ne: string, enCok: number, golge: number[]): Kova => ({
      son: new Int32Array(enCok).fill(-1),
      n: 0,
      ucgen: ucgenSay(P),
      ag: P.map((p) => {
        const m = malzeme(p, dz);
        const im = ag(p.geo, m, enCok, ne, false);
        im.instanceMatrix.setUsage(T.DynamicDrawUsage);
        im.frustumCulled = false;
        im.count = 0;
        im.visible = false;
        // Gölge ağı kameraların görmediği katmanda durur, gölge çizilirken kendi katmanına alınır. Gövdeninki uçuşun çarpışma hacmine de girer.
        const D = m.alphaTest ? golge.filter((i) => i >= n - dalli) : golge;
        if (D.length) {
          const g = ag(p.geo, m, D.length, `${ne}:golge`, true);
          if (!m.alphaTest) g.name = 'agac-govde';
          D.forEach((s, i) => g.instanceMatrix.array.set(ob.M.subarray(s * 16, s * 16 + 16), i * 16));
          g.layers.disableAll();
          g.computeBoundingSphere();
        }
        return im;
      }),
    });
    await is(
      function* (this: Koru) {
        for (const P of Yk) {
          ob.yakin.push(kova(P, ob.dy, 'yakin', Math.min(n, A.enCok[0] + 1), []));
          yield;
        }
        for (const [c, P] of O.entries()) {
          ob.orta.push(kova(P, ob.do, 'orta', t.uzaksiz ? n : Math.min(n, A.enCok[1] + 1), Array.from({ length: engel }, (_, i) => n - 1 - i).filter((i) => ob.cesit[i] === c)));
          yield;
        }
        for (const p of U) {
          const m = malzeme(p, ob.du);
          const im = ag(p.geo, m, n, 'uzak', false);
          im.instanceMatrix.array.set(ob.M);
          im.computeBoundingSphere();
          if (n > dalli) {
            const g = ag(p.geo, m, n, 'uzak:golge', true);
            g.instanceMatrix = im.instanceMatrix;
            g.count = n - dalli;
            g.layers.disableAll();
            g.computeBoundingSphere();
          }
        }
      }.call(this),
    );
    if (O.length) this.L.push(ob);
  }
  private koy(o: Obek, k: Kova, i: number) {
    if (k.n >= k.son.length) return;
    if (k.son[k.n] !== i) {
      k.son[k.n] = i;
      for (const im of k.ag) {
        const a = im.instanceMatrix.array as Float32Array;
        for (let j = 0; j < 16; j++) a[k.n * 16 + j] = o.M[i * 16 + j]!;
        im.instanceMatrix.needsUpdate = true;
      }
    }
    k.n++;
  }
  private bitir(k: Kova) {
    for (const im of k.ag) {
      im.count = k.n;
      im.visible = k.n > 0;
    }
    k.n = 0;
  }
  kare(kam: T.PerspectiveCamera) {
    if (!this.L.length) return;
    this.dz.setFromProjectionMatrix(this.pv.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));
    const c = kam.position;
    const { enCok, ucgen } = DUZEY[this.seviye];
    const [eY, eO] = enCok;
    const sag = this.dz.planes[0]!;
    const sol = this.dz.planes[1]!;
    let toplam = 0;
    for (const o of this.L) {
      const [y0, y1] = o.d;
      const S = o.enAz;
      let icte = 0;
      let yk = 0;
      for (let i = 0; i < o.n; i++) {
        const x = o.yer[i * 4]! - c.x;
        const y = o.yer[i * 4 + 1]! - c.y;
        const z = o.yer[i * 4 + 2]! - c.z;
        const d = (o.uzaklik[i] = Math.sqrt(x * x + y * y + z * z));
        if (d >= y1) continue;
        if (d < y0) yk++;
        let j = Math.min(icte++, eO);
        if (j === eO && icte > eO + 1 && d >= S[j]!) continue;
        for (; j > 0 && S[j - 1]! > d; j--) S[j] = S[j - 1]!;
        S[j] = d;
      }
      o.icte = icte;
      if (icte) toplam += Math.min(icte, y1 < UZAKSIZ ? eO : icte) * o.orta[0]!.ucgen + Math.min(yk, eY) * (o.yakin[0]?.ucgen ?? 0);
    }
    // Bütçe aşılırsa bütün türlerin orta sınırı aynı oranda çekilir. Her düzeyin uzaklığı sığan ağaç sayısından gelir ve kamerayla sürekli değişir.
    const kis = Math.min(1, (ucgen * 2) / Math.max(1, toplam));
    for (const o of this.L) {
      if (!o.icte && !o.cizilen) continue;
      o.cizilen = o.icte;
      let [y0, y1] = o.d;
      const S = o.enAz;
      if (o.icte > eY) y0 = Math.min(y0, S[eY]!);
      if (y1 < UZAKSIZ) {
        const s = Math.max(Math.min(4, eO), eO * kis);
        const b = Math.floor(s);
        if (o.icte > s) y1 = Math.min(y1, b + 1 < Math.min(o.icte, eO + 1) ? S[b]! + (S[b + 1]! - S[b]!) * (s - b) : S[b]!);
        y0 = Math.min(y0, y1 * 0.7);
      }
      araligiYaz(o, y0, y1);
      for (let i = 0; i < o.n; i++) {
        const d = o.uzaklik[i]!;
        if (d >= y1) continue;
        const r = o.yer[i * 4 + 3]!;
        this.orta.set(o.yer[i * 4]!, o.yer[i * 4 + 1]! + r * 0.7, o.yer[i * 4 + 2]!);
        // Yalnız yan düzlemler: suya yansıyan ve üstten taşan ağaç kesilmez
        if (d > r * 2 && (sag.distanceToPoint(this.orta) < -r * 1.25 || sol.distanceToPoint(this.orta) < -r * 1.25)) continue;
        const ce = o.cesit[i]!;
        if (d < y0) this.koy(o, o.yakin[ce]!, i);
        if (d > y0 * (1 - PAY)) this.koy(o, o.orta[ce]!, i);
      }
      for (const k of o.yakin) this.bitir(k);
      for (const k of o.orta) this.bitir(k);
    }
  }
}
/** Yakın → orta → uzak geçişleri: önce gelen belirir, sonra giden söner; arada taç hiç seyrelmez. */
function araligiYaz(o: Obek, y0: number, y1: number) {
  o.dy.set(-2, -1, y0 * (1 - PAY / 2), y0);
  if (y0 > 0) o.do.set(y0 * (1 - PAY), y0 * (1 - PAY / 2), y1 * (1 - PAY / 2), y1);
  else o.do.set(-2, -1, y1 * (1 - PAY / 2), y1);
  o.du.set(y1 * (1 - PAY), y1 * (1 - PAY / 2), 0, 0);
}
