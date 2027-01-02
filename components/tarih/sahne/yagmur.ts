// Yağmur: kameranın çevresindeki kutuda düşen iplikler (boyu hız × örtücü süresi; iri damla hızlı, ince damla yavaş ve rüzgârla
// yatık), yere ve suya çarpan halkalar ile sıçrayan damlacıklar, uzakta rüzgârla kayan yağmur perdeleri. Islaklık uIslak'ta verilir.
import * as T from 'three';
import { SIS, type IsikBirimleri } from './isik';
import { hacimGurultu, SON } from './duman';

export interface YagmurAyar {
  /** İplik sayısı */
  n: number;
  /** Rüzgâr (m/sn, x ve z) */
  ruzgar: [number, number];
  /** Yağmur altındaki göğün rengi */
  ortam: T.Color;
  /** Zeminin kotu: halkalar burada; yoksa kamera çevresinden */
  zemin: ((x: number, z: number) => number) | null;
  /** Halkaların en alt kotu (su yüzü) */
  su: number | null;
  tohum: () => number;
}
const HALKA = 0.28;
export class Yagmur {
  kok = new T.Group();
  private halka: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>;
  private guc = { value: 1 };
  private h: Float32Array;
  private m = new T.Vector2(1e9, 1e9);
  constructor(
    r: T.WebGLRenderer,
    private u: IsikBirimleri,
    private a: YagmurAyar,
  ) {
    const dort = new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3);
    const kur = (n: number, w: number, o: Record<string, { value: unknown }>, tepe: string, parca: string, sira: number) => {
      const g = new T.InstancedBufferGeometry();
      g.setAttribute('position', dort);
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.instanceCount = n;
      const v = new Float32Array(n * w);
      for (let i = 0; i < v.length; i++) v[i] = a.tohum();
      g.setAttribute('rs', new T.InstancedBufferAttribute(v, w));
      const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...u, guc: this.guc, ort: { value: a.ortam }, rz: { value: new T.Vector2(...a.ruzgar) }, ...o }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: tepe, fragmentShader: parca }));
      m.frustumCulled = false;
      m.renderOrder = sira;
      this.kok.add(m);
      return m;
    };
    // Örtücü yakında 1/55, arkada 1/38 sn'dir. İki kutu: yakında iri ve hızlı, arkada ince ve sık iplikler; piksel genişliğinden ince olan solar
    kur(
      a.n,
      4,
      {},
      `attribute vec4 rs;uniform float uZaman;uniform vec2 rz;varying vec2 q;varying float a;varying vec3 vY;
void main(){float uz=step(.42,rs.w);vec3 k=mix(vec3(9.,8.,9.),vec3(30.,18.,30.),uz),c=cameraPosition;float d=.4+fract(rs.w*7.3)*fract(rs.w*7.3)*2.2,v=3.6+3.1*sqrt(d);vec3 h=vec3(rz.x,-v,rz.y)*(1.+.12*sin(rs.x*40.));
 vec3 p=rs.xyz*k+h*uZaman;p=mod(p-c+k*.5,k)-k*.5+c;vec3 f=normalize(h),b=c-p;float u=length(b),pk=u*1.1/projectionMatrix[1][1]/900.,en=max(.0006+.0006*d,pk);
 p+=normalize(cross(f,b))*position.x*en+f*position.y*v/mix(55.,38.,uz);vY=p;q=vec2(position.x,position.y);a=min(1.,(.0006+.0006*d)*(2.4+7.*uz)/en)*smoothstep(.25,1.1,u)*smoothstep(k.x*.5,k.x*.3,u)*(.35+.65*rs.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `varying vec2 q;varying float a;varying vec3 vY;uniform vec3 ort;uniform float guc;${SIS}
void main(){float k=(1.-q.x*q.x)*smoothstep(0.,.25,q.y)*smoothstep(1.,.6,q.y);vec3 v=normalize(vY-cameraPosition);
 // Damla, arkasındaki göğü ters çevirip toplar: güneş yönünde parlar
 gl_FragColor=vec4(ort*(1.05+.6*pow(max(dot(v,uGunesYon),0.),4.)),k*a*guc*.95);${SON}}`,
      14,
    );
    // Uzak yağmur: dört perde, her biri kendi hızında kayan dikey çizgiler
    kur(
      4,
      2,
      { hG: { value: hacimGurultu(r) } },
      `attribute vec2 rs;varying vec2 q;varying float no;varying vec3 vY;void main(){float i=float(gl_InstanceID);no=i;float R=13.+i*i*5.+i*7.;q=vec2(position.x*1.4,position.y);vec3 f=vec3(viewMatrix[0][2],0.,viewMatrix[2][2]);f=-normalize(f+vec3(0.,0.,1e-5));vec3 s=vec3(-f.z,0.,f.x);
 vec3 p=cameraPosition+f*R+s*position.x*R*1.9;p.y=cameraPosition.y+(position.y*2.3-.55)*R*.95;vY=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `precision highp sampler3D;varying vec2 q;varying float no;varying vec3 vY;uniform sampler3D hG;uniform vec3 ort;uniform float guc,uZaman;uniform vec2 rz;${SIS}
void main(){vec2 p=vec2(atan(vY.x-cameraPosition.x,vY.z-cameraPosition.z)*9.+no*3.,(vY.y)/(13.+no*9.));float e=rz.x*.03*p.y;
 float c=textureLod(hG,vec3(p.x*.7+e*2.,p.y*.28+uZaman*(.26-.03*no),no*.23),0.).g*.6+textureLod(hG,vec3(p.x*1.9+e*3.,p.y*.5+uZaman*(.37-.04*no),no*.31+.5),0.).g*.5,m=textureLod(hG,vec3(p*.09+vec2(uZaman*.012,0.),no*.17),0.).r;
 float a=(.07+.09*smoothstep(.40,.90,c))*smoothstep(.25,.9,m)*guc*smoothstep(.02,.30,q.y)*smoothstep(.95,.35,q.y)*smoothstep(1.4,1.,abs(q.x));gl_FragColor=vec4(mix(ort*.9,uSisRenk,.45),a);${SON}}`,
      9,
    );
    // Yere çarpan damla: açılan halka ve fırlayan damlacık (aynı kart). Yerler kamera çevresindeki karelere bağlıdır
    const nh = Math.min(1100, Math.round(a.n * 0.35));
    this.h = new Float32Array(nh);
    this.halka = kur(
      nh,
      4,
      { mrk: { value: this.m } },
      `attribute vec4 rs;attribute float kot;uniform float uZaman;uniform vec2 mrk;varying vec2 q;varying float t,tur;
void main(){float om=${HALKA}*(.8+.5*rs.w),s=uZaman/om+rs.w*7.;t=fract(s);vec2 k=rs.xy*12.-6.;vec3 p=vec3(mrk.x+k.x,kot+.008,mrk.y+k.y);tur=step(.6,rs.z);q=vec2(position.x,position.y*2.-1.);
 float d=distance(p,cameraPosition);if(tur<.5)p+=vec3(q.x,0.,q.y)*(.012+.06*sqrt(t))*(.6+.7*rs.w);
 else{vec3 sg=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);p+=sg*q.x*.03*(.5+t);p.y+=position.y*.07*(1.-t*.4)+.05*t*(1.-t);}
 gl_Position=d>9.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `varying vec2 q;varying float t,tur;uniform vec3 ort;uniform float guc;
void main(){float r=length(q),a;if(tur<.5)a=(smoothstep(.40,.72,r)*smoothstep(1.,.80,r)+.35*smoothstep(.5,.0,r)*(1.-t))*(1.-t);
 else{vec2 u=vec2(q.x,q.y*.5+.5);float y=u.y*1.4+t*.3;a=0.;for(int i=0;i<4;i++){float f=float(i)*1.7;vec2 c=vec2(sin(f*2.3)*.75*(.3+t),.25+.6*fract(f*.37+.1)*(1.2-t));a+=smoothstep(.20,.05,length((u-c)*vec2(1.,1.1)));}a*=(1.-t)*.8;}
 if(a<.01)discard;gl_FragColor=vec4(ort*1.2,a*guc*.24);${SON}}`,
      8,
    );
    this.halka.geometry.setAttribute('kot', new T.InstancedBufferAttribute(this.h, 1).setUsage(T.DynamicDrawUsage));
  }
  ayar(v: number) {
    this.guc.value = v;
    this.kok.visible = v > 0.01;
    this.u.uIslak.value = v;
  }
  kare(kam: T.Camera) {
    // Halka alanı kameranın önünde, 3 m'lik karelerde durur; kareler değişince kotlar yeniden okunur
    const e = kam.matrixWorld.elements;
    const x = Math.round((e[12]! - e[8]! * 3.5) / 3) * 3;
    const z = Math.round((e[14]! - e[10]! * 3.5) / 3) * 3;
    if (x === this.m.x && z === this.m.y) return;
    this.m.set(x, z);
    const R = this.halka.geometry.attributes.rs!.array as Float32Array;
    for (let i = 0; i < this.h.length; i++) {
      const y = this.a.zemin?.(x + R[i * 4]! * 12 - 6, z + R[i * 4 + 1]! * 12 - 6) ?? this.a.su ?? e[13]! - 1.65;
      this.h[i] = this.a.su === null ? y : Math.max(y, this.a.su);
    }
    this.halka.geometry.attributes.kot!.needsUpdate = true;
  }
}
