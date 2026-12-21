import { describe, expect, it } from 'vitest';
import { ERAS, PLACES } from '@/lib/tarih/atlas';
import { WORLD_H, WORLD_W, toXZ } from '@/lib/tarih3d/geo';
import {
  GEZ_DONEMLERI,
  GEZ_SINIR,
  GEZ_YERLERI,
  adimPoz,
  donemYerleri,
  gezAra,
  gezYeri,
  haritaKonum,
  haritadanXZ,
  tusEylemi,
  type GezEylem,
} from '@/lib/tarih3d/gez';
import { pozKonum, type Poz } from '@/lib/tarih3d/kamera';
import { YAPILAR, halAt } from '@/lib/tarih3d/haller';
import { parcaSuMu } from '@/lib/tarih3d/katmanlar';
import { ZAMAN_ILK, ZAMAN_SON } from '@/lib/tarih3d/zaman';

const icinde = (x: number, z: number) => Math.abs(x) <= WORLD_W / 2 && Math.abs(z) <= WORLD_H / 2;

describe('gez dönemleri ve yerleri', () => {
  it('her dönemin yılı kendi aralığında ve maketin kapsadığı yıllarda; kamera kutunun içinde', () => {
    for (const e of ERAS) {
      const d = GEZ_DONEMLERI[e.id];
      expect(d.era).toBe(e.id);
      expect(d.yil).toBeGreaterThanOrEqual(d.aralik[0]);
      expect(d.yil).toBeLessThanOrEqual(d.aralik[1]);
      expect(d.aralik[0]).toBeGreaterThanOrEqual(ZAMAN_ILK);
      expect(d.aralik[1]).toBeLessThanOrEqual(ZAMAN_SON);
      const [x, z] = toXZ(d.kamera.lat, d.kamera.lon);
      expect(icinde(x, z)).toBe(true);
    }
  });

  it('dönem aralıkları ardışık, boşluksuz', () => {
    const ds = ERAS.map((e) => GEZ_DONEMLERI[e.id]);
    for (let i = 1; i < ds.length; i++) expect(ds[i].aralik[0]).toBe(ds[i - 1].aralik[1] + 1);
  });

  it('otuz yerin hepsi maketin içinde; her yerin yılı kendi döneminin aralığında', () => {
    expect(GEZ_YERLERI).toHaveLength(PLACES.length);
    expect(GEZ_YERLERI.length).toBe(30);
    for (const p of GEZ_YERLERI) {
      expect(icinde(p.x, p.z), p.id).toBe(true);
      const [a, b] = GEZ_DONEMLERI[p.era].aralik;
      expect(p.yil, p.id).toBeGreaterThanOrEqual(a);
      expect(p.yil, p.id).toBeLessThanOrEqual(b);
    }
    expect(donemYerleri('byzantion').map((p) => p.id)).toEqual(['akropol', 'kalkhedon', 'khrysopolis', 'severus']);
    expect(gezYeri('topkapi')?.era).toBe('kostantiniyye');
    expect(gezYeri(null)).toBeUndefined();
  });

  it('yerin yılında anlattığı yapı ayakta (anakronizm yok)', () => {
    // Galata Kulesi 1348'den; Ceneviz Galata'sı 1150'de yoktu
    expect(gezYeri('galata-ceneviz')!.yil).toBeGreaterThanOrEqual(1348);
    // Theodosius limanı Konstantinopolis'te henüz su
    expect(parcaSuMu({ karaYili: 1300 }, gezYeri('liman')!.yil)).toBe(true);
    // Kostantiniyye yılında Galata Köprüsü, Tünel ve Dolmabahçe var
    for (const id of ['galata-koprusu', 'tunel', 'dolmabahce']) {
      const p = gezYeri(id)!;
      expect(p.yil).toBeGreaterThanOrEqual(Number(p.sub));
    }
    // dönem yılında maketteki simge yapı ilk hâlinden sonra
    const ayasofya = YAPILAR.find((y) => y.id === 'ayasofya')!;
    expect(halAt(ayasofya, gezYeri('ayasofya-kilise')!.yil)).not.toBeNull();
  });
});

describe('yer araması', () => {
  it('Türkçe katlamayla bulur, ad başı önce', () => {
    expect(gezAra('ayasofya').map((p) => p.id)).toEqual(['ayasofya-kilise', 'ayasofya-cami', 'ayasofya-bugun']);
    expect(gezAra('SULEYMANIYE')[0].id).toBe('suleymaniye');
    expect(gezAra('çemberlitaş')[0].id).toBe('cemberlitas');
    expect(gezAra('uskudar')[0].id).toBe('khrysopolis');
    expect(gezAra('kopru').map((p) => p.id)).toEqual(expect.arrayContaining(['galata-koprusu', 'bogazici']));
  });

  it('her sözcük geçmeli; boş sorgu boş; sınır', () => {
    expect(gezAra('ayasofya cami').map((p) => p.id)).toEqual(['ayasofya-cami', 'ayasofya-bugun']);
    expect(gezAra('   ')).toEqual([]);
    expect(gezAra('a', 5)).toHaveLength(5);
    expect(gezAra('zzzz')).toEqual([]);
  });
});

describe('gezinme adımları', () => {
  const p0: Poz = { x: 0, y: 0, z: 0, bearing: 180, elevation: 36, dist: 2000 };

  it('ileri bakış yönünde: kamera güneydeyken (bearing 180) kuzeye, yani −z', () => {
    const p = adimPoz(p0, 'ileri');
    expect(p.z).toBeLessThan(0);
    expect(Math.abs(p.x)).toBeLessThan(1e-6);
    // bakış yönü: kameradan hedefe
    const { eye, target } = pozKonum(p0);
    expect(Math.sign(target[2] - eye[2])).toBe(Math.sign(p.z));
  });

  it('sağ, bakışa göre sağ: kuzeye bakarken doğu (+x)', () => {
    expect(adimPoz(p0, 'sag').x).toBeGreaterThan(0);
    expect(adimPoz(p0, 'sol').x).toBeLessThan(0);
    // batıya bakarken (bearing 90: kamera doğuda) sağ kuzeydir
    const bati = { ...p0, bearing: 90 };
    expect(adimPoz(bati, 'ileri').x).toBeLessThan(0);
    expect(adimPoz(bati, 'sag').z).toBeLessThan(0);
  });

  it('adımlar birbirini geri alır', () => {
    const ciftler: [GezEylem, GezEylem][] = [
      ['ileri', 'geri'],
      ['sol', 'sag'],
      ['yaklas', 'uzaklas'],
      ['solaDon', 'sagaDon'],
      ['egYukari', 'egAsagi'],
    ];
    for (const [a, b] of ciftler) {
      const p = adimPoz(adimPoz(p0, a), b);
      expect(p.x).toBeCloseTo(p0.x, 6);
      expect(p.z).toBeCloseTo(p0.z, 6);
      expect(p.dist).toBeCloseTo(p0.dist, 6);
      expect(p.bearing).toBeCloseTo(p0.bearing, 6);
      expect(p.elevation).toBeCloseTo(p0.elevation, 6);
    }
  });

  it('sınırlar: kutudan çıkmaz, çok yaklaşmaz ya da uzaklaşmaz, eğim aralıkta, yön 0–360', () => {
    let p = { ...p0 };
    for (let i = 0; i < 80; i++) p = adimPoz(p, 'ileri');
    expect(icinde(p.x, p.z)).toBe(true);
    for (let i = 0; i < 40; i++) p = adimPoz(p, 'yaklas');
    expect(p.dist).toBe(GEZ_SINIR.minDist);
    for (let i = 0; i < 40; i++) p = adimPoz(p, 'uzaklas');
    expect(p.dist).toBe(GEZ_SINIR.maxDist);
    for (let i = 0; i < 20; i++) p = adimPoz(p, 'egAsagi');
    expect(p.elevation).toBe(GEZ_SINIR.minElev);
    for (let i = 0; i < 20; i++) p = adimPoz(p, 'egYukari');
    expect(p.elevation).toBe(GEZ_SINIR.maxElev);
    for (let i = 0; i < 25; i++) p = adimPoz(p, 'solaDon');
    expect(p.bearing).toBeGreaterThanOrEqual(0);
    expect(p.bearing).toBeLessThan(360);
  });

  it('klavye eşlemesi', () => {
    expect(tusEylemi('ArrowUp')).toBe('ileri');
    expect(tusEylemi('s')).toBe('geri');
    expect(tusEylemi('+')).toBe('yaklas');
    expect(tusEylemi('-')).toBe('uzaklas');
    expect(tusEylemi('Q')).toBe('solaDon');
    expect(tusEylemi('PageDown')).toBe('egAsagi');
    expect(tusEylemi('Tab')).toBeNull();
    expect(tusEylemi('Enter')).toBeNull();
  });

  it('küçük harita dönüşümü gidip geliyor', () => {
    const [u, v] = haritaKonum(1234, -567);
    const [x, z] = haritadanXZ(u, v);
    expect(x).toBeCloseTo(1234, 6);
    expect(z).toBeCloseTo(-567, 6);
    expect(haritaKonum(-WORLD_W / 2, -WORLD_H / 2)).toEqual([0, 0]);
    expect(haritadanXZ(2, -1)).toEqual([WORLD_W / 2, -WORLD_H / 2]);
  });
});
