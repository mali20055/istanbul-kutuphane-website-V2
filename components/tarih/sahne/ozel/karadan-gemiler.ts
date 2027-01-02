// Karadan yürütülen gemiler (22 Nisan 1453): tek yol, eşit aralıklı gemiler. Bütün kol aynı davulla çalışır: 3 saniyede bir asılma, yarım metre yol.
// Gemi tarifte bir kez tanımlıdır; burada örneklenir (tek çizimle 24 gemi). Çekenler, mandalar, tayfa, halatlar ve meşale ışıkları gemiye bağlıdır.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { OzelSahne } from './index';
import { bagla } from '../isik';

const N = 24;
const ARA = 66.8;
/** Bir asılmanın süresi (sn) ve gemiyi götürdüğü yol (m). */
const VURUS = 3;
const ADIM = 0.5;
/** Sahne açılınca bir geminin durduğu yer: yokuşta (690 m). Kıyıdaki gemi de bu dizide suya iniyor. */
const BAS = 690;
/** Buradan sonra gemi suda; kürekle hızlanır. */
const SU = 1500;
/** Sırtı aşınca çekenler arkaya geçip gemiyi tutar. */
const TEPE = 852;
const HALAT = 3;
const PARCA = 5;

type Yer = { x: number; y: number; z: number; r: number; e: number };
type Kisi = NonNullable<SahneOrnek['kisi']>['kisiler'][number];
interface Bagli {
  q: Kisi;
  gemi: number;
  /** gemi boyunca (ileri +) ve yana (sola/kuzeye +) */
  a: number;
  l: number;
  tur: 'halat' | 'onde' | 'yan' | 'guverte';
  /** güvertedeyse yükseklik; değilse 0 */
  h: number;
  yon: number;
  sira: number;
}
/** Gece ilerler: çekiş karanlıkta, sırttan bakış şafak sökerken, Haliç’e iniş sabahın ilk ışığında. pozlama, göğün parlaklığı, ufuktaki pus. */
const HAL: Record<string, readonly [number, number, string]> = { 'gemiler-karadan': [1.05, 0.36, '#14151f'], 'gemiler-harita': [1.2, 0.75, '#24273a'], zonaro: [1.6, 1, '#54424e'] };
const PUS = Object.fromEntries(Object.entries(HAL).map(([k, h]) => [k, new T.Color(h[2])]));
const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export default function karadanGemiler(s: SahneOrnek): OzelSahne {
  const asil = s.hareketli.get('gemi')?.[0];
  const irgat = s.hareketli.get('irgat') ?? [];
  if (!asil?.t.yol) return {};
  const yol = asil.t.yol;
  const boylar = asil.boylar;
  const toplam = asil.toplam;
  const temiz: (() => void)[] = [];
  const gemiler: T.InstancedMesh[] = [];
  const bagli: Bagli[] = [];
  const irgatci: { q: Kisi; i: number; a: number }[] = [];
  const S = new Float32Array(N);
  let kay = 0;
  let sonAn = '';
  const g: Yer = { x: 0, y: 0, z: 0, r: 0, e: 0 };
  const v = new T.Vector3();
  const o3 = new T.Vector3();
  const olc = new T.Vector3();
  const qu = new T.Quaternion();
  const eu = new T.Euler(0, 0, 0, 'YXZ');
  const mat = new T.Matrix4();
  const Y = new T.Vector3(0, 1, 0);

  /** Yolun s metresi: yer, yön (radyan), eğim. */
  const yer = (m: number, l: number, o: Yer) => {
    m = Math.min(toplam - 0.01, Math.max(0, m));
    let a = 0;
    let b = boylar.length - 1;
    while (b - a > 1) {
      const c = (a + b) >> 1;
      if (boylar[c]! <= m) a = c;
      else b = c;
    }
    const p = yol[a]!;
    const q = yol[b]!;
    const L = boylar[b]! - boylar[a]! || 1;
    const f = (m - boylar[a]!) / L;
    const n = yol[Math.min(yol.length - 1, b + 1)]!;
    const w = yol[Math.max(0, a - 1)]!;
    // yön komşu parçalarla yumuşatılır: gemi köşede atlamaz
    const ux = (q[0] - w[0]) * (1 - f) + (n[0] - p[0]) * f;
    const uz = (q[1] - w[1]) * (1 - f) + (n[1] - p[1]) * f;
    const k = Math.hypot(ux, uz) || 1;
    o.x = p[0] + (q[0] - p[0]) * f + (-uz / k) * l;
    o.z = p[1] + (q[1] - p[1]) * f + (ux / k) * l;
    o.y = p[2] + (q[2] - p[2]) * f;
    o.r = Math.atan2(ux, uz);
    o.e = -Math.atan2(n[2] - w[2], Math.hypot(n[0] - w[0], n[1] - w[1]) || 1);
    return o;
  };
  const gemiYeri = (i: number, u: number) => {
    const t = (((BAS + u + i * ARA) % (N * ARA)) + N * ARA) % (N * ARA);
    const d = Math.max(0, t - SU);
    return t + 0.028 * d * d;
  };

  // ---- gemiler: aynı ağlar örneklenir
  asil.kok.visible = false;
  const ton = new T.Color();
  for (const c of [...asil.kok.children]) {
    const m = c as T.Mesh;
    const im = new T.InstancedMesh(m.geometry, m.material as T.Material, N);
    im.instanceMatrix.setUsage(T.DynamicDrawUsage);
    im.frustumCulled = false;
    im.castShadow = im.receiveShadow = true;
    for (let i = 0; i < N; i++) im.setColorAt(i, ton.setRGB(1, 1, 1).multiplyScalar(0.78 + 0.34 * ((i * 0.618) % 1)));
    im.name = 'gemiler';
    s.kok.add(im);
    gemiler.push(im);
    temiz.push(() => im.dispose());
  }
  // ---- geminin altındaki koyuluk (pişmiş ışık hareketliyi bilmez)
  const golgeG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const golgeM = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
    vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 q;void main(){float a=(1.-smoothstep(.25,1.,abs(q.x)))*(1.-smoothstep(.6,1.,abs(q.y)));gl_FragColor=vec4(.012,.011,.013,a*.72);}',
  });
  const golge = new T.InstancedMesh(golgeG, golgeM, N);
  golge.frustumCulled = false;
  golge.renderOrder = 2;
  s.kok.add(golge);
  temiz.push(
    () => golgeG.dispose(),
    () => golgeM.dispose(),
    () => golge.dispose(),
  );
  // ---- halatlar: kısa silindirler
  const ipG = new T.CylinderGeometry(0.028, 0.028, 1, 5, 1, true);
  const ipM = bagla(new T.MeshStandardMaterial({ color: '#9c8458', roughness: 0.95 }), s.u);
  const IP = N * HALAT * PARCA + 2 * 3;
  const ip = new T.InstancedMesh(ipG, ipM, IP);
  ip.instanceMatrix.setUsage(T.DynamicDrawUsage);
  ip.frustumCulled = false;
  s.kok.add(ip);
  temiz.push(
    () => ipG.dispose(),
    () => ipM.dispose(),
    () => ip.dispose(),
  );
  let ipN = 0;
  const cek = (ax: number, ay: number, az: number, bx: number, by: number, bz: number) => {
    v.set(bx - ax, by - ay, bz - az);
    const L = v.length();
    if (L < 0.01 || ipN >= IP) return;
    qu.setFromUnitVectors(Y, v.multiplyScalar(1 / L));
    ip.setMatrixAt(ipN++, mat.compose(o3.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2), qu, olc.set(1, L, 1)));
  };
  // ---- meşale ışıkları: en yakındaki geminin meşalecileriyle yürür
  const isik = [0, 1, 2].map(() => {
    const l = new T.PointLight('#ff9a4c', 0, 34, 1.7);
    s.kok.add(l);
    return l;
  });

  // ---- göğün saati
  const hal = { poz: 0, gok: 1 };
  const ustler: { u: { value: number }; asil: number }[] = [];
  const pus = s.u.uSisRenk.value as T.Color;
  const pusGunes = s.u.uSisGunes.value as T.Color;
  const pusAsil = pusGunes.clone();
  const saat = (dt: number) => {
    const h = HAL[s.an] ?? HAL['gemiler-harita']!;
    const k = hal.poz ? Math.min(1, dt * 0.6) : 1;
    hal.poz = hal.poz ? hal.poz + (h[0] - hal.poz) * k : h[0];
    hal.gok += (h[1] - hal.gok) * k;
    s.v.gok.pozlama = hal.poz;
    for (const q of ustler) q.u.value = q.asil * hal.gok;
    pus.lerp(PUS[s.an] ?? PUS['gemiler-harita']!, k);
    pusGunes.copy(pusAsil).multiplyScalar(hal.gok);
  };
  const kur = () => {
    // Güneş daha doğmadı: gökte disk çizilmez, insan gölgesi her karede yenilenmez
    s.kok.traverse((x) => {
      const u = ((x as T.Mesh).material as T.ShaderMaterial | undefined)?.uniforms;
      if (!u?.gok || !u.ust) return;
      ustler.push({ u: u.ust as { value: number }, asil: u.ust.value as number });
      if (u.gunes && u.don && !u.sig) u.gunes.value = 0;
    });
    s.gunes.castShadow = false;
    const G = s.kisi?.gruplar;
    if (!G) return;
    const al = (ad: string) => G.get(ad)?.kisiler ?? [];
    // Dört halat dizisi: ikisi yolun kenarında, ikisi ortada (ortadakiler her üç gemiden birinde manda çiftlerine bırakılır)
    for (let k = 0; k < 4; k++) {
      const yan = [2.95, -2.95, 0.95, -0.95][k]!;
      al(`ceken${k}`).forEach((q, j) => {
        const gemi = j % N;
        const n = Math.floor(j / N);
        const manda = gemi % 3 === 1;
        if (k > 1 && manda) {
          q.gor = false;
          return;
        }
        bagli.push({ q, gemi, a: 15.2 + n * 1.18 + (k % 2) * 0.35 + ((j * 0.37) % 1) * 0.2, l: yan + (n % 2 ? 0.3 : -0.3) * (k > 1 ? 0.9 : 1), tur: 'halat', h: 0, yon: Math.PI + ((j * 0.71) % 1) * 0.24 - 0.12, sira: n });
      });
    }
    al('manda').forEach((q, j) => {
      const gemi = Math.floor(j / 3) % N;
      // yalnız manda koşulu gemilerde: üç geminin hayvanları bir gemide toplanır (iki sıra, dokuz baş)
      const ana = gemi - (gemi % 3) + 1;
      const n = (gemi % 3) * 3 + (j % 3);
      if (n > 7) {
        q.gor = false;
        return;
      }
      bagli.push({ q, gemi: ana, a: 16.6 + Math.floor(n / 2) * 3.3, l: n % 2 ? 0.95 : -0.95, tur: 'onde', h: 0, yon: 0, sira: n });
    });
    al('davulcu').forEach((q, j) => bagli.push({ q, gemi: j % N, a: 11.6, l: j % 2 ? 4.5 : -4.5, tur: 'yan', h: 0, yon: j % 2 ? 0.5 : -0.5, sira: 0 }));
    al('mesaleci').forEach((q, j) => bagli.push({ q, gemi: j % N, a: j < N ? 13.4 : -12.6, l: j < N ? 4.7 : -4.7, tur: 'yan', h: 0, yon: 0.1, sira: 0 }));
    al('reis').forEach((q, j) => bagli.push({ q, gemi: j % N, a: 8.3, l: 0.2, tur: 'guverte', h: 3.05, yon: 0, sira: 0 }));
    al('tayfa').forEach((q, j) => {
      const n = Math.floor(j / N);
      bagli.push({ q, gemi: j % N, a: -4.4 + n * 2.1, l: n % 2 ? 0.95 : -0.95, tur: 'guverte', h: 2.4, yon: Math.PI, sira: n });
    });
    for (const i of [0, 1]) al(`irgat${i}`).forEach((q, j) => irgatci.push({ q, i, a: Math.floor(j / 2) * (Math.PI / 3) + 0.21 + (j % 2 ? 0.13 : 0.16) }));
    for (const b of bagli) {
      // Aynı davul: bütün çekenlerin asılması gemiyle aynı anda
      if (b.tur === 'halat' || b.tur === 'guverte') {
        b.q.klip[2] = 1 / VURUS;
        b.q.klip[3] = ((b.sira * 0.37) % 1) * 0.16 - 0.08;
      } else if (b.tur === 'onde') b.q.klip[2] *= 0.24;
      else if (b.q.yap === 'vur') {
        b.q.klip[2] = 2 / VURUS;
        b.q.klip[3] = 0;
      }
    }
    for (const w of irgatci) w.q.klip[2] *= 0.5;
  };

  /** Davulla ilerleme: asılmada yarım metre, sonra soluk. */
  const ilerle = (t: number) => {
    const n = Math.floor(t / VURUS);
    return ADIM * (n + yum(t / VURUS - n, 0.06, 0.54));
  };
  const kare = (dt: number, t: number) => {
    saat(dt);
    if (s.an !== sonAn) {
      // Yeni an: gemiler çok ilerlediyse dizi (eşit aralıklı olduğundan) kadrajdaki yerine alınır
      const u = ilerle(t) - kay;
      if (Math.abs(u) > 16 || !sonAn) kay += Math.round(u / ARA) * ARA + (Math.abs(u - Math.round(u / ARA) * ARA) > 16 ? u - Math.round(u / ARA) * ARA : 0);
      sonAn = s.an;
    }
    const u = ilerle(t) - kay;
    ipN = 0;
    let en = 1e9;
    let enI = 0;
    const kam = s.kisi ? kameraYeri : null;
    // ---- gemiler
    for (let i = 0; i < N; i++) {
      const m = (S[i] = gemiYeri(i, u));
      yer(m, 0, g);
      const suda = g.y < -1.5;
      const e = suda ? 0 : g.e;
      const y = suda ? -1.5 + 0.05 * Math.sin(t * 0.7 + i) : g.y + 0.12;
      eu.set(e + (suda ? 0.012 * Math.sin(t * 0.8 + i * 2) : 0.0025 * Math.sin((t / VURUS) * 6.2832 + i)), g.r, suda ? 0.02 * Math.sin(t * 0.6 + i) : 0.006 * Math.sin(t * 2.1 + i * 3));
      mat.compose(v.set(g.x, y, g.z), qu.setFromEuler(eu), olc.set(1, 1, 1));
      for (const im of gemiler) im.setMatrixAt(i, mat);
      eu.set(e, g.r, 0);
      golge.setMatrixAt(i, mat.compose(v.set(g.x, y + (suda ? -40 : 0.04), g.z), qu.setFromEuler(eu), olc.set(7.4, 1, 23)));
      if (kam) {
        const d = Math.hypot(g.x - kam.x, g.z - kam.z);
        if (d < en) {
          en = d;
          enI = i;
        }
      }
      // ---- halatlar
      if (m > 60 && m < SU - 14) {
        const f = yum(m, TEPE, TEPE + 60);
        if (f < 0.12 || f > 0.88) {
          const ters = f > 0.5 ? -1 : 1;
          const uc = 15 + (i % 3 === 1 ? 12.5 : 15.5);
          for (let k = 0; k < HALAT; k++) {
            const l = [2.95, -2.95, 0][k]!;
            yer(m + ters * 8.1, k === 2 ? 0 : Math.sign(l) * 1.05, g);
            let ax = g.x;
            let ay = g.y + 0.55;
            let az = g.z;
            for (let p = 0; p < PARCA; p++) {
              const w = p / (PARCA - 1);
              yer(m + ters * (14.4 + (uc - 13.6) * w), l * (p ? 1 : 0.97), g);
              const by = g.y + (k === 2 && i % 3 === 1 ? 0.95 : 1.02) - (p === PARCA - 1 ? 0.5 : 0);
              cek(ax, ay, az, g.x, by, g.z);
              ax = g.x;
              ay = by;
              az = g.z;
            }
          }
        }
      }
    }
    for (const im of gemiler) im.instanceMatrix.needsUpdate = true;
    golge.instanceMatrix.needsUpdate = true;
    // ---- ırgatlar yokuştaki bir sonraki geminin halatını sarar
    for (let i = 0; i < irgat.length; i++) {
      const h = irgat[i]!;
      const a = (u / 0.31) * (i ? -1 : 1);
      h.kok.rotation.y = a;
      yer(846 + i * 10, i ? 4.6 : -4.6, g);
      const mx = g.x;
      const my = g.y + 0.55;
      const mz = g.z;
      cek(h.kok.position.x, h.kok.position.y + 0.6, h.kok.position.z, mx, my, mz);
      let hedef = -1;
      for (let k = 0; k < N; k++) if (S[k]! < 836 && S[k]! > hedef) hedef = S[k]!;
      yer(hedef + 8.4 + (846 - hedef) * 0.5, i ? 3.9 : -3.9, g);
      const ox = g.x;
      const oy = g.y + 0.9;
      const oz = g.z;
      cek(mx, my, mz, ox, oy, oz);
      yer(hedef + 8.1, i ? 1.1 : -1.1, g);
      cek(ox, oy, oz, g.x, g.y + 0.62, g.z);
    }
    ip.count = ipN;
    ip.instanceMatrix.needsUpdate = true;
    for (const w of irgatci) {
      const h = irgat[w.i]!;
      const yon = w.i ? -1 : 1;
      const a = h.kok.rotation.y + w.a - 0.34 * yon * 0.9;
      const R = w.q.sure > 3 ? 2.35 : 1.75;
      w.q.x = h.kok.position.x + Math.sin(a) * R;
      w.q.z = h.kok.position.z + Math.cos(a) * R;
      w.q.y = s.yuru?.y(w.q.x, w.q.z) ?? h.kok.position.y;
      w.q.hr = a + (Math.PI / 2) * yon;
    }
    // ---- kişiler
    const faz = (t / VURUS) % 1;
    const geri = yum(faz, 0.5, 0.62) * (1 - yum(faz, 0.9, 1));
    for (const b of bagli) {
      const m = S[b.gemi]!;
      const q = b.q;
      if (b.tur === 'guverte') {
        yer(m, 0, g);
        const suda = g.y < -1.5;
        const e = suda ? 0 : g.e;
        const c = Math.cos(g.r);
        const si = Math.sin(g.r);
        const a = b.a * Math.cos(e) + b.h * Math.sin(e);
        q.x = g.x + si * a + c * b.l;
        q.z = g.z + c * a - si * b.l;
        q.y = (suda ? -1.5 : g.y + 0.12) + b.h * Math.cos(e) - b.a * Math.sin(e);
        q.hr = g.r + b.yon;
        q.gor = true;
        continue;
      }
      const f = yum(m, TEPE, TEPE + 60);
      const son = Math.min(m, SU - 16);
      let a = b.a;
      let l = b.l;
      let yon = b.yon;
      if (b.tur !== 'yan') {
        a = b.a * (1 - 2 * f);
        // geminin yanından geçerken gövdeden uzak dur
        const yan = f * (1 - f) * 4;
        l = b.l * (1 - yan) + Math.sign(b.l) * (4 + (b.sira % 3) * 0.7) * yan;
        if (b.tur === 'halat') yon = b.yon * (1 - f);
      }
      // Gemi suya inince halat bırakılır, tutanlar iki yana çekilir
      const bit = yum(m, SU - 16, SU + 40);
      if (bit > 0) l += Math.sign(b.l || 1) * bit * (2 + (b.sira % 5) * 0.6);
      // Halatın bağlı olmadığı yerde (sırtı aşarken, gemi suya inince) kimse boşluğu çekmez: dinlenir, kimi sevinir
      if (b.tur === 'halat' && s.kisi) {
        const bosta = m >= SU - 14 || (f >= 0.12 && f <= 0.88);
        const y = !bosta ? 'cek' : m >= SU - 14 && (b.sira + b.gemi) % 3 === 0 ? 'alkis' : 'dur';
        if (q.yap !== y) {
          s.kisi.hareket(q, y, 0.6, ((b.sira * 0.37) % 1) * 0.5);
          if (y === 'cek') {
            q.klip[2] = 1 / VURUS;
            q.klip[3] = ((b.sira * 0.37) % 1) * 0.16 - 0.08;
          }
        }
        if (bosta) yon = m >= SU - 14 ? ((b.sira * 0.61) % 1) * 0.9 - 0.45 : yon;
      }
      const ms = son + a + (b.tur === 'halat' ? geri * 0.12 : 0);
      yer(ms, l, g);
      q.gor = ms > 62 && m < SU + 260 && ms < SU - 8;
      if (!q.gor) continue;
      q.x = g.x;
      q.z = g.z;
      const hy = s.yuru?.y(g.x, g.z);
      q.y = hy != null && Math.abs(hy - g.y) < 0.6 ? hy : g.y + 0.02;
      q.hr = g.r + yon;
    }
    // ---- ışıklar
    for (let k = 0; k < 3; k++) {
      const l = isik[k]!;
      if (k < 2) {
        yer(S[enI]! + (k ? -12.6 : 13.4), k ? -4.9 : 4.9, g);
        l.position.set(g.x, g.y + 2.7, g.z);
      } else {
        yer(S[enI]! + 6, -6.4, g);
        l.position.set(g.x, g.y + 3.2, g.z);
      }
      l.intensity = 26 * (1 - yum(en, 60, 130)) * (1 + 0.12 * Math.sin(t * 9.1 + k * 2) + 0.08 * Math.sin(t * 17.3 + k));
    }
  };
  const kameraYeri = new T.Vector3();
  // Kamera sahneye verilmez; gök kubbesi çizilirken okunur
  const goz = s.kok.children.find((x) => (x as T.Mesh).isMesh && ((x as T.Mesh).material as T.ShaderMaterial).uniforms?.gok) as T.Mesh | undefined;
  if (goz) goz.onBeforeRender = (_r, _s, kam) => void kameraYeri.setFromMatrixPosition(kam.matrixWorld);
  return {
    kur,
    kare,
    birak: () => {
      for (const f of temiz) f();
      for (const l of isik) s.kok.remove(l);
    },
  };
}
