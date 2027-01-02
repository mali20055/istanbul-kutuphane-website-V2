// Işık ve malzeme: bütün yüzeyler aynı ışığı görür. Dolaylı ışık önceden pişmiştir (ışık haritası ya da ortam
// ızgarası), güneşin gölgesi sahne yüklenirken bir kez çizilir; her karede yalnız insanların gölgesi yenilenir.
import * as T from 'three';
import { SU_ISIK, suBirimleri } from './su-isik';

export interface IsikBirimleri {
  [k: string]: { value: unknown };
  uZaman: { value: number };
  uGolge: { value: T.Texture | null };
  uGolgeM: { value: T.Matrix4 };
  uGolgeVar: { value: number };
  uGolgeBoy: { value: number };
  /** 1 m'nin gölge haritasındaki karşılığı: en (doku), derinlik */
  uGolgeOlc: { value: T.Vector2 };
  /** Kareler arası birikim varsa karenin numarası: örnekler döner, kenar yumuşar. -1: sabit beş örnek */
  uGolgeTohum: { value: number };
  uOrtam: { value: T.Texture | null };
  uOrtamAlan: { value: T.Vector4 };
  uOrtamGuc: { value: number };
  uSisRenk: { value: T.Color };
  uSisGunes: { value: T.Color };
  uSisUzak: { value: number };
  uSisTavan: { value: number };
  uGunesYon: { value: T.Vector3 };
  uYansima: { value: number };
  uTitresim: { value: number };
  uSuY: { value: number };
  uSuSon: { value: T.Vector3 };
  uSuDerin: { value: T.Vector3 };
  uSuGunes: { value: T.Vector3 };
  uKostik: { value: T.Texture | null };
  uKostikA: { value: T.Vector4 };
  uYuzer: { value: number };
  /** Islaklık 0..1 (yağmur): yüzey koyulaşır ve parlar; malzeme isterse okur */
  uIslak: { value: number };
  /** Yerde gezen bulut gölgesi: 1/boy (1/m), koyuluk, sürüklenme (m/sn) */
  uBulutG: { value: T.Vector4 };
  /** Yıpranma, yer ve ot (yuzey.ts, zemin.ts, cim.ts): gürültü, kabartma, yerin ve çatıların yükseklik haritası, ıslaklık */
  uGur: { value: T.Texture | null };
  uDetay: { value: T.Texture | null };
  uYer: { value: T.Texture | null };
  uYerAlan: { value: T.Vector4 };
  uTepe: { value: T.Texture | null };
  uTepeAlan: { value: T.Vector4 };
  uYerTaban: { value: T.Vector2 };
  /** Yerin rengi ve çakıl sıklığı; yere düşen pişmiş ışık (otun, çakılın dibi bunu okur) */
  uYerRenk: { value: T.Texture | null };
  uYerIsik: { value: T.Texture | null };
  uTozRenk: { value: T.Color };
  uDisari: { value: number };
}
export function birimler(): IsikBirimleri {
  return {
    uZaman: { value: 0 },
    uGolge: { value: null },
    uGolgeM: { value: new T.Matrix4() },
    uGolgeVar: { value: 0 },
    uGolgeBoy: { value: 1 / 2048 },
    uGolgeOlc: { value: new T.Vector2(0.005, 0.0016) },
    uGolgeTohum: { value: -1 },
    uOrtam: { value: null },
    uOrtamAlan: { value: new T.Vector4(0, 0, 1, 1) },
    uOrtamGuc: { value: 1 },
    uSisRenk: { value: new T.Color(0.7, 0.75, 0.8) },
    uSisGunes: { value: new T.Color(1, 0.9, 0.7) },
    uSisUzak: { value: 1e9 },
    uSisTavan: { value: 0 },
    uGunesYon: { value: new T.Vector3(0, 1, 0) },
    uYansima: { value: 1 },
    uTitresim: { value: 1 },
    ...suBirimleri(),
    uIslak: { value: 0 },
    uBulutG: { value: new T.Vector4(1 / 260, 0, 0, 0) },
    uGur: { value: null },
    uDetay: { value: null },
    uYer: { value: null },
    uYerAlan: { value: new T.Vector4(1e9, 1e9, 1, 1) },
    uTepe: { value: null },
    uTepeAlan: { value: new T.Vector4(1e9, 1e9, 1, 1) },
    uYerTaban: { value: new T.Vector2() },
    uYerRenk: { value: null },
    uYerIsik: { value: null },
    uTozRenk: { value: new T.Color(0.27, 0.22, 0.155) },
    uDisari: { value: 1 },
  };
}

/**
 * Uzak hava: uzaklıkla üstel, yükseldikçe seyrelir. Uzakta kalan renk mora-maviye kayar (kırmızı az, mavi çok saçılır); güneş
 * yönünde iki lob: geniş ışıltı ve güneşin çevresindeki dar parlama. Toplam pay eskisiyle aynıdır, pozlama değişmez.
 */
export const SIS = /* glsl */ `
uniform vec3 uSisRenk,uSisGunes,uGunesYon;uniform float uSisUzak,uSisTavan;
vec3 sisRengi(float c){float g=max(c,0.),y=g*g*g;vec3 r=mix(uSisRenk,uSisGunes,pow(g,10.)*.60+y*.15);return r*mix(vec3(.97,.995,1.035),vec3(1.),smoothstep(-.4,.5,c));}
vec3 sisle(vec3 renk,vec3 yer){
  vec3 v=yer-cameraPosition;float d=length(v);v/=max(d,.001);
  float k=d/uSisUzak;
  if(uSisTavan>0.){float a=max(cameraPosition.y,0.)/uSisTavan,b=max(yer.y,0.)/uSisTavan,e=b-a;k*=abs(e)<.001?exp(-a):(exp(-a)-exp(-b))/e;}
  vec3 f=1.-exp(-k*sqrt(k+.02)*1.6*vec3(.90,1.,1.14));
  return mix(renk,sisRengi(dot(v,uGunesYon)),clamp(f,0.,.985));
}`;

/** Bulut gölgesi: yerde ağır ağır gezen geniş, yumuşak lekeler. Ortalaması 1'dir; uBulutG.y 0 ise kapalı. */
export const BULUT_GOLGE = /* glsl */ `
uniform vec4 uBulutG;
float bulutD(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float bulutGolge(vec3 yer,float zaman){if(uBulutG.y<=0.)return 1.;
  vec2 p=(yer.xz+uGunesYon.xz/max(uGunesYon.y,.2)*-yer.y-uBulutG.zw*zaman)*uBulutG.x;
  float n=bulutD(p)*.62+bulutD(p*2.3+7.)*.26+bulutD(p*5.1+3.)*.12;return 1.+uBulutG.y*(.30-smoothstep(.46,.66,n));}`;

/**
 * Bir kez çizilen güneş gölgesi. Birikimli çizimde gölgenin kenarı, gölgeyi atan şey uzaklaştıkça yayılır (Güneş bir nokta değil,
 * yarım derecelik dairedir): engelin en az ne kadar uzakta olduğu, derinliği geri çekilmiş üç karşılaştırmayla kestirilir.
 */
const GOLGE = /* glsl */ `
uniform highp sampler2DShadow uGolge;uniform float uGolgeVar,uGolgeBoy,uGolgeTohum;uniform vec2 uGolgeOlc;uniform mat4 uGolgeM;
float sabitGolge(vec3 yer,vec3 n){
  if(uGolgeVar<.5)return 1.;
  vec4 q=uGolgeM*vec4(yer+n*.05,1.);vec3 p=q.xyz;
  if(p.x<=.002||p.y<=.002||p.x>=.998||p.y>=.998||p.z>=1.)return 1.;
  if(uGolgeTohum>-.5){
    float n0=fract(52.9829189*fract(dot(gl_FragCoord.xy+uGolgeTohum*5.588238,vec2(.06711056,.00583715))))*6.2831853,k=uGolgeOlc.y,c0=cos(n0),s0=sin(n0);
    vec2 y=vec2(c0,s0)*uGolgeOlc.x;float u=.25+1.75*(1.-textureLod(uGolge,p+vec3(y*.05,-1.*k),0.))+5.*(1.-textureLod(uGolge,p+vec3(-y*.12,-4.*k),0.))+12.*(1.-textureLod(uGolge,p+vec3(y.yx*.2,-12.*k),0.));
    float r=max(uGolgeBoy*1.2,u*.0082*uGolgeOlc.x),t=0.;
    for(int i=0;i<8;i++){float a=float(i)*2.39996+n0,q=sqrt((float(i)+.5)/8.)*r;t+=textureLod(uGolge,p+vec3(cos(a)*q,sin(a)*q,-r/uGolgeOlc.x*k*.35),0.);}
    vec2 b=min(p.xy,1.-p.xy);return mix(1.,t/8.,smoothstep(.002,.03,min(b.x,b.y)));
  }
  float e=uGolgeBoy*1.1,s=textureLod(uGolge,p,0.)*2.;
  s+=textureLod(uGolge,p+vec3(e,e*.4,0.),0.)+textureLod(uGolge,p+vec3(-e*.4,e,0.),0.)+textureLod(uGolge,p+vec3(-e,-e*.4,0.),0.)+textureLod(uGolge,p+vec3(e*.4,-e,0.),0.);
  vec2 k=min(p.xy,1.-p.xy);
  return mix(1.,s/6.,smoothstep(.002,.03,min(k.x,k.y)));
}`;

/**
 * Uzak ağaç (eşiği .2'nin altındaki doku, modeller/uzak-agac): modelde iki çapraz kart, önlü arkalı dört yüz ve yatay bir gölge
 * dairesi vardır. Burada her ağaç yerinden seçilen tek yüzünü gösterir ve onu düşey eksende bakana döndürür: iki yüz hiç
 * kesişmez, dikiş oluşmaz; seçim bakış yönüne bağlı olmadığından kamera dönerken görüntü değişmez. Güneş gölgesi çizilirken
 * (dik izdüşüm) yüz güneşe döner, daire de o zaman çizilir.
 */
const KART = /* glsl */ `
vec3 kartYon=vec3(0.,1.,1.);
vec3 kartYuz(out vec3 n){
  n=normal;
  if(normal.y>.97)return isOrthographic?position:vec3(0.);
  mat3 M=mat3(1.);vec3 k=vec3(0.);
  #ifdef USE_INSTANCING
   M=mat3(instanceMatrix);k=instanceMatrix[3].xyz;
  #endif
  bool a=uv.x<.49;float on=a?sign(normal.z):-sign(normal.x),yuz=(a?0.:2.)+(on>0.?0.:1.);
  if(yuz!=floor(fract(sin(dot(k.xz,vec2(12.9898,78.233)))*43758.5453)*4.))return vec3(0.);
  vec3 b=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):cameraPosition-(modelMatrix*vec4(k,1.)).xyz;
  vec2 f=normalize((b*mat3(modelMatrix)*M).xz+vec2(0.,1e-5));vec3 e=vec3(f.y,0.,-f.x);
  kartYon=vec3(f,on);
  float x=on*(a?position.x:position.z),nx=on*(a?normal.x:normal.z),nf=abs(a?normal.z:normal.x);
  n=e*nx+vec3(0.,normal.y,0.)+vec3(f.x,0.,f.y)*nf;
  return e*x+vec3(0.,position.y,0.);
}`;
const uzakAgac = (m: T.Material) => m.alphaTest > 0 && m.alphaTest < 0.2;

const degis = (s: string, a: string, b: string) => {
  if (!s.includes(a)) throw new Error(`gölgelendiricide yok: ${a.slice(0, 60)}`);
  return s.replace(a, b);
};
/** canli: kendi kımıldayan (insan, hayvan); saydamlık kanalına işaret yazar, sinema.ts birikimde yeni kareye daha çok pay verir */
export type EkGolge = { canli?: boolean; tepe?: (v: string) => string; parca?: (f: string) => string; birim?: Record<string, { value: unknown }>; ad?: string; yuzey?: YuzeyEki; /** Malzeme ıslaklığı kendi işler (yer, yıpranan yüzey): yağmurun genel koyultması eklenmez */ islak?: boolean };
/** Yıpranma eki (yuzey.ts): `yer` desenin yapıştığı konum (GLSL), `parca` malzeme adımlarına eklenen kod. */
export type YuzeyEki = { anahtar: string; birim: Record<string, { value: unknown }>; yer: string; parca: (f: string) => string };

/**
 * Standart malzemeyi sahnenin ışığına bağlar. Işık haritası olan yüzey onu, olmayan (insan, eşya, ağaç) ortam ızgarasını okur.
 * `ek` ile köşe hareketi (rüzgâr, iskelet) eklenir. Aynı `ad`lı ekler gölgelendiricisini bütün sahnelerle paylaşır.
 */
export function bagla(m: T.MeshStandardMaterial, u: IsikBirimleri, ek: EkGolge = {}) {
  const uzak = uzakAgac(m);
  const Y = ek.yuzey;
  const anahtar = `sahne3|${ek.ad ?? ''}${uzak ? '|kart' : ''}${Y?.anahtar ?? ''}`;
  m.customProgramCacheKey = () => anahtar;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, ek.birim, Y?.birim);
    let v = s.vertexShader;
    // centroid: siluet pikselinde yer, üçgenin dışına (su altına) taşmasın; yoksa kıyı çizgisi kararır
    v = degis(v, '#include <common>', `#include <common>\ncentroid varying vec3 vDunya;varying vec3 vDunyaN;${Y ? 'varying vec3 vYuz;' : ''}`);
    v = degis(
      v,
      '#include <project_vertex>',
      `#include <project_vertex>
  {vec4 q=vec4(transformed,1.);vec3 dn=objectNormal;
  #ifdef USE_INSTANCING
   q=instanceMatrix*q;dn=mat3(instanceMatrix)*dn;
  #endif
  #ifdef USE_BATCHING
   q=batchingMatrix*q;dn=mat3(batchingMatrix)*dn;
  #endif
  vDunya=(modelMatrix*q).xyz;vDunyaN=normalize(mat3(modelMatrix)*dn);${Y ? `vYuz=${Y.yer};` : ''}}`,
    );
    if (ek.tepe) v = ek.tepe(v);
    if (uzak) {
      v = degis(v, '#include <beginnormal_vertex>', 'vec3 objectNormal;vec3 kartYer=kartYuz(objectNormal);');
      v = degis(v, '#include <begin_vertex>', 'vec3 transformed=kartYer;');
      v = degis(v, 'void main() {', `${KART}\nvoid main() {`);
    }
    s.vertexShader = v;
    let f = s.fragmentShader;
    f = degis(
      f,
      '#include <common>',
      `#include <common>
centroid varying vec3 vDunya;varying vec3 vDunyaN;float gSabit;
uniform float uZaman,uOrtamGuc,uYansima,uTitresim,uIslak;uniform sampler2D uOrtam;uniform vec4 uOrtamAlan;
${GOLGE}${SIS}${BULUT_GOLGE}
vec3 ortamIsik(vec3 yer,vec3 n){
  vec2 q=clamp((yer.xz-uOrtamAlan.xy)*uOrtamAlan.zw,.006,.994);
  vec3 ust=texture2D(uOrtam,vec2(q.x,q.y*.5)).rgb,alt=texture2D(uOrtam,vec2(q.x,.5+q.y*.5)).rgb;
  return mix(alt,ust,clamp(n.y*.5+.5,0.,1.))*uOrtamGuc*uTitresim;
}
${SU_ISIK}`,
    );
    // Yağmur: ıslak yüzey koyulur ve parlar, düz yerde su birikir; kapalı hava güneşi kısar
    f = degis(f, '#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
float gol=0.;${Y || ek.islak ? '' : `if(uIslak>.01){float d=vDunyaN.y,w=uIslak*mix(.35,1.,smoothstep(0.,.6,d))*smoothstep(-.5,0.,d);
  gol=smoothstep(.50,.60,bulutD(vDunya.xz*.33)*.62+bulutD(vDunya.xz*1.7+5.)*.25+bulutD(vDunya.xz*5.3)*.13)*smoothstep(.94,.985,d)*uIslak;
  diffuseColor.rgb*=mix(1.,.52,w)*mix(1.,.72,gol);roughnessFactor=mix(mix(roughnessFactor,min(roughnessFactor,.30),w*.8),.045,gol);}`}`);
    f = degis(f, '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(gol>0.)normal=normalize(mix(normal,nonPerturbedNormal,gol*.96));');
    f = degis(f, '#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n suBoya(vDunya,normalize(vDunyaN),diffuseColor.rgb,roughnessFactor);');
    f = degis(f, '#include <lights_pars_begin>', T.ShaderChunk.lights_pars_begin.replace('light.color = directionalLight.color;', 'light.color = directionalLight.color * gSabit * gSu;'));
    // Kart, kendi güneşe dönük yüzünün gölgesinde kalmasın: gölge, tacın önündeki noktadan okunur
    f = degis(f, '#include <lights_fragment_begin>', `vec3 dunyaN=inverseTransformDirection(normal,viewMatrix);\ngSabit=sabitGolge(vDunya${uzak ? '+uGunesYon*12.' : ''},normalize(vDunyaN)*(gl_FrontFacing?1.:-1.))*bulutGolge(vDunya,uZaman)*(1.-.8*uIslak);\nsuGunes(vDunya,normalize(vDunyaN));\n#include <lights_fragment_begin>`);
    f = degis(
      f,
      '#include <lights_fragment_maps>',
      `
#if defined(RE_IndirectDiffuse)
  vec3 dolayli;
  #ifdef USE_LIGHTMAP
   dolayli=texture2D(lightMap,vLightMapUv).rgb*lightMapIntensity*uTitresim;
   // Işık haritası düz yüzeyindir; kabartma, haritadaki yönü bilmediğinden yalnız hafifçe tartılır
   dolayli*=.86+.14*clamp(dot(dunyaN,normalize(vDunyaN))*1.6-.6,0.,1.);
  #else
   dolayli=ortamIsik(vDunya,dunyaN);
  #endif
  dolayli=suDolayli(vDunya,dunyaN,dolayli);
  irradiance+=dolayli;
#endif
#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
  // Yansıma, pişmiş ışığın az olduğu yerde söner: kapalı köşe göğü yansıtmaz
  radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*uYansima*clamp(dot(dolayli,vec3(.3,.5,.2))*.55,0.,1.);
#endif`,
    );
    // Delikli doku (yaprak): three'nin kendi geçişi ağacı inceltir, alfanın türevi de 2×2 piksellik basamak bırakır. Burada geçiş
    // eşikte ortalanır; genişliği ekran pikseline düşen doku adımından gelir (uzakta doku düzeyi zaten kapsamayı taşır)
    // Yarı saydamlık yalnız dış kenarda: çevresi dolu olan yer (daha kaba doku düzeyinden okunur) örtük kalır, tacın içinden gök sızmaz.
    f = degis(
      f,
      '#include <alphatest_fragment>',
      `#if defined(USE_ALPHATEST)&&defined(ALPHA_TO_COVERAGE)&&defined(USE_MAP)
  {vec2 q=vMapUv*vec2(textureSize(map,0));float e2=alphaTest*2.,gx=length(dFdx(q)),gy=length(dFdy(q)),w=clamp(max(gx,gy),.1,1.)*.7;
  float ic=smoothstep(.42,.7,texture2D(map,vMapUv,2.5).a/e2);
  diffuseColor.a=clamp((diffuseColor.a/e2-.5*(1.-.45*ic))/mix(w,.12,ic)+.5,0.,1.);if(diffuseColor.a<.1)discard;}
#else
  #include <alphatest_fragment>
#endif`,
    );
    f = degis(f, '#include <tonemapping_fragment>', `// Islak yüzey göğü yansıtır: yatık bakışta ve su birikintisinde güçlü
if(uIslak>.01){vec3 b=normalize(cameraPosition-vDunya);gl_FragColor.rgb=mix(gl_FragColor.rgb,uSisRenk*.9,(.02+.98*pow(1.-clamp(dot(b,normalize(vDunyaN)),0.,1.),5.))*uIslak*(.35+.65*gol)*smoothstep(.3,.95,vDunyaN.y));}
if(vDunya.y<uSuY)gl_FragColor.rgb=suPerde(gl_FragColor.rgb,vDunya,normalize(vDunyaN),ortamIsik(vec3(vDunya.x,uSuY,vDunya.z),vec3(0.,1.,0.)));
gl_FragColor.rgb=sisle(gl_FragColor.rgb,vDunya);
#include <tonemapping_fragment>`);
    if (Y) f = Y.parca(f);
    // Hareketli yüzey imi yalnız sinema katmanının ara yüzeyine yazılır; ekrana doğrudan çizerken (hafif düzey) saydamlık rengi kırpar
    if (ek.canli) f = degis(f, '#include <opaque_fragment>', '#include <opaque_fragment>\n#ifndef TONE_MAPPING\n  gl_FragColor.a=.5;\n#endif');
    s.fragmentShader = ek.parca ? ek.parca(f) : f;
  };
  return m;
}

/** AgX, orta-yüksek karşıtlık (Blender'daki görünüme yakın). */
export function tonKur() {
  const c = T.ShaderChunk as unknown as Record<string, string>;
  if (c.tonemapping_pars_fragment.includes('sahneTon')) return;
  c.tonemapping_pars_fragment = c.tonemapping_pars_fragment.replace(
    /vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,
    `vec3 CustomToneMapping( vec3 color ){ /* sahneTon */
  vec3 c=AgXToneMapping(color);
  vec3 g=pow(max(c,0.),vec3(1./2.2));
  g=mix(g,smoothstep(vec3(0.),vec3(1.),g),.30);
  g=pow(g,vec3(1.04));
  float l=dot(g,vec3(.2126,.7152,.0722));g=mix(vec3(l),g,1.16);
  return pow(clamp(g,0.,1.),vec3(2.2));
}`,
  );
}

/** Deliksiz her şeyin gölge malzemesi: sahneden sahneye durur, yeniden derlenmez. Motorla birlikte gider (malzeme çiziciyi tutar). */
const duzDerin = new WeakMap<T.WebGLRenderer, T.Material>();
/** Güneşin sabit gölgesi: sahne kurulurken bir kez. Yapraklar delikli çizilir. Her malzeme ayrı karede işlenir. */
export function* golgeCiz(r: T.WebGLRenderer, sahne: T.Object3D, u: IsikBirimleri, o: { yon: T.Vector3; merkez: T.Vector3; yari: number; boy: number }, sahip: (rt: T.WebGLRenderTarget) => void): Generator<void, void> {
  const { yon, merkez, yari, boy } = o;
  const kam = new T.OrthographicCamera(-yari, yari, yari, -yari, 1, yari * 6);
  kam.position.copy(merkez).addScaledVector(yon, yari * 3);
  kam.up.set(0, Math.abs(yon.y) > 0.98 ? 0 : 1, Math.abs(yon.y) > 0.98 ? 1 : 0);
  kam.lookAt(merkez);
  kam.updateMatrixWorld();
  const d = new T.DepthTexture(boy, boy, T.UnsignedIntType);
  d.compareFunction = T.LessEqualCompare;
  d.minFilter = d.magFilter = T.LinearFilter;
  const rt = new T.WebGLRenderTarget(boy, boy, { depthTexture: d, depthBuffer: true });
  sahip(rt); // yarıda kalırsa sahne bırakır
  const mats = new Map<string, T.Material>();
  const derin = (m: T.Material): T.Material => {
    const s = m as T.MeshStandardMaterial;
    const k = s.alphaTest > 0 && s.map ? s.map.uuid : 'duz';
    let q = k === 'duz' ? duzDerin.get(r) : mats.get(k);
    if (!q) {
      q = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide, map: s.alphaTest > 0 ? s.map : null, alphaTest: s.alphaTest > 0 ? (uzakAgac(s) ? 0.17 : 0.35) : 0, polygonOffset: true, polygonOffsetFactor: 1.2, polygonOffsetUnits: 2 });
      if (uzakAgac(s))
        q.onBeforeCompile = (g) => {
          g.vertexShader = degis(degis(g.vertexShader, '#include <begin_vertex>', 'vec3 kartN;vec3 transformed=kartYuz(kartN);'), 'void main() {', `${KART}\nvoid main() {`);
        };
      if (k === 'duz') duzDerin.set(r, q);
      else mats.set(k, q);
    }
    return q;
  };
  const atan = new Map<T.Material, T.Mesh[]>();
  const gizli: T.Object3D[] = [];
  sahne.traverse((x) => {
    const m = x as T.Mesh;
    if (!m.isMesh && !(x as T.Points).isPoints) return;
    if (!m.isMesh || !m.userData.golgeAtar || !m.visible) {
      if (x.visible) gizli.push(x);
      return;
    }
    const q = derin(Array.isArray(m.material) ? m.material[0]! : m.material);
    atan.set(q, [...(atan.get(q) ?? []), m]);
  });
  // Yalnız sıradaki malzemenin ağları bu katmanda görünür; sahne her adımın sonunda eski hâline döner
  const KATMAN = 30;
  kam.layers.set(KATMAN);
  let ilk = true;
  // Kalabalık malzeme parçalara bölünür: tek çizimde bütün ağlar kareyi 200 ms tutuyordu
  const PAY = 40;
  const sira = [...atan].flatMap(([q, L]) => Array.from({ length: Math.ceil(L.length / PAY) }, (_, i) => [q, L.slice(i * PAY, (i + 1) * PAY)] as const));
  try {
    yield;
    for (const [q, L] of sira) {
      const once = L.map((m) => m.material);
      const h = r.getRenderTarget();
      const oto = r.shadowMap.autoUpdate;
      const sil = r.autoClear;
      L.forEach((m) => {
        m.material = Array.isArray(m.material) ? m.material.map(() => q) : q;
        m.layers.enable(KATMAN);
      });
      gizli.forEach((x) => (x.visible = false));
      r.shadowMap.autoUpdate = false;
      r.autoClear = false;
      r.setRenderTarget(rt);
      if (ilk) r.clear();
      ilk = false;
      r.render(sahne as T.Scene, kam);
      r.setRenderTarget(h);
      r.autoClear = sil;
      r.shadowMap.autoUpdate = oto;
      gizli.forEach((x) => (x.visible = true));
      L.forEach((m, i) => {
        m.material = once[i]!;
        m.layers.disable(KATMAN);
      });
      yield;
    }
  } finally {
    mats.forEach((m) => m.dispose());
  }
  u.uGolge.value = d;
  u.uGolgeBoy.value = 1 / boy;
  u.uGolgeOlc.value.set(0.5 / yari, 1 / (yari * 6 - 1));
  u.uGolgeVar.value = 1;
  u.uGolgeM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(kam.projectionMatrix).multiply(kam.matrixWorldInverse);
}

/** Gök kubbesi: Poly Haven görüntüsü (CC0), güneşi sahnenin yönüne döndürülmüş. */
export function gokKubbe(tex: T.Texture, o: { ust: number; don: number; siddet: number; gunes: number; gunesRenk: T.Color; /** Bulut sürüklensin mi (yıldızlı gökte ve iç mekânda durur) */ akar: boolean }, u: IsikBirimleri) {
  const m = new T.ShaderMaterial({
    defines: o.akar ? { AKAR: '' } : {},
    depthWrite: false,
    depthTest: false,
    side: T.BackSide,
    uniforms: { ...u, gok: { value: tex }, ust: { value: o.ust * o.siddet }, don: { value: o.don / 360 }, gunes: { value: o.gunes }, gunesRenk: { value: o.gunesRenk } },
    vertexShader: `varying vec3 vYon;void main(){vYon=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `#include <common>
varying vec3 vYon;uniform sampler2D gok;uniform float ust,don,gunes,uZaman;uniform vec3 gunesRenk;${SIS}
/** Bulutlar katman düzleminde ağır ağır sürüklenir; güneşin çevresi ve ufuk durur. f: −.5 … .5 */
vec3 foto(vec3 y,float s,float f){vec3 q=normalize(vec3(y.x-.20*f*s*y.y,y.y,y.z-.07*f*s*y.y));return textureLod(gok,vec2(fract(atan(q.x,-q.z)/6.2831853-don),acos(clamp(q.y,-1.,1.))/3.14159265),0.).rgb;}
void main(){
  vec3 y=normalize(vYon),yy=normalize(vec3(y.x,max(y.y,.004),y.z));
  float sd=1.-smoothstep(.45,.9,dot(y,uGunesYon)),f=fract(uZaman/110.),e=abs(f*2.-1.);
  #ifdef AKAR
  vec3 r=mix(foto(yy,sd,f-.5),foto(yy,sd,fract(f+.5)-.5),e)*ust;
  #else
  vec3 r=foto(yy,0.,0.)*ust;
  #endif
  float g=max(dot(y,uGunesYon),0.);
  if(gunes>0.)r+=gunesRenk*gunes*(smoothstep(.99988,.99996,g)*22.+pow(g,900.)*1.6+pow(g,60.)*.10);
  float h=1.-smoothstep(-.01,.12,y.y);
  r=mix(r,sisRengi(dot(y,uGunesYon)),h*(uSisUzak<1e6?.82:0.));
  gl_FragColor=vec4(r,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const k = new T.Mesh(new T.SphereGeometry(10, 48, 24), m);
  k.frustumCulled = false;
  k.renderOrder = -1000;
  return k;
}

/** Yansıma ortamı: gökten küçük bir küre haritası (yalnız parlak yüzeylerde görülür). */
export function yansimaOrtami(r: T.WebGLRenderer, tex: T.Texture, o: { ust: number; don: number; siddet: number }) {
  let q = ortamci.get(r);
  if (!q) ortamci.set(r, (q = ortamKur(r)));
  const b = q.m.uniforms;
  b.gok!.value = tex;
  b.ust!.value = o.ust * o.siddet;
  b.don!.value = o.don / 360;
  const rt = q.p.fromScene(q.s, 0, 0.1, 20);
  b.gok!.value = null;
  return rt;
}
/** Yansıma üretecinin gölgelendiricileri bir kez derlenir, her sahnede yeniden değil. */
const ortamci = new WeakMap<T.WebGLRenderer, ReturnType<typeof ortamKur>>();
function ortamKur(r: T.WebGLRenderer) {
  const s = new T.Scene();
  const m = new T.ShaderMaterial({
    side: T.BackSide,
    depthTest: false,
    depthWrite: false,
    uniforms: { gok: { value: null as T.Texture | null }, ust: { value: 1 }, don: { value: 0 } },
    vertexShader: `varying vec3 vYon;void main(){vYon=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 vYon;uniform sampler2D gok;uniform float ust,don;void main(){vec3 y=normalize(vYon);float c=atan(y.x,-y.z)/6.2831853,v=acos(clamp(y.y,-1.,1.))/3.14159265;vec3 r=textureLod(gok,vec2(fract(c-don),min(v,.5)),2.).rgb*ust;if(v>.5)r*=.38;gl_FragColor=vec4(r,1.);}`,
  });
  const k = new T.Mesh(new T.SphereGeometry(5, 32, 16), m);
  s.add(k);
  return { s, m, p: new T.PMREMGenerator(r) };
}
