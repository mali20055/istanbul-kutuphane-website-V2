// Canlı sahneler (K-83): belgeseldeki her sahne anının paketi, posterleri ve künyesi tam mı?
import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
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
});
