// Rum ateşi: sifondan 15–20 m kavisle akan alev demeti (birkaç saniye püskürür, kesilir, yeniden püskürür), yanan gemiler ve suda yanan sıvı.
// Parçacıkların yeri köşe gölgelendiricisinde zamandan hesaplanır; işlemci yalnız püskürtmenin başını ve sonunu yazar.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { OzelSahne } from '.';

/** Düzen (sn): dönem içinde püskürtme başı ve sonu. Kare t = 6'da alınır, orada alev açık olmalı. */
interface Sifon {
  agiz: T.Vector3;
  yon: T.Vector3;
  hiz: number;
  donem: number;
  bas: number;
  sure: number;
  kay: number;
  kucuk?: boolean;
}
const DER = Math.PI / 180;
const yon = (r: number, dik: number) => new T.Vector3(Math.sin(r * DER) * Math.cos(dik * DER), Math.sin(dik * DER), Math.cos(r * DER) * Math.cos(dik * DER));
// Gemi ekseni (tarifteki g(f, s) ile aynı): f metre ileri, s metre sancak
const RA = -146;
const gemi = (ox: number, oz: number, r: number) => {
  const i = yon(r, 0);
  return (f: number, s: number, y: number): [number, number, number] => [ox + i.x * f - i.z * s, y, oz + i.z * f + i.x * s];
};
const A = gemi(0, 0, RA);
const [bx, , bz] = A(34, -78, 0);
const B = gemi(bx, bz, RA + 8);
/** Vurulan gemiler: ortası ve yönü */
const [ax, , az] = A(34.5, -1, 0);
const H1 = gemi(ax, az, RA - 72);
const [cx, , cz] = A(73, -76, 0);
const H2 = gemi(cx, cz, RA + 118);
const [ex, , ez] = A(112, -14, 0);
const H3 = gemi(ex, ez, RA + 60);
const SIFONLAR: Sifon[] = [
  { agiz: new T.Vector3(...A(16.15, 0, 3.62)), yon: yon(RA, 8), hiz: 18.6, donem: 11, bas: 3.4, sure: 5.2, kay: 0 },
  { agiz: new T.Vector3(...B(16.15, 0, 3.62)), yon: yon(RA + 8, 12), hiz: 23, donem: 14, bas: 9.5, sure: 4.4, kay: 0, kucuk: true },
];
const OMUR = 1.75;
const SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const GURULTU = `float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return gn(p)*.55+gn(p*2.1+7.)*.3+gn(p*4.3+3.)*.15;}`;
/** Püskürtme anında çıkan parçacığın yolu: yavaşlayan atış, yerçekimi, sönerken yükselen alev. */
const YOL = `uniform vec3 agiz,yonu;uniform vec2 pus;uniform float uZaman,hizi,omur;attribute vec4 rs;
vec3 yer(float a,vec3 v){float s=hizi*(1.-exp(-.42*a))/.42;vec3 p=agiz+v*s;p.y-=3.7*a*a;return p;}
float acik(float te){return smoothstep(pus.x-.02,pus.x+.05,te)*(1.-smoothstep(pus.y-.35,pus.y,te));}`;

function levhalar(n: number, r: () => number) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = n;
  const v = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) v.set([(i + r()) / n, r(), r(), r()], i * 4);
  g.setAttribute('rs', new T.InstancedBufferAttribute(v, 4));
  return g;
}

export default function rumAtesi(s: SahneOrnek): OzelSahne {
  const kok = new T.Group();
  const at: { dispose: () => void }[] = [];
  let a = 717;
  const r = () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
  const az01 = s.seviye === 'hafif' ? 0.5 : 1;
  /** Yanan gemiler ve su yüzünde yanan sıvı: iki çizim (dik yalazlar, suda parıltı). yer: x, y, z; boy: yarı en, yükseklik, faz, akkorluk */
  const yangin = () => {
    const yer: number[] = [];
    const boy: number[] = [];
    const alev = (p: [number, number, number], en: number, yuk: number, ak = 1) => {
      yer.push(...p);
      boy.push(en, yuk, r(), ak);
    };
    const gemide = (G: typeof A, n: number, k: number) => {
      for (let i = 0; i < n * az01; i++) {
        const f = -9 + 18 * r();
        const orta = 1 - Math.abs(f - 1) / 12;
        alev(G(f, (r() - 0.5) * 3.6, 1.5 + r() * 0.8 + (Math.abs(f) > 7 ? 0.7 : 0)), (0.55 + r() * 0.9) * k, (1.3 + 3.4 * orta * r()) * k);
      }
      // Yanıp kırılmış direğin dibini saran alev (direk ~4 m'de biter, üstünde boşta alev kalmasın)
      for (let i = 0; i < 9 * az01; i++) alev(G(3.4 + (r() - 0.5) * 0.7, (r() - 0.5) * 0.5, 1.7 + i * 0.22), (0.5 - i * 0.025) * k, (1.1 + r() * 0.8) * k, 0.8);
    };
    const suda = (G: typeof A, n: number, f0: number, s0: number, rf: number, rs: number, k: number) => {
      for (let i = 0; i < n * az01; i++) {
        const u = Math.sqrt(r());
        const v = r() * 6.283;
        const parca = 0.72 + 0.28 * Math.sin(v * 3 + 1);
        const p = G(f0 + Math.cos(v) * u * rf * parca, s0 + Math.sin(v) * u * rs * parca, -0.06);
        alev(p, (0.35 + r() * 0.85) * k, (0.22 + (1 - u) * 1.05 * r() + 0.16) * k, 0.75);
      }
    };
    gemide(H1, 40, 1);
    gemide(H2, 30, 1.25);
    gemide(H3, 20, 1.3);
    suda(A, 90, 28.5, 1.5, 4.6, 8.5, 1);
    suda(A, 26, 24.5, -7.5, 2.4, 3.4, 0.9);
    suda(B, 50, 31, 0, 6, 10, 1.5);
    suda(H3, 30, 2, 5, 7, 5, 1.4);
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.instanceCount = yer.length / 3;
    g.setAttribute('yr', new T.InstancedBufferAttribute(new Float32Array(yer), 3));
    g.setAttribute('by', new T.InstancedBufferAttribute(new Float32Array(boy), 4));
    ag(
      g,
      new T.ShaderMaterial({
        uniforms: { ...s.u },
        transparent: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        side: T.DoubleSide,
        vertexShader: `attribute vec3 yr;attribute vec4 by;uniform float uZaman;varying vec2 q;varying vec3 sc;varying float ak;
void main(){q=position.xy;sc=vec3(by.x,by.y,by.z*61.);ak=by.w;vec3 d=cameraPosition-yr;d.y=0.;d=normalize(d);vec3 k=vec3(d.z,0.,-d.x);
 float tit=.86+.2*sin(uZaman*(5.+by.z*4.)+by.z*40.);vec3 p=yr+k*position.x*by.x+vec3(0.,position.y*by.y*tit,0.)+vec3(-.10,0.,-.42)*position.y*position.y*by.y*.55+d*.05;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader: `varying vec2 q;varying vec3 sc;varying float ak;uniform float uZaman;${GURULTU}
void main(){float y=q.y,v=2.1+.5*fract(sc.z);vec2 u=vec2(q.x*sc.x,y*sc.y);float n=fb(vec2(u.x*1.5+sc.z,u.y*.85-uZaman*v)),m=fb(vec2(u.x*3.6-sc.z,u.y*1.9-uZaman*v*1.7));
 float x=q.x+(n-.5)*1.5*y,en=(1.-pow(y,1.35))*(.55+.75*n)*smoothstep(-.02,.10,y+.05);float k=en-abs(x)*(.62+.5*y)-(1.-m)*.42*(.35+y);k=smoothstep(.0,.30,k);if(k<.01)discard;
 float isi=clamp(k*(1.18-.95*y)+(m-.5)*.7,0.,1.);vec3 c=mix(vec3(.62,.055,.006),vec3(1.,.27,.035),smoothstep(.05,.5,isi));c=mix(c,vec3(1.,.62,.22),smoothstep(.55,1.,isi));
 gl_FragColor=vec4(c*k*mix(.8,3.1,isi*isi)*ak,k*.42);${SON}}`,
      }),
      10,
    );
    // Suda yanan sıvının yaydığı ışık
    const pr = [A(28.5, 1.5, 0.05), B(31, 0, 0.05), H3(2, 5, 0.05)];
    const pg = new T.InstancedBufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3));
    pg.setIndex([0, 1, 2, 0, 2, 3]);
    pg.instanceCount = pr.length;
    pg.setAttribute('yr', new T.InstancedBufferAttribute(new Float32Array(pr.flat()), 3));
    pg.setAttribute('by', new T.InstancedBufferAttribute(new Float32Array([13, 1, 20, 0.7, 18, 0.7]), 2));
    ag(
      pg,
      new T.ShaderMaterial({
        uniforms: { ...s.u },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `attribute vec3 yr;attribute vec2 by;varying vec2 q,w;varying float g;void main(){q=position.xz;g=by.y;vec3 p=yr+position*by.x;w=p.xz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader: `varying vec2 q,w;varying float g;uniform float uZaman;${GURULTU}
void main(){float r=length(q);if(r>1.)discard;float n=fb(vec2(w.x*.9+uZaman*.35,w.y*.9-uZaman*.5)),m=fb(w*2.6+uZaman*vec2(-.8,.6));float k=pow(1.-r,1.7)*(.25+1.5*smoothstep(.42,.8,n*.55+m*.5));gl_FragColor=vec4(vec3(1.,.30,.05)*k*g*(.42+.05*sin(uZaman*11.)),1.);${SON}}`,
      }),
      9,
    );
  };
  const kur: { d: Sifon; pus: T.Vector2; isik: T.PointLight[]; guc: number; on: boolean }[] = [];
  const ag = (g: T.BufferGeometry, m: T.ShaderMaterial, sira: number) => {
    const q = new T.Mesh(g, m);
    q.frustumCulled = false;
    q.renderOrder = sira;
    kok.add(q);
    at.push(g, m);
  };
  const demet = (d: Sifon) => {
    const pus = new T.Vector2(-100, -90);
    const ort = { ...s.u, agiz: { value: d.agiz }, yonu: { value: d.yon }, pus: { value: pus }, hizi: { value: d.hiz }, omur: { value: OMUR } };
    // Çekirdek: akış yönünde uzanan akkor levhalar
    ag(
      levhalar(Math.round((d.kucuk ? 34 : 64) * az01), r),
      new T.ShaderMaterial({
        uniforms: ort,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        vertexShader: `${YOL}varying vec2 q;varying float yas,rs1;
void main(){float om=omur*.62,t=fract(uZaman/om+rs.x),a=t*om,te=uZaman-a;yas=t;rs1=rs.y;q=position.xy;float g=acik(te);
 vec3 v=normalize(yonu+vec3(rs.y-.5,rs.z-.5,rs.w-.5)*.045);vec3 p=yer(a,v),p2=yer(a+.03,v);vec3 f=normalize(p2-p),k=normalize(cross(f,cameraPosition-p));
 float en=(.05+.34*pow(t,.85))*(.8+.5*rs.z),boy=.55+.75*t+.4*rs.w;p+=f*position.x*boy+k*position.y*en*(1.+.25*sin(uZaman*31.+rs.x*60.));
 gl_Position=g<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader: `varying vec2 q;varying float yas,rs1;uniform float uZaman;${GURULTU}
void main(){float y=abs(q.y),n=fb(vec2(q.x*1.6-uZaman*7.+rs1*31.,q.y*2.2+rs1*17.));float w=smoothstep(1.,.05,y+(n-.5)*.9)*smoothstep(1.,.55,abs(q.x));if(w<.01)discard;
 vec3 c=mix(vec3(1.,.34,.06),vec3(1.,.74,.36),smoothstep(.35,.95,w))*mix(3.2,1.5,yas);gl_FragColor=vec4(c*w*w*mix(1.,.55,yas),1.);${SON}}`,
      }),
      12,
    );
    // Yalazlar: akıştan kopan, büyüyüp yükselen alev topları
    ag(
      levhalar(Math.round((d.kucuk ? 60 : 130) * az01), r),
      new T.ShaderMaterial({
        uniforms: ort,
        transparent: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        side: T.DoubleSide,
        vertexShader: `${YOL}varying vec2 q;varying float yas,rs1,yol;
void main(){float om=omur*(.75+.35*rs.y),t=fract(uZaman/om+rs.x),a=t*om,te=uZaman-a;yas=t;rs1=rs.z;q=position.xy;float g=acik(te),b=min(a,1.06);
 vec3 v=normalize(yonu+vec3(rs.y-.5,rs.z-.5,rs.w-.5)*.10);vec3 p=yer(b,v);yol=b;float art=a-.18-.5*rs.w;p.y+=art>0.?1.9*art*art+.5*art:0.;p+=vec3(rs.w-.5,rs.y-.5,rs.z-.5)*(.25+1.5*t);p.z-=max(0.,a-1.06)*1.6;
 float s=(.10+1.25*pow(t,.9))*(.7+.7*rs.z),k=rs.y*6.28+t*(rs.z-.5)*3.;vec2 e=mat2(cos(k),sin(k),-sin(k),cos(k))*position.xy*s;
 vec4 w=viewMatrix*vec4(p,1.);w.xy+=e;gl_Position=g<.01?vec4(2.,2.,2.,1.):projectionMatrix*w;}`,
        fragmentShader: `varying vec2 q;varying float yas,rs1,yol;uniform float uZaman;${GURULTU}
void main(){float r=length(q);if(r>1.)discard;float n=fb(q*1.9+vec2(rs1*37.,-uZaman*2.2+rs1*11.)),k=smoothstep(.12,.75,(1.-r)*1.15-.42+n*.95);if(k<.01)discard;
 float sic=(1.-yas)*(1.15-.6*r)+(n-.5)*.5;vec3 c=mix(vec3(.55,.05,.008),mix(vec3(1.,.30,.05),vec3(1.,.74,.34),smoothstep(.5,1.,sic)),smoothstep(.08,.5,sic));
 float g=smoothstep(0.,.06,yas)*(1.-smoothstep(.62,1.,yas));vec3 e=c*k*g*mix(.45,2.7,clamp(sic,0.,1.));float is=smoothstep(.45,.95,yas)*.55;gl_FragColor=vec4(e+vec3(.012,.010,.009)*k*is,k*g*is);${SON}}`,
      }),
      13,
    );
    // Demetin üstünde kalan kara duman
    ag(
      levhalar(Math.round((d.kucuk ? 22 : 46) * az01), r),
      new T.ShaderMaterial({
        uniforms: ort,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        vertexShader: `${YOL}varying vec2 q;varying float yas,rs1,isi;
void main(){float om=4.4*(.8+.4*rs.y),t=fract(uZaman/om+rs.x),a=t*om,te=uZaman-a;yas=t;rs1=rs.z;q=position.xy;float g=acik(te),b=.18+.95*rs.w;isi=max(0.,1.-a*1.3);
 vec3 v=normalize(yonu+vec3(rs.y-.5,rs.z-.5,rs.w-.5)*.08);vec3 p=yer(min(a,b),v);float d=max(0.,a-b);p+=vec3(-.2*d,1.75*d-.12*d*d,-.9*d*d*.5-.5*d)+vec3(rs.y-.5,0.,rs.z-.5)*d*.8;
 float s=(.3+2.5*pow(t,.8))*(.7+.6*rs.y),k=rs.w*6.28+t*(rs.y-.5)*2.;vec2 e=mat2(cos(k),sin(k),-sin(k),cos(k))*position.xy*s;vec4 w=viewMatrix*vec4(p,1.);w.xy+=e;gl_Position=(g<.01||a<b)?vec4(2.,2.,2.,1.):projectionMatrix*w;}`,
        fragmentShader: `varying vec2 q;varying float yas,rs1,isi;uniform float uZaman;${GURULTU}
void main(){float r=length(q);if(r>1.)discard;float n=fb(q*1.6+vec2(rs1*23.,-uZaman*.5+rs1*9.));float a=smoothstep(.1,.8,(1.-r)*1.2-.45+n*.9)*smoothstep(0.,.12,yas)*pow(1.-yas,1.3)*.62;if(a<.004)discard;
 vec3 c=mix(vec3(.020,.017,.015),vec3(.10,.075,.06),n)+vec3(1.1,.32,.05)*isi*n;gl_FragColor=vec4(c,a);${SON}}`,
      }),
      11,
    );
    // Demetin aydınlattığı yer: ağız ve çarpma noktası
    const isik = (d.kucuk ? [16] : [4.5, 15.5]).map((u) => {
      const q = new T.PointLight('#ff8a3c', 0, 60, 2);
      q.position.copy(d.agiz).addScaledVector(d.yon, u);
      q.position.y -= u * u * 0.011 - 0.5;
      kok.add(q);
      return q;
    });
    kur.push({ d, pus, isik, guc: 0, on: false });
  };
  return {
    kur() {
      yangin();
      for (const d of SIFONLAR) demet(d);
      s.kok.add(kok);
    },
    kare(dt, t) {
      const uz = s.u.uZaman.value as number;
      for (const k of kur) {
        const { d } = k;
        const f = (t + d.kay) % d.donem;
        const on = f >= d.bas && f < d.bas + d.sure;
        if (on && !k.on) {
          k.pus.set(uz - (f - d.bas), uz - (f - d.bas) + d.sure);
          if (!d.kucuk) s.ses?.patla(0.35);
        }
        k.on = on;
        // Alev ağza doldukça parlar, kesilince suda ve gemide biraz daha yanar
        const hedef = on ? Math.min(1, (f - d.bas) * 2.2) : 0;
        k.guc += (hedef - k.guc) * Math.min(1, dt * (hedef > k.guc ? 7 : 1.6));
        const tit = 0.82 + 0.12 * Math.sin(t * 23) + 0.1 * Math.sin(t * 37.7 + 1.3);
        k.isik[0]!.intensity = k.guc * tit * (d.kucuk ? 260 : 150);
        if (k.isik[1]) k.isik[1].intensity = (0.4 + k.guc) * (1.7 - tit) * 300;
        if (on && !d.kucuk) s.sarsinti = Math.max(s.sarsinti, 0.035);
      }
    },
    birak() {
      s.kok.remove(kok);
      for (const q of at) q.dispose();
      for (const k of kur) for (const i of k.isik) i.dispose();
    },
  };
}
