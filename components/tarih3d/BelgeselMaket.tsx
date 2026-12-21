'use client';
// Belgeselde 3B maket (Faz 3, K-63; Faz 11, K-72): bölümün harita anlarında 2B haritanın üstünde 3B maket. I–X.
// bölümlerde zaman şehri (her an kendi yılında; anlar arasında şehir yıldan yıla akar), XI. bölümde 1453 maketi.
// Motor ve veri ancak bölüme yaklaşınca yüklenir; hazır olunca maket haritanın üstüne solarak gelir (altta 2B harita
// durur: 3B açılmazsa ya da GPU bağlamı kaybolursa okur yine haritayı görür). Kamera anın reçetesine uçar (İzle
// kipinde anın süresine sığar), uzak atlamada ve hareket azaltmada ışınlanır. Sahne dokunma almaz: kaydırma
// sayfanındır. Anlatım DOM'da kalır; sahne ve etiketleri ekran okuyucudan gizlidir.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BELGESEL_RECETE, gorunumOf, katmanCizgileri, markOf, receteOf, yilKunye, type GeoKatman } from '@/lib/tarih3d/belgesel';
import { receteyePoz, ucusSuresi } from '@/lib/tarih3d/kamera';
import { gokAn, kayitAyari } from '@/lib/tarih3d/gokIsik';
import { sahneAl } from '@/lib/tarih3d/sahneler';
import { SAHNE_1453 } from '@/lib/tarih3d/sahne1453';
import type { LayerId, MarkId } from '@/lib/tarih/film';
import type { Rects } from '@/components/tarih/rects';
import { SEVIYELER, okuSeviye, tahminEt } from './kalite';
import type { Cizgi, Motor } from './motor';
import type { ZamanSahne } from './zamanSahne';
import './belgesel.css';

type Props = {
  /** Etkin anın kimliği. */
  itemId: string;
  /** Kurulacak sahne: '1453' ya da 'zaman' (bileşen sahne başına bir kez takılır). */
  sahne: string;
  /** Etkin ana en yakın reçeteli an: sahne o anın yılıyla kurulur. */
  yakinId: string | null;
  /** Yakında başka sahnenin anı varsa o sahne: verisi önceden indirilir. */
  onYukle?: string | null;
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

/** Çizgi rengi ve şerit genişliği (m); renkler 2B haritanın çizgileriyle aynı (film.css). */
const CIZGI_RENK: Partial<Record<LayerId, [number, number, number?]>> = {
  zincir: [0xe8826f, 9],
  gemiler: [0xf1d27a, 16],
  lykos: [0x8db8e2, 10],
  eskikiyi: [0xf1d27a, 10],
  akropol: [0xd9ae48, 9],
  severus: [0xd9ae48, 9],
  konstantin: [0xd9ae48, 10],
  // Mese ve ana yollar: 2B'deki gibi silik (şehrin dokusunu örtmesin)
  yollar: [0xe9dcc2, 6, 0.45],
  gemikoprusu: [0xf6ecd8, 14],
  ordular: [0xe8826f, 24],
};

type Geo = { layers: Record<string, GeoKatman> };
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

type EtiketEl = { key: string; name: string; sub?: string; kind: 'yapi' | 'isaret' };

/** Bütün reçetelerdeki etiketler (DOM'da bir kez; motor yalnız o anınkileri gösterir). */
function useEtiketler(sahneId: string) {
  return useMemo(() => {
    const s = sahneId === 'zaman' ? null : sahneAl(sahneId);
    const out = new Map<string, EtiketEl>();
    for (const r of Object.values(BELGESEL_RECETE)) {
      if (r.sahne !== sahneId) continue;
      for (const c of r.etiketler ?? []) {
        const l = s?.labels.find((x) => x.card === c);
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

/** Verisini önceden indir (Worker'da üretilir; GPU'ya dokunmaz). */
async function onceYukle(sahne: string) {
  const seviye = okuSeviye() ?? tahminEt();
  const { yukle, zamanYukle } = await import('./yukle');
  if (sahne === 'zaman') await zamanYukle(SAHNE_1453, SEVIYELER[seviye].density);
  else await yukle(sahneAl(sahne), SEVIYELER[seviye].density);
}

export function BelgeselMaket({ itemId, sahne: sahneId, yakinId, onYukle, on, index, rects, reduced, speed, dwellMs }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const motor = useRef<Motor | null>(null);
  const zaman = useRef<ZamanSahne | null>(null);
  const [phase, setPhase] = useState<'yukleniyor' | 'hazir' | 'hata'>('yukleniyor');
  const last = useRef<{ index: number; shown: boolean }>({ index: -10, shown: false });
  const labelEls = useRef(new Map<string, HTMLElement | null>());
  const kunyeYil = useRef<HTMLSpanElement>(null);
  // sahnenin kurulacağı yıl: etkin an ya da en yakın reçeteli an (kurulum sırasında okunur)
  const ilk = receteOf(itemId) ?? receteOf(yakinId ?? undefined);
  const ilkYil = useRef(ilk?.yil);
  useEffect(() => {
    ilkYil.current = ilk?.yil;
  });
  const etiketler = useEtiketler(sahneId);
  // ordu oklarının uçları (zaman şehri, VIII. bölüm): geo.json gelince
  const [uclar, setUclar] = useState<EtiketEl[]>([]);

  // Motor ve sahne: bir kez kurulur, bileşen kalkınca bırakılır
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let m: Motor | null = null;
    let z: ZamanSahne | null = null;
    let canli: { birak(): void } | null = null;
    (async () => {
      try {
        const seviye = okuSeviye() ?? tahminEt();
        const zamanMi = sahneId === 'zaman';
        const [y, { Motor }, { Canlilik }, zs] = await Promise.all([
          import('./yukle'),
          import('./motor'),
          import('./canlilik'),
          zamanMi ? import('./zamanSahne') : Promise.resolve(null),
        ]);
        const density = SEVIYELER[seviye].density;
        const sahne = zamanMi ? null : sahneAl(sahneId);
        const zData = zamanMi ? await y.zamanYukle(SAHNE_1453, density) : null;
        const sData = sahne ? await y.yukle(sahne, density) : null;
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
        if (zs && zData) {
          // Zaman şehri (Faz 7): kendi canlılığı yılına göre (gemi türleri, sokakta insanlar, martılar, duman)
          z = await zs.ZamanSahne.kur(m, zData, ilkYil.current ?? 1452, reduced);
          if (!alive) {
            z.birak();
            m.dispose();
            return;
          }
          zaman.current = z;
        } else if (sahne && sData) {
          await m.kur(sahne, sData);
          if (!alive) {
            m.dispose();
            return;
          }
          // Canlılık (Faz 9, K-70): Boğaz'da ve Marmara'da kayıklar ve kürekli gemiler, ordugâhta ocak dumanları,
          // kıyıda martılar. Haliç yolu yok: ağzında zincir var. Hepsi temsilî; hareket azaltmada donar.
          const ocaklar: [number, number, number][] = [];
          const t = sData.city.tents;
          const adim = Math.max(1, Math.ceil(t.length / 8 / (seviye === 'hafif' ? 12 : 36))) * 8;
          for (let i = 0; i < t.length; i += adim) ocaklar.push([t[i], t[i + 1], t[i + 2]]);
          const c = new Canlilik({
            motor: m,
            seviye,
            azalt: reduced,
            hf: sData.hf,
            stride: SEVIYELER[seviye].stride,
            yollar: ['bogaz', 'marmara', 'acik'],
            turler: ['kayik', 'kurekli'],
            ocaklar,
          });
          c.setYil(1453);
          canli = c;
        }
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
      zaman.current = null;
      canli?.birak();
      z?.birak();
      m?.dispose();
    };
    // Hareket azaltma ayarı değişirse motor baştan kurulur
  }, [reduced, sahneId]);

  // Yakındaki öbür sahnenin verisi: sınırda (X → XI) bekleme kısalsın
  useEffect(() => {
    if (!onYukle || onYukle === sahneId || phase !== 'hazir') return;
    onceYukle(onYukle).catch(() => {});
  }, [onYukle, sahneId, phase]);

  // Anın reçetesi: yıl, kamera, çizgiler, etiketler, ışık, gök
  useEffect(() => {
    const m = motor.current;
    if (phase !== 'hazir' || !m) return;
    m.setSafe(rects.safe);
    const r = receteOf(itemId);
    if (!on || !r || r.sahne !== sahneId) {
      m.setVisible(false);
      zaman.current?.dur();
      last.current.shown = false;
      return;
    }
    let live = true;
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

    const z = zaman.current;
    if (z && r.yil != null) {
      // Şehir yıldan yıla akar (kamera uçarken); künyedeki yıl da akar. Yangın ışığı yıl yerine oturunca.
      const yazi = kunyeYil.current;
      const yilMs = far || reduced ? 0 : Math.max(900, Math.min(ms || 1600, 3200));
      z.git(r.yil, yilMs, (y) => {
        if (yazi) yazi.textContent = yilKunye({ yil: y });
      }).then(() => {
        if (!live) return;
        if (yazi) yazi.textContent = yilKunye(r);
        if (r.isik === 'yangin') m.setIsik('yangin');
      });
      // gece temsilî (tarihi bilinmeyen gece: o yılın 1 Haziran gecesi); yoksa maket odası
      m.setGok(r.gece ? gokAn(r.yil, 'gece').ayar : null);
    } else {
      m.setIsik(r.isik ?? 'gunduz');
      // anın göğü (Faz 10): tutulmuş Ay, şafak; yoksa maket odası
      m.setGok(r.gok ? kayitAyari(r.gok) : null);
    }

    // etiketler: yapılar ve belgeselin işaretleri (çakışmada önce anın işaretleri, sonra reçetedeki sırayla yapılar)
    const s = r.sahne === 'zaman' ? null : sahneAl(r.sahne);
    const list = [
      ...(r.marks ?? []).map((id: MarkId, i) => {
        const k = markOf(id);
        // reçetedeki sıra önem sırası: çakışmada önce yazılan kalır
        return { key: `m:${id}`, lat: k.ll[0], lon: k.ll[1], h: 8, level: 1 as const, oncelik: i / 10 };
      }),
      ...(r.etiketler ?? []).flatMap((c, i) => {
        const l = s?.labels.find((x) => x.card === c);
        return l ? [{ key: c, lat: l.lat, lon: l.lon, h: l.h, level: 1 as const, oncelik: 1 + i }] : [];
      }),
    ];
    m.setLabels(list);

    // çizgiler (geo.json'dan, maketin kutusuna kırpılmış; gelmezse çizgisiz)
    loadGeo()
      .then((geo) => {
        if (!live || motor.current !== m) return;
        const yeniUclar: EtiketEl[] = [];
        const uclarList: typeof list = [];
        const cz: Cizgi[] = (r.cizgiler ?? []).flatMap((id) => {
          const k = geo.layers[id];
          const st = CIZGI_RENK[id];
          if (!k || !st) return [];
          const { lines, uclar: u } = katmanCizgileri(k);
          for (const x of u) {
            yeniUclar.push({ key: `o:${x.label}`, name: x.label, kind: 'isaret' });
            uclarList.push({ key: `o:${x.label}`, lat: x.ll[0], lon: x.ll[1], h: 10, level: 1 as const, oncelik: 2 });
          }
          return lines.length ? [{ key: id, lines, color: st[0], width: st[1], opacity: st[2] }] : [];
        });
        m.setCizgiler(cz, [...(r.draw ?? [])], 2400, ms * 0.55);
        if (uclarList.length) {
          setUclar((p) => (p.length === yeniUclar.length ? p : yeniUclar));
          m.setLabels([...list, ...uclarList]);
        }
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [phase, on, itemId, index, rects, reduced, speed, dwellMs, sahneId]);

  if (phase === 'hata') return null;
  const r = receteOf(itemId);
  const shown = on && phase === 'hazir' && !!r && r.sahne === sahneId;
  const tint = shown ? (r?.isik ?? '') : '';
  const gokVar = shown && !!r?.gok;
  return (
    <div className="fmk" data-on={shown ? '' : undefined} aria-hidden>
      <div ref={host} className="fmk-canvas" />
      <div className="fm-tint" data-t={tint === 'yangin' ? 'yangin' : ''} />
      <div className="fmk-labels">
        {[...etiketler, ...uclar].map((e) => (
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
        {sahneId === 'zaman' ? (
          <>
            Canlandırma · <span ref={kunyeYil} /> · kaynaklara dayalı maket{shown && r?.gece ? ' · gece temsilî' : ''}
          </>
        ) : (
          <>Canlandırma · 1453 · kaynaklara dayalı maket{gokVar ? ' · gök hesap' : ''}</>
        )}
      </p>
    </div>
  );
}
