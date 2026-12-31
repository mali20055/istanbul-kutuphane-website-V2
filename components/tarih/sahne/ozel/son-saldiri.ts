// Son saldırı: büyük top 26 saniyede bir ateşlenir; gülle askerlerin üstünden geçip gediğin kenarındaki sura çarpar,
// örgü ve kalas parçaları saçılır. Toz dağılmadan yeniçeriler hızlanıp yarığa yüklenir. İkinci top arada, daha uzağa atar.
import * as T from 'three';
import type { GrupDenetim } from '../kalabalik';
import type { Yap } from '../tipler';
import type { OzelKur } from './index';
import { bagla, SIS } from '../isik';

type V = [number, number, number];
const N = 460;
const PARCA = 130;
const DONGU = 26;
const UCUS = 0.62;
/** Olay saatleri (döngü içinde, sn): büyük top, ikinci top, siperden atılan ateş */
const BUYUK = 2.2;
const IKINCI = 15.5;
const TOPLAR: { agiz: V; yon: V; hedef: V[]; guc: number }[] = [
  { agiz: [-77.6, -0.75, 21.15], yon: [0.945, 0.05, -0.326], hedef: [[-21.1, 3.9, 5.7], [-21.2, 3.4, 6.7], [-21.1, 4.2, 5.0]], guc: 1 }, // prettier-ignore
  { agiz: [-77.3, -0.9, -18.85], yon: [0.97, 0.05, 0.242], hedef: [[-22.8, 2.6, -15.6], [-23.0, 4.8, -24.0]], guc: 0.72 }, // prettier-ignore
];
const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const kur: OzelKur = (s) => {
  const temiz: (() => void)[] = [];
  const G = (ad: string) => s.kisi?.gruplar.get(ad);
  const gulle = s.hareketli.get('gulle')?.[0];
  const dalga = ['yeniceri0', 'yeniceri1', 'yeniceri2', 'yeniceri3', 'sancakli'].map(G);
  const kanat = ['azap', 'anadolu'].map(G);
  const topcu = G('topcu');
  const topcu2 = G('topcu2');
  const etek = G('etek');
  const siperdeki = G('siperdeki');
  const ustte: [GrupDenetim | undefined, Yap][] = [[G('arbaletli'), 'nisan'], [G('tasatan'), 'vur'], [G('mizrakli'), 'dovus']]; // prettier-ignore
  const tirmanan = [G('tirmanan'), G('tirmananUzun')];
  const tirS = tirmanan.map((g) => g?.kisiler.map((k) => [k.x, k.y] as const) ?? []);
  const yap = (g: GrupDenetim | undefined, y: Yap, gecis = 0.4, dagit = 0.5, kim?: (i: number) => boolean) => g?.yap(y, { gecis, dagit, kim });

  // Güneş doğmadı: kalabalığın gölge çizimi boşa gider, ayak gölgesi yeter
  s.kisi?.kok.traverse((o) => (o.castShadow = false));

  // Alev levhasının alt kenarındaki ince parlak çizgi: pow() eksi değer almasın (vaka-i-hayriye.ts ile aynı)
  for (const o of s.hava?.ogeler ?? []) {
    const m = (o.kok as T.Mesh).material as T.ShaderMaterial | undefined;
    if (m?.uniforms?.isi && m.uniforms.kat) {
      m.fragmentShader = m.fragmentShader.replace('float y=q.y*.5+.5;', 'float y=clamp(q.y*.5+.5,.004,1.);');
      m.needsUpdate = true;
    }
  }

  let to = 11;
  const r = () => {
    to = (to * 16807) % 2147483647;
    return to / 2147483647;
  };

  // ---- barut dumanı ve taş tozu: yeri gölgelendiricide zamandan çıkar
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
  const aRk = ek('rk', 4); // 0 barut … 1 taş tozu, kor, tohum, yoğunluk
  const mat = new T.ShaderMaterial({
    uniforms: { ...s.u, isk: { value: new T.Color('#ff9a5c').multiplyScalar(0.34) }, ort: { value: new T.Color('#6f6a74') } },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `attribute vec3 yer,hiz;attribute vec4 par,rk;uniform float uZaman;varying vec2 q;varying float yas;varying vec3 vY;varying vec4 vR;
void main(){float t=uZaman-par.x;yas=t/par.y;vR=rk;q=position.xy;if(t<0.||yas>=1.){gl_Position=vec4(0.,0.,-9.,1.);return;}
 float f=(1.-exp(-3.2*t))/3.2;vec3 p=yer+hiz*f+vec3(-.1,.34,-.46)*t*(.6+.6*rk.z);float b=par.z+(par.w-par.z)*(1.-exp(-1.5*t));
 float a=rk.z*6.28+t*(rk.z-.5)*.7;vY=p;vec4 v=viewMatrix*vec4(p,1.);v.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*b;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 q;varying float yas;varying vec3 vY;varying vec4 vR;uniform vec3 isk,ort;${SIS}
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
void main(){float r=length(q);if(r>1.)discard;vec2 k=q*1.7+vR.z*37.;float n=gr(k*1.3+yas*.8)*.5+gr(k*2.9-yas)*.3+gr(k*6.1)*.2;float a=smoothstep(.1,.85,(1.-r)*1.2-.45+n*.95-.22);
 a*=smoothstep(0.,.03,yas)*pow(1.-yas,1.25)*vR.w*smoothstep(1.2,4.5,distance(vY,cameraPosition));if(a<.004)discard;vec3 c=mix(vec3(.72,.70,.68),vec3(.62,.52,.41),vR.x);c*=ort*(.55+.6*n)+isk*(.5+.7*n);
 c+=vec3(9.,3.6,.9)*vR.y*exp(-yas*24.)*(1.-r);gl_FragColor=vec4(sisle(c,vY),a);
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
  /** n parçacık: `y` çevresinde, `h` hızıyla, `dag` dağılımıyla. */
  const pat = (t: number, n: number, y: V, sac: number, h: V, dag: number, omur: number, b0: number, b1: number, renk: number, kor: number, yog: number) => {
    for (let k = 0; k < n; k++) {
      const i = uc;
      uc = (uc + 1) % N;
      aYer.setXYZ(i, y[0] + (r() - 0.5) * sac, y[1] + (r() - 0.5) * sac, y[2] + (r() - 0.5) * sac);
      const u = 0.25 + 0.75 * r();
      aHiz.setXYZ(i, h[0] * u + (r() - 0.5) * dag, h[1] * u + (r() - 0.3) * dag, h[2] * u + (r() - 0.5) * dag);
      aPar.setXYZW(i, t + r() * 0.07, omur * (0.65 + 0.5 * r()), b0 * (0.7 + 0.6 * r()), b1 * (0.65 + 0.7 * r()));
      aRk.setXYZW(i, renk, kor, r(), yog * (0.75 + 0.4 * r()));
    }
    aYer.needsUpdate = aHiz.needsUpdate = aPar.needsUpdate = aRk.needsUpdate = true;
  };

  // ---- namlu alevi: kısa ömürlü, toplamalı ışık levhaları
  const ag = new T.PlaneGeometry(1, 1);
  const am = new T.ShaderMaterial({
    uniforms: { guc: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `varying vec2 q;void main(){q=position.xy*2.;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 q;uniform float guc;void main(){float r=length(q),a=atan(q.y,q.x);float d=exp(-r*r*(9.+3.*sin(a*7.)+2.*sin(a*11.+1.)))*2.2+exp(-r*r*3.4)*.35;gl_FragColor=vec4(vec3(1.,.62,.28)*d*guc*(1.-smoothstep(.8,1.,r)),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  const alev = new T.Mesh(ag, am);
  alev.frustumCulled = false;
  alev.renderOrder = 12;
  alev.visible = false;
  s.kok.add(alev);
  temiz.push(
    () => ag.dispose(),
    () => am.dispose(),
  );

  // ---- örgü taşı ve kalas parçaları: atış denklemiyle uçar, yerde kalır
  const kg = new T.BoxGeometry(1, 1, 1);
  const km = bagla(new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), s.u);
  const kir = new T.InstancedMesh(kg, km, PARCA);
  kir.instanceMatrix.setUsage(T.DynamicDrawUsage);
  kir.frustumCulled = false;
  kir.receiveShadow = true;
  s.kok.add(kir);
  temiz.push(
    () => kg.dispose(),
    () => km.dispose(),
    () => kir.dispose(),
  );
  const K = new Float32Array(PARCA * 12); // yer 3, hız 3, doğuş, boy 3, dönme, zemin
  const renk = new T.Color();
  const M = new T.Matrix4();
  const P = new T.Vector3();
  const Q = new T.Quaternion();
  const O = new T.Vector3();
  const EKS = new T.Vector3(0.5, 0.3, 0.81).normalize();
  let kUc = 0;
  let canli = -1;
  const sac = (t: number, n: number, y: V, h: V, dag: number, tas: boolean) => {
    for (let k = 0; k < n; k++) {
      const i = kUc;
      kUc = (kUc + 1) % PARCA;
      const o = i * 12;
      const b = tas ? 0.1 + 0.3 * r() * r() : 0.07 + 0.05 * r();
      K.set([y[0] + (r() - 0.5) * 0.9, y[1] + (r() - 0.5) * 0.9, y[2] + (r() - 0.5) * 0.9, h[0] * (0.35 + r()) + (r() - 0.5) * dag, h[1] * (0.35 + r()) + (r() - 0.2) * dag * 0.6, h[2] * (0.35 + r()) + (r() - 0.5) * dag, t, b, tas ? b * (0.6 + 0.5 * r()) : 0.4 + 0.9 * r(), tas ? b * (0.7 + 0.5 * r()) : 0.03 + 0.03 * r(), 3 + 9 * r(), 0], o);
      // Düşeceği yerin kotunu bir kez hesapla
      const v = K[o + 4]!;
      const sn = (v + Math.sqrt(v * v + 19.6 * 5)) / 9.8;
      K[o + 11] = Math.min(y[1], s.zeminY(K[o]! + K[o + 3]! * sn, K[o + 2]! + K[o + 5]! * sn));
      kir.setColorAt(i, renk.set(tas ? (r() < 0.25 ? '#9c5a41' : '#a89a80') : '#5d452c').multiplyScalar(0.7 + 0.5 * r()));
    }
    if (kir.instanceColor) kir.instanceColor.needsUpdate = true;
    canli = t + 4;
  };
  const kirKare = (t: number) => {
    for (let i = 0; i < PARCA; i++) {
      const o = i * 12;
      const u = t - K[o + 6]!;
      if (K[o + 7]! <= 0 || u < 0) {
        kir.setMatrixAt(i, M.makeScale(0, 0, 0));
        continue;
      }
      const v = K[o + 4]!;
      const yb = K[o + 11]! + K[o + 9]! * 0.4;
      const dus = (v + Math.sqrt(v * v + 19.6 * Math.max(0.05, K[o + 1]! - yb))) / 9.8;
      const f = Math.min(u, dus);
      P.set(K[o]! + K[o + 3]! * f, u < dus ? K[o + 1]! + v * f - 4.9 * f * f : yb, K[o + 2]! + K[o + 5]! * f);
      Q.setFromAxisAngle(EKS, K[o + 10]! * f);
      kir.setMatrixAt(i, M.compose(P, Q, O.set(K[o + 7]!, K[o + 8]!, K[o + 9]!)));
    }
    kir.instanceMatrix.needsUpdate = true;
  };

  let t0 = 0;
  let son = -1;
  let no = 0;
  let atis = -1; // uçuştaki gülle: hangi top
  let atisT = -99;
  let hedef: V = [0, 0, 0];
  const basla = () => {
    t0 = s.t;
    son = -0.001;
    no = 0;
    atis = -1;
    atisT = -99;
    K.fill(0);
    kirKare(s.t);
    for (let i = 0; i < N; i++) aPar.setX(i, 1e9);
    aPar.needsUpdate = true;
    alev.visible = false;
    if (gulle) gulle.kok.visible = false;
    dalga.forEach((d) => d && (d.oran = 1));
  };
  const atesle = (i: number, t: number) => {
    const o = TOPLAR[i]!;
    atis = i;
    atisT = t;
    hedef = o.hedef[no % o.hedef.length]!;
    no++;
    const [x, y, z] = o.agiz;
    const [a, , c] = o.yon;
    pat(t, Math.round(58 * o.guc), [x + a * 0.6, y, z + c * 0.6], 0.8, [a * 26 * o.guc, 1.6, c * 26 * o.guc], 5.5, 9.5, 0.5, 4.2 * o.guc, 0, 0.35, 0.85);
    pat(t + 0.05, 16, [x - a * 2, y - 0.6, z - c * 2], 2.4, [0, 0.6, 0], 7, 6, 0.5, 2.6, 0.8, 0, 0.5);
    alev.position.set(x + a * 1.6, y + 0.2, z + c * 1.6);
    alev.scale.setScalar(9 * o.guc);
    s.sarsinti = Math.max(s.sarsinti, 0.55 * o.guc);
    s.ses?.patla(1.2 * o.guc);
    if (gulle) gulle.kok.visible = true;
  };
  const carp = (i: number, t: number) => {
    const g2 = TOPLAR[i]!.guc;
    const [x, y, z] = hedef;
    pat(t, Math.round(62 * g2), [x - 1.2, y, z], 1.7, [-8, 4.6, -1], 7, 7.5, 0.45, 3.1 * g2, 1, 0, 0.95);
    pat(t + 0.1, 24, [x - 2.4, y - 1.2, z], 2.4, [-4, 0.8, 0], 6, 8, 0.5, 2.6, 1, 0, 0.6);
    sac(t, Math.round(34 * g2), [x - 0.5, y, z], [-6, 5.2, 0], 7, true);
    sac(t, i ? 8 : 24, [x - 0.3, y + 0.3, z - 0.4], [-4.5, 5.4, -0.8], 6.5, false);
    // Siperin üstünde yakındakiler eğilir
    for (const [d] of ustte) yap(d, 'egil', 0.18, 0.2, (k) => Math.abs(d!.kisiler[k]!.z - z) < 7);
    s.sarsinti = Math.max(s.sarsinti, 0.8 * g2);
    s.ses?.patla(0.8 * g2);
  };
  const gecti = (t: number, a: number) => son < a && t >= a;

  return {
    kur: basla,
    an: basla,
    kare(_dt, zaman) {
      const t = (zaman - t0) % DONGU;
      if (t < son) son = -0.001;
      if (gecti(t, 0.9)) {
        yap(topcu, 'egil', 0.4, 0.5);
        dalga.forEach((d) => d && (d.oran = 0.72));
      }
      if (gecti(t, BUYUK)) atesle(0, zaman);
      if (gecti(t, BUYUK + UCUS)) {
        carp(0, zaman);
        yap(etek, 'egil', 0.2, 0.3);
        yap(siperdeki, 'alkis', 0.5, 1.2, (i) => i % 3 !== 0);
      }
      if (gecti(t, BUYUK + 2)) {
        yap(topcu, 'is', 0.6, 1);
        dalga.forEach((d) => d && (d.oran = 1.3));
        yap(etek, 'alkis', 0.5, 1);
      }
      if (gecti(t, BUYUK + 4.5) || gecti(t, IKINCI + 4.5)) for (const [d, y] of ustte) yap(d, y, 0.5, 1.5);
      if (gecti(t, BUYUK + 9)) {
        yap(siperdeki, 'nisan', 0.6, 2);
        dalga.forEach((d) => d && (d.oran = 1));
      }
      if (gecti(t, IKINCI - 1)) yap(topcu2, 'egil', 0.4, 0.4);
      if (gecti(t, IKINCI)) atesle(1, zaman);
      if (gecti(t, IKINCI + UCUS)) carp(1, zaman);
      if (gecti(t, IKINCI + 3)) yap(topcu2, 'is', 0.6, 0.8);
      kanat.forEach((d, i) => d && (d.oran = 0.85 + 0.3 * yum(Math.sin(zaman * 0.35 + i * 2), -0.4, 0.6)));

      // gülle
      if (atis >= 0) {
        const o = TOPLAR[atis]!;
        const f = (zaman - atisT) / UCUS;
        if (f >= 1) {
          atis = -1;
          if (gulle) gulle.kok.visible = false;
        } else if (gulle)
          gulle.kok.position.set(o.agiz[0] + (hedef[0] - o.agiz[0]) * f, o.agiz[1] + (hedef[1] - o.agiz[1]) * f + 4 * 3.6 * f * (1 - f), o.agiz[2] + (hedef[2] - o.agiz[2]) * f);
      }
      const u = zaman - atisT;
      alev.visible = u >= 0 && u < 0.22;
      am.uniforms.guc!.value = 2.6 * Math.max(0, 1 - u / 0.2);

      // Merdivendekiler basamak basamak çıkar, siperin başında bir an tutunup geri düşer
      tirmanan.forEach((d, j) =>
        d?.kisiler.forEach((k, i) => {
          const [x, y] = tirS[j]![i]!;
          const w = ((zaman * 0.16 + i * 0.37 + j * 0.2) % 1) * 1;
          const c = (yum(w, 0, 0.72) - yum(w, 0.86, 0.99)) * (j ? 1.1 : 0.85);
          k.x = x + c * (j ? 0.45 : 0.76);
          k.y = y + c + 0.04 * Math.abs(Math.sin(zaman * 4 + i)) * (w < 0.72 ? 1 : 0);
        }),
      );
      if (zaman < canli) kirKare(zaman);
      son = t;
    },
    birak: () => temiz.forEach((f) => f()),
  };
};
export default kur;
