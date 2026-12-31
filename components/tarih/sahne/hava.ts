// Sahnenin canlı havası: duman, ateş, ışık huzmesi, toz, bayrak, kuş, ok yağmuru, yağmur. Hepsi durumsuzdur:
// parçacıkların yeri köşe gölgelendiricisinde zamandan hesaplanır, işlemciye yük binmez.
import * as T from 'three';
import type { HavaTanim, V3 } from './tipler';
import { SIS, type IsikBirimleri } from './isik';

let gurultu: T.DataTexture | null = null;
/** Duman ve alevin ortak gürültüsü: ilk gerektiğinde bir kez, dilim dilim üretilir. */
export function* gurultuUret(): Generator<void, void> {
  if (gurultu) return;
  const N = 128;
  const v = new Uint8Array(N * N * 4);
  const h = (x: number, y: number, s: number) => {
    let q = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 362437);
    q = Math.imul(q ^ (q >>> 13), 1274126177);
    return ((q ^ (q >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < N; y++) {
    if (y % 8 === 7) yield;
    for (let x = 0; x < N; x++)
      for (let c = 0; c < 4; c++) {
        let t = 0;
        let g = 0.5;
        for (let o = 0, P = 4 << (c >> 1); o < 5; o++, P *= 2, g *= 0.5) {
          const a = (x / N) * P;
          const b = (y / N) * P;
          const i = Math.floor(a);
          const j = Math.floor(b);
          const u = (a - i) * (a - i) * (3 - 2 * (a - i));
          const w = (b - j) * (b - j) * (3 - 2 * (b - j));
          const f = (m: number, n: number) => h(m % P, n % P, o * 7 + c * 31);
          t += g * ((f(i, j) * (1 - u) + f(i + 1, j) * u) * (1 - w) + (f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u) * w);
        }
        v[(y * N + x) * 4 + c] = Math.min(255, t * 263);
      }
  }
  if (gurultu) return;
  const d = new T.DataTexture(v, N, N);
  d.wrapS = d.wrapT = T.RepeatWrapping;
  d.minFilter = T.LinearMipmapLinearFilter;
  d.magFilter = T.LinearFilter;
  d.generateMipmaps = true;
  d.needsUpdate = true;
  gurultu = d;
}
function gurultuDoku(): T.DataTexture {
  if (!gurultu) for (const _ of gurultuUret()) void _;
  return gurultu!;
}
const renk = (h: string) => new T.Color(h);
const SON = '\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n';

/** Tek çizim: her örnek bir parçacık; n parçacık kaynaklara dağıtılır. */
function parcacik(n: number, oz: Record<string, { value: unknown }>, tepe: string, parca: string, o: { toplamali?: boolean } = {}) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = n;
  const m = new T.ShaderMaterial({ uniforms: oz, transparent: true, depthWrite: false, blending: o.toplamali ? T.AdditiveBlending : T.NormalBlending, vertexShader: tepe, fragmentShader: parca, side: T.DoubleSide });
  const q = new T.Mesh(g, m);
  q.frustumCulled = false;
  q.renderOrder = 10;
  return q;
}
const ek = (g: T.BufferGeometry, ad: string, w: number, v: number[]) => g.setAttribute(ad, new T.InstancedBufferAttribute(new Float32Array(v), w));

export interface HavaOge {
  ad?: string;
  kok: T.Object3D;
  /** 0..1 yoğunluk; olaylar açıp kapatır. */
  guc: (v: number) => void;
  kare?: (dt: number, t: number, kam: T.Camera) => void;
}
type Bir = Record<string, { value: unknown }>;
export class Hava {
  kok = new T.Group();
  ogeler: HavaOge[] = [];
  private r: () => number;
  constructor(
    private u: IsikBirimleri,
    private gunes: { renk: T.Color; guc: number },
    private ortam: T.Color,
    private az: number,
  ) {
    let a = 12345;
    this.r = () => {
      a = (a * 16807) % 2147483647;
      return a / 2147483647;
    };
  }
  ekle(o: HavaTanim): HavaOge {
    const f = { duman: this.duman, ates: this.ates, isin: this.isin, toz: this.toz, bayrak: this.bayrak, kus: this.kus, ok: this.ok, yagmur: this.yagmur, halka: this.halka }[o.tur] as (o: HavaTanim) => HavaOge;
    const q = f.call(this, o);
    q.ad = o.ad;
    this.ogeler.push(q);
    this.kok.add(q.kok);
    if (o.gizle) q.guc(0);
    return q;
  }
  bul(ad: string) {
    return this.ogeler.filter((o) => o.ad === ad);
  }
  private duman(o: HavaTanim): HavaOge {
    const Y = o.yerler ?? [o.yer!];
    const her = Math.max(4, Math.round((o.n ?? 22) * this.az));
    const n = Y.length * her;
    const guc = { value: 1 };
    const b: Bir = { ...this.u, gr: { value: gurultuDoku() }, guc, omur: { value: o.omur ?? 9 }, hiz: { value: o.hiz ?? 1.4 }, boyut: { value: new T.Vector2(...(o.boyut ?? [0.5, 4])) }, ruzgar: { value: new T.Vector3(...(o.ruzgar ?? [0.7, 0, 0.25])) }, renk: { value: renk(o.renk ?? '#8d8983') }, yogun: { value: o.yogun ?? 0.42 }, isk: { value: this.gunes.renk.clone().multiplyScalar(this.gunes.guc * 0.16) }, ort: { value: this.ortam.clone() }, koz: { value: o.koz ?? 0 } };
    const m = parcacik(
      n,
      b,
      `attribute vec3 yer;attribute vec4 rs;uniform float uZaman,omur,hiz;uniform vec2 boyut;uniform vec3 ruzgar;varying vec2 q;varying float yas,rs1;varying vec3 vY;
void main(){float t=fract(uZaman/omur*(.85+.3*rs.y)+rs.x);yas=t;rs1=rs.z;float s=mix(boyut.x,boyut.y,pow(t,.7))*(.75+.5*rs.w);vec3 p=yer;p.xz+=(rs.zw-.5)*boyut.x*1.2;p.y+=hiz*omur*(t-.32*t*t);p+=ruzgar*omur*t*t*(.7+.6*rs.y);p.x+=sin(t*7.+rs.x*20.)*s*.18;p.z+=cos(t*6.+rs.y*20.)*s*.18;vY=p;float a=rs.x*6.28+t*(rs.y-.5)*2.4;vec2 k=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;q=position.xy;vec4 v=viewMatrix*vec4(p,1.);v.xy+=k*s;gl_Position=projectionMatrix*v;}`,
      `varying vec2 q;varying float yas,rs1;varying vec3 vY;uniform sampler2D gr;uniform float yogun,guc,koz,uZaman;uniform vec3 renk,isk,ort;${SIS}
void main(){float r=length(q);if(r>1.)discard;float n=texture2D(gr,q*.22+rs1*3.7+vec2(0.,-yas*.35)).r*.65+texture2D(gr,q*.5+rs1*9.1).g*.5;float a=smoothstep(.05,.8,(1.-r)*1.25-.55+n*.85-.18);a*=smoothstep(0.,.07,yas)*pow(1.-yas,1.35)*yogun*guc;if(a<.004)discard;
 vec3 c=renk*(ort*(.75+.5*n)+isk*(.5+.8*n)*(1.-.35*r));c+=vec3(1.6,.55,.12)*koz*pow(1.-yas,9.)*n;c=sisle(c,vY);gl_FragColor=vec4(c,a);${SON}}`,
    );
    const y: number[] = [];
    const s: number[] = [];
    for (const p of Y) for (let i = 0; i < her; i++) (y.push(...p), s.push((i + this.r()) / her, this.r(), this.r(), this.r()));
    ek(m.geometry, 'yer', 3, y);
    ek(m.geometry, 'rs', 4, s);
    return { kok: m, guc: (v) => ((guc.value = v), (m.visible = v > 0.01)) };
  }
  /** Alev: kandil (boy .06), meşale (.35), yangın (3+). Göze göre dönen levha, üstü yalaz. */
  private ates(o: HavaTanim): HavaOge {
    const Y = o.yerler ?? [o.yer!];
    const boy = o.boy ?? 0.35;
    const kat = boy > 1 ? Math.max(2, Math.round(5 * this.az)) : boy > 0.15 ? 2 : 1;
    const guc = { value: 1 };
    const isi = o.parlak ?? (boy < 0.12 ? 10 : 6);
    const b: Bir = { ...this.u, gr: { value: gurultuDoku() }, guc, boy: { value: boy }, isi: { value: isi }, renk: { value: renk(o.renk ?? '#ff8a2a') }, kat: { value: kat } };
    const m = parcacik(
      Y.length * kat,
      b,
      `attribute vec3 yer;attribute vec4 rs;uniform float boy,uZaman,kat,guc;varying vec2 q;varying float rs1;varying vec3 vY;
void main(){q=position.xy;rs1=rs.x;float g=kat>2.?1.:0.,b=boy*(.8+.4*rs.y)*(.4+.6*guc);vec3 p=yer+vec3((rs.y-.5)*boy*.8*g,0.,(rs.z-.5)*boy*.8*g);vY=p;vec3 sag=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);float e=b*(kat>2.?.55:.36);p+=sag*position.x*e*(1.+.1*sin(uZaman*9.+rs.x*30.));p.y+=(position.y*.5+.42)*b;p+=sag*(position.y+1.)*(position.y+1.)*.05*b*sin(uZaman*4.7+rs.x*40.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `varying vec2 q;varying float rs1;varying vec3 vY;uniform sampler2D gr;uniform float uZaman,isi,guc,boy,uSisUzak;uniform vec3 renk;
void main(){float y=clamp(q.y*.5+.5,.004,1.);float n=texture2D(gr,vec2(q.x*.16+rs1*5.,y*.24-uZaman*.42*(boy>1.?.55:1.)-rs1*3.)).r,n2=texture2D(gr,vec2(q.x*.34+rs1*2.,y*.5-uZaman*.75)).g;
 float w=mix(.62,.05,pow(y,1.15))*smoothstep(0.,.16,y);float x=abs(q.x+(n-.5)*.75*y)+(n2-.5)*.35*y;float a=smoothstep(w,w*.35,x)*smoothstep(1.,.62,y+(n-.5)*.7);
 float ic=smoothstep(w*.75,0.,x)*(1.-y);vec3 c=mix(renk,vec3(1.,.78,.42),ic)*isi*(.35+.9*ic);float d=length(cameraPosition-vY);
 float hal=exp(-dot(q*vec2(1.,.8)+vec2(0.,.3),q*vec2(1.,.8)+vec2(0.,.3))*5.)*.05;vec3 s=(c*a+renk*hal*isi*.5)*guc*exp(-d/uSisUzak);if(s.r<.004)discard;gl_FragColor=vec4(s,1.);${SON}}`,
      { toplamali: true },
    );
    const y: number[] = [];
    const s: number[] = [];
    for (const p of Y) for (let i = 0; i < kat; i++) (y.push(...p), s.push(this.r(), this.r(), this.r(), this.r()));
    ek(m.geometry, 'yer', 3, y);
    ek(m.geometry, 'rs', 4, s);
    return { kok: m, guc: (v) => ((guc.value = v), (m.visible = v > 0.01)) };
  }
  /** Pencereden giren ışık huzmesi: her pencereden güneş yönünde uzanan saydam kutu. */
  private isin(o: HavaTanim): HavaOge {
    const Y = o.yerler ?? [o.yer!];
    const guc = { value: 1 };
    const yon = o.yon ? new T.Vector3(...o.yon).normalize() : (this.u.uGunesYon.value as T.Vector3).clone().negate();
    const [en, boy] = o.boyut ?? [1.2, 2];
    const L = o.uzun ?? 14;
    const sag = new T.Vector3().crossVectors(yon, new T.Vector3(0, 1, 0)).normalize();
    const ust = new T.Vector3().crossVectors(sag, yon).normalize();
    const P: number[] = [];
    const Q: number[] = [];
    const I: number[] = [];
    const N = 5;
    Y.forEach((y, k) => {
      for (const [e, h, ds] of [
        [sag, en, ust],
        [ust, boy, sag],
      ] as const)
        for (let i = 0; i < N; i++) {
          const kay = ((i + 0.5) / N - 0.5) * (ds === ust ? boy : en);
          const b = P.length / 3;
          for (const [a, l] of [
            [-0.5, 0],
            [0.5, 0],
            [0.5, 1],
            [-0.5, 1],
          ] as const) {
            const g = 1 + l * 0.18;
            const v = new T.Vector3(...y).addScaledVector(e, a * h * g).addScaledVector(ds, kay * g).addScaledVector(yon, l * L);
            P.push(v.x, v.y, v.z);
            Q.push(a + 0.5, l, k * 0.37 + i * 0.11);
          }
          I.push(b, b + 1, b + 2, b, b + 2, b + 3);
        }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('q', new T.Float32BufferAttribute(Q, 3));
    g.setIndex(I);
    const m = new T.ShaderMaterial({
      uniforms: { ...this.u, gr: { value: gurultuDoku() }, guc, renk: { value: renk(o.renk ?? '#ffdca0').multiplyScalar((o.parlak ?? 0.55) / N) } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      vertexShader: `attribute vec3 q;varying vec3 vQ;varying vec3 vY;void main(){vQ=q;vY=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 vQ,vY;uniform sampler2D gr;uniform float uZaman,guc;uniform vec3 renk;void main(){float k=smoothstep(0.,.22,vQ.x)*smoothstep(1.,.78,vQ.x)*smoothstep(0.,.04,vQ.y)*pow(1.-vQ.y,1.1);float n=texture2D(gr,vec2(vQ.x*.5+vQ.z,vQ.y*1.4-uZaman*.012)).r;vec3 N=normalize(cross(dFdx(vY),dFdy(vY)));float yz=abs(dot(N,normalize(cameraPosition-vY)));float d=length(cameraPosition-vY);gl_FragColor=vec4(renk*k*(.45+.9*n)*yz*smoothstep(.4,2.5,d)*guc,1.);${SON}}`,
    });
    const q = new T.Mesh(g, m);
    q.frustumCulled = false;
    q.renderOrder = 11;
    return { kok: q, guc: (v) => ((guc.value = v), (q.visible = v > 0.01)) };
  }
  private toz(o: HavaTanim): HavaOge {
    const [x0, y0, z0, x1, y1, z1] = o.kutu!;
    const n = Math.round((o.n ?? 500) * this.az);
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set([this.r(), this.r(), this.r()], i * 3);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    const guc = { value: 1 };
    const m = new T.ShaderMaterial({
      uniforms: { ...this.u, guc, k0: { value: new T.Vector3(x0, y0, z0) }, k1: { value: new T.Vector3(x1! - x0!, y1! - y0!, z1! - z0!) }, renk: { value: renk(o.renk ?? '#ffe6bd') }, boy: { value: o.boy ?? 0.012 }, hiz: { value: o.hiz ?? 0.12 }, yuk: { value: 900 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float uZaman,boy,hiz,yuk;uniform vec3 k0,k1;varying float a;void main(){vec3 s=position;vec3 p=k0+k1*fract(s+vec3(sin(uZaman*.13+s.y*30.)*.02+uZaman*hiz*.08,uZaman*hiz*.03*(s.x-.4),cos(uZaman*.11+s.x*30.)*.02));vec4 v=viewMatrix*vec4(p,1.);a=(.35+.65*sin(uZaman*(.6+s.z)+s.x*50.))*smoothstep(.3,1.2,-v.z);gl_PointSize=clamp(boy*yuk/max(.2,-v.z),1.,9.);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform vec3 renk;uniform float guc;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(renk*max(0.,a)*(1.-smoothstep(.2,1.,r))*.5*guc,1.);${SON}}`,
    });
    const q = new T.Points(g, m);
    q.frustumCulled = false;
    q.renderOrder = 12;
    return { kok: q, guc: (v) => ((guc.value = v), (q.visible = v > 0.01)) };
  }
  /** Bayrak, flama, yelken, perde: rüzgârda dalgalanan kumaş. */
  private bayrak(o: HavaTanim): HavaOge {
    const Y = o.yerler ?? [o.yer!];
    const [en, boy] = o.boyut ?? [2, 1.2];
    const g0 = new T.PlaneGeometry(en, boy, 14, 5).translate(en / 2, 0, 0);
    const g = new T.InstancedBufferGeometry();
    for (const [k, a] of Object.entries(g0.attributes)) g.setAttribute(k, a);
    g.setIndex(g0.index);
    g.instanceCount = Y.length;
    ek(g, 'yer', 3, Y.flat());
    ek(
      g,
      'rs',
      2,
      Y.flatMap(() => [this.r(), this.r()]),
    );
    const guc = { value: 1 };
    const [a, c = a] = (o.renkler ?? [o.renk ?? '#8c1f1f']).map(renk);
    const m = new T.ShaderMaterial({
      uniforms: { ...this.u, guc, yon: { value: ((o.aci ?? 60) * Math.PI) / 180 }, en: { value: en }, r1: { value: a }, r2: { value: c }, desen: { value: { duz: 0, hac: 1, ay: 2, serit: 3, kartal: 4 }[o.desen ?? 'duz'] ?? 0 }, isk: { value: this.gunes.renk.clone().multiplyScalar(this.gunes.guc / Math.PI) }, ort: { value: this.ortam.clone().multiplyScalar(0.9) }, ku: { value: o.hiz ?? 1 } },
      side: T.DoubleSide,
      vertexShader: `attribute vec3 yer;attribute vec2 rs;uniform float uZaman,yon,en,ku;varying vec2 vU;varying vec3 vN,vY;void main(){vU=uv;vec3 p=position;float k=p.x/en,t=uZaman*(3.2+rs.x)*ku+rs.y*20.;float w=(sin(p.x*3.1/en*2.4-t+p.y*.8)*.11+sin(p.x*7.3/en*1.7-t*1.7+p.y*1.9)*.035)*en*k;float dw=(cos(p.x*3.1/en*2.4-t+p.y*.8)*.82+cos(p.x*7.3/en*1.7-t*1.7)*.43)*k*.5;p.z=w;p.y-=k*k*.10*en;p.x*=.95;vec3 n=normalize(vec3(-dw,.05,1.));float a=yon+(rs.x-.5)*.25+sin(uZaman*.5+rs.y*9.)*.08,c=cos(a),s=sin(a);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vY=R*p+yer;vN=R*n;gl_Position=projectionMatrix*viewMatrix*vec4(vY,1.);}`,
      fragmentShader: `varying vec2 vU;varying vec3 vN,vY;uniform vec3 r1,r2,isk,ort;uniform float desen;${SIS}
void main(){vec2 q=vU-.5;float d=0.;if(desen>.5&&desen<1.5)d=max(step(abs(q.x),.07),step(abs(q.y),.10));else if(desen>1.5&&desen<2.5){float a=length(q*vec2(1.7,1.)),b=length(q*vec2(1.7,1.)-vec2(.10,0.));d=step(a,.28)*step(.23,b);}else if(desen>2.5&&desen<3.5)d=step(.5,fract(vU.y*2.5));else if(desen>3.5){vec2 k=vec2(abs(q.x)*1.6,q.y);d=step(length(k-vec2(.0,.0)),.13)+step(abs(k.y-.05-.5*k.x*(1.-k.x*2.)),.07)*step(k.x,.36)+step(length(k-vec2(.09,.22)),.05);d=min(d,1.);}
 vec3 c=mix(r1,r2,d);vec3 n=normalize(vN);float l=dot(n,uGunesYon);float g=max(abs(l)*.85,.0)*(l*dot(n,normalize(cameraPosition-vY))>0.?1.:.55);vec3 r=c*(ort+isk*g);gl_FragColor=vec4(sisle(r,vY),1.);${SON}}`,
    });
    const q = new T.Mesh(g, m);
    q.frustumCulled = false;
    return { kok: q, guc: (v) => ((guc.value = v), (q.visible = v > 0.01)) };
  }
  /** Martı, güvercin, kırlangıç sürüsü. */
  private kus(o: HavaTanim): HavaOge {
    const n = Math.max(3, Math.round((o.n ?? 14) * this.az));
    const kan = 1;
    const V: number[] = [];
    const K: number[] = [];
    const u3 = (...a: [number, number, number, number][]) => a.forEach(([x, y, z, k]) => (V.push(x, y, z), K.push(k)));
    for (const s of [-1, 1]) {
      u3([0, 0, 0.16, 0], [0, 0, -0.1, 0], [s * 0.45 * kan, 0.02, 0.08, 1]);
      u3([0, 0, -0.1, 0], [s * 0.4, 0.02, -0.06, 1], [s * 0.45, 0.02, 0.08, 1]);
      u3([s * 0.45, 0.02, 0.08, 1], [s * 0.4, 0.02, -0.06, 1], [s * 0.95, 0, -0.1, 2]);
    }
    u3([-0.05, 0, 0.1, 0], [0.05, 0, 0.1, 0], [0, 0.03, 0.34, 0]);
    u3([-0.05, 0, 0.1, 0], [0, -0.05, -0.15, 0], [0.05, 0, 0.1, 0]);
    u3([0, 0, -0.1, 0], [0.08, 0, -0.32, 0], [-0.08, 0, -0.32, 0]);
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(V, 3));
    g.setAttribute('kat', new T.Float32BufferAttribute(K, 1));
    g.instanceCount = n;
    ek(
      g,
      'rs',
      4,
      Array.from({ length: n * 4 }, () => this.r()),
    );
    const guc = { value: 1 };
    const m = new T.ShaderMaterial({
      uniforms: { ...this.u, guc, mrk: { value: new T.Vector3(...o.yer!) }, yari: { value: o.r ?? 40 }, boy: { value: o.boy ?? 0.6 }, hiz: { value: o.hiz ?? 7 }, renk: { value: renk(o.renk ?? '#e9e9e6') }, ort: { value: this.ortam.clone() }, isk: { value: this.gunes.renk.clone().multiplyScalar(this.gunes.guc / Math.PI) } },
      side: T.DoubleSide,
      vertexShader: `attribute float kat;attribute vec4 rs;uniform float uZaman,yari,boy,hiz;uniform vec3 mrk;varying float vK;varying vec3 vN,vY;
vec3 yol(float t){float R=yari*(.45+.75*rs.y),w=hiz/R*(rs.z>.5?1.:-1.);float a=t*w+rs.x*6.28;return mrk+vec3(cos(a)*R+sin(a*.37+rs.w*9.)*yari*.3,sin(t*.23+rs.x*20.)*yari*.12+(rs.w-.5)*yari*.35,sin(a)*R*.8+cos(a*.51+rs.y*7.)*yari*.25);}
void main(){vK=kat;vec3 p=yol(uZaman),q=yol(uZaman+.25),f=normalize(q-p),s=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,s);vec3 q2=yol(uZaman+.6);float yat=clamp(dot(normalize(q2-q)-f,s)*3.,-.7,.7);s=normalize(s+u*-yat);u=cross(f,s);float sz=smoothstep(-.2,.5,sin(uZaman*.6+rs.x*30.)),c=sin(uZaman*(9.+4.*rs.y)+rs.x*40.)*sz;vec3 v=position;v.y+=(kat>.5?abs(v.x)*(c*.75+.12):0.)+(kat>1.5?(-cos(uZaman*(9.+4.*rs.y)+rs.x*40.)*sz-.4)*.22:0.);v*=boy;vN=normalize(u+s*sign(position.x)*c*-.5);vY=p+s*v.x+u*v.y+f*v.z;gl_Position=projectionMatrix*viewMatrix*vec4(vY,1.);}`,
      fragmentShader: `varying float vK;varying vec3 vN,vY;uniform vec3 renk,ort,isk;${SIS}void main(){vec3 n=normalize(vN);vec3 c=mix(renk,renk*.28,smoothstep(1.4,1.95,vK));float l=dot(n,uGunesYon);vec3 r=c*(ort*.8+isk*(max(l,0.)+max(-l,0.)*.35));gl_FragColor=vec4(sisle(r,vY),1.);${SON}}`,
    });
    const q = new T.Mesh(g, m);
    q.frustumCulled = false;
    return { kok: q, guc: (v) => ((guc.value = v), (q.visible = v > 0.01)) };
  }
  /** Ok ya da taş yağmuru: bir alandan ötekine sürekli yay çizen atışlar. */
  private ok(o: HavaTanim): HavaOge {
    const n = Math.round((o.n ?? 40) * this.az);
    const g = new T.InstancedBufferGeometry();
    const c = o.kure ? new T.IcosahedronGeometry(o.boy ?? 0.12, 1) : new T.CylinderGeometry(0.008, 0.008, o.boy ?? 0.85, 4, 1).rotateX(Math.PI / 2);
    for (const [k, a] of Object.entries(c.attributes)) g.setAttribute(k, a);
    if (c.index) g.setIndex(c.index);
    g.instanceCount = n;
    const A = o.nereden!;
    const B = o.nereye!;
    const a: number[] = [];
    const b: number[] = [];
    const s: number[] = [];
    const al = (q: number[]) => [q[0]! + (q[3]! - q[0]!) * this.r(), q[1]! + (q[4]! - q[1]!) * this.r(), q[2]! + (q[5]! - q[2]!) * this.r()];
    for (let i = 0; i < n; i++) (a.push(...al(A)), b.push(...al(B)), s.push(this.r(), this.r()));
    ek(g, 'yA', 3, a);
    ek(g, 'yB', 3, b);
    ek(g, 'rs', 2, s);
    const guc = { value: 1 };
    const m = new T.ShaderMaterial({
      uniforms: { ...this.u, guc, kav: { value: o.kavis ?? 9 }, sure: { value: o.omur ?? 2.2 }, ara: { value: o.ara ?? 3 }, renk: { value: renk(o.renk ?? '#3a2a1c') }, isi: { value: o.parlak ?? 0 } },
      vertexShader: `attribute vec3 yA,yB;attribute vec2 rs;uniform float uZaman,kav,sure,ara;varying vec3 vY;varying float vA;vec3 yol(float t){vec3 p=mix(yA,yB,t);p.y+=kav*4.*t*(1.-t);return p;}void main(){float t=(mod(uZaman+rs.x*(sure+ara),sure+ara))/sure;vA=step(t,1.);vec3 p=yol(t),f=normalize(yol(t+.01)-p),s=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,s);vY=p+s*position.x+u*position.y+f*position.z;gl_Position=t>1.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(vY,1.);}`,
      fragmentShader: `varying vec3 vY;varying float vA;uniform vec3 renk;uniform float isi;${SIS}void main(){gl_FragColor=vec4(sisle(renk*(.5+isi),vY),1.);${SON}}`,
    });
    const q = new T.Mesh(g, m);
    q.frustumCulled = false;
    return { kok: q, guc: (v) => ((guc.value = v), (q.visible = v > 0.01)) };
  }
  private yagmur(o: HavaTanim): HavaOge {
    const n = Math.round((o.n ?? 900) * this.az);
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.instanceCount = n;
    ek(
      g,
      'rs',
      3,
      Array.from({ length: n * 3 }, () => this.r()),
    );
    const guc = { value: 1 };
    const kar = !!o.kar;
    const m = new T.ShaderMaterial({
      uniforms: { ...this.u, guc, ort: { value: this.ortam.clone().multiplyScalar(kar ? 0.9 : 0.35) }, hiz: { value: kar ? 1.2 : 11 }, boy: { value: kar ? 0.03 : 0.5 }, en: { value: kar ? 0.014 : 0.0035 } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `attribute vec3 rs;uniform float uZaman,hiz,boy,en;void main(){vec3 k=vec3(26.,15.,26.),c=cameraPosition;vec3 p=rs*k+vec3(${kar ? 'sin(uZaman*.8+rs.y*30.)*.6' : 'uZaman*1.2'},-uZaman*hiz*(.85+.3*rs.x),0.);p=mod(p-c+k*.5,k)-k*.5+c;vec3 sag=normalize(cross(vec3(0.,1.,0.),c-p));p+=sag*position.x*en+vec3(-.10,1.,0.)*position.y*boy;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform vec3 ort;uniform float guc;void main(){gl_FragColor=vec4(ort,${kar ? '.85' : '.32'}*guc);${SON}}`,
    });
    const q = new T.Mesh(g, m);
    q.frustumCulled = false;
    q.renderOrder = 13;
    return { kok: q, guc: (v) => ((guc.value = v), (q.visible = v > 0.01)) };
  }
  /** Lamba çevresindeki ışık halkası (kandil, fener). */
  private halka(o: HavaTanim): HavaOge {
    const Y = (o.yerler ?? [o.yer!]) as V3[];
    const guc = { value: 1 };
    const m = parcacik(
      Y.length,
      { ...this.u, guc, boy: { value: o.boy ?? 0.5 }, renk: { value: renk(o.renk ?? '#ffb45c').multiplyScalar(o.parlak ?? 0.5) } },
      `attribute vec3 yer;uniform float boy,uZaman;varying vec2 q;varying float k;void main(){q=position.xy;k=.92+.08*sin(uZaman*8.+yer.x*13.+yer.z*7.);vec4 v=viewMatrix*vec4(yer,1.);v.xyz-=normalize(v.xyz)*min(.25,boy*.5);v.xy+=position.xy*boy;gl_Position=projectionMatrix*v;}`,
      `varying vec2 q;varying float k;uniform vec3 renk;uniform float guc;void main(){float r=length(q);gl_FragColor=vec4(renk*k*guc*(exp(-r*r*7.)*.8+exp(-r*r*60.)*2.)*smoothstep(1.,.7,r),1.);${SON}}`,
      { toplamali: true },
    );
    ek(m.geometry, 'yer', 3, Y.flat());
    return { kok: m, guc: (v) => ((guc.value = v), (m.visible = v > 0.01)) };
  }
  kare(dt: number, t: number, kam: T.Camera) {
    for (const o of this.ogeler) o.kare?.(dt, t, kam);
  }
  birak() {
    this.kok.traverse((x) => {
      const m = x as T.Mesh;
      m.geometry?.dispose();
      (m.material as T.Material | undefined)?.dispose?.();
    });
  }
}
