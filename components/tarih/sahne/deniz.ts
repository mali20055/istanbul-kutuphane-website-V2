// Su: Gerstner dalgası + kısa kırışık dokusu, göğün yansıması, güneş parıltısı, sığlık ve kıyı köpüğü.
// Kapalı su (sarnıç, Haliç) istenirse sahneyi gerçekten yansıtır.
import * as T from 'three';
import type { SahneVeri } from './tipler';
import { SIS, type IsikBirimleri } from './isik';

type D = NonNullable<SahneVeri['deniz']>;
const DALGA = [
  [1, 0.0, 0.42, 26],
  [0.82, 0.55, 0.3, 14.5],
  [1.15, -0.7, 0.18, 8.3],
  [0.9, 1.35, 0.1, 4.6],
] as const;
let kirisik: T.DataTexture | null = null;
/** Döşenebilir kırışık: farklı yönlü sinüslerin türevi (R,G eğim; B yükseklik). İlk denizde bir kez, dilim dilim üretilir. */
export function* kirisikUret(): Generator<void, void> {
  if (kirisik) return;
  const N = 256;
  const v = new Uint8Array(N * N * 4);
  const w: number[][] = [];
  let a = 7;
  const r = () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
  for (let i = 0; i < 26; i++) {
    const f = 2 + Math.floor(Math.pow(r(), 1.4) * 17);
    const y = r() * Math.PI * 2;
    const kx = Math.round(f * Math.cos(y));
    const ky = Math.round(f * Math.sin(y));
    if (!kx && !ky) continue;
    w.push([kx, ky, r() * 6.283, 1 / Math.pow(Math.hypot(kx, ky), 1.15)]);
  }
  const e = w.reduce((q, x) => q + x[3]! * Math.hypot(x[0]!, x[1]!), 0) * 0.32;
  const h = w.reduce((q, x) => q + x[3]!, 0) * 0.45;
  for (let y = 0; y < N; y++) {
    if (y % 8 === 7) yield;
    for (let x = 0; x < N; x++) {
      let dx = 0;
      let dy = 0;
      let z = 0;
      for (const [kx, ky, f, g] of w as [number, number, number, number][]) {
        const t = ((kx * x + ky * y) / N) * 6.2831853 + f;
        const c = Math.cos(t) * g;
        dx += c * kx;
        dy += c * ky;
        z += Math.sin(t) * g;
      }
      const i = (y * N + x) * 4;
      v[i] = 128 + 127 * Math.max(-1, Math.min(1, dx / e));
      v[i + 1] = 128 + 127 * Math.max(-1, Math.min(1, dy / e));
      v[i + 2] = 128 + 127 * Math.max(-1, Math.min(1, z / h));
      v[i + 3] = 255;
    }
  }
  if (kirisik) return;
  const t = new T.DataTexture(v, N, N);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  kirisik = t;
}
function kirisikDoku(): T.DataTexture {
  if (!kirisik) for (const _ of kirisikUret()) void _;
  return kirisik!;
}

export class Deniz {
  ag: T.Mesh;
  y: number;
  private dalga: number;
  private yon: number;
  private rt: T.WebGLRenderTarget | null = null;
  private ayna = new T.PerspectiveCamera();
  private bir: Record<string, { value: unknown }>;
  constructor(
    private o: D,
    private u: IsikBirimleri,
    gok: { tex: T.Texture; ust: number; don: number; siddet: number },
    gunes: { renk: T.Color; guc: number },
    derinlik: { tex: T.Texture; alan: T.Vector4 } | null,
    private kalite: 'hafif' | 'dengeli' | 'yuksek',
  ) {
    this.y = o.y ?? 0;
    this.dalga = o.dalga ?? 0.25;
    this.yon = ((o.yon ?? 30) * Math.PI) / 180;
    // Merkezi kamerayı izleyen, uzaklaştıkça seyrelen halkalar
    const S = 96;
    const R = 78;
    const r0 = 0.6;
    const uz = o.boyut ?? 4200;
    const p = new Float32Array((R + 1) * S * 3);
    const ix: number[] = [];
    for (let j = 0; j <= R; j++) {
      const r = j === 0 ? 0 : r0 * Math.pow(uz / r0, (j - 1) / (R - 1));
      for (let i = 0; i < S; i++) {
        const a = ((i + (j % 2) * 0.5) / S) * Math.PI * 2;
        p.set([Math.cos(a) * r, 0, Math.sin(a) * r], (j * S + i) * 3);
        if (j < R) {
          const b = j * S + i;
          const c = j * S + ((i + 1) % S);
          ix.push(b, b + S, c, c, b + S, c + S);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setIndex(ix.map((_, i) => ix[i - (i % 3) + [0, 2, 1][i % 3]!]!));
    const renk = (h: string) => new T.Color(h);
    this.bir = {
      ...u,
      kir: { value: kirisikDoku() },
      gok: { value: gok.tex },
      ust: { value: gok.ust * gok.siddet },
      don: { value: gok.don / 360 },
      gunesRenk: { value: gunes.renk.clone().multiplyScalar(gunes.guc) },
      derin: { value: renk(o.renk ?? '#0d3a44') },
      sig: { value: renk(o.sig ?? '#3d7f7a') },
      dibi: { value: derinlik?.tex ?? null },
      dibiAlan: { value: derinlik?.alan ?? new T.Vector4(0, 0, 0, 0) },
      merkez: { value: new T.Vector3() },
      dw: { value: DALGA.map(([k, a, g2, L]) => new T.Vector4(Math.cos(this.yon + a), Math.sin(this.yon + a), g2 * this.dalga * k, 6.2831853 / (L * Math.max(0.5, Math.sqrt(this.dalga / 0.25))))) },
      kisa: { value: Math.min(1, 0.25 + this.dalga * 1.6) },
      yans: { value: null },
      yansM: { value: new T.Matrix4() },
      yansVar: { value: 0 },
      kopukVar: { value: o.kopuk ?? 1 },
      berrak: { value: o.berrak ?? 0.55 },
      suY: { value: this.y },
    };
    const m = new T.ShaderMaterial({
      uniforms: this.bir,
      transparent: true,
      vertexShader: `uniform vec3 merkez;uniform vec4 dw[4];uniform float uZaman,suY;varying vec3 vYer;varying vec3 vN;varying float vH;
void main(){vec3 p=position+vec3(merkez.x,0.,merkez.z);float u=length(position.xz),s=1.-smoothstep(60.,420.,u);vec3 n=vec3(0.,1.,0.),q=vec3(p.x,suY,p.z);float h=0.;
 for(int i=0;i<4;i++){float k=dw[i].w,a=dw[i].z*s,f=k*dot(dw[i].xy,p.xz)-sqrt(9.81*k)*uZaman*.85,c=cos(f),e=sin(f);q.xz-=dw[i].xy*a*c*.8;h+=a*e;n.xz-=dw[i].xy*k*a*c;n.y-=.5*k*a*e;}
 q.y+=h;vH=h;vN=normalize(n);vYer=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      fragmentShader: `#include <common>
varying vec3 vYer;varying vec3 vN;varying float vH;uniform sampler2D kir,gok,dibi,yans;uniform vec4 dibiAlan;uniform vec3 gunesRenk,derin,sig;uniform float ust,don,uZaman,kisa,yansVar,kopukVar,berrak,suY,uGolgeVar,uGolgeBoy,uOrtamGuc,uTitresim;uniform mat4 uGolgeM,yansM;uniform highp sampler2DShadow uGolge;uniform sampler2D uOrtam;uniform vec4 uOrtamAlan;${SIS}
vec3 gokOku(vec3 y,float l){float c=atan(y.x,-y.z)/6.2831853,v=acos(clamp(max(y.y,.01),-1.,1.))/3.14159265;return textureLod(gok,vec2(fract(c-don),v),l).rgb*ust;}
void main(){
 vec3 V=cameraPosition-vYer;float d=length(V);V/=d;vec2 p=vYer.xz;
 vec2 a=texture2D(kir,p*.21+vec2(.031,.017)*uZaman).xy-.5,b=texture2D(kir,p*.083-vec2(.011,.019)*uZaman).yx-.5,c=texture2D(kir,p*.63+vec2(-.05,.043)*uZaman).xy-.5,e=texture2D(kir,p*.013+vec2(.003,-.002)*uZaman).xy-.5;
 float uz=1./(1.+d*.012);vec2 k=(a*.55*uz+b*.7+c*.35*uz*uz+e*.5)*kisa*(.55+.45*uz);
 vec3 N=normalize(vec3(vN.x-k.x*.62,vN.y,vN.z-k.y*.62));
 float yuz=max(dot(N,V),0.02),F=.02+.98*pow(1.-yuz,5.);F=mix(F,F*.72,smoothstep(80.,900.,d));
 vec3 R=reflect(-V,N);R.y=abs(R.y)+.015;R=normalize(R);
 vec3 yan=gokOku(R,1.5);
 if(yansVar>.5){vec4 q=yansM*vec4(vYer.x,suY,vYer.z,1.);vec2 t=q.xy/q.w+k*vec2(.075,.12)*min(1.,6./d+.25);vec4 y=texture2D(yans,clamp(t,.002,.998));yan=y.rgb;}
 float su=60.,kum=0.;
 if(dibiAlan.z>0.){vec2 t=(p-dibiAlan.xy)*dibiAlan.zw;if(t.x>0.&&t.y>0.&&t.x<1.&&t.y<1.){float z=texture2D(dibi,t).r*12.-2.;su=max(0.,z+vH);vec2 k2=min(t,1.-t);su=mix(60.,su,smoothstep(0.,.04,min(k2.x,k2.y)));}}
 float sg=exp(-su*berrak);vec3 dolayli=dibiAlan.z>=0.?gokOku(vec3(0.,1.,0.),5.)*.9:vec3(0.);
 vec2 oq=clamp((p-uOrtamAlan.xy)*uOrtamAlan.zw,.006,.994);vec3 or=texture2D(uOrtam,vec2(oq.x,oq.y*.5)).rgb*uOrtamGuc*uTitresim;vec2 od=min(oq,1.-oq);dolayli=mix(dolayli*3.14159,or,smoothstep(.006,.08,min(od.x,od.y)))/3.14159;
 float gl=1.;if(uGolgeVar>.5){vec3 g=(uGolgeM*vec4(vYer,1.)).xyz;if(g.x>.002&&g.y>.002&&g.x<.998&&g.y<.998&&g.z<1.)gl=texture(uGolge,g);}
 float ny=max(uGunesYon.y,0.);
 vec3 govde=mix(derin,sig,sg)*(dolayli+gunesRenk*ny*gl*.3183*.8)*(1.+vH*.55);
 // Dalga sırtından geçen ışık
 govde+=sig*gunesRenk*gl*.05*pow(max(dot(-V,uGunesYon),0.),3.)*max(0.,vH);
 vec3 H=normalize(uGunesYon+V);float ps=mix(900.,160.,smoothstep(5.,300.,d));
 float par=pow(max(dot(N,H),0.),ps)*ps*.035;vec3 parla=gunesRenk*par*gl*(.02+.98*pow(1.-max(dot(H,V),0.),5.))*3.;
 vec3 r=mix(govde,yan,F)+min(parla,vec3(24.));
 // Kıyı köpüğü: dibin sığlaştığı yerde, gidip gelen dantel
 float ko=0.;if(kopukVar>0.){float n1=texture2D(kir,p*.34+uZaman*.012).b,n2=texture2D(kir,p*.11-uZaman*.009).b;float dl=su+.10*sin(uZaman*.7+p.x*.35+p.y*.27)-.02;ko=smoothstep(.34,.02,dl)*smoothstep(.36,.62,n1*.6+n2*.5+.12*(1.-dl))*kopukVar;ko+=smoothstep(.55,.95,vH/max(.12,${(this.dalga * 0.95).toFixed(3)}))*smoothstep(.58,.78,n1)*.45*step(.3,${this.dalga.toFixed(3)});}
 r=mix(r,(dolayli*3.14159+gunesRenk*ny*gl)*.27,clamp(ko,0.,.85));
 float alf=mix(1.,mix(1.,.28,sg*berrak*1.5),step(su,59.));alf=max(alf,max(F,ko));alf*=smoothstep(0.,.05,su);
 r=sisle(r,vYer);gl_FragColor=vec4(r,alf);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
    });
    this.ag = new T.Mesh(g, m);
    this.ag.frustumCulled = false;
    this.ag.renderOrder = 2;
    if (o.yansima && kalite !== 'hafif') {
      this.rt = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType, samples: 0 });
      this.bir.yans!.value = this.rt.texture;
      this.bir.yansVar!.value = 1;
    }
  }
  /** Gemiler için: su yüzeyinin yüksekliği ve eğimi. */
  yuzey(x: number, z: number, t: number) {
    let h = 0;
    let nx = 0;
    let nz = 0;
    for (const w of this.bir.dw!.value as T.Vector4[]) {
      const f = w.w * (w.x * x + w.y * z) - Math.sqrt(9.81 * w.w) * t * 0.85;
      h += w.z * Math.sin(f);
      nx -= w.x * w.w * w.z * Math.cos(f);
      nz -= w.y * w.w * w.z * Math.cos(f);
    }
    return { y: this.y + h, nx, nz };
  }
  kare(kam: T.PerspectiveCamera) {
    (this.bir.merkez!.value as T.Vector3).set(Math.round(kam.position.x / 2) * 2, 0, Math.round(kam.position.z / 2) * 2);
  }
  /** Yansıma geçişi: sahneyi suyun altından çizer (yalnız istenen sahnede). */
  yansit(r: T.WebGLRenderer, s: T.Scene, kam: T.PerspectiveCamera) {
    if (!this.rt) return;
    const b = r.getDrawingBufferSize(new T.Vector2());
    const k = this.kalite === 'yuksek' ? 0.6 : 0.4;
    const w = Math.max(16, Math.round(b.x * k));
    const h = Math.max(16, Math.round(b.y * k));
    if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    const a = this.ayna;
    const y = this.y;
    // Kameranın su düzlemine göre aynası
    const p = kam.getWorldPosition(new T.Vector3());
    const on = new T.Vector3(0, 0, -1).applyQuaternion(kam.quaternion);
    const ust = new T.Vector3(0, 1, 0).applyQuaternion(kam.quaternion);
    a.position.set(p.x, 2 * y - p.y, p.z);
    a.up.set(ust.x, -ust.y, ust.z);
    a.lookAt(p.x + on.x, 2 * y - p.y - on.y, p.z + on.z);
    a.projectionMatrix.copy(kam.projectionMatrix);
    // Aynada sağ-sol yer değişir: konusu yana kaydırılmış görüşte (setViewOffset) kayma da ters döner
    a.projectionMatrix.elements[8]! *= -1;
    a.updateMatrixWorld();
    a.matrixWorldInverse.copy(a.matrixWorld).invert();
    (this.bir.yansM!.value as T.Matrix4).set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(a.projectionMatrix).multiply(a.matrixWorldInverse);
    // Suyun altındakiler yansımaya girmesin: yakın düzlemi su yüzüne yatır (20 cm pay: dalga kaydırınca duvar dibinde gök görünmesin)
    const d = new T.Plane(new T.Vector3(0, 1, 0), -y + 0.2).applyMatrix4(a.matrixWorldInverse);
    const c = new T.Vector4(d.normal.x, d.normal.y, d.normal.z, d.constant);
    const P = a.projectionMatrix;
    const q = new T.Vector4((Math.sign(c.x) + P.elements[8]!) / P.elements[0]!, (Math.sign(c.y) + P.elements[9]!) / P.elements[5]!, -1, (1 + P.elements[10]!) / P.elements[14]!);
    c.multiplyScalar(2 / c.dot(q));
    P.elements[2] = c.x;
    P.elements[6] = c.y;
    P.elements[10] = c.z + 1;
    P.elements[14] = c.w;
    a.projectionMatrixInverse.copy(P).invert();
    const eski = r.getRenderTarget();
    const ton = r.toneMapping;
    const g = r.shadowMap.autoUpdate;
    r.toneMapping = T.NoToneMapping;
    r.shadowMap.autoUpdate = false;
    this.ag.visible = false;
    r.setRenderTarget(this.rt);
    r.clear();
    r.render(s, a);
    r.setRenderTarget(eski);
    this.ag.visible = true;
    r.toneMapping = ton;
    r.shadowMap.autoUpdate = g;
  }
  birak() {
    this.ag.geometry.dispose();
    (this.ag.material as T.Material).dispose();
    this.rt?.dispose();
  }
}
