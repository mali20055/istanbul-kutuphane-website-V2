// Ot: dünyaya çakılı karolar. İşlemci yalnız kameranın gördüğü karoların listesini verir; her öbeğin yeri, türü ve boyu gölgelendiricide
// karesinin numarasından hesaplanır, yer de öbeğin gölgesini aynı hesapla düşürür (zemin.ts otDip). Yakında tek tek yaprak ve dipte kısa
// sürgün, birkaç metreden sonra aynı öbeğin üç çapraz kıvrık kartı, uzakta seyrek iri kart; en uzakta yerin kendi rengi. Türler: kısa çimen,
// yabani yulaf ve arpa, geniş yapraklı ot, kurumuş sap; ilkbaharda gelincik, papatya, hardal. Çakıl da aynı düzenle saçılır.
import * as T from 'three';
import { bagla, type IsikBirimleri } from './isik';
import { OT_KARE, OT_RENK, type YerHam, type YerHarita } from './zemin';
import type { Seviye } from '@/components/tarih3d/kalite';

const rast = (t: number) => {
  let a = t;
  return () => ((a = (a * 16807) % 2147483647), a / 2147483647);
};
interface Halka {
  /** Karenin boyu (OT_KARE katı) ve karonun kenarındaki kare sayısı */
  kare: number;
  n: number;
  /** Öbekteki yaprak ve boğumu; 0 boğum: o kadar çapraz kart. Dipteki kısa sürgün sayısı */
  yaprak: number;
  bogum: number;
  dip: number;
  /** Yaprak kalınlığı ya da kartın eni (m) */
  en: number;
  /** Belirme başı ve sonu, sönme başı ve sonu (m) */
  ac: [number, number];
  kapa: [number, number];
}
const HALKA: Record<Seviye, Halka[]> = {
  yuksek: [
    { kare: 1, n: 5, yaprak: 18, bogum: 3, dip: 56, en: 1, ac: [-2, -1], kapa: [4.5, 8.5] },
    { kare: 1, n: 14, yaprak: 3, bogum: 0, dip: 0, en: 0.44, ac: [3.2, 7], kapa: [23, 34] },
    { kare: 3, n: 18, yaprak: 2, bogum: 0, dip: 0, en: 1.5, ac: [19, 32], kapa: [76, 112] },
  ],
  dengeli: [
    { kare: 1, n: 5, yaprak: 11, bogum: 2, dip: 20, en: 1.2, ac: [-2, -1], kapa: [3.2, 6.4] },
    { kare: 1, n: 14, yaprak: 2, bogum: 0, dip: 0, en: 0.5, ac: [2, 5], kapa: [18, 28] },
    { kare: 3, n: 18, yaprak: 2, bogum: 0, dip: 0, en: 1.6, ac: [15, 26], kapa: [56, 84] },
  ],
  hafif: [{ kare: 1.6, n: 10, yaprak: 2, bogum: 0, dip: 0, en: 0.62, ac: [0.4, 1.6], kapa: [13, 21] }],
};

/** Karttaki öbekler: sık çimen, karışık, yabani yulaf, arpa, geniş yaprak, kurumuş sap ve çanak, uzun çayır otu, seyrek uzun ot */
const KN = 8;
let kart: T.DataTexture | null = null;
/**
 * Ot kartı: yan yana sekiz öbek. Yaprak yaprak çizilir; R yaprağın tonu, G dipten uca, B başak, A örtü. Küçük doku düzeylerinde örtü oranı
 * korunur: ot uzakta eriyip yok olmaz.
 */
function* kartUret(): Generator<void, void> {
  if (kart) return;
  const [W, H] = [2048, 256];
  const q = W / KN;
  const t = new Float32Array(W * H * 4);
  const r = rast(4099);
  let [x0, x1] = [0, 0];
  const nokta = (x: number, y: number, en: number, ton: number, u: number, bas: number) => {
    for (let j = Math.max(0, Math.round(y - 0.4)); j <= Math.min(H - 3, Math.round(y + 0.4)); j++)
      for (let i = Math.max(x0, Math.floor(x - en - 1)); i <= Math.min(x1 - 1, Math.ceil(x + en + 1)); i++) {
        const a = Math.min(1, en + 0.5 - Math.abs(i - x));
        if (a <= 0) continue;
        const o = (j * W + i) * 4;
        // Orta damar açık, bir yanı gölgeli
        const s = ton * (0.82 + 0.18 * Math.max(0, 1 - Math.abs(i - x) / (en * 0.35 + 0.4)) - 0.16 * Math.max(0, (i - x) / (en + 0.5)));
        const b = Math.max(a, 1 - t[o + 3]!);
        t[o] = t[o]! * (1 - b) + s * b;
        t[o + 1] = t[o + 1]! * (1 - b) + u * b;
        t[o + 2] = t[o + 2]! * (1 - b) + bas * b;
        t[o + 3] = Math.max(t[o + 3]!, a);
      }
  };
  const sap = (bx: number, by: number, boy: number, yat: number, sark: number, en: number, ton: number, o: { yaprak?: boolean; bas?: number; u0?: number } = {}) => {
    const say = Math.ceil(boy * 2.2);
    const P: [number, number] = [bx, by];
    for (let s = 0; s <= say; s++) {
      const u = s / say;
      const aci = yat * (0.25 + 0.75 * u) + sark * u * u * u;
      P[0] += (Math.sin(aci) * boy) / say;
      P[1] += (Math.cos(aci) * boy) / say;
      const g = o.yaprak ? Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.9)) : 1 - 0.85 * u * u;
      nokta(P[0], P[1], Math.max(0.45, en * g), ton, Math.min(1, Math.max(0, P[1] / (H * 0.9))), o.bas ?? 0);
    }
    return P;
  };
  for (let k = 0; k < KN; k++) {
    x0 = k * q + 2;
    x1 = (k + 1) * q - 2;
    const say = [64, 50, 26, 30, 20, 13, 44, 17][k]!;
    for (let n = 0; n < say; n++) {
      const on = 0.42 + 0.58 * ((n / say) * 0.6 + r() * 0.4);
      const or = (r() + r() + r()) / 3 - 0.5;
      const bx = k * q + q * (0.5 + or * [1.5, 1.35, 1.1, 1.2, 0.7, 1, 1.25, 1.5][k]!);
      // Öbek ortada uzun, kenarda kısa; boylar çok değişir, hiçbir öbeğin tepesi düz kesilmez
      const ort = 1 - 2.6 * or * or;
      const b = Math.pow(r(), [1.3, 1.5, 0.8, 0.9, 1, 0.7, 1.2, 1][k]!);
      const boy = H * ort * [0.16 + 0.66 * b, 0.16 + 0.68 * b, 0.34 + 0.46 * b, 0.28 + 0.42 * b, 0.25 + 0.45 * b, 0.4 + 0.42 * b, 0.25 + 0.66 * b, 0.35 + 0.55 * b][k]!;
      const yat = or * 1.5 + (r() - 0.5) * 0.45;
      const sark = (r() - 0.5) * [1.7, 1.9, 0.6, 0.5, 1.6, 0.3, 1.9, 1.5][k]!;
      const ton = on * (0.8 + 0.3 * r());
      if (k === 4) {
        sap(bx, 0, boy, yat * 1.3, sark, 4 + 4.5 * r(), ton, { yaprak: true });
        continue;
      }
      if (k === 5) {
        // Kurumuş sap: yukarıda dallanır, uçlarında küçük çanaklar
        const [px, py] = sap(bx, 0, boy * 0.72, yat * 0.5, sark, 1.1 + 0.7 * r(), ton, { bas: 0.35 });
        for (let d = 0; d < 4 + 4 * r(); d++) {
          const [cx, cy] = sap(px, py, boy * (0.12 + 0.2 * r()), (r() - 0.5) * 1.8, 0, 0.7, ton, { bas: 0.5 });
          for (let e = -2; e <= 2; e++) nokta(cx, cy + e * 0.9, 1.7 - Math.abs(e) * 0.4, ton * 0.85, cy / H, 0.9);
        }
        continue;
      }
      const bas = (k === 2 && r() < 0.8) || (k === 3 && r() < 0.8);
      const [px, py] = sap(bx, 0, boy, yat, bas ? sark * 0.5 : sark, bas ? 0.8 : [1.6, 1.7, 1.5, 1.4, 1, 1, 1.6, 1.7][k]! * (0.7 + 0.6 * r()), ton);
      if (!bas) continue;
      if (k === 2)
        // Yulaf: ince dallardan sarkan başakçıklar
        for (let d = 0; d < 7; d++) {
          const yon = d % 2 ? 1 : -1;
          const [cx, cy] = sap(px - yat * d * 2, py - 5 * d + 14, 9 + 8 * r(), yon * (1 + 0.8 * r()), yon * 0.8, 0.5, ton, { bas: 0.7 });
          for (let e = 0; e < 11; e++) nokta(cx + yon * e * 0.25, cy - e, 1.25 * Math.sin((Math.PI * (e + 1)) / 12), ton, cy / H, 1);
        }
      else {
        // Arpa: kılçıklı, fırça gibi başak
        const a = yat + sark * 0.5;
        for (let e = 0; e < 30; e++) nokta(px + Math.sin(a) * e, py + Math.cos(a) * e, 2 * Math.sin(Math.PI * (0.12 + 0.8 * (e / 30))), ton * (0.85 + 0.25 * (e & 1)), py / H, 1);
        for (let d = 0; d < 7; d++) sap(px + Math.sin(a) * d * 4, py + Math.cos(a) * d * 4, 17, a + (d % 2 ? 0.34 : -0.34), 0, 0.42, ton, { bas: 1 });
      }
    }
    yield;
  }
  const D: { data: Uint8Array; width: number; height: number }[] = [];
  let [a, w, h] = [t, W, H];
  let oran = 0;
  const yaz = (en: number, boy: number) => {
    // Eşiğin (0,5) üstünde kalan nokta oranı ilk düzeydeki kadar olsun
    const N = en * boy;
    let esik = 0.5;
    if (!D.length) {
      for (let i = 0; i < N; i++) if (a[i * 4 + 3]! > 0.5) oran++;
    } else {
      // Sıralamak yerine dağılım sayılır: bir milyon noktayı sıralamak kareyi 200 ms tutuyordu
      const K = new Uint32Array(1025);
      for (let i = 0; i < N; i++) K[Math.min(1024, Math.floor(a[i * 4 + 3]! * 1024))]!++;
      const hedef = Math.floor(N * (1 - oran / (W * H)));
      let [say, k] = [0, 0];
      while (k < 1024 && say + K[k]! <= hedef) say += K[k++]!;
      esik = Math.max(0.02, k / 1024);
    }
    const u = new Uint8Array(N * 4);
    const kat = (255 * 0.5) / esik;
    for (let i = 0; i < u.length; i += 4) {
      u[i] = 255 * Math.min(1, a[i]!);
      u[i + 1] = 255 * Math.min(1, a[i + 1]!);
      u[i + 2] = 255 * Math.min(1, a[i + 2]!);
      u[i + 3] = Math.min(255, kat * a[i + 3]!);
    }
    D.push({ data: u, width: en, height: boy });
  };
  yaz(w, h);
  yield;
  while (w > KN && h > 1) {
    const [w2, h2] = [w >> 1, h >> 1];
    const o = new Float32Array(w2 * h2 * 4);
    for (let j = 0; j < h2; j++)
      for (let i = 0; i < w2; i++) {
        let [c0, c1, c2, c3] = [0, 0, 0, 0];
        for (const p of [(j * 2 * w + i * 2) * 4, (j * 2 * w + i * 2 + 1) * 4, ((j * 2 + 1) * w + i * 2) * 4, ((j * 2 + 1) * w + i * 2 + 1) * 4]) {
          const s = a[p + 3]!;
          c0 += a[p]! * s;
          c1 += a[p + 1]! * s;
          c2 += a[p + 2]! * s;
          c3 += s;
        }
        const s = c3 || 1;
        o.set([c3 ? c0 / s : 0.7, c3 ? c1 / s : j / h2, c2 / s, c3 / 4], (j * w2 + i) * 4);
      }
    [a, w, h] = [o, w2, h2];
    yaz(w, h);
    yield;
  }
  kart = new T.DataTexture(D[0]!.data, W, H);
  kart.mipmaps = D;
  kart.generateMipmaps = false;
  kart.minFilter = T.LinearMipmapLinearFilter;
  kart.magFilter = T.LinearFilter;
  kart.anisotropy = 4;
  kart.needsUpdate = true;
}

const ENCOK = 64;
const ORTAK = /* glsl */ `
uniform vec2 hK[${ENCOK}];uniform vec3 hS;uniform sampler2D uYer,uTepe,uYerRenk,uYerIsik,uOrtam;uniform vec4 uYerAlan,uTepeAlan,hA,uOrtamAlan;uniform vec2 uYerTaban;uniform highp sampler3D uGur;uniform float uZaman,uOrtamGuc,uGolgeVar;uniform highp sampler2DShadow uGolge;uniform mat4 uGolgeM;uniform vec3 uGunesYon;
varying vec3 vIsik;varying float vGol;
${OT_RENK}
// Örneğin dünyadaki karesi: karo listesinden ve örneğin sırasından
ivec2 hucre(){int n=int(hS.y),i=gl_InstanceID,c=i%(n*n);return ivec2(hK[i/(n*n)])*n+ivec2(c%n,c/n);}
vec4 yerAl(vec2 p,out vec4 renk,out float kenar){vec2 q=(p-uYerAlan.xy)*uYerAlan.zw;if(q.x<.004||q.y<.004||q.x>.996||q.y>.996){renk=vec4(0.);kenar=0.;return vec4(-500.,0.,0.,0.);}
 // Haritanın ucunda düz bir kesik olmaz: son dilimde öbek öbek seyrelir
 kenar=smoothstep(.01,.085,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));renk=textureLod(uYerRenk,q,0.);renk.rgb*=renk.rgb;vec4 y=textureLod(uYer,q,0.);y.r+=uYerTaban.x;return y;}
float yukAl(vec2 p,float y){vec2 q=(p-uYerAlan.xy)*uYerAlan.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return y;float h=textureLod(uYer,q,0.).r;return h>-400.?h+uYerTaban.x:y;}
float ustu(vec2 p){vec2 q=(p-uTepeAlan.xy)*uTepeAlan.zw;return q.x<0.||q.y<0.||q.x>1.||q.y>1.?-900.:textureLod(uTepe,q,0.).r+uYerTaban.y;}
// Dibin ışığı: altındaki yerin pişmiş ışığı ve sabit güneş gölgesi
void dipIsik(vec3 K){vec2 q=(K.xz-uYerAlan.xy)*uYerAlan.zw;vec4 i=textureLod(uYerIsik,q,0.);vIsik=i.a>.5?i.rgb:textureLod(uOrtam,clamp((K.xz-uOrtamAlan.xy)*uOrtamAlan.zw,.006,.994)*vec2(1.,.5),0.).rgb*uOrtamGuc;
 vGol=1.;if(uGolgeVar>.5){vec4 g=uGolgeM*vec4(K+uGunesYon*.12+vec3(0.,.06,0.),1.);if(g.x>.002&&g.y>.002&&g.x<.998&&g.y<.998&&g.z<1.)vGol=textureLod(uGolge,g.xyz,0.);}}
// Alçak taşın (kaldırım, basamak) kenarında pay bırakılır: haritanın noktası iridir
bool tasli(vec2 m,float y){float ad=.75/(uTepeAlan.z*float(textureSize(uTepe,0).x));for(int i=0;i<4;i++){float a=ustu(m+(i<2?vec2(ad,0.):vec2(0.,ad))*(i%2==0?1.:-1.))-y;if(a>.05&&a<.7)return true;}return false;}
// Rüzgâr: ağır ağır ilerleyen esinti dalgası ve yaprağın kendi titremesi
vec2 esinti(vec2 p,float s){float a=textureLod(uGur,vec3(p*.021-vec2(.052,.019)*uZaman,.33),0.).r,b=textureLod(uGur,vec3(p*.09-vec2(.16,.05)*uZaman,.71),0.).g;float g=.1+.75*smoothstep(.3,.85,a)*(.45+.8*b);return vec2(g,sin(uZaman*(2.3+s*2.)+s*40.+p.x*1.7)*.05*(.5+g));}
`;
const YAPRAK = (v: string) =>
  (ORTAK +
    `attribute vec4 aYaprak;attribute vec3 aUc;varying vec3 vOt,vDip,vYn;varying vec3 vUc;varying float vUzk;
vec3 otKur(out vec3 n){
  ivec2 cn=hucre();float kr=hS.x;vec3 h0=otHash(cn,0),h1=otHash(cn,1);
  vec2 m=(vec2(cn)+.16+.68*h0.xy)*kr;vec3 yok=vec3(m.x,-900.,m.y);n=vec3(0.,1.,0.);vUzk=0.;
  vec4 rk;float ke;vec4 y=yerAl(m,rk,ke);if(y.r<-400.||y.g<.015)return yok;
  bool dip=aUc.z>.5;float s1=h1.x,s2=aYaprak.w,ku=otSik(m),yog=otYog(y.g,ku),T=ustu(m);
  // Duvar ve set dibinde, süpürülmeyen köşede yabani ot tutunur
  if(yog<.3&&uOt.w>0.){vec2 o=vec2(cos(s1*44.),sin(s1*44.))*.45;if(ustu(m+o)>y.r+.38)yog=max(yog,uOt.w*.55*(1.-.8*y.b)*step(.5,ku+.2*s1));}
  yog*=ke;
  if(T>y.r+.05||yog<(dip?s2*.4+.01:h0.z*.92+.03)||tasli(m,y.r))return yok;
  float c=cos(h1.y*6.2832),e=sin(h1.y*6.2832);
  #ifdef KART
   vec2 p=m;
  #else
   vec2 p=dip?(vec2(cn)+aYaprak.xy)*kr:m+mat2(c,e,-e,c)*aYaprak.xy;
  #endif
  vec3 K=vec3(p.x,yukAl(p,y.r),p.y);if(abs(K.y-y.r)>.35)return yok;
  float uz=distance(cameraPosition,K),f=smoothstep(hA.x,hA.y,uz)*(1.-smoothstep(hA.z*(dip?.6:1.),hA.w*(dip?.75:1.),uz));
  #ifdef KART
   f=clamp((f-fract(s1*17.3+h1.z)*.9)*6.,0.,1.);f*=.4+.6*f;
  #else
   f=clamp(f*1.6-s2*.6,0.,1.);
  #endif
  if(f<=.15)return yok;
  // Tür: uzun otlar öbek öbek durur, çevrelerinde boy giderek kısalır
  float by=smoothstep(.3,.72,textureLod(uGur,vec3(m*.19,.37),0.).r),kuru=otKuru(m,(s1-.5)*.4),gri=step(.83,fract(s1*31.7+s2*.3));
  float gen=step(.955-.03*by,fract(s1*13.7))*step(kr,.5),uzn=step(1.-(.1+.55*uOt.y)*by*1.35,fract(s1*5.3+.2))*(1.-gen);
  float bo=uOt.x*mix(mix(.06,.15,h1.z)*(.55+.75*by),mix(.24,.48,h1.z*h1.z)*(.5+.62*by),uzn)*(.8+.4*ku);bo=mix(bo,bo*.5+.045,gen)*f;
  float ya=aYaprak.z+h1.y*6.2832,t=aUc.y;vec2 d=vec2(cos(ya),sin(ya)),w=esinti(K.xz,s2);
  vec3 ye=mix(vec3(.062,.076,.02),vec3(.112,.124,.036),s2),sm=mix(mix(vec3(.165,.13,.07),vec3(.27,.218,.122),s2),vec3(.165,.148,.115),gri);ye=mix(ye,vec3(.05,.082,.022),gen);kuru*=1.-.75*gen;
  // Dibi, altındaki yerin rengine karışır: sap topraktan çıkar
  vec3 yr=rk.rgb*(.62+.3*ku);
  #ifdef KART
   float uk=smoothstep(12.,48.,uz),kb=max(bo*(uzn>.5?1.25:gen>.5?1.5:1.5),.05*kr)*(.82+.36*fract(s2*7.3))*(kr>.9?1.25:1.),kn;
   {float q=fract(s1*29.+s2*3.);kn=uzn>.5?(q<.32?2.:q<.56?3.:q<.7?5.:7.):gen>.5?4.:q<.36?0.:q<.72?1.:6.;}
   float ken=hS.z*(.72+.5*fract(s2*5.1))*(uzn>.5?.95:1.);vec2 kd=vec2(-d.y,d.x);p=m+d*(fract(s2*11.)-.5)*ken*.42+kd*(fract(s2*19.)-.5)*ken*.3;
   // Kart üç sütundur: her sütun kendi yerine basar, yamaçta alttan açık kalmaz; ortası önde, kenarları geride kıvrıktır
   vec2 kp=p+kd*aUc.x*ken*.5-d*abs(aUc.x)*ken*.12;if((kr<.9)&&ustu(kp)-K.y>.05&&ustu(kp)-K.y<.7)return yok;
   float ky=yukAl(kp,K.y);if(abs(ky-K.y)>.3)ky=K.y;
   vec2 eg=d*(.1+.35*(fract(s2*3.7)-.3))+vec2(.93,.34)*w.x*.5+kd*w.y;
   n=normalize(vec3(d.x*.5+kd.x*aUc.x*.3,1.,d.y*.5+kd.y*aUc.x*.3));
   vOt=mix(mix(ye,sm,clamp(kuru+uzn*.35*uOt.y,0.,1.)),otOrta(otKuru(m,0.),ku)*1.35,uk*.75);vDip=yr;vUzk=uk;
   vUc=vec3((kn+.5+aUc.x*(fract(s2*23.)>.5?.49:-.49))*${(1 / KN).toFixed(4)},t,clamp(kuru,0.,1.));vYn=n;K=vec3(kp.x,ky,kp.y);dipIsik(K);
   return K+vec3(eg.x*t*t,t,eg.y*t*t)*kb-vec3(0.,.012+.02*step(.9,kr),0.);
  #else
   if(dip){bo=(.016+.05*s2*s2)*(.6+.8*ku)*f;uzn=gen=0.;kuru=clamp(kuru+.25*(s2-.3),0.,1.);}
   float en=mix(hS.z*mix(.004,.0025,uzn),.0085+.002*hS.z,gen)*(.7+.6*fract(s2*3.3));if(dip)en=.0019*hS.z;
   float boy=bo*(uzn>.5?.55+.55*s2:.45+.75*s2),eg=mix(.3+.75*fract(s2*7.7),.16+.5*s2*s2,uzn);eg=mix(eg,1.3,gen);vec2 ej=d*eg+(vec2(.93,.34)*w.x*1.05+vec2(-d.y,d.x)*w.y)*(.5+1.1*uzn);
   float yt=length(ej),k=1./sqrt(1.+.55*yt*yt);
   vec3 q=vec3(ej.x*t*t,t-.28*yt*t*t,ej.y*t*t)*k*boy,g=normalize(vec3(ej.x*2.*t,1.-.56*yt*t,ej.y*2.*t)),yan=normalize(vec3(-d.y,0.,d.x)+vec3(.001));
   // İnce yaprak uzakta pikselin altına inmesin
   float genis=max(en*(gen>.5?sin(3.1416*min(1.,.2+t*.78)):1.-t*t*.9),uz*.0004*(1.-t));
   q+=yan*aUc.x*genis;n=normalize(cross(yan,g)+yan*aUc.x*.55);if(n.y<0.)n=-n;n=normalize(mix(n,vec3(0.,1.,0.),.4));
   vec3 r=mix(ye,sm,clamp(kuru*(.35+.8*t),0.,1.));r=mix(r,sm*1.05,uzn*smoothstep(.55,1.,t)*.7);r*=.72+.5*fract(s2*9.7+s1);
   vOt=r;vDip=yr;vUc=vec3(t,dip?1.:0.,0.);vYn=n;dipIsik(K);
   return K+q-vec3(0.,.006,0.);
  #endif
}
` +
    v)
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal;vIsik=vec3(0.);vGol=1.;vec3 otYer=otKur(objectNormal);')
    .replace('#include <begin_vertex>', 'vec3 transformed=otYer;');
/** Dipteki yerle aynı ışık: pişmiş ışık ve güneş gölgesi köşeden gelir. */
const DIP_ISIK = (f: string) =>
  ('varying vec3 vIsik;varying float vGol;\n' + f)
    .replace('gSabit=sabitGolge(vDunya,normalize(vDunyaN)*(gl_FrontFacing?1.:-1.))', 'gSabit=vGol')
    .replace('dolayli=ortamIsik(vDunya,dunyaN);', 'dolayli=vIsik*uTitresim;');
/** Işığı geçiren yaprak: güneşe karşı bakılınca içinden hafifçe parlar; dipte, sıklığın içinde gölge koyulaşır. */
const YAPRAK_P = (f: string) =>
  DIP_ISIK(
    ('varying vec3 vOt,vDip,vYn;varying vec3 vUc;varying float vUzk;uniform sampler2D uKart;float otUc=1.,otKap=1.;\n' + f)
      .replace(
        '#include <color_fragment>',
        `#ifdef KART
  {vec4 k=texture2D(uKart,vUc.xy);
   #ifdef ALPHA_TO_COVERAGE
    otKap=clamp((k.a-.5)/max(fwidth(k.a),.08)+.5,0.,1.);if(otKap<.06)discard;diffuseColor.a=otKap;
   #else
    if(k.a<.5)discard;
   #endif
   otUc=k.g;vec3 r=mix(vOt,mix(vec3(.112,.118,.04),vec3(.2,.155,.085),vUc.z),k.b*.8)*(.4+.72*k.r);diffuseColor.rgb=mix(vDip,r,smoothstep(.02,.26,k.g))*mix(.6+.4*smoothstep(0.,.5,k.g),.9,vUzk*.8);}
 #else
  otUc=vUc.x*(1.-vUc.y);diffuseColor.rgb=mix(vDip,vOt,mix(smoothstep(.0,.3,vUc.x),.35+.65*vUc.x,vUc.y))*mix(.5+.5*smoothstep(0.,.55,vUc.x),.62+.38*vUc.x,vUc.y);
 #endif`,
      )
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(normalize(vYn),0.)).xyz);')
      .replace(
        '#include <lights_fragment_begin>',
        `#include <lights_fragment_begin>
 #if NUM_DIR_LIGHTS>0
  {float ge=.25+1.5*pow(clamp(dot(normalize(-vViewPosition),directLight.direction),0.,1.),3.);reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(1.08,1.1,.75)*ge*.2*smoothstep(.05,.6,otUc);}
 #endif`,
      ),
  );

const CICEK = (v: string) =>
  (ORTAK +
    `attribute vec4 aYaprak;varying vec3 vOt,vDip,vYn;varying vec3 vUc;varying float vUzk;
vec3 otKur(out vec3 n){
  ivec2 cn=hucre();vec3 h0=otHash(cn,5);float kr=hS.x,s=h0.z;vUzk=0.;n=vec3(0.,1.,0.);vec2 m=(vec2(cn)+h0.xy)*kr;vec3 yok=vec3(m.x,-900.,m.y);vec4 rk;float ke;vec4 y=yerAl(m,rk,ke);
  // Kır çiçeği öbek öbek açar: bir yerde gelincik, başka yerde papatya ya da hardal
  float ob=textureLod(uGur,vec3(m*.05,.9),0.).b,tu=textureLod(uGur,vec3(m*.03,.47),0.).r+(fract(s*7.)-.5)*.35;
  if(y.g*uOt.z<.35||y.g*uOt.z*hS.z*ke<fract(s*3.71)||ob<.52-.3*hS.z*fract(s*11.3)||ustu(m)>y.r+.05)return yok;
  vec3 K=vec3(m.x,y.r,m.y);float uz=distance(cameraPosition,K),f=1.-smoothstep(hA.z,hA.w,uz+s*6.);if(f<=0.)return yok;
  bool ge=tu>.56,ha=tu<.4;float bo=uOt.x*(ge?.28:ha?.4:.19)*(.75+.5*fract(s*5.1))*f,ca=(ge?.023:ha?.01:.013)*(.8+.4*fract(s*17.))*f;
  vec2 w=esinti(m,s);float a=s*97.;vec2 eg=vec2(cos(a),sin(a))*.16+vec2(.93,.34)*w.x*.5+w.y;vec3 tp=vec3(eg.x,1.,eg.y)*bo;
  vec3 r;vec3 q;
  if(aYaprak.w<.5){float t=aYaprak.y;vec3 yn=normalize(vec3(cameraPosition.z-K.z,0.,K.x-cameraPosition.x));q=vec3(eg.x*t*t,t,eg.y*t*t)*bo+yn*aYaprak.x*max(.0014,uz*.0004);r=vec3(.075,.105,.03);vUc=vec3(.6,0.,0.);}
  else{float ru=aYaprak.x,fi=aYaprak.y;vec3 ek=normalize(vec3(eg.x*.9,1.,eg.y*.9)),sx=normalize(cross(ek,vec3(.3,0.,.95))),sz=cross(sx,ek);float ci=ge?.55:ha?.2:.08;
   q=tp+(sx*cos(fi)+sz*sin(fi))*ru*ca+ek*ca*(ci*ru*ru*aYaprak.z);n=normalize(ek*.9+(sx*cos(fi)+sz*sin(fi))*-.35*ru);
   vec3 ic=ge?vec3(.012,.008,.01):vec3(.6,.36,.03),di=ge?mix(vec3(.3,.022,.012),vec3(.22,.014,.014),fract(s*31.))*(.7+.3*ru):ha?vec3(.46,.36,.04):vec3(.55,.54,.5);r=mix(ic,di,smoothstep(.2,.42,ru));vUc=vec3(1.,0.,0.);}
  vOt=r;vDip=rk.rgb;vYn=n;dipIsik(K);return K+q;}
` +
    v)
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal;vIsik=vec3(0.);vGol=1.;vec3 otYer=otKur(objectNormal);')
    .replace('#include <begin_vertex>', 'vec3 transformed=otYer;');

const CAKIL = (v: string) =>
  (ORTAK +
    `varying vec3 vOt,vTas;
vec3 takKur(out vec3 n){
  ivec2 cn=hucre();vec3 h0=otHash(cn,7),h1=otHash(cn,8);float kr=hS.x,s=h0.z;n=vec3(0.,1.,0.);vec2 m=(vec2(cn)+h0.xy)*kr;vec3 yok=vec3(m.x,-900.,m.y);vec4 rk;float ke;vec4 y=yerAl(m,rk,ke);
  float ob=textureLod(uGur,vec3(m*.16,.27),0.).r;if(rk.a*hS.z*ke*(.12+1.6*ob*ob)<h1.x||ustu(m)>y.r+.05)return yok;
  // Boy dağılımı: çoğu fındık, pek azı yumruk kadar; gözün seçemeyeceği kadar uzaktaki çizilmez
  vec3 K=vec3(m.x,y.r,m.y);float uz=distance(cameraPosition,K),q=h1.y,b=.005+.011*q+.034*pow(q,10.);b*=1.-smoothstep(hA.z,hA.w,uz+s*4.);if(b<uz*.0009)return yok;
  float a=h1.z*6.2832,c=cos(a),e=sin(a),eg=(fract(s*77.)-.5)*.9;vec3 o=vec3(.8+.5*fract(s*9.3),.42+.36*fract(s*3.1),.72+.45*fract(s*41.));
  mat3 M=mat3(c,0.,-e,0.,1.,0.,e,0.,c)*mat3(1.,0.,0.,0.,cos(eg),sin(eg),0.,-sin(eg),cos(eg));
  // Yuvarlak değil, kırık ve aşınmış: birkaç düz yüz kesilir
  vec3 P=normalize(position);{vec4 g=textureLod(uGur,P*.06+s*7.,0.);P*=.82+.5*(g.r-.3);for(int i=0;i<4;i++){vec3 z=normalize(vec3(sin(s*71.+float(i)*2.4),cos(s*37.+float(i)*4.1)*.8,sin(s*53.+float(i)*5.3)));float u=dot(P,z)-.66;if(u>0.)P-=z*u*.9;}}
  n=normalize(M*(normalize(P)/o));vec3 t=fract(s*13.9)<.5?vec3(.27,.232,.18):fract(s*13.9)<.8?vec3(.175,.137,.097):vec3(.15,.134,.112);
  vTas=P*.9+s*19.;vOt=mix(rk.rgb*.55,mix(rk.rgb*1.2,t,.7)*(.7+.6*fract(s*61.)),smoothstep(-.55,.1,P.y));dipIsik(K);
  return K+M*(P*o*b)+vec3(0.,b*.1,0.);}
` +
    v)
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal;vIsik=vec3(0.);vGol=1.;vec3 takYer=takKur(objectNormal);')
    .replace('#include <begin_vertex>', 'vec3 transformed=takYer;');
const CAKIL_P = (f: string) =>
  DIP_ISIK(
    ('varying vec3 vOt,vTas;uniform highp sampler3D uGur;\n' + f)
      .replace('#include <color_fragment>', '{vec4 g=texture(uGur,vTas*.21),k=texture(uGur,vTas*.71);diffuseColor.rgb=vOt*(.62+.5*g.r+.34*k.a)*(1.-.3*smoothstep(.6,.8,k.b));}')
      .replace('#include <normal_fragment_maps>', '{vec3 k=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=normalize(mix(normal,k*sign(dot(k,normal)),.45));}'),
  );

export interface OtAyar {
  ot: number;
  boy: number;
  kuru: number;
  cicek: number;
  tas: number;
}
/** Kaba ızgara (64×64): hangi karede ot, çakıl, çiçek bitebilir; en alçak ve en yüksek yeri */
const KABA = 64;
const TUR = { ot: 1, cakil: 2, cicek: 4, gur: 8 };
interface Dizi {
  ag: T.Mesh;
  g: T.InstancedBufferGeometry;
  /** Karonun kenarı (m), örnek sayısı, göründüğü aralık */
  karo: number;
  say: number;
  bas: number;
  son: number;
  tur: number;
  K: Float32Array;
  /** Yakından uzağa karo ötelemeleri */
  sira: Int16Array;
}
export class Ot {
  aglar: T.Mesh[] = [];
  private diziler: Dizi[] = [];
  private iz = new Uint8Array(KABA * KABA);
  private ust = new Float32Array(KABA * KABA).fill(-1e9);
  private alt = new Float32Array(KABA * KABA).fill(1e9);
  private F = new T.Frustum();
  private M = new T.Matrix4();
  private S = new T.Sphere();
  constructor(
    private h: YerHarita,
    ham: YerHam,
    tepe: Float32Array | null,
    a: OtAyar,
  ) {
    const { N, H, O, C } = ham;
    const TN = tepe ? Math.sqrt(tepe.length) : 0;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const n = j * N + i;
        const k = Math.floor((j * KABA) / N) * KABA + Math.floor((i * KABA) / N);
        // Üstü yapıyla örtülü yerde ot bitmez
        if (tepe && tepe[Math.floor((j * TN) / N) * TN + Math.floor((i * TN) / N)]! > H[n]! + 0.05) continue;
        const o = O[n]! * a.ot;
        this.iz[k]! |= (o > 0.015 ? TUR.ot : 0) | (o > 0.12 ? TUR.gur : 0) | (C[n]! * a.tas > 0.02 ? TUR.cakil : 0) | (o > 0.3 && a.cicek > 0 ? TUR.cicek : 0);
        if (H[n]! > this.ust[k]!) this.ust[k] = H[n]!;
        if (H[n]! < this.alt[k]!) this.alt[k] = H[n]!;
      }
  }
  ekle(ag: T.Mesh, karo: number, say: number, bas: number, son: number, tur: keyof typeof TUR, K: Float32Array) {
    const r = Math.ceil(son / karo) + 1;
    const L: [number, number][] = [];
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) <= r) L.push([i, j]);
    L.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    this.aglar.push(ag);
    this.diziler.push({ ag, g: ag.geometry as T.InstancedBufferGeometry, karo, say, bas, son, tur: TUR[tur], K, sira: Int16Array.from(L.flat()) });
  }
  set gorunur(b: boolean) {
    for (const o of this.aglar) o.visible = b;
  }
  /** Görünen karoları seçer: uzaklık, kaba ızgara, bakış hacmi. Bellek ayırmaz. */
  kare(kam: T.Camera) {
    kam.updateMatrixWorld();
    this.F.setFromProjectionMatrix(this.M.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));
    const e = kam.matrixWorld.elements;
    const [x, y, z] = [e[12]!, e[13]!, e[14]!];
    const x0 = this.h.x - this.h.yari;
    const z0 = this.h.z - this.h.yari;
    const kk = KABA / (2 * this.h.yari);
    for (const q of this.diziler) {
      const kx = Math.floor(x / q.karo);
      const kz = Math.floor(z / q.karo);
      let n = 0;
      for (let s = 0; s < q.sira.length && n < ENCOK; s += 2) {
        const i = kx + q.sira[s]!;
        const j = kz + q.sira[s + 1]!;
        const a0 = Math.max(0, Math.floor((i * q.karo - x0) * kk));
        const a1 = Math.min(KABA - 1, Math.floor(((i + 1) * q.karo - x0) * kk));
        const b0 = Math.max(0, Math.floor((j * q.karo - z0) * kk));
        const b1 = Math.min(KABA - 1, Math.floor(((j + 1) * q.karo - z0) * kk));
        let dolu = 0;
        let alt = 1e9;
        let ust = -1e9;
        for (let b = b0; b <= b1; b++)
          for (let a = a0; a <= a1; a++) {
            const k = b * KABA + a;
            if (!(this.iz[k]! & q.tur)) continue;
            dolu = 1;
            if (this.alt[k]! < alt) alt = this.alt[k]!;
            if (this.ust[k]! > ust) ust = this.ust[k]!;
          }
        if (!dolu) continue;
        const r = Math.hypot(q.karo * 0.71, (ust - alt) / 2) + 0.5;
        this.S.center.set((i + 0.5) * q.karo, (alt + ust) / 2, (j + 0.5) * q.karo);
        this.S.radius = r;
        const u = Math.hypot(this.S.center.x - x, this.S.center.y - y, this.S.center.z - z);
        if (u - r > q.son || u + r < q.bas || !this.F.intersectsSphere(this.S)) continue;
        q.K[2 * n] = i;
        q.K[2 * n + 1] = j;
        n++;
      }
      q.g.instanceCount = n * q.say;
      q.ag.visible = n > 0;
    }
  }
}

/** Otu, çiçeği ve çakılı kurar. `seyrek` (0,4..1): sahnenin kendi yükü ağırsa yakın halkanın yaprağı azalır. */
export function* otKur(u: IsikBirimleri, h: YerHarita, ham: YerHam, tepe: Float32Array | null, a: OtAyar, seviye: Seviye, seyrek: number, at: (f: () => void) => void): Generator<void, Ot> {
  const L = new Ot(h, ham, tepe, a);
  const ag = (g: T.InstancedBufferGeometry, ad: keyof typeof TUR, n: number, kare: number, son: number, bas: number, guc: number, ek: { ad: string; birim?: Record<string, { value: unknown }>; tepe: (v: string) => string; parca: (f: string) => string }, mat: T.MeshStandardMaterialParameters) => {
    const K = new Float32Array(2 * ENCOK);
    const m = bagla(new T.MeshStandardMaterial(mat), u, {
      ...ek,
      birim: { ...ek.birim, hK: { value: K }, hS: { value: new T.Vector3(kare, n, guc) }, uOt: { value: new T.Vector4(a.boy, a.kuru, a.ot, Math.min(1, a.ot) * 0.8) } },
    });
    const o = new T.Mesh(g, m);
    o.name = ad === 'gur' ? 'ot' : ad;
    o.frustumCulled = false;
    o.receiveShadow = true;
    o.matrixAutoUpdate = false;
    at(() => (g.dispose(), m.dispose()));
    L.ekle(o, kare * n, n * n, bas, son, ad, K);
  };
  const bosKonum = (n: number) => new T.BufferAttribute(new Float32Array(n * 3), 3);
  if (a.ot > 0 && h.otOrt > 0.08) {
    yield* kartUret();
    for (const [no, k] of HALKA[seviye].entries()) {
      const r = rast(91 + no * 17);
      const Y: number[] = [];
      const U: number[] = [];
      const I: number[] = [];
      if (!k.bogum)
        for (let i = 0; i < k.yaprak; i++) {
          const y = [0, 0, (i * Math.PI) / k.yaprak + (r() - 0.5) * 0.7, r()];
          // Yakın kart üç sütun, uzaktaki iki
          const sut = k.kare > 2 ? 2 : 3;
          const b = U.length / 3;
          for (let s = 0; s < sut; s++) for (const t of [0, 1]) (U.push(-1 + (2 * s) / (sut - 1), t, 0), Y.push(...y));
          for (let s = 0; s < sut - 1; s++) I.push(b + 2 * s, b + 2 * s + 2, b + 2 * s + 1, b + 2 * s + 2, b + 2 * s + 3, b + 2 * s + 1);
        }
      else {
        const say = Math.max(4, Math.round(k.yaprak * seyrek));
        for (let i = 0; i < say; i++) {
          const [d, f] = [0.075 * Math.sqrt(r()), r() * 6.2832];
          const y = [Math.cos(f) * d, Math.sin(f) * d, f + (r() - 0.5) * 2.4, (i + r()) / say];
          const b = U.length / 3;
          for (let t = 0; t < k.bogum; t++) {
            const q = Math.pow(t / k.bogum, 0.85);
            U.push(-1, q, 0, 1, q, 0);
            Y.push(...y, ...y);
            if (t) I.push(b + 2 * t - 2, b + 2 * t - 1, b + 2 * t, b + 2 * t - 1, b + 2 * t + 1, b + 2 * t);
          }
          U.push(0, 1, 0);
          Y.push(...y);
          const s = b + 2 * k.bogum;
          I.push(s - 2, s - 1, s);
        }
        // Dipteki kısa sürgün bütün kareye yayılır
        const dip = Math.round(k.dip * seyrek);
        for (let i = 0; i < dip; i++) {
          const y = [r(), r(), r() * 6.2832, (i + r()) / dip];
          const b = U.length / 3;
          U.push(-1, 0, 1, 1, 0, 1, 0, 1, 1);
          Y.push(...y, ...y, ...y);
          I.push(b, b + 1, b + 2);
        }
      }
      const g = new T.InstancedBufferGeometry();
      g.setAttribute('position', bosKonum(U.length / 3));
      g.setAttribute('aYaprak', new T.Float32BufferAttribute(Y, 4));
      g.setAttribute('aUc', new T.Float32BufferAttribute(U, 3));
      g.setIndex(I);
      // Duvar dibindeki tek tük otu orta halka çizer; öbür ikisi gür ot ister
      ag(
        g,
        no === 1 || seviye === 'hafif' ? 'ot' : 'gur',
        k.n,
        k.kare * OT_KARE,
        k.kapa[1],
        Math.max(0, k.ac[0]),
        k.en,
        { ad: k.bogum ? 'ot' : 'otkart', birim: { uKart: { value: kart }, hA: { value: new T.Vector4(...k.ac, ...k.kapa) } }, tepe: (v) => (k.bogum ? '' : '#define KART\n') + YAPRAK(v), parca: (f) => (k.bogum ? '' : '#define KART\n') + YAPRAK_P(f) },
        { roughness: 1, side: T.DoubleSide, envMapIntensity: 0.1, alphaToCoverage: !k.bogum && seviye !== 'hafif' },
      );
      yield;
    }
  }
  if (a.cicek > 0 && a.ot > 0 && h.otOrt > 0.08 && seviye !== 'hafif') {
    // Sap (ince şerit) ve yedi dilimli çanak: merkez ve iki halka, kenarı kırışık
    const Y: number[] = [-1, 0, 0, 0, 1, 0, 0, 0, -0.6, 1, 0, 0, 0.6, 1, 0, 0];
    const I = [0, 1, 2, 1, 3, 2];
    const D = 7;
    Y.push(0, 0, 1, 1);
    for (const [r, h] of [[0.45, 1.25], [1, 0.95]] as const) for (let i = 0; i < D; i++) Y.push(r * (i % 2 ? 1.04 : 0.9), ((i + r * 0.3) / D) * 6.2832, h * (i % 2 ? 0.86 : 1.16), 1);
    for (let i = 0; i < D; i++) {
      const j = (i + 1) % D;
      I.push(4, 5 + i, 5 + j);
      I.push(5 + i, 5 + D + i, 5 + j, 5 + j, 5 + D + i, 5 + D + j);
    }
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', bosKonum(Y.length / 4));
    g.setAttribute('aYaprak', new T.Float32BufferAttribute(Y, 4));
    g.setIndex(I);
    ag(g, 'cicek', 6, seviye === 'yuksek' ? 0.72 : 1, 19.5, 0, Math.min(1, a.cicek * 1.6), { ad: 'cicek', birim: { hA: { value: new T.Vector4(0, 0, 12, 19.5) } }, tepe: CICEK, parca: YAPRAK_P }, { roughness: 1, side: T.DoubleSide, envMapIntensity: 0.1 });
    yield;
  }
  if (a.tas > 0 && h.cakilOrt > 0.04 && seviye !== 'hafif') {
    // Küreye şişirilen küp: 26 köşe, 48 üçgen; ortak köşeli, kırığı gölgelendiricide
    const k = new T.BoxGeometry(2, 2, 2, 2, 2, 2);
    const p = k.getAttribute('position');
    const P: number[] = [];
    const no = new Map<string, number>();
    const yeni = Array.from({ length: p.count }, (_, i) => {
      const ad = `${Math.round(p.getX(i))},${Math.round(p.getY(i))},${Math.round(p.getZ(i))}`;
      if (!no.has(ad)) {
        no.set(ad, P.length / 3);
        P.push(p.getX(i), p.getY(i), p.getZ(i));
      }
      return no.get(ad)!;
    });
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setIndex(Array.from(k.index!.array, (i) => yeni[i]!));
    k.dispose();
    ag(g, 'cakil', 7, seviye === 'yuksek' ? 0.36 : 0.5, 9.5, 0, a.tas, { ad: 'cakil', birim: { hA: { value: new T.Vector4(0, 0, 5.5, 9.5) } }, tepe: CAKIL, parca: CAKIL_P }, { roughness: 0.92, envMapIntensity: 0.3 });
    yield;
  }
  return L;
}
