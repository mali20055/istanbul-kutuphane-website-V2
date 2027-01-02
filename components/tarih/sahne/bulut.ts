// Canlı gök: durağan açık göğün (acik.py, gök görüntüsünden ayrılmış) önünde rüzgârla giden bulutlar. İki kaynağı vardır:
// - foto: görüntünün açık gökten farkı, yani bulutun kendisi, katman düzleminde sürüklenir. Gök, güneş ve ufuk yerinde kalır; kenara
//   görüntünün çözünürlüğünden ince kıvrım eklenir. İlk anda görüntünün aynısıdır: pişmiş ışıkla birebir uyar.
// - hacim: yer yuvarlağını saran katmanda ışın yürütülerek kubbe haritasına pişirilen küme bulutlar. Kayma büyümeden
//   sıradaki harita arkada parça parça hazırlanır ve ikisi, aynı bulut aynı yerdeyken birbirine geçer.
// Zamanın işlevidir: aynı an hep aynı göğü verir. Yüksekteki ince tüyler (sirüs) doğrudan çizilir.
import * as T from 'three';
import type { BulutTanim } from './tipler';
import { SIS, type IsikBirimleri } from './isik';
import { hacimGurultu, IGN, SON } from './duman';
import { derle, EKRAN_ISI } from './yukle';
import type { Seviye } from '@/components/tarih3d/kalite';

type Tam = Required<BulutTanim>;
/** Gök görüntüsüne göre varsayılan hava. ortu, foto kaynakta yalnız yerde gezen gölgeyi belirler; gece ve sisli gök durağan kalır. */
const HAVA: Record<string, Partial<BulutTanim>> = {
  gunduz: { ortu: 0.47, taban: 1.1, kalin: 0.95, olcek: 8.5 },
  yaz: { ortu: 0.4, taban: 1.2, kalin: 0.6, olcek: 6 },
  sabah: { ortu: 0.4, taban: 1.3, kalin: 0.42, olcek: 7, ince: 0.15 },
  ogleden: { ortu: 0.47, taban: 1.15, kalin: 0.75, olcek: 9 },
  aksam: { ortu: 0.44, taban: 1.3, kalin: 0.5, olcek: 7, ince: 0.15 },
  gunbatimi: { ortu: 0.56, taban: 1.5, kalin: 0.38, olcek: 6 },
  acik: { ortu: 0, ince: 0.22 },
  gundogumu: { ortu: 0, ince: 0.35 },
  safak: { ortu: 0.1, taban: 1.6, kalin: 0.3, olcek: 7, ince: 0.5 },
  kapali: { ortu: 0.9, taban: 0.9, kalin: 0.55, olcek: 7, golge: 0 },
  gri: { ortu: 0.98, taban: 0.8, kalin: 0.4, olcek: 9, golge: 0 },
};
export function bulutAyar(hdr: string, t?: BulutTanim): Tam | null {
  const v = HAVA[hdr];
  if (!v && !t) return null;
  return { tur: 'foto', ortu: 0, taban: 1.2, kalin: 0.6, olcek: 8, ince: 0, hiz: 9, yon: 70, golge: 1, ...v, ...t };
}

/** Kaydırma dönemi (sn): bir harita en çok bu kadar sürüklenir. */
const DONEM = 90;
/** Fotoğraftaki bulutun sürüklenme dönemi (sn): iki evre birbirine geçer. */
const EVRE = 150;
const KALITE: Record<Seviye, [number, number, number]> = { hafif: [1024, 192, 36], dengeli: [1920, 288, 52], yuksek: [2304, 352, 64] };
const KARO = [8, 2] as const;

const KURE = /* glsl */ `
const float RY=6371.;
/** s: yükseliş sinüsü. H km yükseklikteki katmana uzaklık (yer yuvarlak). */
float katman(float s,float H){float k=2.*RY*H+H*H;return k/(sqrt(RY*RY*s*s+k)+RY*s);}`;
const PISIR = /* glsl */ `precision highp sampler3D;varying vec2 v;uniform sampler3D hG;uniform vec4 uC,uK;uniform vec3 uG;
${KURE}
// uC: örtü, taban, kalınlık, ölçek (km) · uK: kayma (km), zaman
// Işığa doğru örneklerde geniş lekenin ve kıvrımın payı ana noktadan alınır (iki okuma yeter)
vec3 pay;float esik;
float cekirdek(vec2 x,float ince){if(ince>0.){vec2 a=mat2(.83,.55,-.55,.83)*x;pay=vec3((textureLod(hG,vec3(x/uC.w*.7+.13,.41),0.).ba-.5)*uC.w*.10,textureLod(hG,vec3(a/(uC.w*2.9)+.31,.71),0.).r*.32);}
  return textureLod(hG,vec3((x+pay.xy)/uC.w,.37),0.).r*.68+pay.z;}
float alan(vec3 p,float h,float ince,float ds){
  if(h<=0.||h>=1.)return 0.;
  float c=(cekirdek(p.xz,ince)-esik)/(.98-esik);if(c<-.2)return 0.;
  // Düz taban, kabaran tepe: çekirdek kalınlaştıkça bulut yükselir
  vec3 q=vec3(p.x,p.y*1.15,p.z)/(uC.w*.34)+vec3(0.,-uK.z*.0016,0.);float e=log2(max(ds*64./(uC.w*.34),.01)),b=textureLod(hG,q,max(e,0.)).r;
  float f=c*1.9-pow(h,.85)*1.05+.02+(b-.66)*1.3*smoothstep(-.25,.25,c);
  if(f<=0.)return 0.;
  if(ince>0.){vec3 g=textureLod(hG,q*2.1+.2,0.).bar-.5;float n=textureLod(hG,q*3.7+g*.35,max(e+1.4,0.)).g*.62+textureLod(hG,q*9.3+.4,max(e+2.8,0.)).g*.38;f-=(1.-n)*.78*ince*(1.-min(f,1.)*.5)-.06;}
  return clamp(f*2.3,0.,1.)*smoothstep(0.,.07,h);
}
float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(k*sqrt(k));}
void main(){
  float s=sin(1.5707963*pow(v.y,1.5)),co=sqrt(max(1.-s*s,0.)),a=(v.x-.5)*6.2831853;vec3 D=vec3(sin(a)*co,s,-cos(a)*co);
  float t0=katman(s,uC.y),t1=katman(s,uC.y+uC.z);t1=min(t1,t0+uC.z*9.);
  float cs=dot(D,uG);esik=mix(.93,.36,pow(uC.x,.7));
  // Güneşin önü açık kalır: yere düşen ışık bulutsuz güneşe göre pişmiştir
  esik+=.22*smoothstep(.955,.995,cs);
  // Boşlukta iri adım; buluta girince geri dönüp ince adımla yürünür
  float iri=(t1-t0)/22.,T=1.,uz=0.,w=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),t=t0+iri*j,bos=9.;vec2 S=vec2(0.);
  vec3 kay=vec3(uK.x,0.,uK.y);
  for(int i=0;i<ADIM;i++){
    if(t>t1)break;
    float ds=min(iri,(.016+t*.0045)),alt=t*s+t*t/(2.*RY),h=(alt-uC.y)/uC.z;vec3 p=vec3(D.x*t,alt-uC.y,D.z*t)-kay;
    float d=alan(p,h,1.,ds);
    if(d<.004){bos+=1.;t+=bos>6.?iri:ds;continue;}
    if(bos>6.){bos=0.;t=max(t-iri,t0)+ds*j;continue;}
    bos=0.;t+=ds;
    float ta=0.,ol=0.;
    for(int k=0;k<ISIK;k++){float l=uC.z*(.05+.10*float(k)+.08*float(k*k));vec3 q=p+uG*l;ta+=alan(q,h+uG.y*l/uC.z,0.,l*.4)*(l-ol);ol=l;}
    ta*=SIGMA;float toz=1.-exp(-(d*5.+h*1.5+.3)*1.3);
    // Çoklu saçılma: üç sönüm basamağı; güneşe bakarken ince kenar parlar
    float g=(hg(cs,.72)*.10+hg(cs,-.12)*.55)*exp(-ta)*1.05+(hg(cs,.45)*.35+.28)*exp(-ta*.28)*.75+.22*exp(-ta*.07);
    float o=(.30+.70*h)*(.55+.45*exp(-d*1.4))+.10*(1.-h);
    float da=1.-exp(-d*SIGMA*ds);S+=T*da*vec2(g*toz,o);uz+=T*da*t;w+=T*da;T*=1.-da;if(T<.015)break;
  }
  float A=1.-T;gl_FragColor=vec4(sqrt(clamp(S.x/6.,0.,1.)),sqrt(clamp(S.y,0.,1.)),A,w>0.?exp(-max(uz/w-4.,0.)/38.):1.);
}`;

const GOSTER = /* glsl */ `precision highp sampler3D;
varying vec3 vYon;uniform sampler2D gok,bA,bB;uniform sampler3D hG;uniform float ust,don,gunes,uZaman,uInce;uniform vec3 gunesRenk,gokOrt,bZ;uniform vec2 rz;uniform vec4 uC;
${SIS}${IGN}${KURE}
/** Bulutsuz gök küçük bir resimdir: dört okumalı küp süzgeçle büyütülür, kırık çizgi görünmez. */
vec3 acikGok(vec2 q){vec2 N=vec2(96.,48.),x=q*N-.5,i=floor(x),f=x-i;vec2 a=f*f,b=a*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*a+3.*b)/6.,w3=b/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,h0=(i-.5+w1/g0)/N,h1=(i+1.5+w3/g1)/N;
  #define K(x,y) texture2D(gok,vec2(x,clamp(y,.5/48.,47.5/48.))).rgb
  vec3 c=g0.y*(g0.x*K(h0.x,h0.y)+g1.x*K(h1.x,h0.y))+g1.y*(g0.x*K(h0.x,h1.y)+g1.x*K(h1.x,h1.y));return c*c;}
vec4 oku(sampler2D m,vec2 P,float dt){P-=rz*dt;float r=length(P),y=uC.y-r*r/(2.*RY);float el=atan(y,r);vec2 q=vec2(atan(P.x,-P.y)/6.2831853+.5,pow(clamp(el/1.5707963,0.,1.),1./1.5));return textureLod(m,q,0.);}
#ifdef FOTO
uniform sampler2D foto;uniform float fUst;
/** Fotoğraftaki bulutun açık göğe kattığı ışık. s: kayma (sn), gü: güneşin çevresi durur. */
vec3 bulutFark(vec2 P,float s,float gu,vec2 kiv){P-=rz*s*gu;float r=length(P),el=atan(uC.y-r*r/(2.*RY),r);vec2 q=vec2(atan(P.x,-P.y)/6.2831853-don,1.-max(el,0.)/1.5707963)+kiv;
  q.y=clamp(q.y,0.,1.);return textureLod(foto,vec2(fract(q.x),q.y*.5),0.).rgb*fUst*ust-acikGok(vec2(fract(q.x),min(q.y,.998)))*ust;}
#endif
void main(){
  vec3 y=normalize(vYon);y.y=max(y.y,.0015);float c=atan(y.x,-y.z)/6.2831853,el=asin(clamp(y.y,0.,1.));
  vec3 r=acikGok(vec2(fract(c-don),1.-el/1.5707963))*ust,acik=r;
  float ham=dot(y,uGunesYon),g=max(ham,0.),ac=1.;vec3 gr=mix(gunesRenk,vec3(dot(gunesRenk,vec3(.3,.6,.1))),.35)*gunes/3.14159; // bulutun yüksekliğinde güneş yerdekinden az kızarır
  #ifdef TUY
  {// Tüy bulutlar: 8 km yukarıda, rüzgârla uzamış ince lifler
   vec2 P=y.xz*katman(y.y,8.)/26.-rz*uZaman*.03;vec2 k=normalize(rz+1e-5);P=vec2(dot(P,k),dot(P,vec2(-k.y,k.x)));vec3 w=textureLod(hG,vec3(P*.55,.2),0.).bar-.5;
   vec2 Q=P*vec2(.42,1.5)+w.xy*.55;float m=textureLod(hG,vec3(P*.31+.4,.55),0.).r,n=textureLod(hG,vec3(Q,.13),0.).g*.6+textureLod(hG,vec3(Q*vec2(2.1,3.7)+w.yz*.3,.63),0.).g*.4;
   float a=smoothstep(.34,.80,n)*smoothstep(.40,.74,m)*uInce*smoothstep(.02,.20,y.y);r=mix(r,gokOrt*ust*.75+gr*(.20+.55*pow(g,8.)),a*.8);ac*=1.-a*.5;}
  #endif
  #ifdef FOTO
  {float d=katman(y.y,uC.y),gu=1.-smoothstep(.45,.90,ham),f=fract(uZaman/${EVRE}.+.5),e=1.-smoothstep(.15,.35,min(f,1.-f)); // iki evrenin payı hep 1 eder
   vec2 P=y.xz*d;
   // Kıvrım: fotoğrafın pikselinden ince, zamanla kaynayan gürültü kenarı büker; ufka doğru küçülür
   vec3 n1=textureLod(hG,vec3((c-don)*26.,el*4.1,uZaman*.0016),0.).gba-.5,n2=textureLod(hG,vec3((c-don)*83.+n1.y*.3,el*13.2+n1.z*.3,.5+uZaman*.004),0.).gba-.5;
   vec2 kiv=(n1.yz*.0018+n2.yz*.0007)*vec2(1.,1.6)*smoothstep(.0,.22,el);
   vec3 k=bulutFark(P,(f-.5)*${EVRE}.,gu,kiv);if(e>0.)k=mix(k,bulutFark(P,(fract(f+.5)-.5)*${EVRE}.,gu,kiv),e);
   r=max(r+k*(1.+(n1.x*.30+n2.x*.34)*smoothstep(.0,.35,dot(abs(k),vec3(.33)))*smoothstep(.03,.25,el)),r*.12);}
  #endif
  #ifdef BULUT
  {float d=katman(y.y,uC.y);vec2 P=y.xz*d;vec4 m=oku(bA,P,bZ.x);if(bZ.z>0.)m=mix(m,oku(bB,P,bZ.y),bZ.z);
   float A=m.b;if(A>.003){
    // Haritadan ince ayrıntı: kenar, bulutla birlikte sürüklenen gürültüyle oyulur
    vec2 q=(P-rz*uZaman)*1.1;float n=textureLod(hG,vec3(q,y.y*2.3),0.).g*.6+textureLod(hG,vec3(q*2.7+.3,y.y*5.),0.).g*.4,e=mix(smoothstep(0.,.55,A*1.1-(1.-n)*.42*(1.-A)),1.,smoothstep(20.,45.,d));
    vec2 s=m.rg*m.rg*vec2(6.,1.)*(.90+.22*n);vec3 b=gr*s.x+gokOrt*ust*s.y;
    b=mix(acik*A,b,m.a);A*=e;r=r*(1.-A)+b*e;ac*=1.-A;}}
  #endif
  if(gunes>0.)r+=gunesRenk*gunes*ac*(smoothstep(.99988,.99996,g)*22.+pow(g,900.)*1.6+pow(g,60.)*.10);
  float h=1.-smoothstep(-.01,.12,normalize(vYon).y);r=mix(r,sisRengi(ham),h*(uSisUzak<1e6?.82:0.));
  gl_FragColor=vec4(r,1.);${SON}
  // Düz geçişlerde 8 bitlik basamak görünmesin
  gl_FragColor.rgb+=(ign(gl_FragCoord.xy,0.)-.5)/255.;
}`;

export class CanliGok {
  ag: T.Mesh<T.SphereGeometry, T.ShaderMaterial>;
  /** Bulut gölgesi için ortalama örtü */
  ortu: number;
  private rt: T.WebGLRenderTarget[] = [];
  private no = [-1, -1];
  private is: Generator<unknown, void> | null = null;
  private m: T.ShaderMaterial | null = null;
  private gok: T.DataTexture;
  private s = new T.Scene();
  private k = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private rz: T.Vector2;
  /** Gölgenin sürüklenmesi (m/sn, x ve z) */
  ruzgar: T.Vector2;
  constructor(
    private r: T.WebGLRenderer,
    private u: IsikBirimleri,
    acik: ArrayBuffer,
    o: { don: number; siddet: number; gunes: number; gunesRenk: T.Color },
    private a: Tam,
    private seviye: Seviye,
    foto: { tex: T.Texture; ust: number },
  ) {
    const ust = new Float32Array(acik, 0, 1)[0]!;
    const px = new Uint8Array(acik, 4);
    this.gok = new T.DataTexture(px, 96, 48);
    this.gok.wrapS = T.RepeatWrapping;
    this.gok.minFilter = this.gok.magFilter = T.LinearFilter;
    this.gok.needsUpdate = true;
    // Bulutu aydınlatan göğün ortalaması (yere bakan payla)
    const ort = new T.Color(0, 0, 0);
    let w = 0;
    for (let y = 0; y < 48; y++) {
      const e = ((1 - (y + 0.5) / 48) * Math.PI) / 2;
      const g = Math.cos(e);
      for (let x = 0; x < 96; x++) {
        const i = (y * 96 + x) * 4;
        ort.r += (px[i]! / 255) ** 2 * g;
        ort.g += (px[i + 1]! / 255) ** 2 * g;
        ort.b += (px[i + 2]! / 255) ** 2 * g;
        w += g;
      }
    }
    ort.multiplyScalar(1 / w); // `ust` ile çarpılır: sahne göğü karartırsa bulut da kararır
    const y = (a.yon * Math.PI) / 180;
    this.rz = new T.Vector2(Math.sin(y), -Math.cos(y)).multiplyScalar(a.hiz / 1000);
    this.ruzgar = this.rz.clone().multiplyScalar(1000);
    this.ortu = a.ortu * a.golge;
    const bulut = a.tur === 'hacim' && a.ortu > 0;
    const C = new T.Vector4(a.ortu, a.taban, a.kalin, a.olcek);
    const m = new T.ShaderMaterial({
      defines: { ...(bulut ? { BULUT: '' } : a.tur === 'foto' ? { FOTO: '' } : {}), ...(a.ince > 0 ? { TUY: '' } : {}) },
      depthWrite: false,
      depthTest: false,
      side: T.BackSide,
      uniforms: { ...u, foto: { value: foto.tex }, fUst: { value: foto.ust / ust }, gok: { value: this.gok }, ust: { value: ust * o.siddet }, don: { value: o.don / 360 }, gunes: { value: o.gunes }, gunesRenk: { value: o.gunesRenk }, gokOrt: { value: ort }, hG: { value: hacimGurultu(r) }, bA: { value: null }, bB: { value: null }, bZ: { value: new T.Vector3() }, rz: { value: this.rz }, uC: { value: C }, uInce: { value: a.ince } },
      vertexShader: `varying vec3 vYon;void main(){vYon=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
      fragmentShader: GOSTER,
    });
    this.ag = new T.Mesh(new T.SphereGeometry(10, 48, 24), m);
    this.ag.frustumCulled = false;
    this.ag.renderOrder = -1000;
    this.ag.name = 'gok';
    if (!bulut) return;
    const [en, boy, adim] = KALITE[seviye];
    for (let i = 0; i < 2; i++) {
      const t = new T.WebGLRenderTarget(en, boy, { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping });
      t.scissorTest = true;
      this.rt.push(t);
    }
    this.m = new T.ShaderMaterial({ defines: { ADIM: adim, ISIK: 4, SIGMA: '26.' }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: PISIR, uniforms: { hG: { value: hacimGurultu(r) }, uC: { value: C }, uK: { value: new T.Vector4() }, uG: { value: u.uGunesYon.value } }, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending });
    const q = new T.Mesh(new T.PlaneGeometry(2, 2), this.m);
    q.frustumCulled = false;
    this.s.add(q);
    m.uniforms.bA!.value = this.rt[0]!.texture;
    m.uniforms.bB!.value = this.rt[1]!.texture;
  }
  /** Bir haritayı karo karo pişirir: k. harita, göğün k·DONEM anındaki hâlidir. */
  private *pisir(yer: number, k: number): Generator<unknown, void> {
    const rt = this.rt[yer]!;
    const [X, Y] = KARO;
    const en = rt.width / X;
    const boy = rt.height / Y;
    const r = this.r;
    this.no[yer] = -1;
    for (let i = 0; i < X * Y; i++) {
      (this.m!.uniforms.uK!.value as T.Vector4).set(this.rz.x * k * DONEM, this.rz.y * k * DONEM, k * DONEM, 0);
      const h = r.getRenderTarget();
      const g = r.shadowMap.autoUpdate;
      const sil = r.autoClear;
      rt.scissor.set((i % X) * en, Math.floor(i / X) * boy, en, boy);
      r.shadowMap.autoUpdate = false;
      r.autoClear = false;
      r.setRenderTarget(rt);
      r.render(this.s, this.k);
      r.setRenderTarget(h);
      r.autoClear = sil;
      r.shadowMap.autoUpdate = g;
      yield EKRAN_ISI;
    }
    this.no[yer] = k;
  }
  /** Yükleme adımı: ilk an için gereken harita. */
  *hazirla(t: number): Generator<unknown, void> {
    if (!this.m) return;
    yield* derle(this.r, this.rt[0]!, this.s, this.k);
    yield* this.pisir(0, Math.round(t / DONEM));
  }
  kare(t: number) {
    if (!this.m) return;
    const k = Math.round(t / DONEM);
    const d = t / DONEM - k; // −.5 … .5
    // Öteki harita: dönem sınırına yaklaşırken sıradaki (ya da yeni geçilen)
    const es = d >= 0 ? k + 1 : k - 1;
    let A = this.no.indexOf(k);
    const gecis = Math.max(0, (Math.abs(d) - 0.25) / 0.5); // sınırda .5, iki yanda aynı karışım
    if (this.is) {
      if (this.is.next().done) this.is = null;
    } else if (A < 0) this.is = this.pisir(0, k);
    else if (Math.abs(d) > 0.1 && es >= 0 && !this.no.includes(es)) this.is = this.pisir(1 - A, es);
    A = this.no.indexOf(k);
    const B = this.no.indexOf(es);
    const u = this.ag.material.uniforms;
    const Z = u.bZ!.value as T.Vector3;
    const a = A >= 0 ? A : B;
    if (a < 0) return;
    const ka = this.no[a]!;
    u.bA!.value = this.rt[a]!.texture;
    Z.set(t - ka * DONEM, 0, 0);
    if (A >= 0 && B >= 0 && gecis > 0) {
      u.bB!.value = this.rt[B]!.texture;
      Z.y = t - es * DONEM;
      Z.z = gecis;
    }
  }
  birak() {
    this.is = null;
    this.rt.forEach((x) => x.dispose());
    this.gok.dispose();
    if (this.m) {
      (this.s.children[0] as T.Mesh).geometry.dispose();
      this.m.dispose();
    }
  }
}
