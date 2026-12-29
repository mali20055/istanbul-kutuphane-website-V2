// Hipodrom'un atları, 1204: vinçteki at duraklaya duraklaya iner, her duruşta halat gerilir; kızağa oturunca halat gevşer.
import * as T from 'three';
import type { OzelKur } from './index';

const TEPE = new T.Vector3(0, 22.45, 204.1); // makara
const YUK = 5.2; // atın ilk ayak kotu
const ALT = 0.56; // kızağın üstü
const ADIM = 5.4; // bir salış ve bekleyiş (sn)
const PAY = 0.3; // bir salışta inilen (m)
const HALKA = 3.35; // askı halkası ayaktan
const MIL: [number, number] = [12, 199.5];
const BOY = 26;

const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const kur: OzelKur = (s) => {
  const K = s.kisi;
  const at = s.hareketli.get('inen')?.[0]?.kok;
  const aski = s.hareketli.get('aski')?.[0]?.kok;
  const mil = s.hareketli.get('mil')?.[0]?.kok;
  const h = s.hareketli.get('halat')?.[0];
  const M = new T.Matrix4();
  const Q = new T.Quaternion();
  const Y1 = new T.Vector3(0, 1, 0);
  const [A, B, C, D, V, O] = [0, 1, 2, 3, 4, 5].map(() => new T.Vector3()) as [T.Vector3, T.Vector3, T.Vector3, T.Vector3, T.Vector3, T.Vector3];
  const E = new T.Euler(0, 0, 0, 'YXZ');
  let ip: T.InstancedMesh | null = null;
  let sayac = 0;
  let aci = 0;
  let once = YUK;
  let yuruyor = 0; // 1 yürüyor, −1 bekliyor
  let evre = -1;
  if (h) {
    h.kok.visible = false;
    const o = h.kok.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    ip = new T.InstancedMesh(o.geometry, o.material, BOY);
    ip.frustumCulled = false;
    ip.castShadow = ip.receiveShadow = true;
    s.kok.add(ip);
  }
  const parca = (a: T.Vector3, b: T.Vector3, r: number) => {
    if (!ip || sayac >= BOY) return;
    D.subVectors(b, a);
    const L = D.length() || 0.01;
    Q.setFromUnitVectors(Y1, D.multiplyScalar(1 / L));
    ip.setMatrixAt(sayac++, M.compose(a, Q, V.set(r, L, r)));
  };
  /** a–b arasında ortası `sark` kadar düşen halat. */
  const sarkik = (a: T.Vector3, b: T.Vector3, sark: number, r: number, n = 4) => {
    const p = a.clone();
    const q = new T.Vector3();
    for (let i = 1; i <= n; i++) {
      const f = i / n;
      q.lerpVectors(a, b, f);
      q.y -= sark * 4 * f * (1 - f);
      parca(p, q, r);
      p.copy(q);
    }
  };
  const cark = K?.gruplar.get('cark')?.kisiler ?? [];
  const karsila = K?.gruplar.get('karsila');

  return {
    an() {
      aci = 0;
      once = YUK;
    },
    kare(dt, t) {
      // Salış: 2,6 saniye iner, sonra bekler; her duruşta küçük bir yaylanma
      const a = Math.max(0, t - s.anT) / ADIM + 0.35;
      const n = Math.floor(a);
      const w = (a - n) * ADIM;
      let y = YUK - PAY * (n + yum(w, 0.2, 2.8));
      const yay = w > 2.6 ? 0.035 * Math.sin((w - 2.6) * 9) * Math.exp(-(w - 2.6) * 1.9) : 0;
      const oturdu = y <= ALT;
      y = oturdu ? ALT : Math.max(ALT, y + yay);
      const boy = TEPE.y - y - HALKA;
      const g = oturdu ? 0 : yum(y, ALT, ALT + 1.2);
      const sx = g * (0.012 * Math.sin(t * 0.74) + 0.005 * Math.sin(t * 1.31 + 2));
      const sz = g * 0.007 * Math.sin(t * 0.69 + 1);
      const yaw = Math.PI / 2 + g * (0.1 * Math.sin(t * 0.33) + 0.03 * Math.sin(t * 0.81));
      const px = TEPE.x + sx * boy;
      const pz = TEPE.z + sz * boy;
      for (const k of [at, aski]) {
        if (!k) continue;
        k.position.set(px, y, pz);
        k.quaternion.setFromEuler(E.set(-sz * 1.4, yaw, sx * 1.4 + g * 0.012 * Math.sin(t * 1.9), 'YXZ'));
      }
      const hiz = dt > 0 ? (once - y) / dt : 0;
      once = y;
      // Bocurgat: salarken döner, işçiler kolları göğüsleyip geri geri değil, yavaşlatarak yürür
      aci += Math.max(0, hiz) * dt * 4.6;
      if (mil) mil.rotation.y = -aci;
      const e = hiz > 0.02 ? 1 : -1;
      if (K && e !== yuruyor) {
        yuruyor = e;
        cark.forEach((q, i) => {
          K.hareket(q, 'tut', 0.3);
          if (e > 0) {
            K.hareket(q, 'yuru', 0.01);
            q.kar = 0.46;
            q.karHiz = 0;
            q.klip[3] = i * 0.37;
          }
        });
      }
      cark.forEach((q, i) => {
        const b = -aci + ((i >> 1) * Math.PI) / 2;
        const R = i & 1 ? 1.42 : 2.25;
        const ux = Math.cos(b);
        const uz = -Math.sin(b);
        q.x = MIL[0] + ux * R - Math.sin(b) * 0.42;
        q.z = MIL[1] + uz * R - Math.cos(b) * 0.42;
        q.r = q.hr = Math.atan2(Math.sin(b), Math.cos(b));
      });
      // Kızak başındakiler: at yaklaşınca uzanıp tutarlar
      const ev = y < 2.3 ? 1 : 0;
      if (karsila && ev !== evre) {
        evre = ev;
        karsila.yap(ev ? 'tut' : 'dur', { gecis: 0.6, dagit: 1.2 });
      }
      if (!ip) return;
      sayac = 0;
      // yük halatı: askı halkası → makara
      O.set(px + sx * HALKA, y + HALKA, pz + sz * HALKA);
      if (oturdu) {
        A.copy(TEPE);
        A.y -= 0.2;
        B.lerpVectors(O, A, 0.35);
        B.x += 0.22;
        C.lerpVectors(O, A, 0.7);
        C.x += 0.14;
        parca(O, B, 0.045);
        parca(B, C, 0.045);
        parca(C, A, 0.045);
      } else parca(O, TEPE, 0.045);
      // çekme halatı: makara → duvar dibindeki makara → bocurgat
      A.set(TEPE.x + 0.22, TEPE.y, TEPE.z);
      B.set(6.4, 0.42, 203.2);
      sarkik(A, B, oturdu ? 0.9 : 0.12 + (hiz > 0.02 ? 0.12 : 0), 0.045, 5);
      C.set(MIL[0], 0.62, MIL[1]);
      sarkik(B, C, oturdu ? 0.3 : 0.05, 0.045, 2);
      // kılavuz ipleri: iki yandan tutulur
      const cs = Math.cos(yaw);
      const sn = Math.sin(yaw);
      A.set(px - sn * 1.05, y + 1.5, pz - cs * 1.05);
      B.set(-4.5, 1.12, 200.35);
      sarkik(A, B, 0.35, 0.02, 4);
      C.set(-6.6, 1.0, 198.3);
      parca(B, C, 0.02);
      A.set(px + sn * 0.75, y + 1.6, pz + cs * 0.75);
      B.set(4.2, 1.12, 200.4);
      sarkik(A, B, 0.35, 0.02, 4);
      C.set(5.6, 1.0, 199.1);
      parca(B, C, 0.02);
      while (sayac < BOY) ip.setMatrixAt(sayac++, M.makeScale(0, 0, 0));
      ip.instanceMatrix.needsUpdate = true;
    },
    birak() {
      ip?.dispose();
    },
  };
};
export default kur;
