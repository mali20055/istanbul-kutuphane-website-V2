import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { Heightfield } from '@/lib/tarih3d/geo';
import { INST_STRIDE, uret } from '@/lib/tarih3d/uret';
import { zamanUret } from '@/lib/tarih3d/zamanUret';
import { EVRELER } from '@/lib/tarih3d/yerlesim';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SEHIRLER, geziAdresi } from '@/lib/tarih3d/sehirler';
import { gecerliIz, yerlesim } from '@/lib/tarih3d/yerlesim';
import { CHAPTERS } from '@/lib/tarih/film';

describe('Serbest gezinme ve belgesel', () => {
  it('her dönem kendi bölümüne bağlanır, dört arazinin kimlikleri karışmaz', () => {
    for (const s of SEHIRLER) {
      expect(CHAPTERS.some(c => c.id === s.bolum)).toBe(true);
      if (s.id !== 5) expect(geziAdresi(s.id)).toMatch(new RegExp('donem=' + s.id + '#' + s.id + '$'));
    }
  });
  it('V13 motoru ve içerik adresli başlangıç dosyaları kamu paketinde mevcut', () => {
    const adres = '/sehir/v13/peninsula/index.html';
    const html = readFileSync('public' + adres, 'utf8');
    expect(html).toContain('<base href="/sehir/v12/peninsula/">');
    for (const i of [1,2,3,4]) expect(html).toContain('href="' + adres + '?donem=' + i + '#' + i + '"');
    const engine = html.match(/<script src="(\/sehir\/v13\/peninsula\/[a-f0-9]{24}\.js)"/)?.[1];
    expect(engine).toBeTruthy();
    const code = readFileSync('public' + engine, 'utf8');
    const packets = new Set(code.match(/\/sehir\/v13\/peninsula\/[a-f0-9]{24}\.(?:bin|webp)/g));
    expect(packets.size).toBeGreaterThan(12);
    const paths = [engine!, ...packets];
    expect(readdirSync('public/sehir/v13/peninsula').sort()).toEqual(
      ['index.html', ...paths.map(pathname => pathname.split('/').at(-1))].sort(),
    );
    for (const pathname of paths) {
      const digest = createHash('sha256').update(readFileSync('public' + pathname)).digest('hex');
      expect(pathname).toContain('/' + digest.slice(0, 24) + '.');
    }
  });
  it('V14 tüm dönemleri, modelleri ve paylaşılan dokuları eksiksiz taşıyor', () => {
    const root = '/sehir/v14/peninsula/';
    const html = readFileSync('public' + root + 'index.html', 'utf8');
    for (const i of [1, 2, 3, 4]) {
      expect(geziAdresi(i)).toBe(root + 'index.html?donem=' + i + '#' + i);
      expect(html).toContain('href="' + geziAdresi(i) + '"');
    }
    expect(html).toContain('<base href="/sehir/v12/peninsula/">');
    expect(html).toContain('href="/sehir/v13/peninsula/index.html"');
    // Open tabs may still request the last deployment's worker or packets.
    // Validate each dependency graph separately and reject any other files.
    const previous = 'a87c1246dd569a7ecd901643.js';
    const dir = 'public' + root;
    const names = new Map<string, Set<string>>();
    const manifests = new Map<string, {models: Record<string, unknown>; compact: Record<string, string>; shared: Record<string, string>}>();
    const scripts = new Map<string, string>();
    for (const file of readdirSync(dir)) {
      if (file === 'index.html') continue;
      const data = readFileSync(dir + file);
      const hash = createHash('sha256').update(data).digest('hex').slice(0, 24);
      if (!file.startsWith(hash + '.')) throw Error('Hatalı dosya özeti ' + file);
      if (file.endsWith('.js')) { scripts.set(file, data.toString('utf8')); continue; }
      const packet = gunzipSync(data);
      const payload = 4 + packet.readUInt32LE();
      const index: Record<string, [number, number]> = JSON.parse(packet.toString('utf8', 4, payload));
      names.set(file, new Set(Object.keys(index)));
      for (const [at, size] of Object.values(index))
        if (at < 0 || size <= 0 || payload + at + size > packet.length) throw Error('Bozuk paket ' + file);
      if (!index.v9) continue;
      const [at, size] = index.v9;
      const manifest = JSON.parse(packet.toString('utf8', payload + at, payload + at + size));
      expect(Object.keys(manifest.compact).sort()).toEqual(Object.keys(manifest.models).sort());
      manifests.set(file, manifest);
    }
    function dependencies(start: string) {
      const used = new Set<string>();
      const link = (source: string) => {
        for (const path of source.match(/\/sehir\/v14\/peninsula\/[a-f0-9]{24}\.(?:js|bin)/g) ?? [])
          used.add(path.slice(root.length));
      };
      link(start);
      let eras = 0, models = 0;
      // Set iteration also visits entries added by a script or manifest.
      for (const file of used) {
        const script = scripts.get(file);
        if (script) { link(script); continue; }
        if (!names.has(file)) throw Error('Dosya yok ' + file);
        const manifest = manifests.get(file);
        if (!manifest) continue;
        eras++;
        models += Object.keys(manifest.models).length;
        for (const dict of [manifest.compact, manifest.shared])
          for (const [key, id] of Object.entries(dict)) {
            if (!names.get(id + '.bin')?.has(key)) throw Error('Kayıp kayıt ' + key + ' / ' + id);
            used.add(id + '.bin');
          }
      }
      expect(eras).toBe(4);
      expect(models).toBe(5311);
      return used;
    }
    const active = dependencies(html);
    const legacy = dependencies(root + previous);
    expect(active.has(previous)).toBe(false);
    const union = new Set(['index.html', ...active, ...legacy]);
    expect(readdirSync(dir).sort()).toEqual([...union].sort());
  }, 30000);
  it.each([1,2,3,4])('V12 kamu verisi %i için gerçek konutlar okunuyor', no => {
    const data = Uint8Array.from(readFileSync('public/gezi/kent-' + no + '.bin')).buffer;
    expect(gecerliIz(data)).toBe(true);
    const kent = yerlesim(data, no, () => true, () => 0, Infinity);
    expect(kent?.sayi).toBe((data.byteLength - 4) / 9);
    expect(kent!.sayi).toBeGreaterThan(1000);
    for (const ev of Object.values(kent!.evler)) expect(ev.every(Number.isFinite)).toBe(true);
  });
  it('gerçek araziye V12 konutlarını yerleştirir, aynı tipteki evleri korur', async () => {
    const { data, info } = await sharp('public/tarih3d/1453/arazi.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: w, height: h } = info;
    const heights = Heightfield.decode(data, w, h).data;
    const lines = JSON.parse(readFileSync('public/tarih3d/1453/cizgiler.json', 'utf8'));
    const kiyi = JSON.parse(readFileSync('public/tarih3d/katman/kiyilar.json', 'utf8')).parcalar;
    const izler = Object.fromEntries([1, 2, 3, 4].map(no =>
      [no, Uint8Array.from(readFileSync('public/gezi/kent-' + no + '.bin')).buffer]));
    const girdi = { heights, w, h, lines, density: 0.45 };
    const fetih = uret({ ...girdi, sahne: '1453', iz: izler[3] });
    expect(fetih.stats.v12).toBeGreaterThan(0);
    expect(fetih.evler.reduce((n,g) => n + g.dizi.length / INST_STRIDE, 0)).toBe(fetih.stats.evler);
    const kent = zamanUret({ ...girdi, kiyi, izler });
    for (const evre of Object.keys(EVRELER)) expect(kent.stats['v12_' + evre], evre).toBeGreaterThan(0);
  }, 30000);
  it('eksik ya da bozuk veri belgeselin eski üretimini engellemez', () => {
    for (const b of [undefined, new ArrayBuffer(1), new ArrayBuffer(13)]) {
      expect(yerlesim(b, 1, () => true, () => 0, 2)).toBeNull();
    }
  });
  it('yerleşim kuşbakışında konumu, yönü, zemini ve bölge sınırını korur', () => {
    const b = new ArrayBuffer(22);
    const d = new DataView(b);
    d.setUint32(0, 0x4b4e5431);
    for (const at of [4, 13]) {
      d.setInt16(at, at === 4 ? -120 : 120, true);
      d.setInt16(at+2, 32, true);
      d.setInt16(at+4, 9000, true);
      new Uint8Array(b, at+6, 3).set([30,40,32]);
    }
    expect(gecerliIz(b)).toBe(true);
    const city = yerlesim(b, 4, x => x < 0, () => 17, 5)!;
    expect(city.sayi).toBe(1);
    const [x,y,z,yaw] = city.evler['osmanli-iki']!;
    expect([x,z]).toEqual([-30,8]);
    expect(y).toBeCloseTo(16.8);
    expect(yaw).toBeCloseTo(Math.PI / 2);
  });
});
