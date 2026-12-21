'use client';
// Belgeselde 3B maket (Faz 3, K-63; Faz 11, K-72): bölümün harita anlarında 2B haritanın üstünde 3B maket. I–X.
// bölümlerde zaman şehri (her an kendi yılında; anlar arasında şehir yıldan yıla akar), XI. bölümde 1453 maketi.
// Motor ve veri ancak bölüme yaklaşınca yüklenir; hazır olunca maket haritanın üstüne solarak gelir (altta 2B harita
// durur: 3B açılmazsa ya da GPU bağlamı kaybolursa okur yine haritayı görür). Kamera anın reçetesine uçar (İzle
// kipinde anın süresine sığar), uzak atlamada ve hareket azaltmada ışınlanır. Sahne dokunma almaz: kaydırma
// sayfanındır. Anlatım DOM'da kalır; sahne ve etiketleri ekran okuyucudan gizlidir.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BELGESEL_RECETE, MINYATUR_FOV, gorunumOf, katmanCizgileri, markOf, receteOf, salacakPoz, yilKunye, type BelgeselRecete, type GeoKatman } from '@/lib/tarih3d/belgesel';
import { receteyePoz, ucusSuresi } from '@/lib/tarih3d/kamera';
import { bugunAtifi } from '@/lib/tarih3d/bugun';
import { gokAn, gunYaz, kayitAyari } from '@/lib/tarih3d/gokIsik';
import { halAt, yapiAl } from '@/lib/tarih3d/haller';
import { sahneAl } from '@/lib/tarih3d/sahneler';
import { SAHNE_1453 } from '@/lib/tarih3d/sahne1453';
import type { LayerId, MarkId } from '@/lib/tarih/film';
import type { Rects } from '@/components/tarih/rects';
import { SEVIYELER, okuSeviye, tahminEt } from './kalite';
import type { Cizgi, Motor } from './motor';
import type { ZamanSahne } from './zamanSahne';
import { KanitSeridi } from './KanitKatmani';
import { kanitDurum, useKanitDurum } from './kanitDurum';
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
  tunel: [0xf1d27a, 10],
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
      for (const id of r.yapilar ?? []) {
        const y = yapiAl(id);
        if (y) out.set(`y:${id}`, { key: `y:${id}`, name: y.ad, kind: 'yapi' });
      }
    }
    return [...out.values()];
  }, [sahneId]);
}

/** Zaman şehrinde o yılda ayakta olan simge yapıların etiketleri (yüksekliği doğrulanmış tepe ya da 40 m). */
function yapiEtiketleri(r: BelgeselRecete, oncelik0: number) {
  return (r.yapilar ?? []).flatMap((id, i) => {
    const y = yapiAl(id);
    const h = y ? halAt(y, r.yil ?? 1453) : -1;
    if (!y || h < 0 || !y.haller[h].uret) return [];
    return [{ key: `y:${id}`, lat: y.lat, lon: y.lon, h: y.haller[h].tepe ?? 40, level: 1 as const, oncelik: oncelik0 + i / 10 }];
  });
}

/** Bu yıldan sonraki anlarda bugünkü şehrin verisi önceden iner (XVI. bölüm 1918–19; sonraki 3B an 2016). */
const ONCEDEN_BUGUN = 1900;

/** Anın reçetesi bu sahnede mi; silüet anı (`bakis`) sade ekranda (hareket azaltma, Hafif) 2B silüete bırakılır. */
function kendiAni(r: BelgeselRecete | null, sahneId: string, sade: boolean): r is BelgeselRecete {
  return !!r && r.sahne === sahneId && !(r.bakis && sade);
}

/** Künyenin ek yazısı: yüksekliklerin abartısı, minyatür düzeni, günü kaynaklı ya da temsilî gök, bugünkü binaların atfı. */
function kunyeEki(r: BelgeselRecete | null): string {
  if (!r) return '';
  const ek: string[] = [];
  if (r.minyatur) ek.push('minyatür düzeni, yükseklikler abartılı');
  if (r.bakis) ek.push(`Salacak’tan, yükseklikler ${r.bakis.dikey} kat`);
  if (r.gokGun && r.yil != null) ek.push(`${gunYaz(r.yil, r.gokGun.ay, r.gokGun.gun)}, saat temsilî`);
  if (r.gokKip) ek.push('gök temsilî');
  if (r.gece) ek.push('gece temsilî');
  if (r.bolgeler) ek.push('bölge sınırları şematik');
  if (r.kutuIci) ek.push(r.kutuIci);
  const atif = r.sahne === 'zaman' && r.yil != null ? bugunAtifi(r.yil) : null;
  if (atif) ek.push(atif);
  return ek.map((x) => ` · ${x}`).join('');
}

/** Verisini önceden indir (Worker'da üretilir; GPU'ya dokunmaz). */
async function onceYukle(sahne: string) {
  const seviye = okuSeviye() ?? tahminEt();
  const { yukle, zamanYukle } = await import('./yukle');
  if (sahne === 'zaman') await zamanYukle(SAHNE_1453, SEVIYELER[seviye].density);
  else await yukle(sahneAl(sahne), SEVIYELER[seviye].density);
}

export function BelgeselMaket({ itemId, sahne: sahneId, yakinId, onYukle, on, index, rects, reduced, speed, dwellMs }: Props) {
  // Silüet anları hareket azaltmada ve Hafif'te 2B silüette kalır (PLAN-TASLAGI Faz 12 kabulü): ölçülü çizim
  // her cihazda aynı, 3B'ye geçiş yalnız kaldırabilen ve hareketi isteyen ekranda
  const [hafif] = useState(() => (okuSeviye() ?? tahminEt()) === 'hafif');
  const host = useRef<HTMLDivElement>(null);
  const motor = useRef<Motor | null>(null);
  const zaman = useRef<ZamanSahne | null>(null);
  const [phase, setPhase] = useState<'yukleniyor' | 'hazir' | 'hata'>('yukleniyor');
  const last = useRef<{ index: number; shown: boolean }>({ index: -10, shown: false });
  const labelEls = useRef(new Map<string, HTMLElement | null>());
  const kunyeYil = useRef<HTMLSpanElement>(null);
  const kunyeEk = useRef<HTMLSpanElement>(null);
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
    if (!on || !kendiAni(r, sahneId, reduced || hafif)) {
      m.setVisible(false);
      zaman.current?.dur();
      // kesme ve dar açı yalnız kendi anında: gizlenince maket olağan hâline döner
      m.setKesme(1, 0);
      m.setFov(null);
      last.current.shown = false;
      return;
    }
    let live = true;
    let sonraT = 0;
    m.setVisible(true);
    const { w, h } = m.size();
    const portrait = w < h;
    // kamera: Salacak'tan bakış (silüet), minyatür (dar açı, tepeden) ya da görünüme göre
    let fov: number | null = null;
    let poz;
    if (r.bakis) {
      const b = salacakPoz(r.bakis, { w, h }, rects.safe);
      poz = b.poz;
      fov = b.fov;
    } else if (r.minyatur) {
      fov = MINYATUR_FOV;
      poz = receteyePoz({ view: gorunumOf(r), bearing: r.bearing, elevation: r.elevation }, { w, h }, rects.safe, fov);
    } else {
      poz = receteyePoz({ view: gorunumOf(r), bearing: r.bearing, elevation: Math.min(70, r.elevation + (portrait ? 10 : 0)) }, { w, h }, rects.safe, m.fovFor(w, h));
    }
    const far = !last.current.shown || Math.abs(index - last.current.index) > 2;
    let ms = 0;
    if (far || reduced) {
      m.setFov(fov);
      m.jumpTo(poz);
    } else {
      ms = ucusSuresi(m.poz(), poz, speed, dwellMs ?? undefined);
      m.setFov(fov, ms);
      m.flyTo(poz, ms);
    }
    last.current = { index, shown: true };
    // silüette yükseklikler abartılı (hemen); minyatür kamera varınca açılır (hareket azaltmada hemen, son hâliyle)
    if (r.minyatur) {
      m.setKesme(1, 0);
      m.setKesme(1, 1, reduced ? 0 : 1800, ms + 250);
    } else m.setKesme(r.bakis?.dikey ?? 1, 0, far || reduced ? 0 : ms);
    if (kunyeEk.current) kunyeEk.current.textContent = kunyeEki(r);

    const z = zaman.current;
    // XVI. bölümden (1900 sonrası) itibaren bugünkü şehrin verisi önceden iner: sıradaki 3B an bugündür
    if (z && r.yil != null && r.yil >= ONCEDEN_BUGUN) z.bugunOnceden();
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
        // yangından sonra: okur anda kalırken şehir yeniden yapılır (yanan evler yıl yıl yükselir)
        const sn = r.sonra;
        if (!sn) return;
        sonraT = window.setTimeout(() => {
          if (!live) return;
          // yangın söner; gök aynı akşam kalır ama artık o günün değil (temsilî)
          m.setIsik('gunduz');
          if (kunyeEk.current) kunyeEk.current.textContent = kunyeEki({ ...r, gokGun: undefined, gokKip: 'aksam' });
          z.git(sn.yil, reduced ? 0 : 5200, (y) => {
            if (yazi) yazi.textContent = yilKunye({ yil: y });
          });
        }, sn.bekle);
      });
      // gök: günü kaynaklı (saat temsilî), temsilî (silüetin akşamı) ya da temsilî gece (o yılın 1 Haziran'ı); yoksa maket odası
      m.setGok(r.gokGun ? gokAn(r.yil, r.gokGun.kip, r.gokGun).ayar : r.gokKip ? gokAn(r.yil, r.gokKip).ayar : r.gece ? gokAn(r.yil, 'gece').ayar : null);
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
      ...yapiEtiketleri(r, 1),
    ];
    m.setLabels(list);

    // bölge sınırları (Faz 13): kapalı halkalar, geo.json'a bağlı değil (gelmezse yalnız bunlar serilir)
    const bolgeCz: Cizgi[] = (r.bolgeler ?? []).map((b) => ({ key: `bolge:${b.key}`, lines: [[...b.hat, b.hat[0]]], color: b.renk, width: 28, opacity: 0.85 }));
    const ciz = [...(r.draw ?? []), ...bolgeCz.map((c) => c.key)];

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
        m.setCizgiler([...bolgeCz, ...cz], ciz, 2400, ms * 0.55);
        if (uclarList.length) {
          setUclar((p) => (p.length === yeniUclar.length ? p : yeniUclar));
          m.setLabels([...list, ...uclarList]);
        }
      })
      .catch(() => {
        if (live && motor.current === m) m.setCizgiler(bolgeCz, ciz, 2400, ms * 0.55);
      });
    return () => {
      live = false;
      window.clearTimeout(sonraT);
    };
  }, [phase, on, itemId, index, rects, reduced, hafif, speed, dwellMs, sahneId]);

  return <MaketGorunum {...{ host, motor, phase, itemId, on, sahneId, reduced, hafif, rects, etiketler, uclar, labelEls, kunyeYil, kunyeEk }} />;
}

/** Maketin DOM'u; kanıt katmanı (Faz 14) burada: düğme oynatma çubuğunda, boya ve şerit 3B an görünürken. */
function MaketGorunum({
  host,
  motor,
  phase,
  itemId,
  on,
  sahneId,
  reduced,
  hafif,
  rects,
  etiketler,
  uclar,
  labelEls,
  kunyeYil,
  kunyeEk,
}: {
  host: React.RefObject<HTMLDivElement | null>;
  motor: React.RefObject<Motor | null>;
  phase: 'yukleniyor' | 'hazir' | 'hata';
  itemId: string;
  on: boolean;
  sahneId: string;
  reduced: boolean;
  hafif: boolean;
  rects: Rects;
  etiketler: EtiketEl[];
  uclar: EtiketEl[];
  labelEls: React.RefObject<Map<string, HTMLElement | null>>;
  kunyeYil: React.RefObject<HTMLSpanElement | null>;
  kunyeEk: React.RefObject<HTMLSpanElement | null>;
}) {
  const r = receteOf(itemId);
  const shown = on && phase === 'hazir' && kendiAni(r, sahneId, reduced || hafif);
  const kanit = useKanitDurum();
  const kanitAcik = kanit.acik && shown;
  useEffect(() => {
    kanitDurum.gorunur(shown);
  }, [shown]);
  useEffect(() => () => kanitDurum.gorunur(false), []);
  useEffect(() => {
    if (phase === 'hazir') motor.current?.setKanit(kanitAcik, reduced);
  }, [kanitAcik, phase, reduced, motor]);
  if (phase === 'hata') return null;
  const tint = shown ? (r?.minyatur ? 'minyatur' : (r?.isik ?? '')) : '';
  const gokVar = shown && !!r?.gok;
  return (
    <div className="fmk" data-on={shown ? '' : undefined} aria-hidden>
      <div ref={host} className="fmk-canvas" />
      <div className="fm-tint" data-t={tint === 'yangin' || tint === 'minyatur' ? tint : ''} />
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
      {/* masaüstünde sahnenin altında; telefonda metin alttan geldiği için üstte; sığmazsa iki satır (Faz 12-13: ekler uzadı) */}
      <div
        className="fmk-alt"
        style={
          rects.desktop
            ? // alt kenara oturur, sığmazsa yukarı doğru ikinci satıra geçer (Faz 13: kutu dışı gerekçesi)
              { left: rects.safe.x, top: rects.safe.y + rects.safe.h - 6, transform: 'translateY(-100%)', maxWidth: Math.max(240, rects.safe.w - 40) }
            : { left: rects.safe.x, top: rects.safe.y, maxWidth: Math.max(120, rects.safe.w - 20) }
        }
      >
        <p className="fmk-kunye">
          {sahneId === 'zaman' ? (
            <>
              Canlandırma · <span ref={kunyeYil} /> · kaynaklara dayalı maket
              <span ref={kunyeEk} />
            </>
          ) : (
            <>Canlandırma · 1453 · kaynaklara dayalı maket{gokVar ? ' · gök hesap' : ''}</>
          )}
          {kanitAcik ? ' · kanıt katmanı açık' : ''}
        </p>
        {kanitAcik ? <KanitSeridi /> : null}
      </div>
    </div>
  );
}
