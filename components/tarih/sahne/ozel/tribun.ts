// Hipodrom tribünlerinin hacimli kalabalığı (modeller/hipodrom/taraftar.py): dilimler ('taraftar-…') her karede uzaklığa göre
// yakın (~90 üçgen/kişi), orta (~40) ya da uzak (~19) düzeyde çizilir. Yerleşim: scripts/sahneler/sahneler/ortak-taraftar.mjs.
import * as T from "three";
import { bagla } from "../isik";
import type { SahneOrnek } from "../sahne";
import { TribunKisi } from "./tribunKisi";

const ORTA = 40; // m (43°'lik karede): bundan yakını tam ayrıntı
const UZAK = 96;
const PAY = 1.07; // düzey değişiminin geri dönüş payı: sınırda duran kamera dilimi titretmez
const YUKSEK = 0.5; // coşan kişi dilimin kutusundan bu kadar taşar
const YOK = 9;

/**
 * Köşe: her kişinin uv.y'si kendi evresidir, coşku arttıkça daha çok kişi yerinden kalkar. Aynı dilim yan yana gelince
 * belli olmasın diye giysi renkleri dilimin yerine göre paletin kendi onluğu içinde kayar (0–9 takım, 10–19 keten ve yün; ten ve saç kalır).
 */
const TEPE = (v: string) =>
  ("uniform float uZaman;uniform float uCosku;\n" + v)
    .replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>
  #if defined(USE_MAP)&&defined(USE_INSTANCING)
  {float i=floor(vMapUv.x*32.),b=i<10.?0.:10.,kay=floor(fract(instanceMatrix[3].z*.1379+instanceMatrix[3].x*.0213)*10.);
  if(i<20.)vMapUv.x=(b+mod(i-b+kay,10.)+.5)/32.;}
  #endif`,
    )
    .replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
  {float yr=0.;
  #ifdef USE_INSTANCING
   yr=instanceMatrix[3].z*.173;
  #endif
  float e=fract(uv.y*37.31+yr),k=fract(uv.y*91.7+yr*1.7),f=uZaman*(2.6+2.2*k)+e*6.2831853,c=smoothstep(1.-uCosku,1.05-uCosku,k);
  transformed.y+=max(0.,sin(f))*(.05+.26*c)*c;transformed.x+=sin(f*.5+k*9.)*(.02+.05*c);transformed.z+=cos(f*.37)*.03*c;}`,
    );
/** Boya solgunlaşır: keten ve yün, plastik değil. */
const PARCA = (f: string) =>
  ("uniform float uSoluk;\n" + f).replace(
    "#include <map_fragment>",
    `#include <map_fragment>
  diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,1.-uSoluk);`,
  );

interface Tur {
  duzey: T.InstancedMesh[]; // ayrıntılıdan sadeye; paket yalnız sade düzeyleri taşıyabilir
  yer: T.Matrix4[];
  kure: T.Sphere[];
  secim: Uint8Array;
  /** Bu dilimi şimdi gerçek insanlar mı çiziyor */
  insan: (() => boolean)[];
}

export interface TribunAyar {
  /** 0..1: yerinde zıplayanların payı. */
  cosku?: number;
  /** 0..1: giysi renginin ne kadar solacağı. */
  soluk?: number;
  /** Boyanın parlaklığı. */
  ton?: number;
}

/** Olay betiğinin `kur`unda kurulur, `birak`ında bırakılır. Sahnenin `onBeforeRender`ını kullanır. */
export class Tribun {
  /** Hedef coşku; değer `kare` ile ağır ağır ona varır. */
  hedef: number;
  private cosku: { value: number };
  private turler: Tur[] = [];
  private onk = new T.Frustum();
  private pm = new T.Matrix4();
  private kam = new T.Vector3();
  private carpan: number;
  private kisi: TribunKisi;

  constructor(
    private s: SahneOrnek,
    { cosku = 0.35, soluk = 0.42, ton = 0.86 }: TribunAyar = {},
  ) {
    this.hedef = cosku;
    this.kisi = new TribunKisi(s);
    this.cosku = { value: cosku };
    this.carpan = { hafif: 0.55, dengeli: 0.8, yuksek: 1 }[s.seviye];
    const birim = { uCosku: this.cosku, uSoluk: { value: soluk } };
    const G = new Map<
      string,
      T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>[]
    >();
    s.kok.traverse((o) => {
      const m = o as T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>;
      if (m.isInstancedMesh && m.name.includes("/taraftar-"))
        G.set(m.name, [...(G.get(m.name) ?? []), m]);
    });
    const M = new T.Matrix4();
    for (const L of G.values()) {
      const boy = (m: T.InstancedMesh) => m.geometry.index?.count ?? 0;
      L.sort((a, b) => boy(b) - boy(a));
      const yer: T.Matrix4[] = [];
      const kure: T.Sphere[] = [];
      const insan: (() => boolean)[] = [];
      for (const m of L) {
        m.visible = false; // sabit gölge haritasını bunlar çizdi; ekrana aşağıdaki seçilmiş kopyalar gelir
        if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
        for (let i = 0; i < m.count; i++) {
          m.getMatrixAt(i, M);
          if (M.elements[13]! < -10) continue; // yalnız düzeyi pakete sokan yedek kopya
          const k = m.geometry.boundingSphere!.clone().applyMatrix4(M);
          k.radius += YUKSEK;
          yer.push(M.clone());
          insan.push(this.kisi.ekle(L[0]!.geometry, M, m.name));
          kure.push(k);
        }
      }
      const duzey = L.map((m) => {
        bagla(m.material, s.u, {
          ad: "tribun",
          tepe: TEPE,
          parca: PARCA,
          birim,
        });
        m.material.color.setScalar(ton);
        m.material.needsUpdate = true;
        const im = new T.InstancedMesh(m.geometry, m.material, yer.length);
        im.name = m.name;
        im.count = 0;
        im.visible = im.frustumCulled = false;
        im.receiveShadow = true;
        im.instanceMatrix.setUsage(T.DynamicDrawUsage);
        s.kok.add(im);
        return im;
      });
      this.turler.push({
        duzey,
        yer,
        kure,
        insan,
        secim: new Uint8Array(yer.length).fill(YOK),
      });
    }
    s.kok.onBeforeRender = (_r, _s, k) => {
      if ((k as T.PerspectiveCamera).isPerspectiveCamera)
        this.sec(k as T.PerspectiveCamera);
    };
  }

  private sec(k: T.PerspectiveCamera) {
    this.onk.setFromProjectionMatrix(
      this.pm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse),
    );
    this.kam.setFromMatrixPosition(k.matrixWorld);
    const b = Math.tan((k.fov * Math.PI) / 360) / 0.4 / this.carpan;
    for (const t of this.turler) {
      const n = t.duzey.length;
      let degisti = false;
      for (let i = 0; i < t.yer.length; i++) {
        const q = t.kure[i]!;
        const eski = t.secim[i]!;
        let yeni = YOK;
        if (!t.insan[i]!() && this.onk.intersectsSphere(q)) {
          const d = q.center.distanceTo(this.kam) * b;
          const kaba = eski === YOK ? 1 : eski - n + 3; // 0 yakın, 1 orta, 2 uzak
          const a = ORTA * (kaba > 0 ? 1 / PAY : PAY);
          const c = UZAK * (kaba > 1 ? 1 / PAY : PAY);
          yeni = Math.max(0, n - 3 + (d < a ? 0 : d < c ? 1 : 2));
        }
        if (yeni !== eski) {
          t.secim[i] = yeni;
          degisti = true;
        }
      }
      if (!degisti) continue;
      for (const m of t.duzey) m.count = 0;
      for (let i = 0; i < t.yer.length; i++) {
        const m = t.duzey[t.secim[i]!];
        if (m) m.setMatrixAt(m.count++, t.yer[i]!);
      }
      for (const m of t.duzey) {
        m.visible = m.count > 0;
        m.instanceMatrix.needsUpdate = true;
      }
    }
  }

  kare(dt: number) {
    this.cosku.value += (this.hedef - this.cosku.value) * Math.min(1, dt * 0.5);
  }

  birak() {
    this.kisi.birak();
    this.s.kok.onBeforeRender = () => {};
    for (const t of this.turler)
      for (const m of t.duzey) {
        this.s.kok.remove(m);
        m.dispose();
      }
    this.turler = [];
  }
}
