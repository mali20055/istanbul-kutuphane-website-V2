// Yayınlanan paketin denetimi: hareket.bin'i motorun okuyucusuyla (klip.ts) açar, beş beden sınıfında ileri kinematik kurar,
// bacakUydur'u çalıştırır ve ÖLÇER. Hız süzgeci yoktur: yere 1,5 / 2,5 cm'den yakın her karede ayağın dünyadaki hızı sayılır.
//   node --experimental-strip-types denetle.ts [desen] [--hepsi] [--json yol]
// (three'yi bulabilmesi için node_modules'u olan bir klasörden çalıştırılır; bkz. yollar: KLIP_TS, YAYIN ortam değişkenleri)
import { readFileSync, writeFileSync } from 'node:fs';
import * as T from 'three';
const { KlipKitabi, bacakUydur } = (await import(process.env.KLIP_TS ?? '../../../../components/tarih/sahne/klip.ts')) as typeof import('../../../../components/tarih/sahne/klip');
const KOK = process.env.YAYIN ?? '/home/user/is/insan/public/tarih/sahne/insan/';
const jb = readFileSync(`${KOK}hareket.bin`);
const json = JSON.parse(readFileSync(`${KOK}hareket.json`, 'utf8'));
const kit = new KlipKitabi(json, jb.buffer.slice(jb.byteOffset, jb.byteOffset + jb.byteLength) as ArrayBuffer);
const desen = new RegExp(process.argv.slice(2).find((a) => !a.startsWith('--') && !a.endsWith('.json')) ?? '.');
const siniflar = ['erkek', 'kadin', 'yasli', 'iri', 'cocuk'].map((s) => {
  const b = JSON.parse(readFileSync(`${KOK}beden/${s}.json`, 'utf8'));
  const J = kit.ana.map((a) => new T.Vector3(...(b.J[b.kemik.indexOf(a)] as [number, number, number])));
  return { s, J, ust: kit.ana.map((a) => (a === 'pelvis' ? -1 : kit.ana.indexOf(b.kemik[b.ust[b.kemik.indexOf(a)]]))) };
});
const q = Array.from({ length: 22 }, () => new T.Quaternion());
const p = Array.from({ length: 22 }, () => new T.Vector3());
const kok = new T.Vector3();
const say = (d: number[], y: number) => (d.length ? [...d].sort((a, b) => a - b)[Math.min(d.length - 1, Math.floor((d.length * y) / 100))]! : 0);
const ort = (d: number[]) => (d.length ? d.reduce((a, b) => a + b, 0) / d.length : 0);
const SON: Record<string, unknown> = {};
for (const k of kit.klip.values()) {
  if (!desen.test(k.ad)) continue;
  const satir: Record<string, unknown> = {};
  for (const { s, J, ust } of siniflar) {
    const oran = J[0]!.y / kit.ref[0]!.y;
    const N = Math.round(k.sn * 60);
    const yer: { h: T.Vector3; u: T.Vector3 }[][] = [[], []];
    const diz: number[][] = [[], []];
    let don = 0;
    let onceki: T.Quaternion[] | null = null;
    for (let i = 0; i < N; i++) {
      kit.okuSn(k, i / 60, q, kok);
      for (let b = 0; b < 22; b++)
        if (ust[b]! < 0) p[b]!.copy(J[b]!).addScaledVector(kok, oran);
        else p[b]!.copy(J[b]!).sub(J[ust[b]!]!).applyQuaternion(q[ust[b]!]!).add(p[ust[b]!]!);
      if (s !== 'erkek') bacakUydur(q, p, J, kit.ref, oran);
      if (onceki) for (let b = 0; b < 22; b++) don = Math.max(don, (q[b]!.angleTo(onceki[b]!) * 180) / Math.PI);
      onceki = q.map((x) => x.clone());
      [14, 18].forEach((t, y) => {
        yer[y]!.push({ h: new T.Vector3(0, -J[t + 2]!.y, -0.045).applyQuaternion(q[t + 2]!).add(p[t + 2]!), u: new T.Vector3(0, -J[t + 3]!.y, 0).applyQuaternion(q[t + 3]!).add(p[t + 3]!) });
        const a = p[t + 1]!.clone().sub(p[t]!).normalize();
        diz[y]!.push((Math.acos(T.MathUtils.clamp(a.dot(p[t + 2]!.clone().sub(p[t + 1]!).normalize()), -1, 1)) * 180) / Math.PI);
      });
    }
    const v = k.v[2] * oran;
    const kay = [0.015, 0.025].map((e) => {
      const h: number[] = [];
      for (const Y of yer)
        for (let i = 0; i < N - (k.dongu ? 0 : 1); i++) {
          const [a, b] = [Y[i]!, Y[(i + 1) % N]!];
          // Yere değen nokta: topuk ile parmak kökünün alçağı
          const n = Math.min(a.h.y, b.h.y) < Math.min(a.u.y, b.u.y) ? 'h' : 'u';
          if (Math.max(a[n].y, b[n].y) < e) h.push(Math.hypot((b[n].x - a[n].x) * 60, (b[n].z - a[n].z) * 60 + v) * 100);
        }
      return +ort(h).toFixed(2);
    });
    const alcak = Math.min(...yer.flat().map((x) => Math.min(x.h.y, x.u.y))) * 100;
    satir[s] = { kayma15: kay[0], kayma25: kay[1], enAlcak: +alcak.toFixed(1), diz5: diz.map((d) => Math.round(say(d, 5))), diz50: diz.map((d) => Math.round(say(d, 50))), donus60: Math.round(don) };
  }
  SON[k.ad] = satir;
}
const yol = process.argv.find((a) => a.endsWith('.json'));
if (yol) writeFileSync(yol, JSON.stringify(SON));
for (const [ad, r] of Object.entries(SON)) console.log(ad.padEnd(20), Object.entries(r as object).map(([s, o]) => `${s} ${o.kayma15}/${o.kayma25} y${o.enAlcak} d${o.diz5}`).join(' | '));
