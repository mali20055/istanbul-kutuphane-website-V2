// Suyun canlı dokuları: hepsi ekran kartında üretilir, dosya inmez. Kırışık (iki ölçekte, gerçek dağılma bağıntısıyla
// akan kısa dalga; eğim + eğimin karesi, uzakta pürüze dönüşür), ışık ağı (kırılan ışınların dipte toplandığı yer) ve
// köpük danteli (bir kez). Ayrıca ekran yansımasının okuduğu küçültülmüş görüntü. Dokular çiziciye bağlıdır, sahneden
// sahneye durur.
import * as T from 'three';
import type { Seviye } from '@/components/tarih3d/kalite';

/** Kırışık dokularının kapladığı alan (m): uzun ve kısa */
export const KIR_BOY = [9.1, 1.87] as const;
const NK = 22;
const NI = 15;
const VS = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const KIR = /* glsl */ `varying vec2 v;uniform vec4 w[${NK}];
void main(){vec2 q=v,e=vec2(0.);float h=0.;
 for(int i=0;i<${NK};i++){vec4 a=w[i];float f=6.2831853*dot(a.xy,v)+a.w;q-=a.xy*(a.z*.03/dot(a.xy,a.xy))*cos(f);}
 for(int i=0;i<${NK};i++){vec4 a=w[i];float f=6.2831853*dot(a.xy,q)+a.w,l=inversesqrt(dot(a.xy,a.xy));e+=a.xy*(l*a.z*cos(f));h+=a.z*l*sin(f);}
 gl_FragColor=vec4(e,h*4.,dot(e,e));}`;
const IVS = /* glsl */ `uniform vec4 w[${NI}];uniform float odak;varying float g;
void main(){vec2 p=position.xy,e=vec2(0.);vec3 H=vec3(0.);
 for(int i=0;i<${NI};i++){vec4 a=w[i];float f=6.2831853*dot(a.xy,p)+a.w,s=sin(f);e+=a.xy*(a.z*cos(f));H-=vec3(a.x*a.x,a.y*a.y,a.x*a.y)*(a.z*6.2831853*s);}
 e*=odak;H*=odak;float d=(1.+H.x)*(1.+H.y)-H.z*H.z;g=1./max(abs(d),.045);gl_Position=vec4((p+e)*2.-1.,0.,1.);}`;
/** R: dantel eşiği, G: kabarcık, B: rüzgâr izi, A: geniş bulut (dördü de 0..1, döşenir) */
const KOP = /* glsl */ `varying vec2 v;
vec2 h2(vec2 p,float P){p=mod(p,P);vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973)+P*.013);a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
float gur(vec2 p,vec2 P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 #define K(a) h2(mod(i+a,P)+.5,997.).x
 return mix(mix(K(vec2(0.)),K(vec2(1.,0.)),f.x),mix(K(vec2(0.,1.)),K(vec2(1.)),f.x),f.y);}
float bulut(vec2 p,vec2 P){float t=0.,g=.5;for(int i=0;i<5;i++){t+=g*gur(p*P,P);P*=2.;p+=.37;g*=.5;}return t/.97;}
vec2 hucre(vec2 x,float P){x*=P;vec2 n=floor(x),f=x-n;float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=h2(n+g,P),r=g+o*.86+.07-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
void main(){
 vec2 k=vec2(bulut(v,vec2(4.)),bulut(v+.41,vec2(4.)))-.5,k2=vec2(bulut(v+.2,vec2(13.)),bulut(v+.7,vec2(13.)))-.5;
 vec2 p=v+k*.16+k2*.035;
 vec2 a=hucre(p,7.),b=hucre(p+k2*.02,15.),c=hucre(p,33.),d=hucre(v+k2*.03,72.);
 float ag=(1.-smoothstep(.0,.42,a.y-a.x))*.46+(1.-smoothstep(0.,.45,b.y-b.x))*.34+(1.-smoothstep(0.,.5,c.y-c.x))*.2;
 float yog=bulut(v+k*.1,vec2(5.));
 float r=ag*.62+smoothstep(.3,.7,yog)*.3+(1.-d.x)*.14-.06;
 float kab=(1.-smoothstep(.1,.62,d.x))*.6+(1.-smoothstep(.05,.55,c.x))*.4;
 float iz=bulut(vec2(v.x*1.,v.y)+k*vec2(.02,.05),vec2(3.,26.));
 gl_FragColor=vec4(clamp((r-.12)*1.35,0.,1.),kab,smoothstep(.28,.72,iz),smoothstep(.25,.75,bulut(v,vec2(3.))));}`;

/** Yansıyabilecek görüntü (yarı boy, küçültülmüş düzeyleriyle): rengi payıyla çarpılı; gök ve su altı sıfır paylıdır.
 * Göğe bitişik piksel de sayılmaz: çok örnekli yüzeyde gökle karışmıştır, suda parlak bir kontur çizer (ince ip de böylece düşer). */
const AKS = /* glsl */ `varying vec2 v;uniform sampler2D ekran;uniform highp sampler2D ekranD;uniform vec2 ekranYF,ekranPx;uniform vec4 ekranP;uniform mat4 kamM;uniform float suY;
void main(){vec4 t=vec4(0.);for(int i=0;i<4;i++){vec2 o=(vec2(float(i%2),float(i/2))-.5)*ekranPx,u=v+o;float d=textureLod(ekranD,u,0.).r;if(max(d,max(textureLod(ekranD,u+vec2(o.x*2.5,0.),0.).r,textureLod(ekranD,u+vec2(0.,o.y*2.5),0.).r))>=1.)continue;
 float z=ekranYF.x*ekranYF.y/(ekranYF.y-(ekranYF.y-ekranYF.x)*d),y=(kamM*vec4((u*2.-1.+ekranP.zw)/ekranP.xy*z,-z,1.)).y;
 t+=vec4(min(textureLod(ekran,u,0.).rgb,vec3(24.)),1.)*smoothstep(.0,.05,y-suY);}
 gl_FragColor=t*.25;}`;

const gec = (fs: string, u: Record<string, { value: unknown }>, vs = VS, ek: T.ShaderMaterialParameters = {}) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending, ...ek });
/** Dalga demeti: döşemeye tam oturan (tam sayılı) dalga yönleri. z: eğim genliği (toplam değişinti 1), w: o andaki evre. `us`: eğimin dalga boyuna göre düşüşü (0: her boy eşit pay alır) */
function demet(n: number, k0: number, k1: number, tohum: number, yay: number, boy: number, us: number) {
  let s = tohum;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const w: T.Vector4[] = [];
  const hiz: number[] = [];
  const evre: number[] = [];
  let top = 0;
  for (let i = 0; i < n; i++) {
    const k = k0 * Math.pow(k1 / k0, (i + r()) / n);
    const a = yay * (((i * 0.618034 + 0.13) % 1) * 2 - 1);
    const x = Math.round(k * Math.cos(a));
    const y = Math.round(k * Math.sin(a));
    const q = Math.max(1, Math.hypot(x, y));
    const g = Math.pow(q / k0, -us) * (0.75 + 0.5 * r());
    w.push(new T.Vector4(x || (y ? 0 : 1), y, g, 0));
    const kg = (2 * Math.PI * q) / boy;
    hiz.push(Math.sqrt(9.81 * kg + 7.4e-5 * kg * kg * kg));
    evre.push(r() * 2 * Math.PI);
    top += (g * g) / 2;
  }
  for (const x of w) x.z /= Math.sqrt(top);
  return { w, hiz, evre };
}
type Demet = ReturnType<typeof demet>;
const IKI = 2 * Math.PI;
const evrele = (d: Demet, t: number) => {
  for (let i = 0; i < d.w.length; i++) d.w[i]!.w = (d.evre[i]! - d.hiz[i]! * t) % IKI;
};

export class SuDokulari {
  kir: [T.WebGLRenderTarget, T.WebGLRenderTarget];
  isikAgi: T.WebGLRenderTarget;
  kopuk = new T.WebGLRenderTarget(512, 512, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 4 });
  private t = NaN;
  private agT = NaN;
  private ilk = true;
  private kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private s = new T.Scene();
  private q = new T.Mesh<T.BufferGeometry, T.ShaderMaterial>(new T.PlaneGeometry(2, 2));
  private dA = demet(NK, 3, 24, 911, 1.45, KIR_BOY[0], 0.45);
  private dB = demet(NK, 3, 25, 4177, 2.7, KIR_BOY[1], 0.48);
  // Işık ağı her yönden gelen dalgayla kurulur; boyu 5 m'lik su alanı sayılır
  private dI = demet(NI, 1.6, 8.5, 77, Math.PI, 5, 0.5);
  private mK = gec(KIR, { w: { value: this.dA.w } });
  private mI = gec('varying float g;void main(){gl_FragColor=vec4(vec3(g),1.);}', { w: { value: this.dI.w }, odak: { value: 0.006 } /* ışığın dipte toplanma uzaklığı */ }, IVS, { blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, side: T.DoubleSide });
  private ag: T.Mesh;
  private aks: T.WebGLRenderTarget | null = null;
  private mA: T.ShaderMaterial | null = null;
  constructor(kalite: Seviye) {
    const N = kalite === 'hafif' ? 128 : 256;
    const rt = () => new T.WebGLRenderTarget(N, N, { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: kalite === 'hafif' ? 2 : 8 });
    this.kir = [rt(), rt()];
    this.isikAgi = rt();
    const M = kalite === 'yuksek' ? 96 : 72;
    this.ag = new T.Mesh(new T.PlaneGeometry(1.5, 1.5, M, M).translate(0.5, 0.5, 0), this.mI);
    this.ag.frustumCulled = this.q.frustumCulled = false;
  }
  private ciz(r: T.WebGLRenderer, o: T.Mesh, rt: T.WebGLRenderTarget) {
    this.s.clear();
    this.s.add(o);
    r.setRenderTarget(rt);
    r.render(this.s, this.kam);
  }
  private kirCiz(r: T.WebGLRenderer, d: Demet, rt: T.WebGLRenderTarget, t: number) {
    evrele(d, t);
    this.mK.uniforms.w!.value = d.w;
    this.mK.uniformsNeedUpdate = true;
    this.ciz(r, this.q, rt);
  }
  /** Suyun çizilmesinden hemen önce: katı yüzeylerin bitmiş görüntüsünden yansıma dokusu. */
  aksCiz(r: T.WebGLRenderer, b: Record<string, { value: unknown }>, kam: T.Camera, w: number, h: number): T.Texture {
    w = Math.max(1, w >> 1);
    h = Math.max(1, h >> 1);
    this.aks ??= new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
    if (this.aks.width !== w || this.aks.height !== h) this.aks.setSize(w, h);
    const m = (this.mA ??= gec(AKS, { ekran: b.ekran!, ekranD: b.ekranD!, ekranYF: b.ekranYF!, ekranPx: b.ekranPx!, ekranP: { value: null }, suY: { value: 0 }, kamM: { value: null } }));
    m.uniforms.ekranP!.value = b.ekranP!.value;
    m.uniforms.suY!.value = b.suY!.value;
    m.uniforms.kamM!.value = kam.matrixWorld;
    const rt = r.getRenderTarget();
    const oto = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    this.q.material = m;
    this.ciz(r, this.q, this.aks);
    r.setRenderTarget(rt);
    r.shadowMap.autoUpdate = oto;
    return this.aks.texture;
  }
  /** Sahne saatinin o anki dokuları (aynı an iki kez istenirse bir şey çizilmez). */
  hazirla(r: T.WebGLRenderer, t: number, ag: boolean) {
    if (t === this.t && (!ag || t === this.agT) && !this.ilk) return;
    const h = r.getRenderTarget();
    const yuz = r.getActiveCubeFace();
    const mip = r.getActiveMipmapLevel();
    const oto = r.autoClear;
    const gol = r.shadowMap.autoUpdate;
    r.autoClear = false;
    r.shadowMap.autoUpdate = false;
    if (this.ilk) {
      this.ilk = false;
      const m = gec(KOP, {});
      this.q.material = m;
      this.ciz(r, this.q, this.kopuk);
      m.dispose();
    }
    if (t !== this.t) {
      this.t = t;
      this.q.material = this.mK;
      this.kirCiz(r, this.dA, this.kir[0], t);
      this.kirCiz(r, this.dB, this.kir[1], t * 0.72); // en ince kırışık biraz ağır akar: yansıma kaynamasın
    }
    if (ag && t !== this.agT) {
      this.agT = t;
      evrele(this.dI, t * 0.8);
      r.setRenderTarget(this.isikAgi);
      r.getClearColor(RENK);
      const al = r.getClearAlpha();
      r.setClearColor(0, 1);
      r.clear(true, false, false);
      r.setClearColor(RENK, al);
      this.ciz(r, this.ag, this.isikAgi);
    }
    r.shadowMap.autoUpdate = gol;
    r.autoClear = oto;
    r.setRenderTarget(h, yuz, mip);
  }
}
const RENK = new T.Color();
const L = new WeakMap<T.WebGLRenderer, SuDokulari>();
export function suDokulari(r: T.WebGLRenderer, kalite: Seviye): SuDokulari {
  let d = L.get(r);
  if (!d) L.set(r, (d = new SuDokulari(kalite)));
  return d;
}
