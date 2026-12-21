// Belgeselde 3B (Faz 3, K-63): hangi anda hangi sahne, kamera nereden bakar, hangi çizgiler araziye serilir.
// Bugün yalnız XI. bölüm “Elli üç gün” (1453). Diğer bölümler 2B haritada kalır (birim test denetler).
// Kamera yönü 180 = kamera güneyde, kuzey yukarıda (2B haritayla aynı yön); yükseliş derece.
import { MARKS, VIEWS, type LatLon, type LayerId, type MarkId, type ViewId } from '@/lib/tarih/film';
import { WORLD } from '@/lib/tarih/timeline';

export type BelgeselRecete = {
  sahne: string;
  view: ViewId;
  bearing: number;
  elevation: number;
  /** Bu anda araziye serilen çizgiler (`geo.json` katmanları); `draw` olanlar çizilerek gelir. */
  cizgiler?: readonly LayerId[];
  draw?: readonly LayerId[];
  /** Sahnenin kendi ad etiketlerinden gösterilecekler (kart kimliği). */
  etiketler?: readonly string[];
  /** Belgeselin işaretleri (MARKS). */
  marks?: readonly MarkId[];
  isik?: 'gunduz' | 'yangin';
  /** Bu anın hesaplanmış göğü (Faz 10, K-71; `gokKayit.ts` kimliği). Yoksa maket odası. */
  gok?: string;
};

/** 3B'ye geçen bölüm (lib/tarih/film.ts CHAPTERS kimliği). */
export const BELGESEL_BOLUM = 'fetih';

export const BELGESEL_RECETE: Record<string, BelgeselRecete> = {
  // Bölüm başlığı: şehrin bütünü, kuzey yukarıda (2B haritadan geçiş); başlık ortada durduğu için ad etiketi yok
  'bolum-fetih': { sahne: '1453', view: 'halic', bearing: 186, elevation: 52 },
  zincir: {
    sahne: '1453',
    view: 'halic',
    bearing: 212,
    elevation: 34,
    cizgiler: ['zincir'],
    draw: ['zincir'],
    etiketler: ['zincir', 'galatakulesi', 'ayasofya'],
  },
  'gemiler-harita': {
    sahne: '1453',
    view: 'gemiler',
    bearing: 168,
    elevation: 30,
    cizgiler: ['zincir', 'gemiler'],
    draw: ['gemiler'],
    // donanmanın adı Diplokionion işaretiyle üst üste düşer; yolun iki ucu ve sırt yeter
    etiketler: ['galatakulesi'],
    marks: ['dolmabahce', 'taksim', 'kasimpasa'],
  },
  // 22 Mayıs akşamı (Faz 10): kamera batı-kuzeybatıda, alçakta; doğu-güneydoğuda Asya yakasının üzerinden tutulmuş Ay
  // doğuyor (yönü ve gölgesi hesap)
  tutulma: {
    sahne: '1453',
    view: 'yarimada',
    bearing: 300,
    elevation: 8,
    etiketler: ['ayasofya'],
    gok: 'tutulma-1453',
  },
  // 29 Mayıs şafağı (Faz 10): Güneş doğmadan 25 dk önce; kamera alçaldı, ufukta kuzeydoğu ağarıyor
  'son-saldiri': {
    sahne: '1453',
    view: 'yarimada',
    bearing: 258,
    elevation: 16,
    cizgiler: ['lykos'],
    etiketler: ['otag', 'karasurlari', 'ayasofya'],
    marks: ['topkapikapisi'],
    gok: 'safak-1453',
  },
};

export function receteOf(id: string | undefined): BelgeselRecete | null {
  return id ? (BELGESEL_RECETE[id] ?? null) : null;
}

/** Görünümün kendisi (kamera reçetesi için). */
export function gorunumOf(r: BelgeselRecete) {
  return VIEWS[r.view];
}

/** İşaretin yeri ve adı. */
export function markOf(id: MarkId): { ll: LatLon; label: string; sub?: string } {
  const m = MARKS[id];
  return { ll: m.ll, label: m.label, sub: 'sub' in m ? m.sub : undefined };
}

// --- 2B haritanın çizgileri (geo.json, Web Mercator z14 dünya birimi) → enlem/boylam ---

const N = 2 ** WORLD.z * 256;

export function unproject(x: number, y: number): LatLon {
  const lon = ((x + WORLD.x0) / N) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + WORLD.y0)) / N))) * 180) / Math.PI;
  return [lat, lon];
}

/** SVG yolu (yalnız M ve L, `geo.json` biçimi) → enlem/boylam çoklu çizgileri. */
export function yolToLatLon(d: string): LatLon[][] {
  const out: LatLon[][] = [];
  let cur: LatLon[] | null = null;
  const re = /([ML])?\s*(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g;
  for (let m = re.exec(d); m; m = re.exec(d)) {
    if (m[1] === 'M' || !cur) {
      cur = [];
      out.push(cur);
    }
    cur.push(unproject(Number(m[2]), Number(m[3])));
  }
  return out.filter((l) => l.length > 1);
}
