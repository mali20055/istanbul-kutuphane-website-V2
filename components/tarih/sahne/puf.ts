// Duman kartı: hacimli duman pahalı olduğunda (hafif düzey), dumanın gezdiği (araba tozu) ya da patladığı (top, humbara, çöken duvar)
// yerlerde kullanılır. Kartın üstündeki tek puf, yüklemede üç boyutlu gürültüden bir kez yürütülür ve altı yönden gelen ışığı ayrı
// ayrı saklar; kart dönse de güneşi doğru yandan alır. 4×4 değişik puf, iki doku.
import * as T from 'three';
import type { V3 } from './tipler';
import { SIS, type IsikBirimleri } from './isik';
import { EKRAN_Z, hacimGurultu, hacimGurultuUret, SON } from './duman';
import { KOR } from './ates';
import { EKRAN } from './sinema';
import { derle, EKRAN_ISI } from './yukle';

const BOY = 512;
/** Aynı anda görülebilen namlu alevi */
const ALEV = 6;
const atlaslar = new WeakMap<T.WebGLRenderer, [T.WebGLRenderTarget, T.WebGLRenderTarget]>();
const PISIR = /* glsl */ `precision highp sampler3D;varying vec2 v;uniform sampler3D hG;uniform float tur;
float yog(vec3 p,float s){vec3 c=p*.30+s*vec3(3.7,9.1,5.3),gd=textureLod(hG,c*.9+.3,0.).bar-.5;vec3 e=p+gd*.55;float r=length(e),z=1.-smoothstep(.10,.98,r);if(z<=0.)return 0.;
 // Karnabahar: iri kabarcık, sonra iki kat ince oyuntu; kenara doğru oyuntu artar ve puf daire gibi bitmez
 float b=textureLod(hG,c*1.15+gd*.10,0.).r,n=textureLod(hG,c*2.3+gd*.35,0.).g*.62+textureLod(hG,c*5.9+gd*.5,0.).g*.38;
 return clamp(z*1.55+b*.55-.72-(1.-n)*.75*(1.15-z),0.,1.)*smoothstep(1.,.82,length(p));}
float gec(vec3 p,vec3 y,float s){float t=0.,l=.05;for(int i=0;i<4;i++){t+=yog(p+y*l,s)*(.08+.06*float(i));l+=.11+.07*float(i);}return exp(-t*7.5)*.84+exp(-t*1.8)*.16;}
void main(){vec2 g=v*4.;float no=floor(g.x)+4.*floor(g.y)+1.;vec2 q=(fract(g)*2.-1.)*1.05;float T=1.;vec3 S=vec3(0.);float h=0.;
 for(int i=0;i<24;i++){vec3 p=vec3(q,1.-(float(i)+.5)/12.);float d=yog(p,no);h+=d/12.;if(d<.004)continue;float a=1.-exp(-d*.225);
  vec3 L=tur<.5?vec3(gec(p,vec3(1.,0.,0.),no),gec(p,vec3(-1.,0.,0.),no),gec(p,vec3(0.,1.,0.),no)):vec3(gec(p,vec3(0.,-1.,0.),no),gec(p,vec3(0.,0.,1.),no),gec(p,vec3(0.,0.,-1.),no));
  S+=T*a*L;T*=1.-a;if(T<.01)break;}
 float k=smoothstep(1.,.9,max(abs(q.x),abs(q.y)));gl_FragColor=vec4(S*k,(tur<.5?1.-T:clamp(h*1.8,0.,1.))*k);}`;
/** Puf dokuları: çiziciye bir kez, parça parça üretilir (her adımda bir karo). */
export function* pufUret(r: T.WebGLRenderer): Generator<unknown, void> {
  if (atlaslar.has(r)) return;
  yield* hacimGurultuUret(r);
  const yuz = () => new T.WebGLRenderTarget(BOY, BOY, { depthBuffer: false, generateMipmaps: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter });
  const L: [T.WebGLRenderTarget, T.WebGLRenderTarget] = [yuz(), yuz()];
  const m = new T.ShaderMaterial({ vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: PISIR, uniforms: { hG: { value: hacimGurultu(r) }, tur: { value: 0 } }, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending });
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), m);
  q.frustumCulled = false;
  const s = new T.Scene();
  s.add(q);
  const k = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const P = BOY / 4;
  try {
    yield* derle(r, L[0], s, k);
    for (let t = 0; t < 2; t++)
      for (let i = 0; i < 16; i++) {
        if (atlaslar.has(r)) return;
        const rt = L[t]!;
        const h = r.getRenderTarget();
        const g = r.shadowMap.autoUpdate;
        const sil = r.autoClear;
        m.uniforms.tur!.value = t;
        rt.scissorTest = true;
        rt.scissor.set((i % 4) * P, (i >> 2) * P, P, P);
        rt.texture.generateMipmaps = i === 15;
        r.shadowMap.autoUpdate = false;
        r.autoClear = false;
        r.setRenderTarget(rt);
        r.render(s, k);
        r.setRenderTarget(h);
        r.autoClear = sil;
        r.shadowMap.autoUpdate = g;
        if (i % 2) yield EKRAN_ISI;
      }
    atlaslar.set(r, L);
  } finally {
    q.geometry.dispose();
    m.dispose();
    if (atlaslar.get(r) !== L) L.forEach((x) => x.dispose());
  }
}
export function pufDoku(r: T.WebGLRenderer): { pA: { value: T.Texture }; pB: { value: T.Texture } } {
  if (!atlaslar.has(r)) for (const _ of pufUret(r)) void _;
  const [a, b] = atlaslar.get(r)!;
  return { pA: { value: a.texture }, pB: { value: b.texture } };
}

/** Köşe: kartı döndürür, güneşin ve yukarının kart çerçevesindeki altı yön ağırlığını verir. */
export const PUF_TEPE = /* glsl */ `
varying vec2 vPu;varying vec3 wG,wG2,wU,wU2;
vec2 pufKur(vec2 k,float a,float no){float c=cos(a),s=sin(a);mat2 R=mat2(c,s,-s,c);no=floor(no*16.);vPu=(vec2(mod(no,4.),floor(no*.25))+k*.5+.5)*.25;
 vec3 g=mat3(viewMatrix)*uGunesYon,u=viewMatrix[1].xyz;g.xy=g.xy*R;u.xy=u.xy*R;vec3 p=max(g,0.),n=max(-g,0.);p*=p;n*=n;wG=vec3(p.x,n.x,p.y);wG2=vec3(n.y,p.z,n.z);p=max(u,0.);n=max(-u,0.);p*=p;n*=n;wU=vec3(p.x,n.x,p.y);wU2=vec3(n.y,p.z,n.z);return R*k;}`;
/** Parça: x güneşten, y gökten, z alttan (ateş) gelen ışığın payı; w örtme. asin: 0 taze … 1 dağılmış. */
export const PUF_PARCA = /* glsl */ `
varying vec2 vPu;varying vec3 wG,wG2,wU,wU2;uniform sampler2D pA,pB;
vec4 pufOku(float asin){vec4 A=texture2D(pA,vPu),B=texture2D(pB,vPu);float al=max(A.a,.004);vec3 a=A.rgb/al,b=B.rgb/al;
 float e=smoothstep(asin*.42,asin*.42+.42+asin*.3,B.a);return vec4(dot(a,wG)+dot(b,wG2),.25*(a.x+a.y+b.y+b.z)*.45+.55*(dot(a,wU)+dot(b,wU2)),dot(a,vec3(wU.y,wU.x,wU2.x))+dot(b,vec3(wU.z,wU2.z,wU2.y)),A.a*e);}`;

export interface PatlamaAyar {
  n: number;
  /** Duman yükselirken rüzgârın sürüklemesi (m/sn) ve zamanla hızlanması */
  ruzgar: V3;
  ivme?: V3;
  /** Güneşin ve göğün dumanı aydınlatması */
  isk: T.Color;
  ort: T.Color;
  /** Barut dumanının ve taş tozunun rengi */
  barut?: string;
  toz?: string;
  /** Altına inilmeyen kot (zemin) */
  taban?: number;
  /** Atılma hızının sönümü (1/sn) */
  sonum?: number;
}
/**
 * Patlama bulutları: her parçacık kendi doğuş anını taşır, yeri gölgelendiricide zamandan çıkar. Top dumanı, çarpma tozu, humbara,
 * suya düşen gülle. Namlu alevi (namlu) bir kare öncesine bağlı değildir; dumanı ilk anda içeriden aydınlatır (kor).
 */
export class Patlama {
  /** Duman ve alev: sahneye bu eklenir. */
  kok = new T.Group();
  private ag: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>;
  private alev: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>;
  private uc = 0;
  private ua = 0;
  private a = 11;
  private L: T.InstancedBufferAttribute[];
  constructor(
    r: T.WebGLRenderer,
    u: IsikBirimleri,
    private o: PatlamaAyar,
  ) {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.instanceCount = o.n;
    this.L = (
      [
        ['yer', 3],
        ['hiz', 3],
        ['par', 4], // doğuş, ömür, ilk boy, son boy
        ['rk', 4], // 0 barut … 1 taş tozu (2 su), kor, tohum, yoğunluk
      ] as const
    ).map(([ad, w]) => {
      const a = new T.InstancedBufferAttribute(new Float32Array(o.n * w), w);
      a.setUsage(T.DynamicDrawUsage);
      g.setAttribute(ad, a);
      return a;
    });
    const m = new T.ShaderMaterial({
      uniforms: { ...u, ...EKRAN, ...pufDoku(r), isk: { value: o.isk }, ort: { value: o.ort }, rz: { value: new T.Vector3(...o.ruzgar) }, iv: { value: new T.Vector3(...(o.ivme ?? [0, 0, 0])) }, r0: { value: new T.Color(o.barut ?? '#dcd9d4') }, r1: { value: new T.Color(o.toz ?? '#c9b795') }, taban: { value: o.taban ?? -1e4 }, son: { value: o.sonum ?? 3.2 } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `attribute vec3 yer,hiz;attribute vec4 par,rk;uniform float uZaman,taban,son;uniform vec3 rz,iv,uGunesYon;varying float yas,vT,vZ,vB;varying vec3 vY;varying vec4 vR;${PUF_TEPE}
void main(){float t=uZaman-par.x;yas=t/par.y;vR=rk;if(t<0.||yas>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 // 2: su, atılıp geri düşer; sütun ince ve uzundur
 float su=step(1.5,rk.x);vec3 p=yer+mix(hiz*(1.-exp(-son*t))/son+rz*t*(.6+.6*rk.z)+iv*t*t,hiz*t-vec3(0.,4.9*t*t,0.),su);p.y=max(p.y,taban);float b=par.z+(par.w-par.z)*(1.-exp(-1.5*t));
 vec2 k=pufKur(position.xy,rk.z*6.28+t*(rk.z-.5)*.6,fract(rk.z*7.31));vY=p;k*=b*1.18*mix(vec2(1.),vec2(.42,1.9-1.1*yas),su);vec4 v=viewMatrix*vec4(p,1.);v.xy+=k;vZ=-v.z;vB=b*.5+.05;vT=(p.y+viewMatrix[1][0]*k.x+viewMatrix[1][1]*k.y-taban+.02)/(.05+.45*b);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `varying float yas,vT;varying vec3 vY;varying vec4 vR;varying float vZ,vB;uniform vec3 isk,ort,r0,r1;${SIS}${PUF_PARCA}${EKRAN_Z}
void main(){float su=step(1.5,vR.x);vec4 w=pufOku(mix(yas*.7,.45+.5*yas,su));float a=w.w*smoothstep(0.,.03,yas)*mix(1.-smoothstep(.18,1.,yas),pow(1.-yas,1.15),su)*min(vR.w*1.15,1.)*smoothstep(1.2,4.5,distance(vY,cameraPosition))*smoothstep(0.,1.,vT);
 // Sık duman (koyuluk 1'in üstü) arkasını bütünüyle örter; yüzeylere kesik çizgiyle değil, gömülerek girer
 a=1.-pow(1.-a,max(vR.w*1.6,1.));a*=clamp((ekranZ(gl_FragCoord.xy*ekranPx)-vZ)/vB+.1,0.,1.);if(a<.004)discard;
 a=mix(a,min(a*1.5,1.),su);vec3 c=mix(mix(r0,r1,min(vR.x,1.)),vec3(.90,.94,.96),su)*(ort*(.25+.95*w.y+.3*su)+isk*(.12+1.5*w.x));c+=vec3(9.,3.6,.9)*vR.y*exp(-yas*24.)*(.3+w.z);gl_FragColor=vec4(sisle(c,vY),a);${SON}}`,
    });
    this.ag = new T.Mesh(g, m);
    this.ag.frustumCulled = false;
    this.ag.renderOrder = 11;
    const ga = new T.InstancedBufferGeometry();
    ga.setAttribute('position', g.attributes.position!);
    ga.setIndex(g.index);
    ga.instanceCount = ALEV;
    for (const ad of ['yer', 'yon']) ga.setAttribute(ad, new T.InstancedBufferAttribute(new Float32Array(ALEV * 4), 4).setUsage(T.DynamicDrawUsage));
    this.alev = new T.Mesh(
      ga,
      new T.ShaderMaterial({
        uniforms: { ...u, hG: { value: hacimGurultu(r) } },
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        // Namludan boşalan gaz: ağızda akkor, ileri doğru konik açılan ve çatallanan kısa bir alev; yerinde ışık topu kalır
        vertexShader: `attribute vec4 yer,yon;uniform float uZaman;varying vec2 q;varying float t,tm;void main(){t=(uZaman-yer.w)/.16;tm=fract(yer.w*7.77+yer.x);q=position.xy;if(t<0.||t>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 p=yer.xyz,b=cameraPosition-p,k=cross(yon.xyz,b);float kl=length(k)/max(length(b),.01);k=normalize(k+vec3(0.,1e-4,0.));vec3 v=normalize(cross(k,b));
 // Alev bakışa doğru kısalıyorsa levha yine de bir top genişliğinde kalır
 float L=yon.w*(.5+.55*sqrt(t)),en=yon.w*(.42+.2*t);p+=yon.xyz*L*.42+(v*sign(dot(v,yon.xyz)+1e-4)*position.x*max(L*.75*kl,en*.8)+k*position.y*en);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader: `precision highp sampler3D;varying vec2 q;varying float t,tm;uniform sampler3D hG;${KOR}
void main(){float x=q.x*.5+.5;vec3 g=textureLod(hG,vec3(q*.35,tm+t*.3),0.).bar-.5;float n=textureLod(hG,vec3(x*.5-t*.6,q.y*.55,tm)+g*.3,0.).r*.6+textureLod(hG,vec3(x*1.1-t,q.y*1.5,tm+.4)+g*.3,0.).g*.55;
 float w=mix(.10,.80,pow(x,.7))*(1.-.75*smoothstep(.5,1.,x)),f=(1.-abs(q.y)/w)*.95+n*1.25-.72-x*.52-t*.75;f=clamp(f*1.7,0.,1.)*smoothstep(1.,.86,max(abs(q.x),abs(q.y)))*smoothstep(0.,.05,x);
 float top=exp(-dot(vec2(q.x*1.1+.35,q.y),vec2(q.x*1.1+.35,q.y))*5.)*(1.-t)*(1.-t)*smoothstep(1.,.7,max(abs(q.x),abs(q.y)));if(f+top<.01)discard;
 gl_FragColor=vec4(kor(f*1.3-t*.3)*f*mix(9.,2.5,t)+vec3(1.,.42,.12)*top*1.6,f*.6);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
      }),
    );
    this.alev.frustumCulled = false;
    this.alev.renderOrder = 12;
    this.kok.add(this.ag, this.alev);
    this.sustur();
  }
  private r() {
    this.a = (this.a * 16807) % 2147483647;
    return this.a / 2147483647;
  }
  /** Bütün parçacıkları siler (an başa dönünce). */
  sustur() {
    this.a = 11;
    this.uc = this.ua = 0;
    const P = this.L[2]!;
    for (let i = 0; i < P.count; i++) P.setXYZW(i, 1e9, 1, 0, 0);
    P.needsUpdate = true;
    const A = this.alev.geometry.attributes.yer as T.InstancedBufferAttribute;
    for (let i = 0; i < ALEV; i++) A.setW(i, 1e9);
    A.needsUpdate = true;
  }
  /** Namlu alevi: ağızdan `yon` (birim) doğrultusunda, `boy` metre. */
  namlu(t: number, y: V3, yon: V3, boy: number) {
    const { yer, yon: Y } = this.alev.geometry.attributes as Record<string, T.InstancedBufferAttribute>;
    yer!.setXYZW(this.ua, y[0], y[1], y[2], t);
    Y!.setXYZW(this.ua, yon[0], yon[1], yon[2], boy);
    yer!.needsUpdate = Y!.needsUpdate = true;
    this.ua = (this.ua + 1) % ALEV;
  }
  /** tur: 0 barut, 1 taş tozu, 2 su. n parçacık: yer çevresinde `sac` metreye saçılır, `hiz` yönünde atılır, `dag` kadar dağılır; b0 → b1 büyür. */
  at(t: number, n: number, y: V3, sac: number, h: V3, dag: number, omur: number, b0: number, b1: number, tur: number, kor: number, yog: number) {
    for (let k = 0; k < n; k++) {
      const p: V3 = [y[0] + (this.r() - 0.5) * sac, y[1] + (this.r() - 0.5) * sac, y[2] + (this.r() - 0.5) * sac];
      const u = 0.25 + 0.75 * this.r();
      const v: V3 = [h[0] * u + (this.r() - 0.5) * dag, h[1] * u + (this.r() - 0.32) * dag, h[2] * u + (this.r() - 0.5) * dag];
      const d = t + this.r() * 0.07;
      const o = omur * (0.65 + 0.5 * this.r());
      const b = b0 * (0.7 + 0.6 * this.r());
      const c = b1 * (0.65 + 0.7 * this.r());
      const q = this.r();
      this.koy(d, p, v, o, b, c, tur, kor, q, yog * (0.75 + 0.4 * this.r()));
    }
    for (const a of this.L) a.needsUpdate = true;
  }
  /**
   * Top atışı: namlu alevi; ağızdan fışkıran, arkasını örten ak duman; önünde açılıp kıvrılan halka; rüzgârla ağır ağır sürüklenen yığın.
   * yon birim, guc 1: kuşatma topu (ilk fışkırma ~7 m).
   */
  top(t: number, y: V3, yon: V3, guc: number) {
    const [dx, dy, dz] = yon;
    const S = this.o.sonum ?? 3.2; // hız bu katsayıyla söner: atılma yolu = hız / sönüm
    const h = (m: number, yuk = 0): V3 => [dx * m * S * guc, dy * m * S * guc + yuk, dz * m * S * guc];
    const on = (m: number): V3 => [y[0] + dx * m * guc, y[1] + dy * m * guc, y[2] + dz * m * guc];
    this.namlu(t, y, yon, 5.5 * guc);
    this.at(t, 26, on(0.3), 0.3 * guc, h(7), 0.5 * S * guc, 5.5, 0.3 * guc, 1.7 * guc, 0, 1, 1.9);
    // Halka: yöne dik açılır
    const yan = Math.hypot(dx, dz) || 1;
    const [sx, sz] = [dz / yan, -dx / yan];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const [c, v] = [Math.cos(a) * 1.9 * S * guc, Math.sin(a) * 1.9 * S * guc];
      const k = h(4.6);
      // `at` hızın rastgele bir bölümünü alır; halka dağılmasın diye tam hız verilir
      this.koy(t + 0.03, on(0.5), [k[0] + sx * c, k[1] + v, k[2] + sz * c], 5.5 + this.r() * 1.5, 0.4 * guc, 1.7 * guc, 0, 0.5, this.r(), 1.25);
    }
    // Yığın: atılma yolu boyunca uzanır; uçta iri, ağza doğru ince ve seyrek
    for (let i = 0; i < 24; i++) {
      const m = 0.4 + 0.6 * ((i + this.r()) / 24);
      this.at(t + 0.06, 1, on(1.2), 1.1 * guc, h(10.5 * m, 0.4), (0.7 + 1.5 * m) * S * guc, 13, 0.7 * guc, (2 + 2.8 * m) * guc, 0, 0.3, 1.5);
    }
  }
  private koy(t: number, y: V3, h: V3, omur: number, b0: number, b1: number, tur: number, kor: number, toh: number, yog: number) {
    const [Y, H, P, K] = this.L as [T.InstancedBufferAttribute, T.InstancedBufferAttribute, T.InstancedBufferAttribute, T.InstancedBufferAttribute];
    const i = this.uc;
    this.uc = (this.uc + 1) % this.o.n;
    Y.setXYZ(i, ...y);
    H.setXYZ(i, ...h);
    P.setXYZW(i, t, omur, b0, b1);
    K.setXYZW(i, tur, kor, toh, yog);
  }
  birak() {
    this.kok.removeFromParent();
    for (const q of [this.ag, this.alev]) {
      q.geometry.dispose();
      q.material.dispose();
    }
  }
}
