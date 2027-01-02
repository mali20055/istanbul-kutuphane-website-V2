// Suyun altında ve kıyısında kalan her yüzeyin ışığı (isik.ts'deki `bagla` bunu bütün malzemelere ekler): suyun renge göre
// emmesi, dipte oynayan ışık ağı, su çizgisindeki ıslaklık ve suyun tekne karnına, tavana yansıttığı gezinen ışık.
// Suyu olmayan sahnede uSuY çok aşağıdadır, hiçbir dal çalışmaz.
import * as T from 'three';
import type { SahneVeri } from './tipler';

/** Sahnelerin paylaştığı su birimleri; değerlerini Deniz doldurur. */
export const suBirimleri = () => ({
  /** Su yüzünün yüksekliği (m); su yoksa çok aşağıda */
  uSuY: { value: -1e6 },
  /** Kanal başına sönüm (1/m) ve derin suyun geri verdiği ışık oranı */
  uSuSon: { value: new T.Vector3(1, 1, 1) },
  uSuDerin: { value: new T.Vector3() },
  /** Güneşin su düzlemine düşürdüğü ışınım (ışınım × sin yükseklik); iç mekânda sıfır */
  uSuGunes: { value: new T.Vector3() },
  /** Işık ağı dokusu; x: 1/döşeme boyu, y: dipteki gücü, z: su üstüne yansıyanın gücü, w: yansıyanın erişimi (m) */
  uKostik: { value: null as T.Texture | null },
  uKostikA: { value: new T.Vector4(0.2, 0, 0, 1) },
  /** Suyun kumsala tırmanma genliği (m) */
  uKiyi: { value: 0 },
  /** 1: suda yüzen gövde (içi kurudur; yukarı bakan yüzeyi su altında sayılmaz) */
  uYuzer: { value: 0 },
});

/**
 * Uzaktan, yatık açıyla bakılan su (c: bakışın dikliği, d: su yüzüne uzaklık). Burada su altındaki yüzey, suyun gök yansımasını
 * baştan taşır ve su gölgelendiricisi ekran görüntüsü yerine hesaplanmış dibi kullanır: çok örnekli yüzeyde öndeki kıyının,
 * insanın, halatın kenar pikseli arkadaki koyu diple karışıp siyah çizgi çekmez. İki taraf aynı işlevi kullanmalıdır.
 */
export const SU_YATIK = /* glsl */ `
float suYatik(float c,float d){return smoothstep(.44,.2,c)*smoothstep(14.,38.,d);}`;

/** Suyun kumsala tırmanıp çekilmesi (-1,3..1,3): su yüzü ve kumun ıslaklığı aynı işlevi okur. uKiyi: genliği (m). */
export const SU_KIYI = /* glsl */ `
uniform float uKiyi;
float kiyiYuk(vec2 p,float t){float a=t*.85+p.x*.13+p.y*.17+1.7*sin(p.x*.031-p.y*.043);return sin(a)+.3*sin(a*.47+p.x*.41-p.y*.33);}`;

/** isik.ts `bagla` içinde SIS, GOLGE ve ortamIsik'ten sonra gelir. */
export const SU_ISIK = /* glsl */ `
uniform float uSuY,uYuzer;uniform vec3 uSuSon,uSuDerin,uSuGunes;uniform vec4 uKostikA;uniform sampler2D uKostik;
${SU_YATIK}${SU_KIYI}
vec3 gSu=vec3(1.);
float suAltta(vec3 yer,vec3 n){float h=uSuY-yer.y;return uYuzer>.5?h*step(n.y,.35):h;}
/** Ağın dokudan okunacak düzeyi: pikselin ayak izi ya da istenen yumuşaklık (türev, dallardan önce alınır) */
float agDuzey(vec3 yer){vec3 a=dFdx(yer),b=dFdy(yer);return log2(max(sqrt(max(dot(a,a),dot(b,b)))*uKostikA.x*256.,1e-3));}
/** Işık ağı, ortalaması 1. İki ölçeğin çakıştığı yerde parlar: tek katman yüzme havuzu gibi düzgün bir petek olur. */
float isikAgi(vec2 q,float l){
  float a=textureLod(uKostik,q,l).r,b=textureLod(uKostik,vec2(q.y*.47-q.x*.28,-q.x*.47-q.y*.28)+.37,l-.9).r;
  return min(1.28*sqrt(a*b),4.);
}
/** Su çizgisi: az üstü ıslak ve koyu, altı yosunlu. Kumsalda ıslaklık, suyun son tırmandığı yere kadar uzanır. */
void suBoya(vec3 yer,vec3 n,inout vec3 renk,inout float puruz){
  float h=yer.y-uSuY;if(h>.75||uSuY<-1e5)return;
  if(uYuzer>.5&&n.y>.35)return;
  float o=.5+.5*sin(yer.x*1.7+yer.z*2.3)*sin(yer.x*.6-yer.z*.9+1.),dik=1.-smoothstep(.55,.95,n.y);
  float ust=.05+uKiyi*(2.5+1.1*o),isl=1.-smoothstep(mix(ust*.35,.02,dik),mix(ust,.2+.28*o,dik),h);
  // Yeni ıslanan kum ayna gibidir; su çekildikçe donuklaşır
  float yeni=(1.-dik)*smoothstep(.01,.05,uKiyi)*smoothstep(.05,-.02,h-uKiyi*(1.1+.5*kiyiYuk(yer.xz,uZaman-.9)));
  renk*=mix(1.,.45,isl);puruz=mix(puruz,min(puruz,mix(mix(.78,.5,dik),.46,yeni)),isl*(1.-step(h,0.)));
  renk*=mix(vec3(1.),vec3(.46,.5,.36),dik*smoothstep(.06+.05*o,-.12,h));
}
/** Dolaysız güneşin su altındaki payı: emilme ve ışık ağı (derinleştikçe yayılır, birkaç metrede dağılıp gider) */
void suGunes(vec3 yer,vec3 n){
  gSu=vec3(1.);float l=agDuzey(yer),h=suAltta(yer,n);if(h<=0.)return;
  vec3 g=uGunesYon;float s=h/sqrt(1.-(1.-g.y*g.y)/1.777);vec2 q=(yer.xz+g.xz*(s*.75))*uKostikA.x;
  // Esintinin durgun bıraktığı yerde ağ belirgin, pürüzlü yerde silik
  float le=smoothstep(.72,1.3,textureLod(uKostik,yer.xz*.017+uZaman*.006,4.).r);
  float k=uKostikA.y*(.15+.7*le)*smoothstep(.02,.35,h)*exp(-h*.5)*(1.-smoothstep(2.,4.,h))*(.3+.7*abs(n.y));
  l=max(l,log2(h*1.9+.4)+.6);
  // Kırmızı ve mavi kıl payı ayrı kırılır
  vec3 ag=vec3(isikAgi(q+.0022,l),isikAgi(q,l),isikAgi(q-.0026,l));
  gSu=exp(-uSuSon*s)*mix(vec3(1.),ag,k);
}
/** Dolaylı ışık: su altında söner; kapalı mekânda ışık ağı da dolaylı ışığı böler. Su üstünde, suyun yansıttığı ışık gezinir. */
vec3 suDolayli(vec3 yer,vec3 n,vec3 isik){
  float l=agDuzey(yer),h=suAltta(yer,n);
  if(h>0.){
    // Kapalı mekânda ışık haritası suyun altını karanlık bilir; dibe inen ışık, su yüzündeki ortam ışığından alınır
    if(uSuGunes.y<=0.)isik=max(isik,ortamIsik(vec3(yer.x,uSuY+.3,yer.z),vec3(n.x,abs(n.y),n.z))*.85);
    vec3 r=isik*exp(-uSuSon*h*1.15);if(uSuGunes.y<=0.&&uKostikA.y>0.)r*=mix(1.,isikAgi(yer.xz*uKostikA.x+yer.y*.21,max(l,1.6)),.5*uKostikA.y*smoothstep(.03,.3,h));return r;}
  float u=-h/uKostikA.w;if(uKostikA.z<=0.||u>=1.)return isik;
  if(uSuGunes.y<=0.){
    // Kapalı mekân: kandil ışığı sudan seker. Kemerin karnında iri ve yumuşak, duvarda ve sütunda (kendi düzleminde) suya yakın
    float al=clamp(.5-n.y*.7,0.,1.),dz=abs(n.y);vec2 k=n.xz*n.xz+1e-4;k/=k.x+k.y;
    float tv=isikAgi(yer.xz*uKostikA.x*.5,max(l,2.3));tv*=mix(.45,1.,smoothstep(.75,1.25,textureLod(uKostik,yer.xz*.045+uZaman*.01,4.).r))*tv;
    vec2 dk=vec2(uKostikA.x*1.15,uKostikA.x*1.9);float dv=k.y*isikAgi(yer.xy*dk,max(l,2.6))+k.x*isikAgi(yer.zy*dk+.31,max(l,2.6));
    return isik*(1.+uKostikA.z*al*mix((dv-.85)*exp(h*.62),(.95*tv-.5)*(1.-u),smoothstep(.25,.7,dz)));
  }
  float w=(1.-u)*(1.-u)*smoothstep(0.,.02,u);
  vec3 g=uGunesYon;vec2 e=yer.xz+g.xz*(-h/max(g.y,.12));vec3 yn=normalize(vec3(g.x,-g.y,g.z));
  float al=max(dot(n,yn)+.12,0.);if(al<=0.)return isik;
  float fr=.03+.97*pow(1.-g.y,5.);
  return isik+uSuGunes*(3.2*fr*al*w*uKostikA.z*sabitGolge(vec3(e.x,uSuY+.05,e.y),vec3(0.,1.,0.)))*isikAgi(e*uKostikA.x*.8,max(l,1.6));
}
/** Suyun içinden bakış: yüzeyden noktaya kadar olan su, rengini emer ve kendi rengini ekler. */
vec3 suPerde(vec3 renk,vec3 yer,vec3 n,vec3 ust){
  float h=suAltta(yer,n);if(h<=0.)return renk;
  vec3 b=cameraPosition-yer;float d=length(b),c=b.y/d,s=h/sqrt(1.-(1.-c*c)/1.777);vec3 T=exp(-uSuSon*s);
  // Suyun kendi rengi bütün yoldan gelir: dipteki gölge onu ancak yarı yarıya keser (yüzeydeki gövde rengiyle aynı)
  renk=renk*T+uSuDerin*(ust+uSuGunes*mix(.6,1.,gSabit))*.31831*(1.-T*T);
  float w=suYatik(c,d*(1.-h/max(b.y,h+.01)));
  return mix(renk,ust*.31831,w*(.02+.42*pow(1.-max(c,0.),3.3)));
}`;

export type SuTur = 'bogaz' | 'halic' | 'liman' | 'koy' | 'sarnic';
/** Suyun optiği: kanal başına sönüm (1/m) ve derin suyun rengi (geri saçtığı ışık oranı, doğrusal). */
const TUR: Record<SuTur, { son: [number, number, number]; derin: [number, number, number] }> = {
  // Boğaz: Karadeniz suyu, 7–9 m görüş; derin camgöbeği-lacivert
  bogaz: { son: [0.56, 0.21, 0.19], derin: [0.005, 0.0225, 0.0245] },
  // Haliç: dereler ve plankton; daha yeşil
  halic: { son: [0.62, 0.21, 0.29], derin: [0.0225, 0.048, 0.0305] },
  // Liman: karıştırılmış çamur, zift, ot
  liman: { son: [1.15, 0.7, 0.92], derin: [0.027, 0.047, 0.036] },
  // Dere ağzı koyu: sığ, silt dolu
  koy: { son: [1.25, 0.95, 1.35], derin: [0.046, 0.05, 0.029] },
  // Sarnıç: içme suyu, neredeyse renksiz; karanlık yalnız derinlikten gelir
  sarnic: { son: [0.38, 0.13, 0.15], derin: [0.0016, 0.0036, 0.0032] },
};
const dogru = (h: string) => new T.Color(h).toArray() as [number, number, number];
/** `tur` verilmemişse eski üç alandan (renk, sig, berrak) türetilir. */
export function suOptik(o: NonNullable<SahneVeri['deniz']>) {
  const t = o.tur ? TUR[o.tur] : null;
  const sig = dogru(o.sig ?? '#3d7f7a');
  const ust = Math.max(...sig);
  const b = o.berrak ?? 0.55;
  return {
    son: new T.Vector3(...(o.sonum ?? t?.son ?? (sig.map((x) => b * (0.25 - 0.5 * Math.log(Math.max(x / ust, 0.02)))) as [number, number, number]))),
    derin: new T.Vector3(...(t && !o.derinRenk ? t.derin : dogru(o.derinRenk ?? o.renk ?? '#0d3a44'))),
  };
}
