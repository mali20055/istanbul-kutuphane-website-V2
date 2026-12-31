// Dikilitaş dikiliyor (390): sekiz bocurgat aynı anda döner, halatlar kulenin tepesindeki makaralardan taşa iner,
// taş alt kenarı üstünde ağır bir salınımla kalkar. Yaklaşık dört dakikada 46°'den 63°'ye varır; anıt sahnede dikilmez.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { OzelKur, OzelSahne } from './index';
import { Tribun } from './tribun';

const Z0 = 25; // kaidenin ekseni
const PY = 6.47; // tunç küplerin üstü: taşın oturacağı kot
const YARI = 1.225; // taşın alt yüzünün yarı eni
/** Tarifteki BOCURGAT ile aynı sıra. */
const BOCURGAT: [number, number][] = [
  [15, 37],
  [21, 28.6],
  [15.4, 20.4],
  [21, 11.6],
  [-15, 37],
  [-21, 28.6],
  [-15.4, 20.4],
  [-21, 11.6],
];
const MAK_Z = [3.6, 1.2, -1.2, -3.6]; // alt makaraların kaide eksenine uzaklığı
const HALAT = 8 * 5 + 2 * 3 + 4 * 2; // parça sayısı
const DONUS = 0.3; // rad/sn: 2 m'lik kolda ağır yürüyüş
/** Taş üstündeki kuşakların boyu ve oradaki yarı en. */
const kusak = (l: number) => YARI - (0.325 * l) / 16.55 + 0.26;

const kur: OzelKur = (s: SahneOrnek): OzelSahne => {
  const yok: { dispose(): void }[] = [];
  let mil: T.InstancedMesh[] = [];
  let ip: T.InstancedMesh | null = null;
  const M = new T.Matrix4();
  const Q = new T.Quaternion();
  const Y1 = new T.Vector3(0, 1, 0);
  const BIR = new T.Vector3(1, 1, 1);
  const V = new T.Vector3();
  const D = new T.Vector3();
  const O = new T.Vector3();
  const A = new T.Vector3();
  const B = new T.Vector3();
  const C = new T.Vector3();
  let aci = 0;
  let sayac = 0;
  let tribun: Tribun | null = null;

  const cogalt = (ad: string, n: number) => {
    const h = s.hareketli.get(ad)?.[0];
    if (!h) return [];
    h.kok.visible = false;
    return h.kok.children.map((c) => {
      const o = c as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
      const im = new T.InstancedMesh(o.geometry, o.material, n);
      im.frustumCulled = false;
      im.castShadow = im.receiveShadow = true;
      s.kok.add(im);
      yok.push(im);
      return im;
    });
  };
  /** a–b arasına r yarıçaplı halat parçası. */
  const parca = (a: T.Vector3, b: T.Vector3, r: number) => {
    if (!ip || sayac >= ip.count) return;
    D.subVectors(b, a);
    const L = D.length();
    Q.setFromUnitVectors(Y1, D.multiplyScalar(1 / L));
    ip.setMatrixAt(sayac++, M.compose(a, Q, V.set(r, L, r)));
  };
  /** Taşın üstündeki bir noktanın (yan x, sırt/karın w, boy l) sahne yeri. Taş −Z yanına yatar. */
  const tasta = (x: number, w: number, l: number, th: number, hedef: T.Vector3) => {
    // dönme ekseni: −Z yanındaki alt kenar
    const u = w + YARI; // eksenden sırta (kaideye doğru +)
    const cs = Math.cos(th);
    const sn = Math.sin(th);
    return hedef.set(x, PY + l * sn + u * cs, Z0 - YARI - l * cs + u * sn);
  };

  return {
    kur() {
      tribun = new Tribun(s, { cosku: 0.07, soluk: 0.24, ton: 1 }); // iş seyreden kalabalık: çoğu oturur, arada biri doğrulur
      mil = cogalt('mil', BOCURGAT.length);
      ip = cogalt('halat', HALAT)[0] ?? null;
      const K = s.kisi;
      // İterek yürüyen işçi: bacaklar yürür, kollar kola dayanır
      const g = K?.gruplar.get('cark');
      if (K && g)
        g.kisiler.forEach((q, i) => {
          K.hareket(q, 'tut', 0.01);
          K.hareket(q, 'yuru', 0.01);
          q.kar = 0.46;
          q.karHiz = 0;
          q.klip[3] = i * 0.37;
        });
    },
    an() {
      aci = 0;
    },
    kare(dt, t) {
      tribun?.kare(dt);
      aci += dt * DONUS;
      // Kalkış: her hamlede küçük bir ilerleme, arada bekleyiş; üstüne çok ağır salınım
      const ha = s.anT / 4.2;
      const hamle = Math.floor(ha) + T.MathUtils.smoothstep(ha % 1, 0.15, 0.8);
      const th = ((46 + 17 * (1 - Math.exp((-hamle * 4.2) / 170)) + 0.16 * Math.sin(t * 0.9) + 0.07 * Math.sin(t * 2.3 + 1)) * Math.PI) / 180;
      const yan = 0.0022 * Math.sin(t * 0.63);
      const kok = s.hareketli.get('tas')?.[0]?.kok;
      if (kok) {
        tasta(0, 0, 0, th, O);
        kok.position.copy(O);
        kok.rotation.set(th - Math.PI / 2, 0, yan);
      }
      for (let i = 0; i < BOCURGAT.length; i++) {
        const [x, z] = BOCURGAT[i]!;
        const yon = x > 0 ? 1 : -1;
        M.compose(V.set(x, 0, z), Q.setFromAxisAngle(Y1, -aci * yon + i * 0.4), BIR);
        for (const m of mil) m.setMatrixAt(i, M);
      }
      for (const m of mil) m.instanceMatrix.needsUpdate = true;
      const g = s.kisi?.gruplar.get('cark')?.kisiler;
      if (g)
        for (let i = 0; i < g.length; i++) {
          const b = i >> 3;
          const [x, z] = BOCURGAT[b]!;
          const yon = x > 0 ? 1 : -1;
          const k = i & 7;
          // kolun açısı (Y ekseninde sağ el): x = R cos, z = −R sin
          const a = -aci * yon + b * 0.4 + ((k >> 1) * Math.PI) / 2;
          const R = k & 1 ? 1.42 : 2.25;
          const geri = 0.42; // kolun arkasında dururlar
          const px = Math.cos(a);
          const pz = -Math.sin(a);
          // ilerleme yönü: açı −yon işaretinde büyür
          const tx = Math.sin(a) * yon;
          const tz = Math.cos(a) * yon;
          const q = g[i]!;
          q.x = x + px * R - tx * geri;
          q.z = z + pz * R - tz * geri;
          q.r = q.hr = Math.atan2(tx, tz);
        }
      // Halatlar
      sayac = 0;
      if (ip) {
        for (let i = 0; i < 8; i++) {
          const yon = i < 4 ? 1 : -1;
          const k = i & 3;
          const [bx, bz] = BOCURGAT[i]!;
          const mx = yon * (k % 2 ? 0.8 : 2.4);
          const ust = k < 2 ? 1 : -1; // tepe makarası: önde / arkada
          // taştaki kuşak → tepe makarası
          const l = k < 2 ? 14.33 : 11.33;
          tasta(yon * (k % 2 ? 0.45 : kusak(l)), k % 2 ? kusak(l) : 0, l, th, A);
          B.set(mx, 26.25, Z0 - ust * 1.548);
          parca(A, B, 0.06);
          // taç kirişinin üstünden kulenin dışına, oradan alt makaraya
          C.set(yon * 4.6, 27.62, Z0 - ust * 1.548);
          parca(B, C, 0.06);
          A.set(yon * 5.78, 0.6, Z0 + MAK_Z[k]!);
          parca(C, A, 0.06);
          B.set(bx - yon * 0.05, 0.62, bz + (k % 2 ? 0.29 : -0.29));
          C.lerpVectors(A, B, 0.5);
          C.y -= 0.2;
          parca(A, C, 0.055);
          parca(C, B, 0.055);
        }
        // Denge halatları: taşın ucundan iki yandaki ekiplere
        const hl = s.kisi?.gruplar.get('halatci')?.kisiler;
        for (let y = 0; y < 2; y++) {
          const yon = y ? -1 : 1;
          tasta(yon * kusak(14.33), -0.4, 14.33, th, A);
          B.set(yon * 14.5, 1.15, -5.5);
          C.lerpVectors(A, B, 0.55);
          C.y -= 0.5;
          parca(A, C, 0.04);
          parca(C, B, 0.04);
          D.set(yon * 9.4, 0, -4.4).normalize();
          const dx = D.x;
          const dz = D.z;
          C.set(B.x + dx * 9.5, 1.02, B.z + dz * 9.5);
          parca(B, C, 0.04);
          if (hl)
            for (let j = 0; j < 9; j++) {
              const q = hl[y * 9 + j]!;
              const o = 0.6 + j * 1.0;
              const sag = j % 2 ? 0.3 : -0.3;
              q.x = B.x + dx * o - dz * sag;
              q.z = B.z + dz * o + dx * sag;
              q.r = q.hr = Math.atan2(-dx, -dz);
            }
        }
        // Kulenin gergileri: dört köşeden yere çakılı kazıklara
        for (let k = 0; k < 4; k++) {
          const x = k & 1 ? 1 : -1;
          const z = k & 2 ? 1 : -1;
          A.set(x * 3.9, 26.6, Z0 + z * 4.4);
          B.set(x * 24.5, 0.1, Z0 + z * 25);
          C.lerpVectors(A, B, 0.5);
          C.y -= 0.7;
          parca(A, C, 0.045);
          parca(C, B, 0.045);
        }
        ip.instanceMatrix.needsUpdate = true;
      }
    },
    birak() {
      tribun?.birak();
      for (const o of yok) o.dispose();
    },
  };
};
export default kur;
