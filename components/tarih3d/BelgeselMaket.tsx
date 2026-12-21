'use client';
// Belgeselde 3B maket (Faz 3, K-63): XI. bölümün harita anlarında 2B haritanın üstünde 1453 maketi. Motor ve veri
// ancak bölüme yaklaşınca yüklenir; hazır olunca maket haritanın üstüne solarak gelir (altta 2B harita durur:
// 3B açılmazsa ya da GPU bağlamı kaybolursa okur yine haritayı görür). Kamera anın reçetesine uçar (İzle kipinde
// anın süresine sığar), uzak atlamada ve hareket azaltmada ışınlanır. Sahne dokunma almaz: kaydırma sayfanındır.
// Anlatım DOM'da kalır; sahne ve etiketleri ekran okuyucudan gizlidir.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BELGESEL_RECETE, gorunumOf, markOf, receteOf, yolToLatLon } from '@/lib/tarih3d/belgesel';
import { receteyePoz, ucusSuresi } from '@/lib/tarih3d/kamera';
import { kayitAyari } from '@/lib/tarih3d/gokIsik';
import { sahneAl } from '@/lib/tarih3d/sahneler';
import type { LayerId, MarkId } from '@/lib/tarih/film';
import type { Rects } from '@/components/tarih/rects';
import { SEVIYELER, okuSeviye, tahminEt } from './kalite';
import type { Cizgi, Motor } from './motor';
import './belgesel.css';

type Props = {
  /** Etkin anın kimliği. */
  itemId: string;
  /** Sahne şu an 3B mi gösteriyor (harita anı ve reçetesi var). */
  on: boolean;
  /** Etkin anın sırası: uzak atlamayı ayırt etmek için. */
  index: number;
  rects: Rects;
  reduced: boolean;
  speed: number;
  /** İzle kipinde anın süresi (ms); elle gezerken yok. */
  dwellMs: number | null;
};

const CIZGI_RENK: Partial<Record<LayerId, [number, number]>> = {
  zincir: [0xe8826f, 9],
  gemiler: [0xf1d27a, 16],
  lykos: [0x8db8e2, 10],
};

type Geo = { layers: Record<string, { d?: string }> };
let geoCache: Promise<Geo> | null = null;
const loadGeo = () =>
  (geoCache ??= fetch('/tarih/geo.json')
    .then((r) => {
      if (!r.ok) throw new Error(`geo.json ${r.status}`);
      return r.json() as Promise<Geo>;
    })
    .catch((e: unknown) => {
      geoCache = null;
      throw e;
    }));

/** Bütün reçetelerdeki etiketler (DOM'da bir kez; motor yalnız o anınkileri gösterir). */
function useEtiketler(sahneId: string) {
  return useMemo(() => {
    const s = sahneAl(sahneId);
    const out = new Map<string, { key: string; name: string; sub?: string; kind: 'yapi' | 'isaret' }>();
    for (const r of Object.values(BELGESEL_RECETE)) {
      for (const c of r.etiketler ?? []) {
        const l = s.labels.find((x) => x.card === c);
        if (l) out.set(c, { key: c, name: l.name, kind: 'yapi' });
      }
      for (const m of r.marks ?? []) {
        const k = markOf(m);
        out.set(`m:${m}`, { key: `m:${m}`, name: k.label, sub: k.sub, kind: 'isaret' });
      }
    }
    return [...out.values()];
  }, [sahneId]);
}

export function BelgeselMaket({ itemId, on, index, rects, reduced, speed, dwellMs }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const motor = useRef<Motor | null>(null);
  const [phase, setPhase] = useState<'yukleniyor' | 'hazir' | 'hata'>('yukleniyor');
  const last = useRef<{ index: number; shown: boolean }>({ index: -10, shown: false });
  const labelEls = useRef(new Map<string, HTMLElement | null>());
  const sahneId = '1453';
  const etiketler = useEtiketler(sahneId);

  // Motor ve sahne: bir kez kurulur, bileşen kalkınca bırakılır
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let m: Motor | null = null;
    let canli: { birak(): void } | null = null;
    (async () => {
      try {
        const sahne = sahneAl(sahneId);
        const seviye = okuSeviye() ?? tahminEt();
        const [{ yukle }, { Motor }, { Canlilik }] = await Promise.all([import('./yukle'), import('./motor'), import('./canlilik')]);
        const data = await yukle(sahne, SEVIYELER[seviye].density);
        if (!alive) return;
        m = await Motor.create({
          host: el,
          seviye,
          forceWebGL: new URLSearchParams(location.search).get('gl') === '1',
          reducedMotion: reduced,
          interactive: false,
          onLost: () => {
            if (alive) setPhase('hata');
          },
        });
        if (!alive) {
          m.dispose();
          return;
        }
        await m.kur(sahne, data);
        if (!alive) {
          m.dispose();
          return;
        }
        // Canlılık (Faz 9, K-70): Boğaz'da ve Marmara'da kayıklar ve kürekli gemiler, ordugâhta ocak dumanları,
        // kıyıda martılar. Haliç yolu yok: ağzında zincir var. Hepsi temsilî; hareket azaltmada donar.
        const ocaklar: [number, number, number][] = [];
        const t = data.city.tents;
        const adim = Math.max(1, Math.ceil(t.length / 8 / (seviye === 'hafif' ? 12 : 36))) * 8;
        for (let i = 0; i < t.length; i += adim) ocaklar.push([t[i], t[i + 1], t[i + 2]]);
        const c = new Canlilik({
          motor: m,
          seviye,
          azalt: reduced,
          hf: data.hf,
          stride: SEVIYELER[seviye].stride,
          yollar: ['bogaz', 'marmara', 'acik'],
          turler: ['kayik', 'kurekli'],
          ocaklar,
        });
        c.setYil(1453);
        canli = c;
        m.setVisible(false);
        labelEls.current.forEach((e, k) => m!.setLabelEl(k, e));
        motor.current = m;
        setPhase('hazir');
      } catch (e) {
        console.warn('Belgesel maketi açılamadı, 2B harita kalıyor:', e);
        if (alive) setPhase('hata');
      }
    })();
    return () => {
      alive = false;
      motor.current = null;
      canli?.birak();
      m?.dispose();
    };
    // Hareket azaltma ayarı değişirse motor baştan kurulur
  }, [reduced]);

  // Anın reçetesi: kamera, çizgiler, etiketler, ışık
  useEffect(() => {
    const m = motor.current;
    if (phase !== 'hazir' || !m) return;
    m.setSafe(rects.safe);
    const r = receteOf(itemId);
    if (!on || !r) {
      m.setVisible(false);
      last.current.shown = false;
      return;
    }
    m.setVisible(true);
    const { w, h } = m.size();
    const portrait = w < h;
    const poz = receteyePoz({ view: gorunumOf(r), bearing: r.bearing, elevation: Math.min(70, r.elevation + (portrait ? 10 : 0)) }, { w, h }, rects.safe, m.fovFor(w, h));
    const far = !last.current.shown || Math.abs(index - last.current.index) > 2;
    let ms = 0;
    if (far || reduced) m.jumpTo(poz);
    else {
      ms = ucusSuresi(m.poz(), poz, speed, dwellMs ?? undefined);
      m.flyTo(poz, ms);
    }
    last.current = { index, shown: true };
    m.setIsik(r.isik ?? 'gunduz');
    // anın göğü (Faz 10): tutulmuş Ay, şafak; yoksa maket odası
    m.setGok(r.gok ? kayitAyari(r.gok) : null);

    // etiketler: yapılar ve belgeselin işaretleri
    const s = sahneAl(r.sahne);
    // çakışmada önce anın işaretleri, sonra reçetedeki sırayla yapı adları
    const list = [
      ...(r.marks ?? []).map((id: MarkId) => {
        const k = markOf(id);
        return { key: `m:${id}`, lat: k.ll[0], lon: k.ll[1], h: 8, level: 1 as const, oncelik: 0 };
      }),
      ...(r.etiketler ?? []).flatMap((c, i) => {
        const l = s.labels.find((x) => x.card === c);
        return l ? [{ key: c, lat: l.lat, lon: l.lon, h: l.h, level: 1 as const, oncelik: 1 + i }] : [];
      }),
    ];
    m.setLabels(list);

    // çizgiler (geo.json'dan; gelmezse çizgisiz)
    let live = true;
    loadGeo()
      .then((geo) => {
        if (!live || motor.current !== m) return;
        const cz: Cizgi[] = (r.cizgiler ?? []).flatMap((id) => {
          const d = geo.layers[id]?.d;
          const st = CIZGI_RENK[id];
          return d && st ? [{ key: id, lines: yolToLatLon(d), color: st[0], width: st[1] }] : [];
        });
        m.setCizgiler(cz, [...(r.draw ?? [])], 2400, ms * 0.55);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [phase, on, itemId, index, rects, reduced, speed, dwellMs]);

  if (phase === 'hata') return null;
  const shown = on && phase === 'hazir' && !!receteOf(itemId);
  const tint = shown ? (receteOf(itemId)?.isik ?? '') : '';
  const gokVar = shown && !!receteOf(itemId)?.gok;
  return (
    <div className="fmk" data-on={shown ? '' : undefined} aria-hidden>
      <div ref={host} className="fmk-canvas" />
      <div className="fm-tint" data-t={tint === 'yangin' ? 'yangin' : ''} />
      <div className="fmk-labels">
        {etiketler.map((e) => (
          <span
            key={e.key}
            className="fmk-label"
            data-kind={e.kind}
            ref={(el) => {
              labelEls.current.set(e.key, el);
              motor.current?.setLabelEl(e.key, el);
            }}
          >
            {e.name}
            {e.sub ? <small>{e.sub}</small> : null}
          </span>
        ))}
      </div>
      {/* masaüstünde sahnenin altında; telefonda metin alttan geldiği için üstte */}
      <p className="fmk-kunye" style={{ left: rects.safe.x, top: rects.desktop ? rects.safe.y + rects.safe.h - 22 : rects.safe.y }}>
        Canlandırma · 1453 · kaynaklara dayalı maket{gokVar ? ' · gök hesap' : ''}
      </p>
    </div>
  );
}
