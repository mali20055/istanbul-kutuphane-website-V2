// Canlı sahneler (K-83): belgeseldeki her sahne anının paketi, posterleri ve künyesi tam mı?
import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { SahneVeri } from '@/components/tarih/sahne/tipler';
import { YuruIzgara } from '@/components/tarih/sahne/yuru';
import { CHAPTERS, OPENING } from '@/lib/tarih/film';
import { SAHNELER, SAHNE_ATIF } from '@/lib/tarih/sahneler';

const anlar = [...OPENING, ...CHAPTERS.flatMap((c) => c.beats)].flatMap((b) => (b.stage.k === 'sahne' ? [{ beat: b.id, ...b.stage }] : []));
const K = 'public/tarih/sahne';

describe('canlı sahneler', () => {
  it('her an dizindeki bir sahneye ve çekime bağlı', () => {
    expect(anlar.length).toBeGreaterThan(0);
    for (const a of anlar) expect(SAHNELER[a.id]?.anlar, `${a.beat} → ${a.id}`).toContain(a.an);
  });

  it('her çekimin geniş ve dar posteri var', () => {
    for (const a of anlar) for (const ek of ['', '-dar']) expect(existsSync(`${K}/${a.id}/kare-${a.an}${ek}.webp`), `${a.id}/${a.an}${ek}`).toBe(true);
  });

  it('dizindeki her sahnenin paketi tam, künyesi dolu', () => {
    for (const [id, s] of Object.entries(SAHNELER)) {
      const v = JSON.parse(readFileSync(`${K}/${id}/sahne.json`, 'utf8')) as { id: string; cekim: Record<string, unknown> };
      expect(v.id).toBe(id);
      expect(Object.keys(v.cekim).sort()).toEqual([...s.anlar].sort());
      for (const d of ['isik.webp', 'ortam.webp']) expect(statSync(`${K}/${id}/${d}`).size, `${id}/${d}`).toBeGreaterThan(1000);
      expect(s.kaynaklar.length, `${id} kaynak`).toBeGreaterThan(0);
      expect(s.ozet.length, `${id} özet`).toBeGreaterThan(40);
      expect(`${s.ad}${s.tarih}${s.ozet}${s.temsili.join('')}`, id).not.toMatch(/—|lorem|undefined/i);
    }
  });

  it('atıfların lisansı ve adresi yazılı', () => {
    for (const a of SAHNE_ATIF) {
      expect(a.kaynak, a.eser).toMatch(/^https?:\/\//);
      expect(a.lisans.length, a.eser).toBeGreaterThan(1);
    }
  });

  it('aynı sahneyi paylaşan anlar “İçeri gir”de ayrı yerden başlar, her başlangıç yürünür yerdedir (K-88)', () => {
    for (const [id, s] of Object.entries(SAHNELER)) {
      const v = JSON.parse(readFileSync(`public/tarih/sahne/${id}/sahne.json`, 'utf8')) as SahneVeri;
      if (!v.gez) continue;
      const g = v.gez;
      expect(Object.keys(g.baslangiclar ?? {}).every((a) => s.anlar.includes(a)), id).toBe(true);
      const yer = s.anlar.map((a) => g.baslangiclar?.[a] ?? g.baslangic);
      yer.forEach(([x, z], i) => yer.slice(i + 1).forEach((q) => expect(Math.hypot(x! - q[0]!, z! - q[1]!), `${id}: ${s.anlar.join(', ')}`).toBeGreaterThan(5)));
      const o = v.yuru!;
      const b = readFileSync(`public/tarih/sahne/${id}/yuru.bin`);
      const izgara = new YuruIzgara(o, new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
      s.anlar.forEach((a, i) => {
        const [x, z] = yer[i] as [number, number];
        const t = g.alanlar?.[a];
        if (!t) return expect(izgara.y(x, z), `${id} ${a}`).not.toBeNull();
        expect(x > t.alan[0] && x < t.alan[2] && z > t.alan[1] && z < t.alan[3], `${id} ${a}`).toBe(true);
        expect(t.kapali?.some(([p, q, r]) => Math.hypot(x - p, z - q) < r) ?? false, `${id} ${a}`).toBe(false);
      });
    }
  });
});
