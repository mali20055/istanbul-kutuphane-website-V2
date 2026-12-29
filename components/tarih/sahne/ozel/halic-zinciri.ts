// Haliç zinciri: yüzen tomruklar dalgayla oynar, tayfa gemisine bağlıdır. 20 Nisan anında dört yardım gemisi, saldıran
// kadırga ve fustalar, top dumanı ve suya düşen gülleler görünür. Bütün hareket sahne saatinin fonksiyonudur (birikmez).
import * as T from 'three';
import { SIS } from '../isik';
import type { Hareketli, SahneOrnek } from '../sahne';
import type { OzelKur } from '.';

const ADIM = 3; // iki tomruk arası
const N = 187;
const Z0 = -12.6;
const BOY = N * ADIM;
/** Zincir akıntıyla Boğaz'a doğru hafifçe bel verir. */
const bel = (s: number) => 13 * Math.sin((Math.PI * s) / BOY) + 0.5 * Math.sin(s * 0.09) * Math.min(1, s / 30);
/** Yardım gemilerinin zincire doğru yönü ve kaydığı yol (m) */
const UX = -0.86;
const UZ = -0.51;
const YOL = 20;

interface Er {
  q: { x: number; y: number; z: number; r: number; hr: number };
  x: number;
  y: number;
  z: number;
  r: number;
}
interface Gemi {
  h: Hareketli;
  tur: string;
  no: number;
  x: number;
  z: number;
  r: number;
  er: Er[];
}
const T_ON = 9; // an başladığında olay bu kadar ilerlemiş sayılır
const PAR = 260;

const kur: OzelKur = (s: SahneOrnek) => {
  const gemiler: Gemi[] = [];
  const savas = () => s.an === 'top-atesi';
  let bas = 0;
  // ---- zincir: her tomruk iki ucundaki su yüksekliğine göre yatar
  const birimler: { m: T.InstancedMesh[]; ilk: number; n: number }[] = [];
  const tek: T.InstancedMesh[][] = [];
  const M = new T.Matrix4();
  const Q = new T.Quaternion();
  const E = new T.Euler(0, 0, 0, 'YXZ');
  const P = new T.Vector3();
  const V = new T.Vector3();
  const BIR = new T.Vector3(1, 1, 1);
  const yer = (i: number, t: number) => {
    const z = Z0 - i * ADIM;
    const x = bel(i * ADIM);
    return s.deniz ? s.deniz.yuzey(x, z, t).y * 0.85 : 0;
  };
  const zincirKare = (t: number) => {
    let y0 = Math.min(-0.05, yer(0, t));
    for (let i = 0; i < N; i++) {
      const y1 = yer(i + 1, t);
      const x0 = bel(i * ADIM);
      const x1 = bel((i + 1) * ADIM);
      E.set(-Math.atan2(y1 - y0, ADIM), Math.atan2(x1 - x0, -ADIM), 0.1 * Math.sin(t * 0.7 + i * 1.9));
      M.compose(P.set(x0, y0, Z0 - i * ADIM), Q.setFromEuler(E), BIR);
      for (const m of tek[i] ?? []) m.setMatrixAt(sira[i]!, M);
      y0 = y1;
    }
    for (const b of birimler) for (const m of b.m) m.instanceMatrix.needsUpdate = true;
  };
  const sira: number[] = [];

  // ---- top dumanı, parlama, su sütunu
  const g = new T.InstancedBufferGeometry();
  const yerA = new T.InstancedBufferAttribute(new Float32Array(PAR * 4), 4);
  const hizA = new T.InstancedBufferAttribute(new Float32Array(PAR * 4), 4);
  const boyA = new T.InstancedBufferAttribute(new Float32Array(PAR * 4), 4);
  let par: T.Mesh | null = null;
  let yaz = 0;
  const u = { ...s.u, isk: { value: new T.Color() }, ort: { value: new T.Color() } };
  /** tur 0 duman, 1 alev, 2 su */
  const parca = (x: number, y: number, z: number, t0: number, vx: number, vy: number, vz: number, omur: number, b0: number, b1: number, tur: number, rs: number) => {
    const i = yaz++ % PAR;
    yerA.setXYZW(i, x, y, z, t0);
    hizA.setXYZW(i, vx, vy, vz, omur);
    boyA.setXYZW(i, b0, b1, tur, rs);
  };
  let tohum = 5;
  const r = () => ((tohum = (tohum * 16807) % 2147483647), tohum / 2147483647);
  const atis = (x: number, y: number, z: number, dx: number, dz: number, t0: number, buyuk: number) => {
    for (let i = 0; i < 3; i++) parca(x + dx * i * 0.9, y, z + dz * i * 0.9, t0, dx * 5, 0.3, dz * 5, 0.16, 0.9 * buyuk, 1.7 * buyuk, 1, r());
    for (let i = 0; i < 15; i++) {
      const k = 3 + 15 * r();
      parca(x + dx * r() * 2, y + (r() - 0.4) * 0.6, z + dz * r() * 2, t0 + 0.03 * i, dx * k + (r() - 0.5) * 3.2, 0.5 + 1.4 * r(), dz * k + (r() - 0.5) * 3.2, 7 + 6 * r(), 0.7 * buyuk, (3 + 2.6 * r()) * buyuk, 0, r());
    }
  };
  const sicrama = (x: number, z: number, t0: number, b: number) => {
    for (let i = 0; i < 12; i++) {
      const a = r() * 6.283;
      const k = r();
      parca(x + Math.cos(a) * 0.4, 0, z + Math.sin(a) * 0.4, t0 + 0.02 * i, Math.cos(a) * (0.5 + 1.4 * k), (5 + 7 * (1 - k)) * b, Math.sin(a) * (0.5 + 1.4 * k), 1.3 + 0.8 * r(), 0.35 * b, (0.9 + 0.7 * r()) * b, 2, r());
    }
  };
  const ANI = (i: number) => 0.8 + i * 3.1 + 1.1 * Math.sin(i * 2.7); // atış anları (an saatinde)
  let sonraki = 0;
  const gemiBul = (ad: string) => gemiler.find((q) => q.h.t.ad === ad);
  /** i. atış: sırayla kadırgaların baş topu ve büyük gemilerin küpeşte topları */
  const at = (i: number, t0: number, sesli: boolean) => {
    const L = ['svk0', 'svb1', 'svk2', 'svb0', 'svk1', 'svk3', 'svb1', 'svu2'];
    const q = gemiBul(L[i % L.length]!);
    if (!q) return;
    const o = q.h.kok.position;
    const a = q.h.kok.rotation.y;
    const buyuk = q.tur === 'svb';
    const yon = buyuk ? a + (q.no === 1 || q.no === 0 ? Math.PI / 2 : -Math.PI / 2) : a;
    const dx = Math.sin(yon);
    const dz = Math.cos(yon);
    const L0 = buyuk ? 4.4 : 15.5;
    const ileri = buyuk ? -4 + 5 * r() : 0;
    const x = o.x + dx * L0 + Math.sin(a) * ileri;
    const z = o.z + dz * L0 + Math.cos(a) * ileri;
    atis(x, buyuk ? 2.6 : 2.1, z, dx, dz, t0, buyuk ? 0.8 : 1);
    const uz = 22 + 14 * r();
    const sap = (r() - 0.5) * 9;
    sicrama(x + dx * uz + dz * sap, z + dz * uz - dx * sap, t0 + 0.55, 0.9 + 0.5 * r());
    if (sesli) {
      s.ses?.patla(0.75);
      s.sarsinti = Math.max(s.sarsinti, 0.16);
    }
    yerA.needsUpdate = hizA.needsUpdate = boyA.needsUpdate = true;
  };

  const savasGoster = (v: boolean) => {
    for (const q of gemiler) if (q.tur.startsWith('sv')) q.h.kok.visible = v;
    for (const [ad, gr] of s.kisi?.gruplar ?? []) if (/^(mur\|sv|seyir|rihtim-asker)/.test(ad)) gr.goster(v);
    for (const o of s.hava?.ogeler ?? []) if (/^(k?ok\d|savas)/.test(o.ad ?? '')) o.guc(v ? 1 : 0);
    if (par) par.visible = v;
  };
  /** Gemilerin yeri: yardım gemileri ağır ağır zincire kayar, fustalar çarpıp geri çekilir. */
  const gemiKare = (t: number) => {
    const e = t - bas;
    const kay = YOL * (1 - Math.exp(-Math.max(0, e) / 55));
    for (const q of gemiler) {
      const o = q.h.kok;
      if (!o.visible) continue;
      let x = q.x;
      let z = q.z;
      let a = q.r;
      if (q.tur.startsWith('sv')) {
        x += UX * kay;
        z += UZ * kay;
        const w = e * 0.21 + q.no * 2.1;
        let i = 0;
        if (q.tur === 'svf') i = 3.6 * Math.sin(w * 1.25) + 1.2 * Math.sin(w * 2.3);
        else if (q.tur === 'svk') i = 1.1 * Math.sin(w);
        else if (q.tur === 'svu') i = 26 * (1 - Math.exp(-Math.max(0, e) / 40)) + 2 * Math.sin(w);
        else i = 0.5 * Math.sin(w * 0.8);
        x += Math.sin(q.r) * i;
        z += Math.cos(q.r) * i;
        a += (q.tur === 'svf' ? 0.07 : 0.025) * Math.sin(w * 0.9 + 1);
        o.rotation.y = a;
      } else if (q.tur === 'kk') {
        x += 0.12 * Math.sin(t * 0.33 + q.no);
        z += 0.25 * Math.sin(t * 0.27 + q.no * 2);
        a += 0.05 * Math.sin(t * 0.3 + q.no);
        o.rotation.y = a;
      }
      o.position.x = x;
      o.position.z = z;
      o.updateMatrix();
      for (const k of q.er) {
        V.set(k.x, k.y, k.z).applyMatrix4(o.matrix);
        k.q.x = V.x;
        k.q.y = V.y;
        k.q.z = V.z;
        k.q.r = k.q.hr = k.r + o.rotation.y;
      }
    }
  };

  return {
    kur() {
      // gemiler ve tayfaları
      for (const [ad, L] of s.hareketli) {
        const m = /^(lm|sv[bkfu]|kk)(\d+)$/.exec(ad);
        const h = L[0];
        if (!m || !h) continue;
        const q: Gemi = { h, tur: m[1]!, no: +m[2]!, x: h.t.x, z: h.t.z, r: (h.t.r * Math.PI) / 180, er: [] };
        const c = Math.cos(q.r);
        const si = Math.sin(q.r);
        for (const [gad, gr] of s.kisi?.gruplar ?? []) {
          if (!gad.startsWith(`mur|${ad}|`)) continue;
          for (const k of gr.kisiler) {
            const dx = k.x - q.x;
            const dz = k.z - q.z;
            q.er.push({ q: k, x: c * dx - si * dz, y: k.y - (ad.startsWith('kk') ? h.t.y : 0), z: si * dx + c * dz, r: k.r - q.r });
          }
        }
        gemiler.push(q);
      }
      // zincirin örneklenmiş ağları: ad → tomruk sırası (tarifte i çift a, tek b; 13 yakın, 52'ye kadar orta)
      const bul = new Map<string, T.InstancedMesh[]>();
      s.kok.traverse((x) => {
        const m = x as T.InstancedMesh;
        if (!m.isInstancedMesh || !m.name.includes('halic-zinciri/zincir-')) return;
        m.instanceMatrix.setUsage(T.DynamicDrawUsage);
        m.frustumCulled = false;
        m.castShadow = true;
        const k = `${m.name}|${m.count}`;
        bul.set(k, [...(bul.get(k) ?? []), m]);
      });
      // Her ağın ilk örneğinin z'si hangi tomruklar olduğunu söyler
      for (const L of bul.values()) {
        const zler: number[] = [];
        for (let i = 0; i < L[0]!.count; i++) {
          L[0]!.getMatrixAt(i, M);
          zler.push(Math.round((Z0 - M.elements[14]!) / ADIM));
        }
        zler.forEach((no, i) => {
          tek[no] = L;
          sira[no] = i;
        });
        birimler.push({ m: L, ilk: zler[0]!, n: zler.length });
      }
      // oklar uzaktan da seçilsin
      for (const o of s.hava?.ogeler ?? []) {
        if (!/^k?ok\d/.test(o.ad ?? '')) continue;
        const p = (o.kok as T.Mesh).geometry.attributes.position as T.BufferAttribute;
        for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 4.2, p.getY(i) * 4.2, p.getZ(i) * 1.5);
        p.needsUpdate = true;
      }
      // parçacıklar
      const L = s.gunes;
      u.isk.value.copy(L.color).multiplyScalar(L.intensity * 0.17);
      u.ort.value.setRGB(0.62, 0.7, 0.84);
      g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.setAttribute('yer', yerA);
      g.setAttribute('hz', hizA);
      g.setAttribute('by', boyA);
      yerA.array.fill(-1e4);
      g.instanceCount = PAR;
      const mat = new T.ShaderMaterial({
        uniforms: u,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        vertexShader: `attribute vec4 yer,hz,by;uniform float uZaman;varying vec2 q;varying vec3 vY;varying float yas,tur,rs;
void main(){float t=uZaman-yer.w;yas=t/hz.w;tur=by.z;rs=by.w;if(t<0.||yas>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 p=yer.xyz;if(tur<.5){float f=(1.-exp(-t*1.5))/1.5;p+=hz.xyz*f;p+=vec3(.9,.42,.5)*t*(1.-.25*yas);}else if(tur<1.5)p+=hz.xyz*t;else p+=hz.xyz*t-vec3(0.,4.9,0.)*t*t;
 float s=tur<.5?mix(by.x,by.y,1.-exp(-t*.95)):mix(by.x,by.y,sqrt(yas));vY=p;float a=rs*6.28+(tur<.5?t*(rs-.5)*.35:0.);vec2 k=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;q=position.xy;vec4 v=viewMatrix*vec4(p,1.);v.xy+=k*s;gl_Position=projectionMatrix*v;}`,
        fragmentShader: `varying vec2 q;varying vec3 vY;varying float yas,tur,rs;uniform vec3 isk,ort;${SIS}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
void main(){float r=length(q);if(r>1.)discard;vec2 p=q*1.7+rs*37.;float n=gr(p*1.3+yas)*.5+gr(p*2.9)*.3+gr(p*6.1)*.2;vec3 c;float a;
 if(tur<.5){a=smoothstep(.08,.8,(1.-r)*1.2-.5+n*.95-.12)*smoothstep(0.,.02,yas)*pow(1.-yas,1.5)*.62;c=vec3(.66,.64,.6)*(ort*(.55+.5*n)+isk*(.3+.75*n)*(1.-.3*r));}
 else if(tur<1.5){a=smoothstep(1.,.2,r+(n-.5)*.8)*(1.-yas);c=mix(vec3(9.,3.2,.7),vec3(14.,9.,4.),smoothstep(.6,0.,r));}
 else{a=smoothstep(.1,.75,(1.-r)*1.2-.45+n*.8-.1)*pow(1.-yas,.8)*smoothstep(-.2,.3,vY.y+.2)*.8;c=vec3(.86,.9,.92)*(ort*.9+isk*.55);}
 if(a<.004)discard;c=sisle(c,vY);gl_FragColor=vec4(c,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
      });
      par = new T.Mesh(g, mat);
      par.frustumCulled = false;
      par.renderOrder = 11;
      par.visible = false;
      s.kok.add(par);
      savasGoster(false);
      zincirKare(0);
      gemiKare(0);
    },
    an() {
      bas = s.t - T_ON;
      savasGoster(savas());
      gemiKare(s.t);
      if (!savas()) return;
      yerA.array.fill(-1e4);
      yaz = 0;
      tohum = 5;
      sonraki = 0;
      while (ANI(sonraki) <= T_ON) at(sonraki, bas + ANI(sonraki++), false);
    },
    kare(_dt, t) {
      zincirKare(t);
      gemiKare(t);
      if (savas()) while (ANI(sonraki) <= t - bas) at(sonraki, bas + ANI(sonraki++), true);
    },
    birak() {
      g.dispose();
      (par?.material as T.Material | undefined)?.dispose();
    },
  };
};
export default kur;
