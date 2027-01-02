// Atmeydanı şenliği (1582): cambaz ipte gidip gelir, ustalar arabanın üstünde çalışır, ocağın ağzı titrer ve dumanı arabayla ilerler, pehlivanlar birbirini tartar.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { OzelKur, OzelSahne } from './index';

const IP = { x: 4.4, z: 1, s: 1.2, boy: 11 }; // ipin ortası, ölçeği ve yürünen yarım boy (tarifle aynı)
const IP_HIZ = 0.42;
const GURES: [number, number] = [0.6, 1.4];
/** Araba üstündekiler: araba, grup, sıra, yerel x/y/z (ön +Z), yerel yön */
const USTTE: [string, string, number, number, number, number, number][] = [
  ['camci', 'ustalar', 0, -0.12, 0.88, -0.12, 180],
  ['camci', 'ustalar', 1, 0.42, 0.88, 1.5, 80],
  ['hamam', 'tellak', 0, -0.55, 0.94, -0.15, 120],
  ['hamam', 'tellak', 1, 0.95, 0.94, 1.55, 10],
];

const kur: OzelKur = (s: SahneOrnek): OzelSahne => {
  const yer = new T.Vector3();
  let kor: T.Mesh<T.PlaneGeometry, T.ShaderMaterial> | null = null;
  let u = -1; // ipteki yer (−1…1)
  let yon = 1;
  let bekle = 0;
  let seyir = 5;
  let alkista = false;
  const grup = (ad: string) => s.kisi?.gruplar.get(ad);
  const araba = (ad: string) => s.hareketli.get(ad)?.[0]?.kok;

  const cambaz = (dt: number) => {
    const g = grup('cambaz');
    const q = g?.kisiler[0];
    if (!g || !q) return;
    if (bekle > 0) {
      bekle -= dt;
      if (bekle <= 0) g.yap('yuru', { gecis: 0.5 });
    } else {
      const once = u;
      u += (yon * IP_HIZ * dt) / IP.boy;
      if (Math.abs(u) >= 1) {
        u = Math.sign(u);
        yon = -yon;
        bekle = 3.2;
        g.yap('dur', { gecis: 0.5 });
      } else if (Math.sign(once) !== Math.sign(u) && once !== 0) {
        bekle = 2.4; // ipin ortasında durup dengesini bulur
        g.yap('dur', { gecis: 0.5 });
      }
    }
    const k = (u * IP.boy) / (10.4 * IP.s);
    q.x = IP.x + Math.sin(s.t * 1.7) * 0.015;
    q.z = IP.z + u * IP.boy;
    q.y = (7 - 0.28 * (1 - k * k) + 0.03) * IP.s;
    const hedef = (yon > 0 ? 0 : Math.PI) + Math.sin(s.t * 1.3) * 0.05;
    let fark = hedef - q.r;
    fark = Math.atan2(Math.sin(fark), Math.cos(fark));
    q.r += fark * Math.min(1, dt * 1.6);
    q.hr = q.r;
  };

  const ustte = () => {
    for (const [a, g, i, x, y, z, r] of USTTE) {
      const k = araba(a);
      const q = grup(g)?.kisiler[i];
      if (!k || !q) continue;
      yer.set(x, y, z).applyEuler(k.rotation).add(k.position);
      q.x = yer.x;
      q.y = yer.y;
      q.z = yer.z;
      q.r = k.rotation.y + (r * Math.PI) / 180;
      q.hr = q.r;
      q.gor = k.visible;
    }
  };

  const gures = () => {
    const L = grup('pehlivan')?.kisiler;
    if (!L) return;
    for (let c = 0; c < 2; c++) {
      const a = s.t * (c ? -0.16 : 0.2) + Math.sin(s.t * 0.9 + c * 2) * 0.34 + c * 1.1;
      const R = (c ? 0.5 : 0.62) + 0.03 * Math.sin(s.t * 1.7 + c); // ilki alçaktan kapışır, ikincisi ayakta elense çeker
      const cx = GURES[0] + (c ? 2.05 : 0);
      const cz = GURES[1] + (c ? 1.5 : 0);
      for (let i = 0; i < 2; i++) {
        const q = L[c * 2 + i];
        if (!q) continue;
        const b = a + i * Math.PI;
        q.x = cx + Math.sin(b) * R;
        q.z = cz + Math.cos(b) * R;
        q.r = b + Math.PI;
        q.hr = q.r;
      }
    }
  };

  return {
    kur() {
      const m = new T.ShaderMaterial({
        uniforms: { guc: { value: 1 } },
        vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec2 v;uniform float guc;void main(){float r=length(v);float a=max(0.,1.-r);gl_FragColor=vec4(vec3(1.,.42,.12)*a*a*guc*1.5,1.);}',
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        toneMapped: false,
      });
      kor = new T.Mesh(new T.PlaneGeometry(1.5, 1.3), m);
      kor.position.set(0, 1.42, -0.46);
      kor.renderOrder = 7;
      araba('camci')?.add(kor);
      u = -0.72;
      const q = grup('cambaz')?.kisiler[0];
      if (q) q.r = 0;
      cambaz(0.016);
      ustte();
      gures();
    },
    kare(dt) {
      cambaz(dt);
      ustte();
      gures();
      if (kor) kor.material.uniforms.guc!.value = 0.75 + 0.18 * Math.sin(s.t * 9.1) + 0.14 * Math.sin(s.t * 23.7);
      const k = araba('camci');
      const d = s.hava?.bul('ocak')[0]?.kok;
      if (k && d) d.position.copy(yer.set(0, 0, -1.5).applyEuler(k.rotation).add(k.position));
      seyir -= dt;
      if (seyir <= 0) {
        // Halkadakiler arada bir alkışlar, sonra yine seyre dalar
        alkista = !alkista;
        grup('halka-ayak')?.yap(alkista ? 'alkis' : 'dur', { gecis: 0.6, dagit: 1.4 });
        seyir = alkista ? 4 : 8;
      }
    },
    birak() {
      kor?.removeFromParent();
      kor?.geometry.dispose();
      kor?.material.dispose();
      kor = null;
    },
  };
};
export default kur;
