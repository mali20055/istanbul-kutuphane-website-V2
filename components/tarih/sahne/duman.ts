// Hacimli duman ve toz: her kaynak, yerçekimi ve rüzgârla kıvrılan, yükseldikçe genişleyen bir sütundur. Yoğunluk döşenen üç boyutlu
// gürültüden (Perlin-Worley) gelir ve sütunla birlikte taşınır; güneşin duman içindeki yolu örneklenir, kaynağın ateşi dibi ısıtır.
// Hacimler yarım boyda ayrı bir yüzeye, derinlik görüntüsüne gömülerek çizilir ve DumanPerde ile saydamların arasında yerini alır
// (sinema.ts). Derinlik görüntüsü yoksa sütun tek levhadır, donanımın derinlik sınamasını kullanır. Her şey uZaman'ın işlevidir.
import * as T from 'three';
import type { V3 } from './tipler';
import { SIS, type IsikBirimleri } from './isik';
import { EKRAN } from './sinema';
import { derle, EKRAN_ISI } from './yukle';
import type { Seviye } from '@/components/tarih3d/kalite';

/** Hacimler bu katmandadır: yarım boydaki geçiş yalnız onları çizer. */
export const HACIM_KATMAN = 29;
/** Yarım boydaki hacim görüntüsü; bütün sahnelerin perdesi aynı birimleri paylaşır (hacimVar 0: perde çizilmez). */
/** hacimUz: aynı görüntünün ikinci yüzü; r = örtme × ışın boyunca uzaklık (m), a = örtme. Sinema havası dumanın arkasında kalan pusu onunla ayırır. */
export const HACIM = { hacimD: { value: null as T.Texture | null }, hacimUz: { value: null as T.Texture | null }, hacimVar: { value: 0 }, hacimPx: { value: new T.Vector2(1, 1) } };
export const SON = '\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n';

// ---------------------------------------------------------------- gürültü
const GUR_BOY = 64;
const gurultuler = new WeakMap<T.WebGLRenderer, T.WebGL3DRenderTarget>();
const TAM = /* glsl */ `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const GUR = /* glsl */ `varying vec2 v;uniform float uz;
vec3 h3(vec3 p){uvec3 q=uvec3(ivec3(p))*uvec3(1597334673U,3812015801U,2798796415U);q=(q.x^q.y^q.z)*uvec3(1597334673U,3812015801U,2798796415U);return vec3(q)*(1./4294967295.);}
float wo(vec3 u,float P,float s){vec3 i=floor(u*P),f=fract(u*P);float m=1.;
 for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 o=vec3(x,y,z),r=o-f+h3(mod(i+o,P)+s);m=min(m,dot(r,r));}return 1.-sqrt(m);}
float pe(vec3 u,float P,float s){vec3 i=floor(u*P),f=fract(u*P),w=f*f*f*(f*(f*6.-15.)+10.);
 #define G(o) dot(h3(mod(i+o,P)+s)*2.-1.,f-o)
 return mix(mix(mix(G(vec3(0.,0.,0.)),G(vec3(1.,0.,0.)),w.x),mix(G(vec3(0.,1.,0.)),G(vec3(1.,1.,0.)),w.x),w.y),mix(mix(G(vec3(0.,0.,1.)),G(vec3(1.,0.,1.)),w.x),mix(G(vec3(0.,1.,1.)),G(vec3(1.,1.,1.)),w.x),w.y),w.z);}
float pf(vec3 u,float P,float s){return pe(u,P,s)*.55+pe(u,P*2.,s+17.)*.28+pe(u,P*4.,s+31.)*.17;}
void main(){vec3 u=vec3(v,uz);
 float p=clamp(pf(u,4.,0.)*1.15+.5,0.,1.),w=wo(u,4.,3.)*.6+wo(u,8.,11.)*.28+wo(u,16.,23.)*.12;
 float r=clamp(w+(1.-w)*(p-.15)*.75,0.,1.);
 float g=wo(u,6.,41.)*.55+wo(u,12.,53.)*.3+wo(u,24.,67.)*.15;
 // Girdap: iki gizilin dönüsü; yoğunluğu biriktirmeden karıştırır
 const float e=1./64.;
 float a1=pf(u+vec3(0.,e,0.),3.,71.)-pf(u-vec3(0.,e,0.),3.,71.),b1=pf(u+vec3(0.,0.,e),3.,83.)-pf(u-vec3(0.,0.,e),3.,83.);
 float a2=pf(u+vec3(0.,0.,e),3.,97.)-pf(u-vec3(0.,0.,e),3.,97.),b2=pf(u+vec3(e,0.,0.),3.,71.)-pf(u-vec3(e,0.,0.),3.,71.);
 gl_FragColor=vec4(r,g,clamp((a1-b1)*3.2+.5,0.,1.),clamp((a2-b2)*3.2+.5,0.,1.));}`;
/** Duman, bulut ve alevin ortak gürültüsü: R kabarcık (Perlin-Worley), G ince aşındırma, B-A girdap. Ekran kartında dilim dilim çizilir. */
export function* hacimGurultuUret(r: T.WebGLRenderer): Generator<unknown, void> {
  if (gurultuler.has(r)) return;
  const N = GUR_BOY;
  const rt = new T.WebGL3DRenderTarget(N, N, N, { depthBuffer: false, generateMipmaps: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
  rt.texture.wrapR = T.RepeatWrapping;
  const m = new T.ShaderMaterial({ vertexShader: TAM, fragmentShader: GUR, uniforms: { uz: { value: 0 } }, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending });
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), m);
  q.frustumCulled = false;
  const s = new T.Scene();
  s.add(q);
  const k = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  try {
    yield* derle(r, rt, s, k);
    for (let z = 0; z < N; z++) {
      if (gurultuler.has(r)) return;
      m.uniforms.uz!.value = (z + 0.5) / N;
      rt.texture.generateMipmaps = z === N - 1;
      ciz(r, rt, z, s, k);
      if (z % 8 === 7) yield EKRAN_ISI;
    }
    gurultuler.set(r, rt);
  } finally {
    q.geometry.dispose();
    m.dispose();
    if (gurultuler.get(r) !== rt) rt.dispose();
  }
}
function ciz(r: T.WebGLRenderer, rt: T.WebGLRenderTarget, kat: number, s: T.Scene, k: T.Camera) {
  const h = r.getRenderTarget();
  const g = r.shadowMap.autoUpdate;
  r.shadowMap.autoUpdate = false;
  r.setRenderTarget(rt, kat);
  r.render(s, k);
  r.setRenderTarget(h);
  r.shadowMap.autoUpdate = g;
}
export function hacimGurultu(r: T.WebGLRenderer): T.Texture {
  if (!gurultuler.has(r)) for (const _ of hacimGurultuUret(r)) void _;
  return gurultuler.get(r)!.texture;
}

// ---------------------------------------------------------------- ortak gölgelendirici
/** Ekran gürültüsü: adımların başlangıcını kaydırır, bantları dağıtır. Alt kare tohumu varsa kareler arası birikim onu siler; aynı anın karesi hep aynıdır. */
export const IGN = /* glsl */ `uniform float uGolgeTohum;
float ign(vec2 p,float t){p+=(uGolgeTohum>-.5?uGolgeTohum:floor(mod(t*60.,64.)))*5.588238;return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
/** Derinlik görüntüsünden bakış derinliği (m): u ekran yeri (0..1). Görüntü yokken sonsuz. */
export const EKRAN_Z = /* glsl */ `
uniform highp sampler2D ekranD;uniform float ekranVar;uniform vec2 ekranPx,ekranYF;
float ekranZ(vec2 u){if(ekranVar<.5)return 1e9;float d=textureLod(ekranD,u,0.).r;return d>=1.?1e9:ekranYF.x*ekranYF.y/(ekranYF.y-(ekranYF.y-ekranYF.x)*d);}`;
const HG = /* glsl */ `
float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(k*sqrt(k));}`;

export interface HacimOrtam {
  r: T.WebGLRenderer;
  u: IsikBirimleri;
  gunes: { renk: T.Color; guc: number };
  ortam: T.Color;
  /** İç mekân: dumanı gök değil, pişmiş ortam ızgarası aydınlatır */
  ic: boolean;
  seviye: Seviye;
}
export interface SutunAyar {
  yerler: V3[];
  /** Kart sayısından gelen doluluk (eski düzenle aynı anlam) */
  n: number;
  /** Başta ve sonda yarıçap (m) */
  boyut: [number, number];
  omur: number;
  hiz: number;
  ruzgar: V3;
  renk: T.Color;
  yogun: number;
  koz: number;
  tohum: number[];
}
/** Işın boyunca en çok adım; güneşe doğru örnek */
const KALITE: Record<Seviye, [number, number]> = { hafif: [8, 1], dengeli: [15, 2], yuksek: [24, 3] };

/**
 * Işın yürütülen hacmin ekrandaki levhası: sarBas(uçlar) → sar(küre) … → sarSon(). Levha, küreleri saran ve hacmin ekrandaki yönüne yatık
 * dikdörtgendir; boş piksel yürütülmez. vDir: pikselden geçen ışın (bakış derinliği 1 m). sR: en iri kürenin ekran yarıçapı.
 */
export const SARMA = /* glsl */ `
uniform float ekranVar;uniform vec2 hacimPx;varying vec3 vDir;
vec2 sX,sY,sA,sB;float sK,sU,sR;bool sOn;
vec2 sarYer(vec3 p){vec3 c=(viewMatrix*vec4(p,1.)).xyz;return c.xy*projectionMatrix[1][1]/max(-c.z,.1);}
void sarBas(vec3 a,vec3 b){vec2 x=sarYer(b)-sarYer(a);sX=length(x)>1e-3?normalize(x):vec2(0.,1.);sY=vec2(-sX.y,sX.x);sA=vec2(1e9);sB=-sA;sK=1e9;sU=0.;sR=0.;sOn=false;}
void sar(vec3 p,float R){vec3 c=(viewMatrix*vec4(p,1.)).xyz;float z=-c.z;sK=min(sK,z-R);sU=max(sU,z+R);if(z<R*1.25+.1)sOn=true;z=max(z,.1);
  vec2 q=c.xy*projectionMatrix[1][1]/z;float r=R*projectionMatrix[1][1]/z*(1.+.5*R*R/(z*z));q=vec2(dot(q,sX),dot(q,sY));sA=min(sA,q-r);sB=max(sB,q+r);sR=max(sR,r);}
vec4 sarSon(){if(sU<=.1)return vec4(2.,2.,2.,1.);
  float P0=projectionMatrix[0][0],P1=projectionMatrix[1][1];vec2 k=vec2(projectionMatrix[2][0],projectionMatrix[2][1]),m=mix(sA,sB,position.xy*.5+.5),n=sOn?position.xy:(sX*m.x+sY*m.y)*vec2(P0/P1,1.)-k;
  vDir=vec3((n+k)/vec2(P0,P1),-1.)*mat3(viewMatrix);
  // Derinlik görüntüsü yokken levha hacmin ortasındadır
  float zd=max(mix(sK,sU,.5),sK>.3?.3:.15);return vec4(n,ekranVar>.5?0.:-projectionMatrix[2][2]+projectionMatrix[3][2]/zd,1.);}`;

/** Hacim gölgelendiricisinin ikinci çıktısı (bkz. HACIM.hacimUz); tek yüzlü hedefte yok sayılır. */
export const HACIM_UZ = 'layout(location=1) out highp vec4 hacimUz;';

const SUTUN_TEPE = /* glsl */ `
uniform vec4 kY[KAYNAK],kH[KAYNAK];uniform vec4 uB;uniform vec3 uRz;
flat varying vec4 vK,vH;flat varying float egr,vAdim;${SARMA}
// 1: yükselen sütun. 0: yükselmeden yayılan bulut (toz, savaş pusu); sütun kesitleri onda huni gibi görünür, kapsül olarak çizilir
float sutunMu(){vec3 v=vH.xyz*uB.w,E=vec3(0.,uB.z*.68+1e-3,0.)+uRz-v,n=normalize(E),a=vec3(0.,uB.z*.97,0.)+uRz*.08-v,b=vec3(0.,uB.z*.36,0.)+uRz*2.-v;
  float ha=max(dot(a,n),.35*length(a)),hb=max(dot(b,n),.35*length(b));return min(smoothstep(.2,.55,min(ha,hb)/max(ha,hb)),smoothstep(.9,1.8,length(E)/uB.y));}
vec3 yol(float t){return vK.xyz+vec3(0.,uB.z*(t-.32*t*t),0.)+uRz*t*t-vH.xyz*uB.w*t;}
void main(){
  vK=kY[gl_InstanceID];vH=kH[gl_InstanceID];egr=sutunMu();gl_Position=vec4(2.,2.,2.,1.);if(vH.w<.004)return;
  sarBas(yol(0.),yol(1.));for(int j=0;j<7;j++){float t=float(j)/6.;sar(yol(t),mix(uB.x,uB.y,max(pow(t,.7),.62*(1.-egr)))*1.28);}
  gl_Position=sarSon();
  // Uzaktaki küçük sütun az adımla yetinir
  vAdim=clamp(5.+sR*.5/hacimPx.y*.22,5.,float(ADIM));
}`;

const SUTUN_PARCA = /* glsl */ `
precision highp sampler3D;${HACIM_UZ}
flat varying vec4 vK,vH;flat varying float egr,vAdim;varying vec3 vDir;
uniform sampler3D hG;uniform vec4 uB;uniform vec3 uRz,renk,isk,ort;uniform vec2 hacimPx;uniform float uZaman,doluluk,koz,uGolgeVar,uOrtamGuc,uTitresim,uIc,oneS;
uniform highp sampler2DShadow uGolge;uniform mat4 uGolgeM;uniform sampler2D uOrtam;uniform vec4 uOrtamAlan;
${SIS}${IGN}${EKRAN_Z}${HG}
vec3 yonK,akis;vec2 iz;float kay,boyK,yum; // yum: adım / yarıçap; iri adımda kenar yumuşar, ışına yatık yüzeyde tarak izi kalmaz
// boyK, yonK: dipten tepeye kiriş. Yayılan bulutta (egr 0) eksen kirişin kendisi, yarıçap sabittir
vec3 eksen(float t){return mix(yonK*boyK*t,vec3(0.,uB.z*(t-.32*t*t),0.)+uRz*t*t-vH.xyz*uB.w*t,egr);}
vec3 egim(float t){return mix(yonK*boyK,vec3(0.,uB.z*(1.-.64*t),0.)+2.*uRz*t-vH.xyz*uB.w,egr);}
float yari(float t){return mix(uB.x,uB.y,mix(.62,pow(t,.7),egr));}
// Gürültü duman parçasıyla taşınır. Sütun dipte dar ve hızlı, tepede geniş ve ağır olduğundan tek hız onu dipte uzatır, tepede tarak
// gibi sıkıştırır: eksen boyunca sıklık yaşla değişir (akis: sıklığın ikinci derece katsayıları, kay: zamanla akış)
float evre(float t){return t*(akis.x+t*(akis.y*.5+t*akis.z*.3333))-kay;}
/** Noktanın sütun boyunca yaşı (0 doğuş, 1 dağılma). Kesitler birbirine koşuttur (kirişe dik); eksene dik kesitler kıvrımın içinde
 * bir noktada toplanır ve gürültüyü tarak gibi sıkıştırır. iz: eksenin kirişe izdüşümü A·t + B·t² */
float yasBul(vec3 p){float s=max(dot(p,yonK),0.);return clamp(2.*s/max(iz.x+sqrt(max(iz.x*iz.x+4.*iz.y*s,0.)),1e-4),0.,1.);}
float hizi(float t){vec3 g=egim(t);return max(dot(g,yonK),.35*length(g));}
/** Kaba yoğunluk: zarf ve büyük kabarcıklar. c: taşınan gürültü yeri; gd: aynı okumadan gelen girdap. */
float kaba(vec3 p,float t,float seviye,out vec3 c,out float q,out vec2 gd){
  float R=yari(t),w=uZaman/uB.w-t;gd=vec2(0.);
  vec2 s=vec2(sin(w*9.1+vK.w*6.28)+.6*sin(w*17.3+vK.w*31.),cos(w*7.7+vK.w*11.)+.6*cos(w*15.1+vK.w*23.))*.17*smoothstep(0.,.35,t);
  vec3 l=(p-eksen(t))/R;l.xz-=s;
  // Yere çöken bulut: altta dolu, üstte seyrek
  if(egr<.5)l.y*=l.y>0.?1.35:.8;
  q=length(l);c=l*mix(.66,.44,egr)+yonK*evre(t)+vK.w*vec3(3.7,9.1,5.3);
  if(q>1.25)return 0.;
  vec4 g=textureLod(hG,c,seviye);gd=g.ba-.5;float z=1.-smoothstep(.15,1.12,q);
  if(egr<1.)z=min(z+(1.-egr)*.22*smoothstep(.5,-.5,l.y)*smoothstep(0.,.3,z),1.);
  return clamp((g.r-1.02+z*1.02)/max(z*1.02,.08+1.8*yum),0.,1.)*smoothstep(0.,.18+yum,z);
}
/** Birim yoldaki yoğunluk. Buhar dumandan çabuk dağılır: damlacıklar buharlaşır. */
float ozet(float t){return doluluk*mix(.62/(boyK+1.33*yari(t)),pow(max(1.-t,0.),1.35+1.5*oneS)*(1.+.5*oneS)*smoothstep(1.,.8,t)*smoothstep(0.,.10,t)/max(hizi(t),.15),egr);}
void main(){
  float za=.08,zb=ekranZ(gl_FragCoord.xy*hacimPx),zs=zb;
  {vec3 E=vec3(0.,uB.z*.68+1e-3,0.)+uRz-vH.xyz*uB.w;boyK=length(E);yonK=E/boyK;}iz=vec2(dot(egim(0.),yonK),dot(eksen(1.)-egim(0.),yonK));
  {float o=.44*clamp(hizi(.3)/yari(.3),.5,14.);vec3 q=sqrt(o*.44*vec3(hizi(.04)/yari(.04),hizi(.5)/yari(.5),hizi(1.)/yari(1.)));akis=vec3(q.x,4.*q.y-3.*q.x-q.z,2.*(q.x+q.z)-4.*q.y);kay=uZaman/uB.w*o;}
  // Işının sütuna girip çıktığı aralık: adımlar boşa gitmez
  float boy=length(vDir);vec3 Y=vDir/boy;{vec3 o=cameraPosition-vK.xyz,c0=eksen(0.);float a=1e9,b=-1e9;
    for(int i=0;i<7;i++){vec3 c1=eksen(float(i+1)/7.),m=o-(c0+c1)*.5;float R=yari((float(i)+.7)/7.)*1.3,l=length(c1-c0)*.5,h=dot(m,Y),k=h*h-dot(m,m)+(R*R+l*l*.8);if(k>0.){k=sqrt(k);a=min(a,-h-k);b=max(b,-h+k);}c0=c1;}
    za=max(za,a/boy);zb=min(zb,b/boy);if(zb<=za)discard;}
  // Adım sayısı, geçilen yolun sütunun kalınlığına oranından gelir
  float Ro=yari(yasBul(cameraPosition+vDir*(za+zb)*.5-vK.xyz)),N=clamp(ceil((zb-za)*boy/Ro*8.),4.,vAdim);
  float dz=(zb-za)/N,ds=dz*boy,T=1.,top=0.,yol=0.;vec3 S=vec3(0.);
  float j=.5+(ign(gl_FragCoord.xy,uZaman)-.5)*.8,cs=dot(Y,uGunesYon);
  // Öne saçılma (güneşe bakarken kenarlar parlar) ve geniş lob; çoklu saçılma için üç sönüm basamağı. Ak buhar daha çok öne saçar
  vec3 faz=vec3(mix(hg(cs,.55)*.55+hg(cs,-.15)*.45,hg(cs,.7)*.5+hg(cs,.1)*.6,oneS),hg(cs,.28)*.6+.4,1.);
  for(int i=0;i<ADIM;i++){
    if(float(i)>=N)break;
    float z=za+dz*(float(i)+j);vec3 pd=cameraPosition+vDir*z,p=pd-vK.xyz;
    float t=yasBul(p),q,R=yari(t);yum=min(ds/R,.5)+.22*(1.-egr);vec3 c;vec2 gd;float d=kaba(p,t,log2(max(ds*14./R,1.)),c,q,gd);
    if(d<=.002)continue;
    // İnce yapı: girdapla bükülen küçük kabarcıklar kenarı oyar; eski duman yumuşar. Bakış boyunca seyrek okunur ve adımdan
    // küçük ayrıntı alınmaz (doku düzeyi adım boyundan), yoksa kenarda ekran gürültüsü seçilir
    float kt=log2(max(ds*17./R,1.));c-=Y*dot(p-eksen(t),Y)/R*.3;vec3 ci=c*2.4+vec3(gd,gd.x-gd.y)*.5+vec3(0.,uZaman*.012,0.);float in1=textureLod(hG,ci,kt).g;
    #if ISIK>2
    in1=in1*.62+textureLod(hG,ci*2.9+.21,kt+1.).g*.38;
    #endif
    float asin=mix(.68,.36,t);d=smoothstep(0.,mix(.58,1.,t)+2.*yum,(d-in1*asin*(1.-d*.45))/(1.-asin*.72));
    float sg=ozet(t)*vH.w;
    // Tek adımda örtecek kadar koyu dumanda kenar adımlara yayılır; yoksa örnekleme düzlemleri çizgi çizgi görünür
    d=pow(d,1.+clamp(log2(max(sg*ds*1.5,1e-4)),0.,3.));
    sg*=d*smoothstep(.25,1.6,z)*clamp((zs-z)/(.12*R),0.,1.);
    if(sg<1e-4)continue;
    // Güneşe doğru duman kalınlığı
    float ta=0.,ol=0.;float ky=dot(uGunesYon,yonK)/max(hizi(t),.01);
    for(int k=0;k<ISIK;k++){float l=R*(.16+.34*float(k))*(1.+float(k)*.3);vec3 pl=p+uGunesYon*l;float tl=clamp(t+ky*l,0.,1.),ql;vec3 cl;vec2 gl2;ta+=kaba(pl,tl,1.3+float(k)*.6,cl,ql,gl2)*ozet(tl)*(l-ol);ol=l;}
    ta*=vH.w*.9;
    float gl=1.;
    #if ISIK>1
    if(uGolgeVar>.5){vec3 h=(uGolgeM*vec4(pd,1.)).xyz;if(h.x>.002&&h.y>.002&&h.x<.998&&h.y<.998&&h.z<1.)gl=texture(uGolge,h);}
    #endif
    float toz=1.-exp(-(d*3.5+.35)*1.4);
    float gu=(faz.x*exp(-ta)+faz.y*.42*exp(-ta*.36)+faz.z*.16*exp(-ta*.11))*toz*gl;
    // Gök ışığı: içeride ve altta söner
    float ic=exp(-ozet(t)*vH.w*R*d*.55)*(.55+.45*d),us=.72+.28*clamp((p.y-eksen(t).y)/R,-1.,1.);
    vec3 o=ort;
    if(uIc>0.){vec2 m=clamp((pd.xz-uOrtamAlan.xy)*uOrtamAlan.zw,.006,.994);vec3 a=texture2D(uOrtam,vec2(m.x,m.y*.5)).rgb+texture2D(uOrtam,vec2(m.x,.5+m.y*.5)).rgb;o=mix(o,a*uOrtamGuc*uTitresim*.27,uIc);}
    // Kara isin da güneş gören yüzü seçilir
    // Çok kez saçılan ışıkta güneşin rengi yıkanır; ak buharın gövdesi ak kalır
    vec3 gk=mix(isk,vec3(dot(isk,vec3(.35,.5,.15))),.55+oneS*.2);
    vec3 L=renk*o*(.25+.95*ic)*us*(1.+.35*oneS)+(renk*1.35+.018)*gk*gu*(1.+.65*oneS);
    // Kaynağın ateşi: dibe yakın dumanı içeriden ısıtır
    if(koz>0.){float k=pow(1.-t,7.)*exp(-length(p)/(uB.x*1.7+uB.y*.14));L+=vec3(1.05,.40,.11)*koz*k*(.18+.95*(1.-d)*in1+.25*in1)*(.85+.15*uTitresim*sin(uZaman*9.+vK.w*40.));}
    float da=1.-exp(-sg*ds);S+=T*da*L;yol+=T*da*z;top+=T*da;T*=1.-da;if(T<.015)break;
  }
  float A=1.-T;if(A<.003)discard;
  vec3 c=sisle(S/top,cameraPosition+vDir*(yol/top));gl_FragColor=vec4(c,A);hacimUz=vec4(yol/top*boy,0.,0.,A);${SON}}`;

/** Bir duman tanımının bütün kaynakları: tek çizim çağrısı, uzaktan yakına birer levha. */
export class DumanSutunu {
  ag: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>;
  /** Kaynakların yeri ve hızı (m/sn): gezen kaynak (vapur, araba) bunları değiştirir. */
  yer: T.Vector4[];
  hiz: T.Vector4[];
  private sira: number[];
  private uz: Float64Array;
  private kY: T.Vector4[];
  private kH: T.Vector4[];
  private gucu = 1;
  constructor(o: HacimOrtam, a: SutunAyar) {
    const n = a.yerler.length;
    const [ADIM, ISIK] = KALITE[o.seviye];
    this.yer = a.yerler.map((p, i) => new T.Vector4(...p, a.tohum[i] ?? (i * 0.618) % 1));
    this.hiz = a.yerler.map(() => new T.Vector4(0, 0, 0, 1));
    this.sira = a.yerler.map((_, i) => i);
    this.uz = new Float64Array(n);
    this.kY = this.yer.map((p) => p.clone());
    this.kH = this.hiz.map((p) => p.clone());
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.instanceCount = n;
    const ak = Math.min(a.renk.r, a.renk.g, a.renk.b);
    const m = new T.ShaderMaterial({
      defines: { KAYNAK: n, ADIM, ISIK },
      uniforms: {
        ...o.u,
        ...EKRAN,
        hacimPx: HACIM.hacimPx,
        hG: { value: hacimGurultu(o.r) },
        kY: { value: this.kY },
        kH: { value: this.kH },
        uB: { value: new T.Vector4(a.boyut[0], a.boyut[1], a.hiz * a.omur, a.omur) },
        uRz: { value: new T.Vector3(...a.ruzgar).multiplyScalar(a.omur) },
        // Kart sayısı × koyuluk, birim yola düşen yoğunluğa çevrilir
        doluluk: { value: a.n * a.yogun * 1.25 },
        renk: { value: a.renk },
        oneS: { value: T.MathUtils.smoothstep(ak, 0.55, 0.85) },
        isk: { value: o.gunes.renk.clone().multiplyScalar(o.gunes.guc * 0.16) },
        ort: { value: o.ortam.clone() },
        koz: { value: a.koz },
        uIc: { value: o.ic ? 0.85 : 0 },
      },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: SUTUN_TEPE,
      fragmentShader: SUTUN_PARCA,
    });
    this.ag = new T.Mesh(g, m);
    this.ag.frustumCulled = false;
    this.ag.renderOrder = 10;
    this.ag.name = 'hacim:duman';
  }
  guc(v: number) {
    this.gucu = v;
    this.ag.visible = v > 0.01;
  }
  /** Kaynakları uzaktan yakına dizer. */
  kare(kam: T.Camera) {
    const { sira, uz, yer } = this;
    const e = kam.matrixWorld.elements;
    for (let i = 0; i < yer.length; i++) uz[i] = (yer[i]!.x - e[12]!) ** 2 + (yer[i]!.y - e[13]!) ** 2 + (yer[i]!.z - e[14]!) ** 2;
    for (let i = 1; i < sira.length; i++) {
      const s = sira[i]!;
      let j = i - 1;
      while (j >= 0 && uz[sira[j]!]! < uz[s]!) (sira[j + 1] = sira[j]!), j--;
      sira[j + 1] = s;
    }
    for (let i = 0; i < sira.length; i++) {
      const s = sira[i]!;
      const m = this.ag.matrixWorld.elements;
      this.kY[i]!.copy(yer[s]!);
      this.kY[i]!.x += m[12]!;
      this.kY[i]!.y += m[13]!;
      this.kY[i]!.z += m[14]!;
      this.kH[i]!.copy(this.hiz[s]!);
      this.kH[i]!.w *= this.gucu;
    }
  }
}
/** Nesneyi hacim katmanına alır: katı ve saydam çizimde görünmez, yarım boydaki geçişte çizilir. */
export function hacimYap(x: T.Object3D) {
  x.layers.set(HACIM_KATMAN);
  x.userData.katman = true;
}

/** Yarım boydaki hacim görüntüsünü saydamların sırasında yerine koyar: derinliği komşusundan farklı örnek karışmaz, dumanın kenarı yapılara taşmaz. */
export class DumanPerde {
  ag: T.Mesh<T.PlaneGeometry, T.ShaderMaterial>;
  private renk = new T.Color();
  constructor() {
    this.ag = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: { ...EKRAN, ...HACIM },
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        vertexShader: `uniform float hacimVar;varying vec2 v;void main(){v=uv;gl_Position=hacimVar>.5?vec4(position.xy,0.,1.):vec4(2.,2.,2.,1.);}`,
        fragmentShader: `varying vec2 v;uniform sampler2D hacimD;uniform vec2 hacimPx;${EKRAN_Z}
void main(){
  float z=ekranZ(v),w=0.;vec2 x=v/hacimPx-.5,i=floor(x),f=x-i;vec4 t=vec4(0.);
  for(int k=0;k<4;k++){vec2 o=vec2(k&1,k>>1),q=(i+o+.5)*hacimPx,b=mix(1.-f,f,o);float a=(b.x*b.y+.002)/(.02+min(abs(ekranZ(q)-z)/z,4.));t+=textureLod(hacimD,q,0.)*a;w+=a;}
  gl_FragColor=t/w;if(gl_FragColor.a<.002)discard;}`,
      }),
    );
    this.ag.frustumCulled = false;
    this.ag.renderOrder = 10;
    this.ag.visible = false;
    this.ag.name = 'hacim:perde';
  }
  /** Hacimleri rt'ye (yarım boy) çizer ve perdeyi açar. kok: hacimlerin grubu; dünya matrisleri güncel olmalı. */
  ciz(r: T.WebGLRenderer, kok: T.Object3D, kam: T.PerspectiveCamera, rt: T.WebGLRenderTarget) {
    const katman = kam.layers.mask;
    const a = r.getClearAlpha();
    const sil = r.autoClear;
    r.getClearColor(this.renk);
    HACIM.hacimPx.value.set(1 / rt.width, 1 / rt.height);
    kam.layers.set(HACIM_KATMAN);
    r.autoClear = true;
    r.setRenderTarget(rt);
    r.setClearColor(0, 0);
    r.render(kok, kam);
    r.setClearColor(this.renk, a);
    r.autoClear = sil;
    kam.layers.mask = katman;
    HACIM.hacimD.value = rt.textures[0]!;
    HACIM.hacimUz.value = rt.textures[1] ?? null;
    HACIM.hacimVar.value = 1;
    this.ag.visible = true;
  }
  /** Perdesiz çizim (tek geçişli basamak, su yansıması): hacimler doğrudan, donanımın derinlik sınamasıyla girer. */
  kapat() {
    HACIM.hacimVar.value = 0;
    this.ag.visible = false;
  }
}
