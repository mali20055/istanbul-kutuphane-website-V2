// Vaka-i Hayriye: toplar Etmeydanı Kapısı'nı döver, üçüncü salvoda kapı parçalanır, ara sokaklarda bekleyen kollar içeri akar.
// Sonra yalnız humbara havanı atmayı sürdürür: humbara kalabalığın üstünden kışlalara düşer. Öldürme gösterilmez, avluda karşı taraf görünmez.
import * as T from 'three';
import type { OzelKur } from './index';
import type { Yap } from '../tipler';
import { SIS, bagla } from '../isik';

/** Olayların saniyesi (anın başından) */
const ATIS: readonly [number, number][] = [
  [2.4, 0],
  [5.6, 1],
  [9.3, 1],
  [9.46, 0],
];
const KIRIL = 9.5;
const HAVAN0 = 7.2;
const HAVAN_ARA = 15;
const UCUS = 3.1;
const N = 360;
const KIYMIK = 90;
const HEDEF: readonly [number, number, number][] = [
  [-17.5, 10.9, -17],
  [-18.6, 14.2, -40],
  [18.4, 14.1, -20],
  [-16.9, 10.6, -24],
];
const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Kapı parçalarının sonu: menteşede kalan (aci) ya da yere düşen (yer, dönüş, süre, tepe) */
type Son = { aci: number; yat?: number } | { x: number; z: number; r: number; sn: number; tepe: number; tak: number };
const SON: Son[] = [
  // sol kanat: 1 menteşe altı, 2 menteşe üstü, 3 orta altı, 4 orta üstü
  { aci: 1.32, yat: 0.05 },
  { x: -3.3, z: -6.9, r: 0.9, sn: 1.0, tepe: 0.9, tak: 1 },
  { x: -1.9, z: -8.4, r: -0.5, sn: 0.85, tepe: 0.7, tak: 1 },
  { x: -0.6, z: -10.2, r: 2.4, sn: 1.15, tepe: 1.4, tak: 2 },
  // sağ kanat
  { x: 2.9, z: -6.3, r: 1.9, sn: 0.8, tepe: 0.5, tak: 1 },
  { aci: 1.1, yat: 0.16 },
  { x: 2.5, z: -8.9, r: -1.2, sn: 0.95, tepe: 0.8, tak: 1 },
  { x: 3.9, z: -8.0, r: 0.3, sn: 1.2, tepe: 1.6, tak: 2 },
];

const kur: OzelKur = (s) => {
  const temiz: (() => void)[] = [];
  const kanat = s.hareketli.get('kanat') ?? [];
  const top = s.hareketli.get('top') ?? [];
  const gulle = s.hareketli.get('gulle')?.[0];
  const topYer = top.map((q) => q.kok.position.clone());
  const topR = top.map((q) => q.kok.rotation.y);
  const kan = kanat.map((k, i) => {
    const sag = i >= 4;
    if (sag) k.kok.scale.x = -Math.abs(k.kok.scale.x);
    const x = k.kok.position.x;
    return { o: k.kok, sag, x, y: k.kok.position.y, z: k.kok.position.z, m: sag ? 2.24 - x : x + 2.24 };
  });
  const alev = s.hava?.bul('alev') ?? [];
  const yangin2 = s.hava?.bul('yangin2') ?? [];
  const G = (ad: string) => s.kisi?.gruplar.get(ad);
  const akan = ['hucumSol', 'hucumSolA', 'hucumSag', 'hucumOrta'].map(G);
  const akanS = akan.map((g) => g?.kisiler.map((k) => k.s) ?? []);
  const seyir = ['ahaliSol', 'silahliSol', 'softaSag', 'arka'].map(G);
  const topcu = [G('topcu0'), G('topcu1')];
  const dolduran = [G('dolduran0'), G('dolduran1')];
  const agalar = G('agalar');
  const havanci = G('havanci');
  const avlu = [G('avlu'), G('avluDuran')];

  // Kapalı kanat kendi gölgesine düşmez; sekiz parçanın ikinci çizimi boşa gitmesin
  kanat.forEach((k) => k.kok.traverse((o) => (o.castShadow = false)));
  // Alev levhasının alt kenarında pow() eksi değer alıp ince parlak çizgi bırakıyor: bu sahnenin alevlerinde dikey ölçüyü kıstır
  for (const o of s.hava?.ogeler ?? []) {
    const m = (o.kok as T.Mesh).material as T.ShaderMaterial | undefined;
    if (m?.uniforms?.isi && m.uniforms.kat) {
      m.fragmentShader = m.fragmentShader.replace('float y=q.y*.5+.5;', 'float y=clamp(q.y*.5+.5,.004,1.);');
      m.needsUpdate = true;
    }
  }

  // ---- patlama bulutu: her parçacık kendi doğuş anını taşır; yeri gölgelendiricide zamandan çıkar
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = N;
  const ek = (ad: string, w: number) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(N * w), w);
    a.setUsage(T.DynamicDrawUsage);
    g.setAttribute(ad, a);
    return a;
  };
  const aYer = ek('yer', 3);
  const aHiz = ek('hiz', 3);
  const aPar = ek('par', 4); // doğuş, ömür, ilk boy, son boy
  const aRk = ek('rk', 4); // renk (0 barut dumanı … 1 taş tozu), kor, tohum, yoğunluk
  const mat = new T.ShaderMaterial({
    uniforms: { ...s.u, isk: { value: s.gunes.color.clone().multiplyScalar(s.gunes.intensity * 0.15) }, ort: { value: new T.Color('#a9b4c4').multiplyScalar(1.0) } },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `attribute vec3 yer,hiz;attribute vec4 par,rk;uniform float uZaman;varying vec2 q;varying float yas;varying vec3 vY;varying vec4 vR;
void main(){float t=uZaman-par.x;yas=t/par.y;vR=rk;q=position.xy;if(t<0.||yas>=1.){gl_Position=vec4(0.,0.,-9.,1.);return;}
 float f=(1.-exp(-3.2*t))/3.2;vec3 p=yer+hiz*f+vec3(-.62,.34,.2)*t*(.6+.6*rk.z)+vec3(-.05,0.,.02)*t*t;p.y=max(p.y,.12);float b=par.z+(par.w-par.z)*(1.-exp(-1.7*t));
 float a=rk.z*6.28+t*(rk.z-.5)*.9;vY=p;vec4 v=viewMatrix*vec4(p,1.);v.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*b;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 q;varying float yas;varying vec3 vY;varying vec4 vR;uniform vec3 isk,ort;${SIS}
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
void main(){float r=length(q);if(r>1.)discard;vec2 k=q*1.7+vR.z*37.;float n=gr(k*1.3+yas*.8)*.5+gr(k*2.9-yas)*.3+gr(k*6.1)*.2;float a=smoothstep(.1,.85,(1.-r)*1.2-.45+n*.95-.22);
 a*=smoothstep(0.,.03,yas)*pow(1.-yas,1.25)*vR.w;if(a<.004)discard;vec3 c=mix(vec3(.72,.70,.66),vec3(.60,.52,.40),vR.x);float us=.62+.5*n-.25*q.y*-1.*.4;c*=ort*(.5+.5*n)+isk*us;
 c+=vec3(7.,2.7,.7)*vR.y*exp(-yas*26.)*(1.-r);gl_FragColor=vec4(sisle(c,vY),a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  const bulut = new T.Mesh(g, mat);
  bulut.frustumCulled = false;
  bulut.renderOrder = 11;
  s.kok.add(bulut);
  temiz.push(
    () => g.dispose(),
    () => mat.dispose(),
  );
  let uc = 0;
  let to = 7;
  const r = () => {
    to = (to * 16807) % 2147483647;
    return to / 2147483647;
  };
  /** n parçacık: yer çevresinde, yöne doğru hızla, süre ve boyla. */
  const pat = (t: number, n: number, x: number, y: number, z: number, sac: number, hx: number, hy: number, hz: number, dag: number, omur: number, b0: number, b1: number, renk: number, kor: number, yog: number) => {
    for (let k = 0; k < n; k++) {
      const i = uc;
      uc = (uc + 1) % N;
      aYer.setXYZ(i, x + (r() - 0.5) * sac, y + (r() - 0.5) * sac, z + (r() - 0.5) * sac * 0.6);
      const u = 0.25 + 0.75 * r();
      aHiz.setXYZ(i, hx * u + (r() - 0.5) * dag, hy * u + (r() - 0.35) * dag, hz * u + (r() - 0.5) * dag);
      aPar.setXYZW(i, t + r() * 0.06, omur * (0.65 + 0.5 * r()), b0 * (0.7 + 0.6 * r()), b1 * (0.65 + 0.7 * r()));
      aRk.setXYZW(i, renk, kor, r(), yog * (0.75 + 0.4 * r()));
    }
    aYer.needsUpdate = aHiz.needsUpdate = aPar.needsUpdate = aRk.needsUpdate = true;
  };

  // ---- kıymık ve taş parçaları: doğuş anından atış denklemiyle uçar, yerde kalır
  const kg = new T.BoxGeometry(1, 1, 1);
  const km = bagla(new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), s.u);
  const kiy = new T.InstancedMesh(kg, km, KIYMIK);
  kiy.instanceMatrix.setUsage(T.DynamicDrawUsage);
  kiy.frustumCulled = false;
  kiy.castShadow = kiy.receiveShadow = true;
  s.kok.add(kiy);
  temiz.push(
    () => kg.dispose(),
    () => km.dispose(),
    () => kiy.dispose(),
  );
  const renk = new T.Color();
  // x,y,z, hx,hy,hz, dogus, en,boy,kal, donme
  const K = new Float32Array(KIYMIK * 11);
  let kUc = 0;
  const M = new T.Matrix4();
  const P = new T.Vector3();
  const Q = new T.Quaternion();
  const Q2 = new T.Quaternion();
  const S = new T.Vector3();
  const E = new T.Euler(0, 0, 0, 'YXZ');
  const EKS = new T.Vector3(0.8, 0.3, 0.52).normalize();
  const kir = (t: number, n: number, x: number, y: number, z: number, sac: number, hx: number, hy: number, hz: number, dag: number, tas: boolean) => {
    for (let k = 0; k < n; k++) {
      const i = kUc;
      kUc = (kUc + 1) % KIYMIK;
      const o = i * 11;
      K[o] = x + (r() - 0.5) * sac;
      K[o + 1] = y + (r() - 0.5) * sac;
      K[o + 2] = z;
      K[o + 3] = hx * (0.3 + r()) + (r() - 0.5) * dag;
      K[o + 4] = hy * (0.3 + r()) + (r() - 0.2) * dag * 0.5;
      K[o + 5] = hz * (0.3 + r()) + (r() - 0.5) * dag * 0.6;
      K[o + 6] = t;
      const b = tas ? 0.05 + 0.11 * r() * r() : 0.035 + 0.05 * r();
      K[o + 7] = b;
      K[o + 8] = tas ? b * (0.6 + 0.6 * r()) : 0.25 + 0.7 * r();
      K[o + 9] = tas ? b * (0.6 + 0.5 * r()) : 0.02 + 0.03 * r();
      K[o + 10] = 4 + 14 * r();
      kiy.setColorAt(i, tas ? renk.set('#b8ab90').multiplyScalar(0.7 + 0.5 * r()) : renk.set(r() < 0.45 ? '#8a6a44' : '#4b3826').multiplyScalar(0.8 + 0.4 * r()));
    }
    if (kiy.instanceColor) kiy.instanceColor.needsUpdate = true;
    kiyCanli = t + 3;
  };
  let kiyCanli = -1;
  const kiyKare = (t: number) => {
    for (let i = 0; i < KIYMIK; i++) {
      const o = i * 11;
      if (K[o + 7]! <= 0) {
        M.makeScale(0, 0, 0);
        kiy.setMatrixAt(i, M);
        continue;
      }
      const u = t - K[o + 6]!;
      const y0 = K[o + 1]!;
      const v = K[o + 4]!;
      const dus = (v + Math.sqrt(v * v + 19.6 * Math.max(0.02, y0 - 0.05))) / 9.8;
      const f = Math.min(u, dus);
      const kay = u > dus ? (1 - Math.exp(-4 * (u - dus))) * 0.12 : 0;
      P.set(K[o]! + K[o + 3]! * (f + kay), 0, K[o + 2]! + K[o + 5]! * (f + kay));
      // Kapı ve avlu duvarının içinden geçmesin
      if (Math.abs(P.x) > 2.2 && P.z < 0.3 && P.z > -3.6) P.x = 2.1 * Math.sign(P.x);
      P.y = u < dus ? y0 + v * u - 4.9 * u * u : s.zeminY(P.x, P.z) + K[o + 9]! * 0.5 + 0.01;
      Q.setFromAxisAngle(EKS, K[o + 10]! * f);
      if (u > dus - 0.12) Q.slerp(Q2.setFromEuler(E.set(-Math.PI / 2, K[o + 10]!, 0)), Math.min(1, (u - dus + 0.12) / 0.2));
      kiy.setMatrixAt(i, M.compose(P, Q, S.set(K[o + 7]!, K[o + 8]!, K[o + 9]!)));
    }
    kiy.instanceMatrix.needsUpdate = true;
  };

  const yap = (g2: ReturnType<typeof G>, y: Yap, gecis = 0.4, dagit = 0.5) => g2?.yap(y, { gecis, dagit });
  let t0 = 0;
  let son = -1; // bir önceki karenin olay saati
  let salvo = 0;
  let hUcus = -1;
  let hNo = 0;
  const atisT = [-99, -99];
  const alevT = [-99, -99];

  const basla = () => {
    t0 = s.t;
    son = -0.001;
    salvo = 0;
    hUcus = -1;
    hNo = 0;
    atisT[0] = atisT[1] = alevT[0] = alevT[1] = -99;
    K.fill(0);
    kiyKare(s.t);
    for (let i = 0; i < N; i++) aPar.setX(i, 1e9);
    aPar.needsUpdate = true;
    akan.forEach((g2, i) => {
      if (!g2) return;
      g2.oran = 1;
      g2.kisiler.forEach((k, j) => (k.s = akanS[i]![j]!));
      yap(g2, 'dur', 0.05, 0);
    });
    seyir.forEach((g2) => yap(g2, 'dur', 0.3, 0.3));
    topcu.forEach((g2) => yap(g2, 'dur', 0.3, 0.2));
    dolduran.forEach((g2) => yap(g2, 'kurek', 0.3, 0));
    avlu.forEach((g2) => g2?.goster(false));
    yangin2.forEach((o) => o.guc(0));
    if (gulle) gulle.kok.visible = false;
  };

  const ates = (i: number) => {
    const o = topYer[i];
    if (!o) return;
    const a = topR[i]!;
    const ux = Math.sin(a);
    const uz = Math.cos(a);
    atisT[i] = alevT[i] = s.t;
    pat(s.t, 26, o.x + ux * 1.35, 1.08, o.z + uz * 1.35, 0.35, ux * 11, 0.9, uz * 11, 2.2, 4.6, 0.22, 1.75, 0, 1, 0.8);
    pat(s.t, 6, o.x - ux * 0.75, 1.3, o.z - uz * 0.75, 0.15, 0, 2.6, 0, 0.8, 2.2, 0.08, 0.5, 0, 0.6, 0.6);
    s.sarsinti = Math.max(s.sarsinti, 0.42);
    s.ses?.patla(1);
  };
  /** kapı salınımı: isabetten sonra sönen titreme */
  let isabet = -99;
  const kapiKare = (t: number) => {
    const e = t - KIRIL;
    const tit = Math.exp(-Math.max(0, s.t - isabet) * 5) * Math.sin((s.t - isabet) * 46) * 0.035;
    kan.forEach((k, i) => {
      const w = k.sag ? -1 : 1;
      if (e < 0) {
        const f = 0.012 + tit + (salvo > 1 ? 0.03 : 0);
        E.set(0, w * f, 0);
        k.o.position.set(k.sag ? 2.24 - k.m * Math.cos(f) : -2.24 + k.m * Math.cos(f), k.y, k.z - k.m * Math.sin(f) - (salvo > 1 && i % 4 > 1 ? 0.05 : 0));
        k.o.quaternion.setFromEuler(E);
        return;
      }
      const q = SON[i]!;
      if ('aci' in q) {
        // Menteşede kalan yarım kanat: çarpıp geri salınır
        const f = q.aci * (1 - Math.exp(-6 * e) * Math.cos(9 * e));
        E.set(0, w * f, -w * (q.yat ?? 0) * yum(e, 0, 0.8));
        k.o.position.set(k.sag ? 2.24 - k.m * Math.cos(f) : -2.24 + k.m * Math.cos(f), k.y - (q.yat ?? 0) * 0.5 * yum(e, 0, 0.8), k.z - k.m * Math.sin(f));
        k.o.quaternion.setFromEuler(E);
        return;
      }
      const f = Math.min(1, e / q.sn);
      const y1 = s.zeminY(q.x, q.z) + 0.1;
      const sek = e > q.sn ? Math.max(0, Math.sin(Math.min(1, (e - q.sn) / 0.34) * Math.PI)) * 0.16 : 0;
      k.o.position.set(k.x + (q.x - k.x) * f, k.y + (y1 - k.y) * f * f + q.tepe * 4 * f * (1 - f) * 0.5 + sek, k.z + (q.z - k.z) * (1 - (1 - f) * (1 - f) * 0.4 - (1 - f) * 0.6));
      E.set(-Math.PI / 2 - Math.PI * 2 * q.tak * (1 - f) + (q.tak * 2 * Math.PI + Math.PI / 2) * (1 - yum(f, 0, 0.05)), w * q.r * f, (1 - f) * f * 2);
      if (f === 0) E.set(0, 0, 0);
      E.x = f >= 1 ? -Math.PI / 2 + sek * 0.7 : -(Math.PI / 2 + 2 * Math.PI * (q.tak - 1)) * f;
      k.o.quaternion.setFromEuler(E);
    });
  };

  /** Bir olay anı geçildi mi (t saniyesinde bir kez) */
  const gecti = (t: number, a: number) => son < a && t >= a;

  return {
    kur() {
      basla();
      kapiKare(0);
    },
    an() {
      basla();
    },
    kare(_dt, zaman) {
      const t = zaman - t0;
      for (const [a, i] of ATIS)
        if (gecti(t, a)) {
          ates(i);
          salvo++;
          yap(topcu[i], 'egil', 0.18, 0.1);
          if (a < KIRIL - 1) {
            // Kapıya ya da kemerin yanına çarpan gülle: toz, taş kıymığı, sarsılan kanat
            const x = i ? 1.5 : -0.7;
            const y = i ? 3.6 : 2.3;
            isabet = zaman;
            pat(zaman + 0.04, 18, x, y, 0.15, 0.5, 0, 0.5, 5, 3.2, 3.2, 0.16, 1.15, 1, 0, 0.8);
            kir(zaman + 0.04, i ? 14 : 12, x, y, 0.2, 0.5, 0, 1.6, 3.4, 3, i === 1);
          } else yap(dolduran[i], 'egil', 0.18, 0);
        }
      if (gecti(t, 4.2)) yap(topcu[0], 'cek', 0.5, 0.4);
      if (gecti(t, 7.4)) yap(topcu[1], 'cek', 0.5, 0.4);
      if (gecti(t, 8.6)) topcu.forEach((g2) => yap(g2, 'dur', 0.4, 0.2));
      if (gecti(t, KIRIL)) {
        pat(zaman, 44, 0, 2.2, -0.2, 3.0, 0, 1.0, 6.5, 4.2, 6.2, 0.4, 2.5, 1, 0, 0.95);
        pat(zaman, 30, 0, 1.4, -3.4, 2.6, 0, 1.2, -7, 3.4, 7.5, 0.4, 2.7, 1, 0, 0.85);
        pat(zaman + 0.12, 22, 0, 0.5, 1.8, 3.4, 0, 0.3, 5, 6.5, 7.5, 0.35, 2.3, 1, 0, 0.6);
        kir(zaman, 34, 0, 2.4, -0.9, 3.2, 0, 2.4, -4.2, 4.4, false);
        kir(zaman, 16, 0, 2.6, -0.4, 3, 0, 2.2, 4.6, 4.6, false);
        kir(zaman, 12, 0, 4.4, 0.1, 2.6, 0, 0.8, 2.6, 3.4, true);
        s.sarsinti = 1;
        s.ses?.patla(1.25);
        agalar?.yap('alkis', { gecis: 0.5 });
        seyir.forEach((g2) => g2?.yap('egil', { gecis: 0.2, dagit: 0.3, kim: (i) => i % 3 === 0 }));
      }
      if (gecti(t, KIRIL + 1.3)) seyir.forEach((g2) => yap(g2, 'alkis', 0.5, 1.2));
      if (gecti(t, KIRIL + 1.7)) {
        akan.forEach((g2) => {
          if (g2) g2.oran = 1.15;
          yap(g2, 'kos', 0.5, 0);
        });
        topcu.forEach((g2) => yap(g2, 'alkis', 0.4, 0.8));
        dolduran.forEach((g2) => yap(g2, 'dur', 0.4, 0));
      }
      if (gecti(t, KIRIL + 15)) seyir.forEach((g2) => g2?.yap('dur', { gecis: 0.8, dagit: 3, kim: (i) => i % 4 !== 0 }));
      if (gecti(t, KIRIL + 13)) avlu.forEach((g2) => g2?.goster(true));
      if (gecti(t, KIRIL + 24)) {
        akan.forEach((g2) => {
          if (g2) g2.oran = 0.62;
          yap(g2, 'yuru', 0.8, 1.5);
        });
        topcu.forEach((g2) => yap(g2, 'dur', 0.6, 1));
        agalar?.yap('dur', { gecis: 0.6 });
      }
      // ---- toplar: geri teper, topçular yerine iter
      top.forEach((q, i) => {
        const u = zaman - atisT[i]!;
        const o = topYer[i]!;
        const g2 = u < 0 || u > 8 ? 0 : (1 - Math.exp(-u * 11)) * (1 - yum(u, 1.4, 3.2));
        q.kok.position.set(o.x - Math.sin(topR[i]!) * 0.85 * g2, o.y, o.z - Math.cos(topR[i]!) * 0.85 * g2);
        q.kok.rotation.x = u >= 0 && u < 0.5 ? -0.07 * Math.sin(Math.min(1, u / 0.3) * Math.PI) : 0;
        alev[i]?.guc(u >= 0 && u < 0.13 ? 1 - u / 0.16 : 0);
      });
      // ---- havan
      const hs = HAVAN0 + hNo * HAVAN_ARA;
      if (t >= hs && hUcus < 0) {
        hUcus = zaman;
        hNo++;
        pat(zaman, 16, 10.3, 1.4, 14.9, 0.3, -1.4, 7, -3.5, 1.4, 4.4, 0.2, 1.5, 0, 0.8, 0.75);
        yap(havanci, 'egil', 0.2, 0.1);
        s.sarsinti = Math.max(s.sarsinti, 0.22);
        s.ses?.patla(0.75);
      }
      if (hUcus >= 0) {
        const f = (zaman - hUcus) / UCUS;
        const h = HEDEF[(hNo - 1) % HEDEF.length]!;
        if (f >= 1) {
          pat(zaman, 20, h[0], h[1], h[2], 1.6, 0, 5, 0, 5, 6, 0.5, 3.2, 0.7, 1, 0.9);
          s.ses?.patla(0.5);
          s.sarsinti = Math.max(s.sarsinti, 0.18);
          hUcus = -1;
          yap(havanci, 'is', 0.5, 0.6);
          if (gulle) gulle.kok.visible = false;
        } else if (gulle) {
          gulle.kok.visible = true;
          gulle.kok.position.set(10.3 + (h[0] - 10.3) * f, 1.6 + (h[1] - 1.6) * f + 4 * 15 * f * (1 - f), 14.9 + (h[2] - 14.9) * f);
        }
      }
      // İlk humbaranın düştüğü kışla yavaş yavaş tutuşur
      const y2 = yum(t, HAVAN0 + UCUS, HAVAN0 + UCUS + 14);
      if (t < HAVAN0 + UCUS + 15) yangin2.forEach((o) => o.guc(y2));
      kapiKare(t);
      if (zaman < kiyCanli) kiyKare(zaman);
      son = t;
    },
    birak() {
      temiz.forEach((f) => f());
    },
  };
};
export default kur;
