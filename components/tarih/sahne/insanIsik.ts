// Yeni insanların gölgelendiricisi. Köşe: 32 kemik hareket tablosundan, 30 parmak el duruşu dokusundan, çene, göz ve kapaklar
// saatten. Parça: dokulu kumaş bölge bölge yeniden boyanır; ten ışık sınırında kızıllaşır, kulaktan ışık sızar; göz ıslaktır;
// saçın parlaması tel boyuncadır. Işığın kendisi isik.ts'tedir (bagla); buradaki ekler onun üstüne gelir.
import { ShaderChunk } from 'three';
import { EN2 } from './insan';

/** `yuz`: özgün modelin kendi başı (saç, sakal, başlık tek parça). Bölge: R başlık, G ten, B kıl. */
export type Tur2 = 'giysi' | 'ten' | 'kil' | 'baslik' | 'esya' | 'yuz';

export const TEPE2 = /* glsl */ `
attribute vec4 _kemik,_agirlik,_bolge;attribute vec4 aKlip,aKlip2,aEk;attribute uvec4 aTip;
#if defined(OTURT)||defined(KIL)||defined(TEN)||defined(YUZ)
attribute vec4 aOtur;
#endif
#ifdef OTURT
uniform vec3 uOturC,uOmuz;
#endif
uniform highp sampler2D uKlip,uEller;uniform vec4 uTab,uTutO,uTutQ;uniform float uZaman,uBakar;uniform vec3 uEklem[67];uniform vec4 uKulak;
varying vec4 vEk;varying vec3 vYer0;
#ifdef TEN
varying vec4 vGoz;
#endif
flat varying vec4 vR1,vR2,vR3;flat varying vec3 vTen;
vec3 kCevir(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
float kAn(vec4 q){float t=(uZaman-q.w)*q.z;return q.y<0.?q.x-q.y*clamp(t,0.,1.):q.x+q.y*fract(t);}
float kHash(float n){return fract(sin(n*12.9898)*43758.5453);}
float kR1,kR2,kW,kT;vec3 kBak;
vec2 kYer(float r,float k){float s=floor(r/uTab.y);return vec2((s*${EN2.toFixed(1)}+k*2.+.5)*uTab.x,(r-s*uTab.y+.5)*uTab.z);}
void kemik2(float k,out vec4 q,out vec3 d){
  vec2 y=kYer(kR1,k),e=vec2(uTab.x,0.);
  q=textureLod(uKlip,y,0.);d=textureLod(uKlip,y+e,0.).xyz;
  if(kW<.999){y=kYer(kR2,k);vec4 q2=textureLod(uKlip,y,0.);vec3 d2=textureLod(uKlip,y+e,0.).xyz;if(dot(q,q2)<0.)q2=-q2;q=mix(q2,q,kW);d=mix(d2,d,kW);}
  q=normalize(q);}
vec3 kEks(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z);}
vec3 kEkY(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z);}
void kUygula(float k,float w,vec3 v,vec3 n,inout vec3 P,inout vec3 N){
  float a=k;
  #ifndef UZAK
  if(k>61.5){ // yüz: çene, gözler, kapaklar
    vec3 j=uEklem[int(k)];
    if(k<62.5){if((aTip.w&8u)>0u){float c=max(0.,sin(kT*9.)+.6*sin(kT*13.7)+.4*sin(kT*23.))*.055*smoothstep(.28,.36,fract(kT*.19));v=kEks(v-j,c)+j;n=kEks(n,c);}}
    else if(k<64.5)v=kEks(kEkY(v-j,kBak.y),kBak.z)+j;
    else{ // göz kırpma: üç dört saniyede bir, kimi zaman çift
      float g=fract(kT*.27)/.27,c2=kHash(floor(kT*.27)),kir=1.-smoothstep(0.,.09,abs(g-.12));if(c2>.8)kir=max(kir,1.-smoothstep(0.,.08,abs(g-.36)));
      float c=(k<65.5?.62:-.12)*kir+(k<65.5?kBak.z*.6:kBak.z*.25);v=kEks(v-j,c)+j;n=kEks(n,c);}
    a=5.;
  }else if(k>31.5){ // parmaklar: el duruşu dokusu, sonra el kemiği
    bool sg=k>46.5;uint e=aTip.w;float r1=float(sg?(e>>16u&15u):(e>>20u&15u)),r2=float(sg?(e>>24u&15u):(e>>28u&15u));int x=int(k-32.)*2;
    vec4 q=texelFetch(uEller,ivec2(x,int(r1)),0);vec3 d=texelFetch(uEller,ivec2(x+1,int(r1)),0).xyz;
    if(kW<.999&&r1!=r2){vec4 q2=texelFetch(uEller,ivec2(x,int(r2)),0);d=mix(texelFetch(uEller,ivec2(x+1,int(r2)),0).xyz,d,kW);if(dot(q,q2)<0.)q2=-q2;q=normalize(mix(q2,q,kW));}
    vec3 j=uEklem[int(k)];v=kCevir(q,v-j)+j+d;n=kCevir(q,n);a=sg?13.:9.;
  }
  #else
  if(k>61.5)a=5.;else if(k>31.5)a=k>46.5?13.:9.;
  #endif
  if(kBak.x!=0.&&(a==4.||a==5.)){float c=kBak.x*(a==4.?.4:1.);vec3 j=uEklem[4];v=kEkY(v-j,c)+j;n=kEkY(n,c);}
  vec4 q;vec3 d;kemik2(a,q,d);vec3 j=uEklem[int(a)];
  if(uTutO.w>0.){ // dik duran eşya: yeri avuçta, yönü figürün kendisinde; düşerken ve saplarken (aEk.w) eli izler
    vec3 o=uTutO.xyz;vec4 b=uTutQ,h=vec4(q.w*b.xyz+b.w*q.xyz+cross(q.xyz,b.xyz),q.w*b.w-dot(q.xyz,b.xyz));if(h.w<0.)h=-h;h=normalize(mix(vec4(0.,0.,0.,1.),h,aEk.w));
    P+=(kCevir(q,o-j)+j+d+kCevir(h,v-o))*w;N+=kCevir(h,n)*w;return;}
  P+=(kCevir(q,v-j)+j+d)*w;N+=kCevir(q,n)*w;
}
vec3 kLin(vec3 s){return s*s*(.3*s+.7);}
vec3 kRenk(uint c){return kLin(vec3(float(c>>16u&255u),float(c>>8u&255u),float(c&255u))/255.);}
vec3 kRenk16(uint c){return kLin(vec3(float(c>>11u&31u)/31.,float(c>>5u&63u)/63.,float(c&31u)/31.));}
vec3 kTen(float t){vec3 T[5]=vec3[5](vec3(.610,.420,.325),vec3(.520,.316,.222),vec3(.400,.222,.147),vec3(.262,.137,.087),vec3(.108,.053,.034));t*=4.;int i=int(min(t,3.));return mix(T[i],T[i+1],t-float(i));}
void kisi2(vec3 v,vec3 n,out vec3 P,out vec3 N){
  kR1=kAn(aKlip);kR2=kAn(aKlip2);kW=aEk.x;kBak=vec3(0.);float th=float(aTip.y>>24u);kT=uZaman*(.9+.2*fract(th*.317))+th*1.37;
  #ifdef OTURT
  {float w=0.;for(int i=0;i<4;i++)if(_kemik[i]==5.||_kemik[i]==4.)w+=_agirlik[i];vec3 h=v-uOturC;h=vec3(h.x*aOtur.x,h.y*(aOtur.x+aOtur.y)*.5,h.z*aOtur.y)+uOturC+vec3(0.,aOtur.zw);v=mix(v+uOmuz,h,w);}
  #endif
  #ifdef TEN
  // Oturup öne eğilen kişide boynun göğüs levhası gömleği deler: yakanın altı boyun eksenine doğru çekilir (kollar değil)
  if((aTip.w&16u)>0u){float k=smoothstep(-.005,.07,uEklem[4].y-v.y)*(1.-smoothstep(.13,.17,abs(v.x)))*.5;v.xz=mix(v.xz,vec2(0.,uEklem[4].z),k);}
  #endif
  #ifdef YUZ
  if((aTip.w&16u)>0u&&_bolge.x>2.5){float k=smoothstep(-.005,.07,uEklem[4].y-v.y)*(1.-smoothstep(.13,.17,abs(v.x)))*.5;v.xz=mix(v.xz,vec2(0.,uEklem[4].z),k);}
  #endif
  vYer0=v;
  #ifndef UZAK
  // Yakına gelene bakarlar: önce göz, sonra baş. Kimse yokken göz iki üç saniyede bir başka yere kayar.
  {float i=floor(kT*.43),e=smoothstep(0.,.05,fract(kT*.43));vec2 a=vec2(kHash(i+th),kHash(i+th+7.3))-.5,b=vec2(kHash(i-1.+th),kHash(i+6.3+th))-.5;a=mix(b,a,e);kBak=vec3(0.,a.x*.34,a.y*.13);}
  if(uBakar>0.){vec3 d=cameraPosition-(instanceMatrix*vec4(uEklem[5],1.)).xyz;float u=length(d.xz);vec3 q=transpose(mat3(instanceMatrix))*d;float a=atan(q.x,q.z),sev=fract(th*.3713);
    float w=smoothstep(6.5,3.,u)*step(.35,sev)*(1.-smoothstep(1.5,2.2,abs(a)))*uBakar;float h=clamp(a,-1.,1.)*w*.8;kBak=mix(kBak,vec3(h,clamp(a-h,-.45,.45),clamp(-atan(d.y,u),-.3,.3)),w);}
  // Nefes: göğüs kafesi dört saniyede bir hafifçe açılır
  {float w=0.;for(int i=0;i<4;i++)if(_kemik[i]==3.||_kemik[i]==2.)w+=_agirlik[i];if(w>0.)v+=n*w*.0032*sin(kT*1.45);}
  #endif
  P=vec3(0.);N=vec3(0.);
  kUygula(_kemik.x,_agirlik.x,v,n,P,N);if(_agirlik.y>0.)kUygula(_kemik.y,_agirlik.y,v,n,P,N);
  if(_agirlik.z>0.)kUygula(_kemik.z,_agirlik.z,v,n,P,N);
  #ifndef UZAK
  if(_agirlik.w>0.)kUygula(_kemik.w,_agirlik.w,v,n,P,N);
  #endif
  #ifdef KIL
  if((aTip.w&32u)>0u&&_bolge.x>1.5&&_bolge.x<2.5){P=vec3(0.,-9.,0.);} // tıraşlı: sakal ve bıyık çizilmez, tenin kıl gölgesi kalır
  #endif
  vTen=kTen(float(aTip.x>>24u)/255.);vR1=vec4(kRenk(aTip.x),float(aTip.w&1u));vR2=vec4(kRenk(aTip.y),float(aTip.w>>1u&1u));vR3=vec4(kRenk16(aTip.z),float(aTip.w>>2u&1u));
  #if defined(KIL)||defined(TEN)
  vR1.xyz=kRenk16(aTip.z>>16u);vR2.w=float(aTip.w>>5u&1u);
  #endif
  vEk=vec4(aEk.y,aEk.z,_bolge.x,0.);
  if((aTip.w&64u)>0u)vTen=vR2.xyz; // çıplak gövde: ten, başın ve elin teniyle birebir
  #ifdef ELTEN
  vTen=kRenk(aTip.y); // ortak el: teni başın teninden gelir
  #endif
  #if defined(KIL)||defined(TEN)||defined(YUZ)
  {vec2 a=normalize(vec2(abs(v.x),v.z-uKulak.z)+1e-5);vEk.z=aOtur.w>.5?v.y-mix(aOtur.y,a.y>0.?aOtur.x:aOtur.z,a.y*a.y):-1.;}
  #endif
  #ifdef YUZ
  vEk.w=aOtur.w>.5?1.:0.; // kendi başlığı yerine ortak sarık
  #endif
  #ifdef TEN
  vGoz=vec4(0.);if(_kemik.x==63.||_kemik.x==64.)vGoz=vec4(v-uEklem[int(_kemik.x)],1.);
  // Kulak: başın yan yüzünde, göz hizasının çevresinde, öne çıkmayan ince kıkırdak
  vEk.w=uKulak.w*smoothstep(uKulak.x*.94,uKulak.x*1.08,abs(v.x))*(1.-smoothstep(.030,.045,abs(v.y-uKulak.y)))*(1.-smoothstep(.025,.05,abs(v.z-uKulak.z)));
  #endif
}
`;
export const tepe2 = (v: string) =>
  (TEPE2 + v)
    .replace(/void main\(\) ?\{/, 'void main(){vec3 kP,kN;kisi2(position,normal,kP,kN);')
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=kN;')
    .replace('#include <begin_vertex>', 'vec3 transformed=kP;');

const degis = (s: string, a: string, b: string) => {
  if (!s.includes(a)) throw new Error(`insan gölgelendiricisinde yok: ${a}`);
  return s.replace(a, b);
};
/** Ortak baş: düzey geçişi noktalı çözülme ile (iki düzey çeyrek saniye birlikte durur, hiçbir şey sıçramaz). */
const BAS = /* glsl */ `
varying vec4 vEk;varying vec3 vYer0;flat varying vec4 vR1,vR2,vR3;flat varying vec3 vTen;
#ifdef TEN
varying vec4 vGoz;uniform vec4 uKulak;
#endif
#if defined(MASKE)
uniform sampler2D uMaske;
#endif
#if defined(BOLGE)
uniform sampler2D uBolge;
#endif
uniform vec3 uRenk0[3],uTen0;uniform float uPoz;
float kIsik(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float kOmuz(float e,float pay){float a=pay*clamp(.75/uPoz,.3,1.1),b=a*.45,u=max(0.,e-a);return (e-u+u/(1.+u/b))/max(e,1e-4);}
// Ten ışığı: göz ışığın rengine alışır, sıcak ışıkta ten kızıla kaçmaz; saçılan ışık gölgeyi doldurur, gölgede yüz okunur
void kTenIsik(inout vec3 dir,inout vec3 dol,vec3 c,float pay){vec3 a=max(c,vec3(.004)),E=dir/a,F=dol/a;float e=kIsik(E),f=kIsik(F);
 // Yüzün dibindeki fener ya da mum teni patlatmasın: pozlamaya göre çok güçlü ışık yumuşak bir omuzla kısılır (göz ve ağız okunur kalır)
 {float k=kOmuz(e,1.);E*=k;e*=k;}
 dir=mix(dir,c*mix(E,e*vec3(1.1,1.,.86),.4),pay);dol=mix(dol,c*mix(F,f*vec3(1.1,1.,.86),.5)*(1.+.55*f/max(f+.35*e,1e-4)),pay);}
float kDon(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float kGur(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(kDon(i),kDon(i+vec3(1,0,0)),f.x),mix(kDon(i+vec3(0,1,0)),kDon(i+vec3(1,1,0)),f.x),f.y),mix(mix(kDon(i+vec3(0,0,1)),kDon(i+vec3(1,0,1)),f.x),mix(kDon(i+vec3(0,1,1)),kDon(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Özgün dokunun kendi ortalamasına oranı kişinin rengiyle çarpılır: kir, kıvrım, aşınma ve nakış kalır
// Koyu kumaştan açığa boyanınca kıvrım lekeye dönmesin: açılma oranı büyüdükçe karşıtlık yatışır
vec3 kBoya(vec3 d,vec3 ort,vec3 yeni){float a=kIsik(yeni)/max(kIsik(ort),.002),us=1.-.6*smoothstep(1.5,9.,a);vec3 o=pow(d/max(ort,vec3(.002)),vec3(us));float l=pow(kIsik(d)/max(kIsik(ort),.002),us);return yeni*clamp(mix(vec3(l),o,.35),.16,2.4);}
`;
const GECIS = `
  if(abs(vEk.x)<.999){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(vEk.x>0.?n>vEk.x:n<=-vEk.x)discard;}`;

/** Parça gölgelendiricisi: `tur` malzemenin ne olduğunu söyler. */
export const parca2 = (tur: Tur2) => (f: string) => {
  f = BAS + f;
  f = degis(f, '#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>${GECIS}`);
  if (tur === 'giysi' || tur === 'baslik') {
    f = degis(
      f,
      '#include <color_fragment>',
      `#include <color_fragment>
  #if defined(BOLGE)&&defined(USE_MAP)
  {vec3 b=texture2D(uBolge,vMapUv).rgb,d=diffuseColor.rgb;
   if(vR1.w>.5)diffuseColor.rgb=mix(diffuseColor.rgb,kBoya(d,uRenk0[0],vR1.rgb),b.r);if(vR2.w>.5)diffuseColor.rgb=mix(diffuseColor.rgb,kBoya(d,uRenk0[1],vR2.rgb),b.g);if(vR3.w>.5)diffuseColor.rgb=mix(diffuseColor.rgb,kBoya(d,uRenk0[2],vR3.rgb),b.b);}
  #endif
  // Giyside kalan özgün ten (baldır, ayak): kişinin tenine döner, dokudaki pişmiş ışık lekeleri yatışır
  float kTn=vEk.z;
  #if defined(BOLGE)&&defined(USE_MAP)
  kTn*=step(texture2D(uBolge,vMapUv).r,.5); // kumaşın kenarı köşelerden değil dokudan gelir
  #endif
  if(kTn>.5){vec3 d=diffuseColor.rgb;float l=kIsik(d)/max(kIsik(uTen0),.004);diffuseColor.rgb=vTen*clamp(pow(mix(vec3(l),d/max(uTen0,vec3(.004)),.4),vec3(.55)),.5,1.3);}else diffuseColor.rgb*=vEk.y;
  #ifndef UZAK
  {vec3 q=vYer0*3300.;float g=1.-smoothstep(.25,1.1,length(fwidth(q))*.5);if(g>0.&&kTn<.5){float a=abs(vDunyaN.z)>.5?q.x:q.z;diffuseColor.rgb*=1.+g*.10*sin(a)*sin(q.y);}}
  #endif
  // En koyu kumaş bile ışıkta kıvrımını gösterir
  {float l=kIsik(diffuseColor.rgb);diffuseColor.rgb+=max(0.,.012-l)*vec3(1.,.95,.9);}`,
    );
    f = degis(
      f,
      '#include <roughnessmap_fragment>',
      `float roughnessFactor=roughness,kAO=1.,kMet=metalness;
  #ifdef MASKE
  {vec4 m=texture2D(uMaske,vMapUv);roughnessFactor=clamp(m.r,.12,1.);kMet=m.g;kAO=mix(.38,1.,m.b);if(!gl_FrontFacing&&kMet<.2)kAO=max(kAO,.75)*1.25;} // kol ağzının ve eteğin içi: kumaştan ışık sızar, delik gibi kararmaz
  #endif
  if(kTn>.5){roughnessFactor=.55;kMet=0.;}`,
    );
    f = degis(f, '#include <metalnessmap_fragment>', 'float metalnessFactor=kMet;');
    f = degis(
      f,
      '#include <lights_fragment_end>',
      `irradiance*=kAO;radiance*=kAO;if(kMet>.2)radiance=mix(radiance,kIsik(radiance)*vec3(1.05,1.,.93),.8*kMet);
  #include <lights_fragment_end>
  #ifndef UZAK
  { // Tüylü kumaş: kenarda yumuşak açılma (yün, kadife); ipek ve metalde yok
   float s=pow(1.-saturate(dot(normal,geometryViewDir)),3.5)*smoothstep(.55,.9,roughnessFactor)*(1.-kMet);vec3 c=mix(diffuseColor.rgb,vec3(kIsik(diffuseColor.rgb)*1.4+.03),.3);
   reflectedLight.indirectDiffuse+=irradiance*s*.3*c*RECIPROCAL_PI;
   #if NUM_DIR_LIGHTS>0
   reflectedLight.directDiffuse+=directLight.color*saturate((dot(normal,directLight.direction)+.25)/1.25)*s*.5*c*RECIPROCAL_PI;
   #endif
  }
  #endif
  #if NUM_POINT_LIGHTS>0
  reflectedLight.directDiffuse*=kOmuz(kIsik(reflectedLight.directDiffuse)/max(kIsik(diffuseColor.rgb),.004),1.3); // fenerin dibindeki kumaş da patlamaz
  #endif
  if(kTn>.5){ // Açıkta kalan ten: el ve yüzle aynı ışık (yoksa kolun başladığı yer çizgi gibi görünür)
   #if NUM_DIR_LIGHTS>0
   vec3 L=directLight.direction,gR=directionalLights[0].color*gSabit;float gl=saturate(kIsik(directLight.color)/max(kIsik(gR),1e-4));gR*=.2+.8*gl;
   float nl=dot(normal,L);vec3 w=vec3(.38,.15,.07),s=clamp((vec3(nl)+w)/(1.+w),0.,1.);s=max(s*sqrt(s)-max(nl,0.),0.);reflectedLight.directDiffuse+=gR*s*vec3(1.,.78,.68)*diffuseColor.rgb*RECIPROCAL_PI;
   #endif
   kTenIsik(reflectedLight.directDiffuse,reflectedLight.indirectDiffuse,diffuseColor.rgb,1.);
  }`,
    );
  } else if (tur === 'ten') {
    f = degis(
      f,
      '#include <color_fragment>',
      `#include <color_fragment>
  float kGz=step(.5,vGoz.w);vec3 kDeri=vec3(.52,0.,1.); // pürüz, kıl payı, örtülme
  #ifdef MASKE
  kDeri=texture2D(uMaske,vMapUv).rgb;
  #endif
  if(vEk.z>.018||(vEk.z>.003&&kDeri.g>.2))discard; // başlığın altında kalan kafatası kumaşı delmesin
  if(kGz<.5){vec3 o=vTen/max(uTen0,vec3(.02));diffuseColor.rgb*=o;float l=kIsik(diffuseColor.rgb);
   // Yüzün kanı: atlasın donuk yerleri ısınır; yanak ve burun ucu kişiden kişiye değişir
   #ifdef ELTEN
   diffuseColor.rgb=mix(diffuseColor.rgb,vTen*(l/max(kIsik(vTen),.01)),.8); // el, özgün yüzün tonunda kalsın: yalnız açıklığı dokudan gelir
   #endif
   diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,.94);
   // Kaş, sakal gölgesi ve saç dibi kişinin kıl rengini alır
   float ts=mix(-.043,-.002,smoothstep(.042,.058,abs(vYer0.x))),tr=vR2.w*(1.-smoothstep(ts-.007,ts+.007,vYer0.y-uKulak.y)); // tıraşlı: dokudaki sakal kökü tene döner, hafif gölgesi kalır
   diffuseColor.rgb=mix(diffuseColor.rgb,vTen*vec3(.84,.82,.82),max(smoothstep(.01,.16,kDeri.g),.8*smoothstep(.8,.5,l/max(kIsik(vTen),.01)))*tr*.95);
   diffuseColor.rgb=mix(diffuseColor.rgb,vR1.rgb*1.15,kDeri.g*.55*(1.-.8*tr));}
  else{float r=length(vGoz.xy);diffuseColor.rgb*=.92*mix(1.,.78,smoothstep(.002,.011,vGoz.y))*mix(1.,.8,smoothstep(.006,.014,abs(vGoz.x)));}`,
    );
    f = degis(
      f,
      '#include <roughnessmap_fragment>',
      `float roughnessFactor=kGz>.5?.05:clamp(kDeri.r,.25,.9);
  #ifndef UZAK
  if(kGz<.5)roughnessFactor+=(kGur(vYer0*140.)-.5)*.16;
  #endif`,
    );
    f = degis(
      f,
      '#include <normal_fragment_maps>',
      `vec3 kDuz=normal;
  #include <normal_fragment_maps>
  #ifndef UZAK
  if(kGz<.5){vec3 q=vYer0*1500.+3.*kGur(vYer0*420.);float g=1.-smoothstep(.35,1.,length(fwidth(q)));if(g>0.){float a=kGur(q);vec3 d=vec3(kGur(q+vec3(.35,0.,0.)),kGur(q+vec3(0.,.35,0.)),kGur(q+vec3(0.,0.,.35)))-a;normal=normalize(normal-mat3(viewMatrix)*d*.16*g);}}
  #endif`,
    );
    f = degis(f, '#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n  if(kGz<.5){float s=mix(.68,.12,min(1.,kDeri.g*1.5));material.specularColor*=s;material.specularColorBlended*=s;}`);
    f = degis(
      f,
      '#include <lights_fragment_end>',
      `irradiance*=mix(.35,1.,kDeri.b);radiance*=mix(.35,1.,kDeri.b);
  #include <lights_fragment_end>
  #ifndef UZAK
  if(kGz>.5){ // Islak göz: gökten (ya da pencereden, mumdan) gelen ışık gözbebeğinin yanında küçük bir parıltı bırakır
   float c=(1.-smoothstep(.0008,.0014,length((vGoz.xy-vec2(.0026,-.0001))*vec2(1.,.8))))*step(0.,vGoz.z);
   reflectedLight.directSpecular+=(irradiance*.5+vec3(kIsik(reflectedLight.directDiffuse))*1.2)*c;}
  #endif
  if(kGz<.5){ // Yüzey altı saçılma: ışık sınırı kızıla döner, kulaktan ışık sızar
   reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,kIsik(irradiance)*diffuseColor.rgb*RECIPROCAL_PI,kDeri.g*.8);
   #if NUM_DIR_LIGHTS>0
   vec3 L=directLight.direction,gR=directionalLights[0].color*gSabit;float gl=saturate(kIsik(directLight.color)/max(kIsik(gR),1e-4));gR*=.2+.8*gl;
   float nl=dot(normal,L),nd=dot(kDuz,L);vec3 w=vec3(.38,.15,.07),s=clamp((mix(vec3(nl),vec3(nd),vec3(.7,.35,.15))+w)/(1.+w),0.,1.);
   s=max(s*sqrt(s)-max(nl,0.),0.);reflectedLight.directDiffuse+=gR*s*vec3(1.,.78,.68)*diffuseColor.rgb*RECIPROCAL_PI;
   if(vEk.w>0.){float g=pow(saturate(dot(geometryViewDir,-normalize(L+kDuz*.25))),2.)*.8+max(-nd,0.)*.5;reflectedLight.directDiffuse+=gR*g*gl*gl*vEk.w*vec3(.9,.42,.28)*.2*diffuseColor.rgb;}
   #endif
   kTenIsik(reflectedLight.directDiffuse,reflectedLight.indirectDiffuse,diffuseColor.rgb,1.);
  }`,
    );
  } else if (tur === 'yuz') {
    // Özgün baş: doku olduğu gibi kalır; ten, kıl ve başlık yalnız dar bir aralıkta kayar
    f = degis(
      f,
      '#include <color_fragment>',
      `#include <color_fragment>
  vec3 kB=vec3(0.,1.,0.);
  #if defined(BOLGE)&&defined(USE_MAP)
  kB=texture2D(uBolge,vMapUv).rgb;
  if(vEk.w>.5&&(kB.r>.5||vEk.z>.014))discard; // başka başlık giyiyor: kendininki ve kenarın üstünde kalan saç çizilmez
  {vec3 d=diffuseColor.rgb;if(vR1.w>.5)diffuseColor.rgb=mix(diffuseColor.rgb,kBoya(d,uRenk0[0],vR1.rgb),kB.r);
   // Ten: kaynak dokunun kızıl ve koyu ortalaması ölçülmüş Akdeniz tenine gelir (hedef: parcali.ts ozTen); pişmiş gölge ve kroma sapması yatışır, kaş, dudak, sakal gölgesi kalır
   {vec3 o=max(uRenk0[1],vec3(.01)),q=max(d,vec3(.001))/o;float l=kIsik(d)/max(kIsik(o),.004);q=mix(vec3(l),q,.6);diffuseColor.rgb=mix(diffuseColor.rgb,vR2.rgb*clamp(q*pow(max(l,.02),-mix(.03,.22,smoothstep(.15,.5,l))),0.,1.9),kB.g);}
   if(vR3.w>.5)diffuseColor.rgb=mix(diffuseColor.rgb,d*clamp(pow(vR3.rgb/max(uRenk0[2],vec3(.01)),vec3(.45)),.45,1.9),kB.b);}
  #endif`,
    );
    f = degis(
      f,
      '#include <roughnessmap_fragment>',
      `float roughnessFactor=roughness,kAO=1.,kMet=0.;
  #ifdef MASKE
  {vec4 m=texture2D(uMaske,vMapUv);roughnessFactor=clamp(m.r,.25,1.);kMet=m.g;kAO=mix(mix(.3,.6,kB.g),1.,m.b);}
  #endif
  #ifndef UZAK
  roughnessFactor+=(kGur(vYer0*140.)-.5)*.12*kB.g;
  #endif`,
    );
    f = degis(f, '#include <metalnessmap_fragment>', 'float metalnessFactor=kMet;');
    f = degis(
      f,
      '#include <normal_fragment_maps>',
      `vec3 kDuz=normal;
  #include <normal_fragment_maps>
  #ifndef UZAK
  if(kB.g>.4){vec3 q=vYer0*1500.+3.*kGur(vYer0*420.);float g=1.-smoothstep(.35,1.,length(fwidth(q)));if(g>0.){float a=kGur(q);vec3 d=vec3(kGur(q+vec3(.35,0.,0.)),kGur(q+vec3(0.,.35,0.)),kGur(q+vec3(0.,0.,.35)))-a;normal=normalize(normal-mat3(viewMatrix)*d*.14*g);}}
  #endif`,
    );
    f = degis(f, '#include <lights_physical_fragment>', `#include <lights_physical_fragment>
  // Zırh ve miğfer gri kalır: loş iç mekânın mavi yansıması çeliği boyamaz (radiance satırı)
  {float s=mix(1.,.6,max(kB.g,kB.b)*(1.-kMet));material.specularColor*=s;material.specularColorBlended*=s;}`);
    f = degis(
      f,
      '#include <lights_fragment_end>',
      `irradiance*=kAO;radiance*=kAO;if(kMet>.2)radiance=mix(radiance,kIsik(radiance)*vec3(1.05,1.,.93),.8*kMet);
  #include <lights_fragment_end>
  reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,kIsik(irradiance)*diffuseColor.rgb*RECIPROCAL_PI,kB.b*.8);
  reflectedLight.indirectSpecular*=mix(vec3(1.),vec3(.5),kB.b);
  { // Ten: ışık sınırı hafif ısınır
   #if NUM_DIR_LIGHTS>0
   vec3 L=directLight.direction;float nl=dot(normal,L),nd=dot(kDuz,L);vec3 w=vec3(.38,.15,.07),s=clamp((mix(vec3(nl),vec3(nd),vec3(.7,.35,.15))+w)/(1.+w),0.,1.);
   s=max(s*sqrt(s)-max(nl,0.),0.);vec3 gR=directionalLights[0].color*gSabit;gR*=.2+.8*saturate(kIsik(directLight.color)/max(kIsik(gR),1e-4));
   reflectedLight.directDiffuse+=gR*s*vec3(1.,.78,.68)*diffuseColor.rgb*RECIPROCAL_PI*kB.g;
   #endif
   kTenIsik(reflectedLight.directDiffuse,reflectedLight.indirectDiffuse,diffuseColor.rgb,kB.g);
  }`,
    );
  } else if (tur === 'kil') {
    f = degis(f, '#include <color_fragment>', `#include <color_fragment>\n  if(vEk.z>0.)discard; // başlığın altında kalan saç\n  diffuseColor.rgb=vR1.rgb*clamp(.25+kIsik(diffuseColor.rgb)*3.4,.3,1.8);`);
    f = degis(f, '#include <roughnessmap_fragment>', 'float roughnessFactor=.82;');
    // Kıl levhasının iki yüzü de başın dışına bakar: arkadan görünen levha kararmaz
    f = degis(f, '#include <normal_fragment_begin>', degis(ShaderChunk.normal_fragment_begin, 'gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    f = degis(f, '#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n  material.specularColor*=.3;material.specularColorBlended*=.3;`);
    f = degis(
      f,
      '#include <lights_fragment_end>',
      `#include <lights_fragment_end>
  // Kıl demeti göğü düz bir yüzey gibi yansıtmaz: gölgede lacivertleşmesin
  reflectedLight.indirectSpecular=vec3(kIsik(reflectedLight.indirectSpecular))*.45;reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,kIsik(irradiance)*diffuseColor.rgb*RECIPROCAL_PI,.7);
  #if NUM_DIR_LIGHTS>0
  { // Tel yönü yüzeyde aşağı akar (doku yönünden almak üçgen üçgen leke yapıyordu)
   vec3 a=mat3(viewMatrix)*vec3(.12,-1.,.08),t=a-normal*dot(a,normal);float u=dot(t,t);if(u>1e-4){t*=inversesqrt(u);vec3 h=normalize(directLight.direction+geometryViewDir);float c=dot(t,h)+.05+.35*(kIsik(diffuseColor.rgb)/max(kIsik(vR1.rgb),1e-3)-.7),s=sqrt(max(0.,1.-c*c)),nl=saturate((dot(normal,directLight.direction)+.35)/1.35);
   reflectedLight.directSpecular+=directLight.color*nl*(pow(s,90.)*.035+pow(s,22.)*.05*(vR1.rgb*2.+.03));reflectedLight.directDiffuse+=directLight.color*max(nl-saturate(dot(normal,directLight.direction)),0.)*.6*diffuseColor.rgb*RECIPROCAL_PI;}}
  #endif`,
    );
  }
  return f;
};
/** Taşınan alev (mum, meşale): eski kişilerdekiyle aynı */
export const parcaIsikli = (f: string) =>
  degis(degis(BAS + f, '#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>${GECIS}`), '#include <emissivemap_fragment>', 'totalEmissiveRadiance=vColor.rgb*vColor.rgb*(7.+2.*sin(uZaman*17.+vDunya.x*9.)+1.5*sin(uZaman*29.+vDunya.z*7.));');
