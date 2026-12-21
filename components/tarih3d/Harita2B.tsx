'use client';
// /panel/tarih-3b/harita: şehrin katmanları (Faz 5, K-66). Yıl kaydırıcısıyla kıyı (dolgular, kapanan limanlar),
// Wikidata yerleri ve Allmaps’te oturtulmuş eski haritaların izleri tek düzlemde. Çizim 2B tuvalde (5.600 nokta
// her karede rahat çizilir, nokta boyu yakınlaştırmayla bozulmaz); erişilebilir eşi haritanın altındaki liste.
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type Ref,
} from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Layers, Minus, Plus, Scan, X } from 'lucide-react';
import { WORLD_H, WORLD_W, toXZ } from '@/lib/tarih3d/geo';
import {
  BUGUN_YIL,
  ILK_YIL,
  allmapsAdresi,
  duraklar,
  HARITA_PAYI,
  haritaYakin,
  halkalardaMi,
  kiyiDurumu,
  parcaBelirsizMi,
  parcaSuMu,
  pleiadesAdresi,
  sonrakiDurak,
  SUR_YILLARI,
  surAyakta,
  tarihYaz,
  wikidataAdresi,
  yerBaslangici,
  yerGorunumu,
  yerleriAc,
  type EskiHarita,
  type Halka,
  type HaritalarDosyasi,
  type KiyiParcasi,
  type Kiyilar,
  type Yer,
  type YerGorunum,
  type YerTuru,
  type YerlerDosyasi,
} from '@/lib/tarih3d/katmanlar';
import { varlikUrl } from '@/lib/tarih3d/varlik';
import './tarih3d.css';

type Cizgiler = Record<string, unknown>;
type Veri = {
  kiyilar: Kiyilar;
  yerler: Yer[];
  turler: YerTuru[];
  yerMeta: YerlerDosyasi['meta'];
  haritalar: EskiHarita[];
  haritaMeta: HaritalarDosyasi['meta'];
  surlar: { id: string; yol: Halka[] }[];
};
type Durum = { phase: 'yukleniyor' } | { phase: 'hazir'; veri: Veri } | { phase: 'hata'; why: string };
type Secim = { tur: 'yer'; q: number } | { tur: 'parca'; id: string } | { tur: 'harita'; id: string } | null;
type Gorunen = { y: Yer; g: Exclude<YerGorunum, null> };
type Gorus = { s: number; tx: number; ty: number };

const RENK = {
  deniz: '#12232b',
  kara: '#33261a',
  disari: '#0e0a07',
  eskiKiyi: 'rgba(243, 232, 210, 0.32)',
  tarama: 'rgba(243, 232, 210, 0.42)',
  sur: 'rgba(214, 195, 163, 0.62)',
  altin: '#d9ae48',
  murekkep: '#f3e8d2',
  iz: 'rgba(243, 232, 210, 0.62)',
  etiket: 'rgba(181, 161, 132, 0.9)',
};
/** Açılışta görünen bölge: tarihî yarımada, Galata ve Üsküdar kıyısı. */
const ACILIS = (() => {
  const [x0, z0] = toXZ(41.048, 28.918);
  const [x1, z1] = toXZ(40.998, 29.03);
  return { x0, z0, x1, z1 };
})();
const SU_ADLARI: { ad: string; lat: number; lon: number }[] = [
  { ad: 'Marmara Denizi', lat: 40.992, lon: 28.985 },
  { ad: 'Haliç', lat: 41.0335, lon: 28.952 },
  { ad: 'İstanbul Boğazı', lat: 41.038, lon: 29.012 },
];
const SAYI = new Intl.NumberFormat('tr-TR');
const SIRALA = new Intl.Collator('tr');
const LISTE_ADIM = 50;

async function jsonAl<T>(dir: string, ad: string): Promise<T> {
  const r = await fetch(varlikUrl(dir, ad));
  if (!r.ok) throw new Error(`${ad}: ${r.status}`);
  return (await r.json()) as T;
}

function surlariAc(c: Cizgiler): { id: string; yol: Halka[] }[] {
  const out: { id: string; yol: Halka[] }[] = [];
  for (const id of Object.keys(SUR_YILLARI)) {
    const v = c[id];
    if (Array.isArray(v)) out.push({ id, yol: (v as Halka[]).filter((p) => p.length >= 2) });
  }
  return out;
}

function halkaYolu(hs: readonly Halka[], kapali = true): Path2D {
  const p = new Path2D();
  for (const h of hs) {
    h.forEach(([x, z], i) => (i ? p.lineTo(x, z) : p.moveTo(x, z)));
    if (kapali) p.closePath();
  }
  return p;
}

function ilkDurum(): { yil: number; q: number | null } {
  const p = new URLSearchParams(window.location.search);
  const y = Number(p.get('yil'));
  const q = Number((p.get('yer') ?? '').replace(/^Q/, ''));
  return {
    yil: p.get('yil') && Number.isFinite(y) ? Math.min(BUGUN_YIL, Math.max(ILK_YIL, Math.round(y))) : 1453,
    q: q > 0 ? q : null,
  };
}

const azalt = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Sahne sayfanın başında: listeden seçince başa dön (üstteki sabit başlık sahneyi örtmesin). */
const basaDon = () => window.scrollTo({ top: 0, behavior: azalt() ? 'auto' : 'smooth' });
const haritaAdi = (h: EskiHarita) => h.ad || `Adı yazılmamış harita${h.saglayici ? ` (${h.saglayici})` : ''}`;

export function Harita2B() {
  const ilk = useMemo(() => ilkDurum(), []);
  const [durum, setDurum] = useState<Durum>({ phase: 'yukleniyor' });
  const [yil, setYil] = useState(ilk.yil);
  const [secim, setSecim] = useState<Secim>(ilk.q ? { tur: 'yer', q: ilk.q } : null);
  const [kapali, setKapali] = useState<ReadonlySet<number>>(() => new Set());
  const [yerlerAcik, setYerlerAcik] = useState(true);
  const [bilinmeyenler, setBilinmeyenler] = useState(false);
  const [surlar, setSurlar] = useState(true);
  const [izler, setIzler] = useState(false);
  const [panel, setPanel] = useState(false);
  const [ipucu, setIpucu] = useState<{ x: number; y: number; yer: Yer } | null>(null);
  const [ara, setAra] = useState('');
  const [yalnizYil, setYalnizYil] = useState(true);
  const [listeBoy, setListeBoy] = useState(LISTE_ADIM);

  const stage = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const zaman = useRef<HTMLElement>(null);
  const kartBaslik = useRef<HTMLHeadingElement>(null);
  const gorus = useRef<Gorus>({ s: 0.05, tx: 0, ty: 0 });
  const boyut = useRef({ w: 0, h: 0, dpr: 1 });
  const cizIstegi = useRef(0);
  const cizRef = useRef<() => void>(() => {});
  const kartOdak = useRef(false);
  const yazi = useRef({ serif: 'Georgia, serif', sans: 'system-ui, sans-serif' });

  // ---------- veri ----------
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [kiyilar, yd, hd, cz] = await Promise.all([
          jsonAl<Kiyilar>('katman', 'kiyilar.json'),
          jsonAl<YerlerDosyasi>('katman', 'yerler.json'),
          jsonAl<HaritalarDosyasi>('katman', 'haritalar.json'),
          jsonAl<Cizgiler>('1453', 'cizgiler.json').catch(() => ({}) as Cizgiler),
        ]);
        if (!alive) return;
        setDurum({
          phase: 'hazir',
          veri: {
            kiyilar,
            yerler: yerleriAc(yd),
            turler: yd.turler,
            yerMeta: yd.meta,
            haritalar: hd.haritalar,
            haritaMeta: hd.meta,
            surlar: surlariAc(cz),
          },
        });
      } catch (e) {
        if (alive) setDurum({ phase: 'hata', why: e instanceof Error ? e.message : String(e) });
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const veri = durum.phase === 'hazir' ? durum.veri : null;

  // ---------- yıla bağlı hesaplar ----------
  const kd = useMemo(() => (veri ? kiyiDurumu(veri.kiyilar.durumlar, yil) : null), [veri, yil]);
  const durakList = useMemo(() => (veri ? duraklar(veri.kiyilar) : [ILK_YIL, BUGUN_YIL]), [veri]);
  const gorunenler = useMemo<Gorunen[]>(() => {
    if (!veri || !yerlerAcik) return [];
    const out: Gorunen[] = [];
    for (const y of veri.yerler) {
      if (kapali.has(y.tur)) continue;
      const g = yerGorunumu(y, yil, bilinmeyenler);
      if (g) out.push({ y, g });
    }
    return out;
  }, [veri, yerlerAcik, kapali, yil, bilinmeyenler]);
  const yakinHaritalar = useMemo(() => (veri ? veri.haritalar.filter((h) => haritaYakin(h, yil)) : []), [veri, yil]);
  // haritada yalnız oturtması iyi olanların izi çizilir; kabalar listede, seçilince çizilir
  const cizilenIzler = useMemo(() => yakinHaritalar.filter((h) => h.kullanilir), [yakinHaritalar]);
  const yollar = useMemo(() => {
    if (!veri) return null;
    return {
      kara: halkaYolu(veri.kiyilar.bugun),
      parcalar: veri.kiyilar.parcalar.map((p) => ({ p, yol: halkaYolu(p.halkalar) })),
      sur: veri.surlar.map((v) => ({ id: v.id, yol: halkaYolu(v.yol, false) })),
      izler: new Map(veri.haritalar.map((h) => [h.id, halkaYolu([h.iz])])),
    };
  }, [veri]);

  const seciliYer = veri && secim?.tur === 'yer' ? (veri.yerler.find((y) => y.q === secim.q) ?? null) : null;
  const seciliParca = veri && secim?.tur === 'parca' ? (veri.kiyilar.parcalar.find((p) => p.id === secim.id) ?? null) : null;
  const seciliHarita = veri && secim?.tur === 'harita' ? (veri.haritalar.find((h) => h.id === secim.id) ?? null) : null;

  // ---------- çizim ----------
  const ciz = useCallback(() => {
    const cv = tuval.current;
    if (!cv || !veri || !yollar) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const { w, h, dpr } = boyut.current;
    const { s, tx, ty } = gorus.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = RENK.disari;
    ctx.fillRect(0, 0, cv.width, cv.height);

    // dünya koordinatı: metre → piksel. Verinin kutusu deniz rengiyle başlar; dışı boş kalır.
    ctx.setTransform(s * dpr, 0, 0, s * dpr, tx * dpr, ty * dpr);
    const px = 1 / s;
    ctx.fillStyle = RENK.deniz;
    ctx.fillRect(-WORLD_W / 2, -WORLD_H / 2, WORLD_W, WORLD_H);
    ctx.fillStyle = RENK.kara;
    ctx.fill(yollar.kara, 'evenodd');

    // kıyı parçaları: yılında su olan denize boyanır, kapanırken taranır, kara olmuşsa eski kıyı kesik çizgiyle
    for (const { p, yol } of yollar.parcalar) {
      if (parcaSuMu(p, yil)) {
        ctx.fillStyle = RENK.deniz;
        ctx.fill(yol, 'evenodd');
        if (parcaBelirsizMi(p, yil)) {
          ctx.save();
          ctx.clip(yol, 'evenodd');
          ctx.strokeStyle = RENK.tarama;
          ctx.lineWidth = 1.2 * px;
          ctx.beginPath();
          const [x0, x1] = [-WORLD_W / 2, WORLD_W / 2];
          const adim = 7 * px;
          for (let x = x0 - WORLD_H; x < x1; x += adim) {
            ctx.moveTo(x, -WORLD_H / 2);
            ctx.lineTo(x + WORLD_H, WORLD_H / 2);
          }
          ctx.stroke();
          ctx.restore();
        }
      } else if (p.alanHa >= 0.5) {
        ctx.setLineDash([4 * px, 3 * px]);
        ctx.strokeStyle = RENK.eskiKiyi;
        ctx.lineWidth = px;
        ctx.stroke(yol);
        ctx.setLineDash([]);
      }
    }
    if (seciliParca) {
      const yol = yollar.parcalar.find((v) => v.p.id === seciliParca.id)?.yol;
      if (yol) {
        ctx.strokeStyle = RENK.altin;
        ctx.lineWidth = 2 * px;
        ctx.stroke(yol);
      }
    }

    if (surlar) {
      ctx.strokeStyle = RENK.sur;
      ctx.lineWidth = 1.6 * px;
      ctx.lineJoin = 'round';
      for (const v of yollar.sur) if (surAyakta(v.id, yil)) ctx.stroke(v.yol);
    }

    if (izler) {
      for (const hr of cizilenIzler) {
        const yol = yollar.izler.get(hr.id);
        if (!yol || hr.id === seciliHarita?.id) continue;
        ctx.setLineDash([6 * px, 4 * px]);
        ctx.strokeStyle = RENK.iz;
        ctx.lineWidth = 1.2 * px;
        ctx.stroke(yol);
      }
      ctx.setLineDash([]);
    }
    if (seciliHarita) {
      const yol = yollar.izler.get(seciliHarita.id);
      if (yol) {
        ctx.fillStyle = 'rgba(217, 174, 72, 0.1)';
        ctx.fill(yol);
        ctx.strokeStyle = RENK.altin;
        ctx.lineWidth = 2 * px;
        ctx.stroke(yol);
      }
    }

    // ekran koordinatı
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `italic 13px ${yazi.current.serif}`;
    ctx.fillStyle = RENK.etiket;
    ctx.textAlign = 'center';
    for (const a of SU_ADLARI) {
      const [x, z] = toXZ(a.lat, a.lon);
      ctx.fillText(a.ad, x * s + tx, z * s + ty);
    }

    // yerler: önce koyu halka (üst üste binenler ayrışsın), sonra dolu ve boş işaretler
    // uzakta küçük nokta (yarımada tek altın leke olmasın), yakında büyük
    const r = Math.min(4.5, Math.max(1.4, 2 + Math.log2(s / 0.06) * 0.8));
    const dolu = new Path2D();
    const bos = new Path2D();
    const halka = new Path2D();
    for (const { y, g } of gorunenler) {
      const sx = y.x * s + tx;
      const sy = y.z * s + ty;
      if (sx < -8 || sy < -8 || sx > w + 8 || sy > h + 8) continue;
      halka.moveTo(sx + r + 1, sy);
      halka.arc(sx, sy, r + 1, 0, Math.PI * 2);
      const p = g === 'yilli' ? dolu : bos;
      p.moveTo(sx + r, sy);
      p.arc(sx, sy, r, 0, Math.PI * 2);
    }
    ctx.fillStyle = RENK.kara;
    ctx.fill(halka);
    ctx.fillStyle = RENK.altin;
    ctx.fill(dolu);
    ctx.strokeStyle = RENK.altin;
    ctx.lineWidth = Math.max(1, r * 0.45);
    ctx.stroke(bos);

    if (seciliYer) {
      const sx = seciliYer.x * s + tx;
      const sy = seciliYer.z * s + ty;
      ctx.beginPath();
      ctx.arc(sx, sy, r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = RENK.murekkep;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, sy, r + 1.5, 0, Math.PI * 2);
      ctx.fillStyle = RENK.altin;
      ctx.fill();
      ctx.font = `600 14px ${yazi.current.sans}`;
      ctx.textAlign = 'left';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(14, 10, 7, 0.9)';
      ctx.strokeText(seciliYer.ad, sx + r + 10, sy + 5);
      ctx.fillStyle = RENK.murekkep;
      ctx.fillText(seciliYer.ad, sx + r + 10, sy + 5);
    }
  }, [veri, yollar, yil, gorunenler, surlar, izler, cizilenIzler, seciliParca, seciliHarita, seciliYer]);

  useEffect(() => {
    cizRef.current = ciz;
  }, [ciz]);

  const cizdir = useCallback(() => {
    if (cizIstegi.current) return;
    cizIstegi.current = requestAnimationFrame(() => {
      cizIstegi.current = 0;
      cizRef.current();
    });
  }, []);

  useEffect(() => {
    cizdir();
  }, [ciz, cizdir]);

  // ---------- görüş: sığdırma, sınırlar ----------
  const kenarlar = useCallback(() => {
    const { w, h } = boyut.current;
    const alt = (zaman.current?.offsetHeight ?? 150) + 16;
    return { ust: 70, alt, sol: 8, sag: 62, w, h };
  }, []);

  const sinirla = useCallback((g: Gorus): Gorus => {
    const { w, h } = boyut.current;
    const enAz = Math.min(w / WORLD_W, h / WORLD_H) * 0.8;
    const s = Math.min(3, Math.max(enAz, g.s));
    // verinin kutusu ekrandan tamamen kaçmasın: her yandan en az m piksel görünür kalır
    const m = Math.min(120, w / 3, h / 3);
    const yw = (WORLD_W / 2) * s;
    const yh = (WORLD_H / 2) * s;
    return { s, tx: Math.min(w - m + yw, Math.max(m - yw, g.tx)), ty: Math.min(h - m + yh, Math.max(m - yh, g.ty)) };
  }, []);

  const sigdir = useCallback(
    (r: { x0: number; z0: number; x1: number; z1: number }) => {
      const k = kenarlar();
      const aw = Math.max(80, k.w - k.sol - k.sag);
      const ah = Math.max(80, k.h - k.ust - k.alt);
      const s = Math.min(aw / (r.x1 - r.x0), ah / (r.z1 - r.z0));
      const cx = (r.x0 + r.x1) / 2;
      const cz = (r.z0 + r.z1) / 2;
      gorus.current = sinirla({ s, tx: k.sol + aw / 2 - cx * s, ty: k.ust + ah / 2 - cz * s });
      cizdir();
    },
    [kenarlar, sinirla, cizdir],
  );

  /** Noktayı ekranın görünür ortasına getir (gerekirse yakınlaştırarak). */
  const ortala = useCallback(
    (x: number, z: number, enAzS = 0.25) => {
      const k = kenarlar();
      const s = Math.max(gorus.current.s, enAzS);
      const kart = k.w >= 768;
      const aw = k.w - k.sol - k.sag - (kart ? 410 : 0);
      const ah = kart ? k.h - k.ust - k.alt : k.h * 0.36 - k.ust;
      gorus.current = sinirla({ s, tx: k.sol + Math.max(80, aw) / 2 - x * s, ty: k.ust + Math.max(60, ah) / 2 - z * s });
      cizdir();
    },
    [kenarlar, sinirla, cizdir],
  );

  const yakinlas = useCallback(
    (f: number, ox?: number, oy?: number) => {
      const { w, h } = boyut.current;
      const g = gorus.current;
      const cx = ox ?? w / 2;
      const cy = oy ?? h / 2;
      const s = sinirla({ ...g, s: g.s * f }).s;
      const k = s / g.s;
      gorus.current = sinirla({ s, tx: cx - (cx - g.tx) * k, ty: cy - (cy - g.ty) * k });
      cizdir();
    },
    [sinirla, cizdir],
  );

  // tuval boyu ve ilk görüş
  const ilkGorus = useRef(false);
  useEffect(() => {
    const el = stage.current;
    const cv = tuval.current;
    if (!el || !cv || !veri) return;
    // tuval CSS değişkeni okumaz: yazı ailelerini bir kez çöz
    const cs = getComputedStyle(el);
    yazi.current = {
      serif: `${cs.getPropertyValue('--font-serif').trim() || 'Georgia'}, Georgia, serif`,
      sans: `${cs.getPropertyValue('--font-sans').trim() || 'system-ui'}, system-ui, sans-serif`,
    };
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const w = el.clientWidth;
      const h = el.clientHeight;
      const once = boyut.current;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      boyut.current = { w, h, dpr };
      if (!ilkGorus.current) {
        ilkGorus.current = true;
        sigdir(ACILIS);
        const q = ilk.q;
        const y = q ? veri.yerler.find((v) => v.q === q) : null;
        if (y) ortala(y.x, y.z);
      } else {
        // boyut değişince ortadaki nokta yerinde kalsın
        const g = gorus.current;
        gorus.current = sinirla({ s: g.s, tx: g.tx + (w - once.w) / 2, ty: g.ty + (h - once.h) / 2 });
      }
      cizdir();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [veri, sigdir, ortala, sinirla, cizdir, ilk.q]);

  // ---------- isabet ----------
  const isabet = useCallback(
    (sx: number, sy: number, yaricap: number): Secim => {
      if (!veri) return null;
      const { s, tx, ty } = gorus.current;
      let en: Yer | null = null;
      let enD = yaricap * yaricap;
      for (const { y } of gorunenler) {
        const dx = y.x * s + tx - sx;
        const dy = y.z * s + ty - sy;
        const d = dx * dx + dy * dy;
        if (d <= enD) {
          enD = d;
          en = y;
        }
      }
      if (en) return { tur: 'yer', q: en.q };
      const x = (sx - tx) / s;
      const z = (sy - ty) / s;
      for (const p of veri.kiyilar.parcalar) if (p.alanHa >= 0.5 && halkalardaMi(x, z, p.halkalar)) return { tur: 'parca', id: p.id };
      if (izler) {
        const ic = cizilenIzler.filter((hr) => halkalardaMi(x, z, [hr.iz])).sort((a, b) => a.alan - b.alan);
        if (ic.length) return { tur: 'harita', id: ic[0].id };
      }
      return null;
    },
    [veri, gorunenler, izler, cizilenIzler],
  );

  // ---------- işaretçi: sürükle, iki parmakla yakınlaş, dokun ----------
  const isaretciler = useRef(new Map<number, { x: number; y: number }>());
  const basla = useRef<{ x: number; y: number; t: number; tasindi: boolean } | null>(null);
  const tutam = useRef<{ d: number } | null>(null);

  const konum = (e: { clientX: number; clientY: number }) => {
    const r = tuval.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const p = konum(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    isaretciler.current.set(e.pointerId, p);
    setIpucu(null);
    if (isaretciler.current.size === 1) basla.current = { ...p, t: performance.now(), tasindi: false };
    else {
      basla.current = null;
      const [a, b] = [...isaretciler.current.values()];
      tutam.current = { d: Math.hypot(a.x - b.x, a.y - b.y) };
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const p = konum(e);
    const once = isaretciler.current.get(e.pointerId);
    if (!once) {
      // fareyle üstünden geçerken ipucu
      if (e.pointerType === 'mouse') {
        const hit = isabet(p.x, p.y, 10);
        const yer = hit?.tur === 'yer' ? veri!.yerler.find((y) => y.q === hit.q) ?? null : null;
        setIpucu((v) => (yer ? (v?.yer === yer ? v : { x: p.x, y: p.y, yer }) : null));
        e.currentTarget.style.cursor = hit ? 'pointer' : '';
      }
      return;
    }
    isaretciler.current.set(e.pointerId, p);
    if (isaretciler.current.size >= 2 && tutam.current) {
      const [a, b] = [...isaretciler.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (tutam.current.d > 0) {
        // önce orta nokta kayması, sonra ölçek
        const g = gorus.current;
        gorus.current = sinirla({ ...g, tx: g.tx + (p.x - once.x) / 2, ty: g.ty + (p.y - once.y) / 2 });
        yakinlas(d / tutam.current.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
      }
      tutam.current.d = d;
      return;
    }
    const b = basla.current;
    if (b && !b.tasindi && Math.hypot(p.x - b.x, p.y - b.y) > 6) b.tasindi = true;
    if (b?.tasindi) {
      const g = gorus.current;
      gorus.current = sinirla({ ...g, tx: g.tx + p.x - once.x, ty: g.ty + p.y - once.y });
      cizdir();
    }
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const p = konum(e);
    const b = basla.current;
    isaretciler.current.delete(e.pointerId);
    if (isaretciler.current.size < 2) tutam.current = null;
    if (b && !b.tasindi && isaretciler.current.size === 0 && performance.now() - b.t < 600) {
      const hit = isabet(p.x, p.y, e.pointerType === 'mouse' ? 10 : 22);
      kartOdak.current = false;
      setSecim(hit);
      setPanel(false);
    }
    if (isaretciler.current.size === 0) basla.current = null;
  };

  // tekerlek: imlecin altındaki nokta yerinde kalarak
  useEffect(() => {
    const cv = tuval.current;
    if (!cv) return;
    const f = (e: WheelEvent) => {
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      yakinlas(Math.exp(-d * 0.0015), e.clientX - r.left, e.clientY - r.top);
    };
    cv.addEventListener('wheel', f, { passive: false });
    return () => cv.removeEventListener('wheel', f);
  }, [yakinlas, veri]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLCanvasElement>) => {
    const g = gorus.current;
    const adim = 80;
    const kay = (dx: number, dy: number) => {
      gorus.current = sinirla({ ...g, tx: g.tx + dx, ty: g.ty + dy });
      cizdir();
    };
    switch (e.key) {
      case 'ArrowLeft':
        kay(adim, 0);
        break;
      case 'ArrowRight':
        kay(-adim, 0);
        break;
      case 'ArrowUp':
        kay(0, adim);
        break;
      case 'ArrowDown':
        kay(0, -adim);
        break;
      case '+':
      case '=':
        yakinlas(1.4);
        break;
      case '-':
      case '_':
        yakinlas(1 / 1.4);
        break;
      case '0':
        sigdir(ACILIS);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  // Esc: kartı, sonra katman panelini kapat
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (secim) setSecim(null);
      else if (panel) setPanel(false);
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [secim, panel]);

  // adres: yıl ve seçili yer paylaşılabilir
  useEffect(() => {
    const t = window.setTimeout(() => {
      const p = new URLSearchParams(window.location.search);
      p.set('yil', String(yil));
      if (secim?.tur === 'yer') p.set('yer', `Q${secim.q}`);
      else p.delete('yer');
      window.history.replaceState(null, '', `${window.location.pathname}?${p.toString()}`);
    }, 250);
    return () => window.clearTimeout(t);
  }, [yil, secim]);

  // listeden açılan kartın başlığına odak
  useEffect(() => {
    if (secim && kartOdak.current) kartBaslik.current?.focus();
  }, [secim]);

  const listedenSec = (y: Yer) => {
    // yer bu yılda görünmüyorsa yılı onun başlangıcına getir
    const b = yerBaslangici(y);
    if (!yerGorunumu(y, yil, bilinmeyenler)) {
      if (b) setYil(Math.min(BUGUN_YIL - 1, Math.max(ILK_YIL, b.yil)));
      else setBilinmeyenler(true);
    }
    if (kapali.has(y.tur)) setKapali((k) => new Set([...k].filter((t) => t !== y.tur)));
    setYerlerAcik(true);
    kartOdak.current = true;
    setSecim({ tur: 'yer', q: y.q });
    ortala(y.x, y.z);
    basaDon();
  };

  const parcaSec = (p: KiyiParcasi) => {
    const xs = p.halkalar.flat();
    const x = xs.reduce((a, v) => a + v[0], 0) / xs.length;
    const z = xs.reduce((a, v) => a + v[1], 0) / xs.length;
    kartOdak.current = true;
    setSecim({ tur: 'parca', id: p.id });
    ortala(x, z, 0.12);
    basaDon();
  };

  const haritaSec = (hr: EskiHarita) => {
    if (hr.yil != null) setYil(Math.min(BUGUN_YIL, Math.max(ILK_YIL, hr.yil)));
    setIzler(true);
    kartOdak.current = true;
    setSecim({ tur: 'harita', id: hr.id });
    const xs = hr.iz.map((v) => v[0]);
    const zs = hr.iz.map((v) => v[1]);
    sigdir({ x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) });
    basaDon();
  };

  // ---------- liste ----------
  const liste = useMemo(() => {
    if (!veri) return [];
    const q = ara.trim().toLocaleLowerCase('tr-TR');
    const kaynak = yalnizYil ? gorunenler.map((v) => v.y) : veri.yerler.filter((y) => !kapali.has(y.tur));
    const out = q ? kaynak.filter((y) => y.ad.toLocaleLowerCase('tr-TR').includes(q)) : kaynak.slice();
    return out.sort((a, b) => SIRALA.compare(a.ad, b.ad));
  }, [veri, ara, yalnizYil, gorunenler, kapali]);

  const turSay = useMemo(() => {
    const n = new Map<number, number>();
    if (veri) for (const y of veri.yerler) if (yerGorunumu(y, yil, bilinmeyenler)) n.set(y.tur, (n.get(y.tur) ?? 0) + 1);
    return n;
  }, [veri, yil, bilinmeyenler]);

  const adim = (yon: 1 | -1) => setYil((y) => sonrakiDurak(durakList, y, yon));

  const yilMetni = tarihYaz(yil);
  const turAdi = (y: Yer) => veri?.turler[y.tur]?.ad ?? '';

  return (
    <div className="t3">
      <div ref={stage} className="t3-stage t3h" data-ready={veri ? '' : undefined}>
        <canvas
          ref={tuval}
          className="t3h-tuval"
          tabIndex={0}
          role="application"
          aria-roledescription="harita"
          aria-label="Şehrin katmanlı haritası. Ok tuşlarıyla kaydırın, artı ve eksiyle yakınlaştırın, sıfırla başa dönün. Yerlerin listesi haritanın altında."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={() => setIpucu(null)}
          onKeyDown={onKeyDown}
        />
        {durum.phase === 'yukleniyor' ? (
          <div className="t3-loading" role="status">
            <span className="t3-spinner" aria-hidden />
            Katmanlar yükleniyor
          </div>
        ) : null}
        {durum.phase === 'hata' ? (
          <div className="t3v-hata" role="alert">
            Katmanlar yüklenemedi.
            <small>{durum.why}</small>
          </div>
        ) : null}

        <header className="t3-kunye">
          <p className="t3-eyebrow">Deneme · Şehrin katmanları</p>
          <h1>Katmanlı harita</h1>
          <p className="t3-line">{kd ? `${yilMetni} · ${kd.ad}` : yilMetni}</p>
        </header>

        <div className="t3-tools t3h-araclar">
          <button type="button" className="t3-btn" aria-expanded={panel} aria-controls="t3h-katman" onClick={() => setPanel((v) => !v)}>
            <Layers aria-hidden className="h-4 w-4" /> Katmanlar
          </button>
          <div className="t3h-zum" role="group" aria-label="Yakınlaştırma">
            <button type="button" className="t3v-ok" aria-label="Yakınlaştır" onClick={() => yakinlas(1.5)}>
              <Plus aria-hidden className="h-5 w-5" />
            </button>
            <button type="button" className="t3v-ok" aria-label="Uzaklaştır" onClick={() => yakinlas(1 / 1.5)}>
              <Minus aria-hidden className="h-5 w-5" />
            </button>
            <button type="button" className="t3v-ok" aria-label="Başa dön" onClick={() => sigdir(ACILIS)}>
              <Scan aria-hidden className="h-5 w-5" />
            </button>
          </div>
        </div>

        {panel && veri ? (
          <section id="t3h-katman" className="t3h-katman" aria-label="Katmanlar">
            <fieldset>
              <legend>Katmanlar</legend>
              <label className="t3h-sec">
                <input type="checkbox" checked={yerlerAcik} onChange={(e) => setYerlerAcik(e.target.checked)} />
                <span>
                  Yerler <small>Wikidata · {SAYI.format(gorunenler.length)}</small>
                </span>
              </label>
              <label className="t3h-sec">
                <input type="checkbox" checked={bilinmeyenler} onChange={(e) => setBilinmeyenler(e.target.checked)} disabled={!yerlerAcik} />
                <span>
                  Dönemi bilinmeyenler <small>her yılda boş işaretle</small>
                </span>
              </label>
              <label className="t3h-sec">
                <input type="checkbox" checked={surlar} onChange={(e) => setSurlar(e.target.checked)} />
                <span>
                  Surlar <small>yapım yıllarına göre · çizim Sémhur (1453)</small>
                </span>
              </label>
              <label className="t3h-sec">
                <input type="checkbox" checked={izler} onChange={(e) => setIzler(e.target.checked)} />
                <span>
                  Yıla yakın eski haritalar{' '}
                  <small>
                    ±{HARITA_PAYI} yıl · {cizilenIzler.length} iyi oturtulmuş
                    {yakinHaritalar.length > cizilenIzler.length ? `, ${yakinHaritalar.length - cizilenIzler.length} kaba (listede)` : ''}
                  </small>
                </span>
              </label>
            </fieldset>
            <fieldset disabled={!yerlerAcik}>
              <legend>Yer türleri</legend>
              <div className="t3h-cipler">
                {veri.turler.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    className="t3h-cip"
                    aria-pressed={!kapali.has(i)}
                    onClick={() =>
                      setKapali((k) => {
                        const n = new Set(k);
                        if (n.has(i)) n.delete(i);
                        else n.add(i);
                        return n;
                      })
                    }
                  >
                    {t.ad} <small>{SAYI.format(turSay.get(i) ?? 0)}</small>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Okuma</legend>
              <ul className="t3h-lejant">
                <li>
                  <span className="t3h-ornek" data-k="dolu" aria-hidden /> Yapım yılı Wikidata’da var
                </li>
                <li>
                  <span className="t3h-ornek" data-k="bos" aria-hidden /> Yılı yok: döneminin başından beri
                </li>
                <li>
                  <span className="t3h-ornek" data-k="tarali" aria-hidden /> Liman dolarak kapanıyor (tarih belirsiz)
                </li>
                <li>
                  <span className="t3h-ornek" data-k="kiyi" aria-hidden /> Eski kıyı: sonradan dolmuş yer
                </li>
                <li>
                  <span className="t3h-ornek" data-k="iz" aria-hidden /> Eski haritanın kapladığı alan
                </li>
              </ul>
            </fieldset>
          </section>
        ) : null}

        {ipucu ? (
          <div className="t3h-ipucu" style={{ transform: `translate(${Math.round(ipucu.x + 14)}px, ${Math.round(ipucu.y - 10)}px)` }} aria-hidden>
            <b>{ipucu.yer.ad}</b>
            <span>
              {turAdi(ipucu.yer)}
              {ipucu.yer.yapim != null ? ` · ${tarihYaz(ipucu.yer.yapim, ipucu.yer.yapimK)}` : ''}
            </span>
          </div>
        ) : null}

        <section ref={zaman} className="t3v-zaman t3h-zaman" aria-label="Yıl">
          <div className="t3v-sira">
            <button type="button" className="t3v-ok" aria-label="Önceki durak" disabled={yil <= ILK_YIL} onClick={() => adim(-1)}>
              <ChevronLeft aria-hidden className="h-5 w-5" />
            </button>
            <p className="t3v-oku" aria-live="polite">
              <span>
                <b>{yilMetni}</b> {kd ? kd.ad : ''}
              </span>
              <small>
                {yerlerAcik ? `${SAYI.format(gorunenler.length)} yer` : 'Yerler kapalı'}
                {kd ? ` · kıyı ${kd.id}` : ''}
              </small>
            </p>
            <button type="button" className="t3v-ok" aria-label="Sonraki durak" disabled={yil >= BUGUN_YIL} onClick={() => adim(1)}>
              <ChevronRight aria-hidden className="h-5 w-5" />
            </button>
          </div>
          <div className="t3v-cetvel">
            <label className="sr-only" htmlFor="t3h-yil">
              Yıl
            </label>
            <input
              id="t3h-yil"
              type="range"
              min={ILK_YIL}
              max={BUGUN_YIL}
              step={1}
              value={yil}
              aria-valuetext={kd ? `${yilMetni}, ${kd.ad}` : yilMetni}
              onChange={(e) => setYil(Number(e.target.value))}
            />
            <div className="t3v-isaret" aria-hidden>
              {durakList.map((d) => (
                <span key={d} style={{ left: `${((d - ILK_YIL) / (BUGUN_YIL - ILK_YIL)) * 100}%` }} data-on={d === yil || undefined} />
              ))}
            </div>
            <div className="t3v-uc" aria-hidden>
              <span>{tarihYaz(ILK_YIL)}</span>
              <span>{BUGUN_YIL}</span>
            </div>
          </div>
          {kd ? <p className="t3h-not">{kd.not}</p> : null}
        </section>

        {secim && veri ? (
          <aside className="t3-card t3h-kart" aria-label="Seçilen">
            <button type="button" className="t3-close" aria-label="Kapat" onClick={() => setSecim(null)}>
              <X aria-hidden className="h-5 w-5" />
            </button>
            {seciliYer ? (
              <YerKarti yer={seciliYer} tur={turAdi(seciliYer)} yil={yil} baslik={kartBaslik} />
            ) : seciliParca ? (
              <ParcaKarti p={seciliParca} yil={yil} baslik={kartBaslik} kaynak={veri.kiyilar.meta.kaynak} sinir={veri.kiyilar.meta.sinir} />
            ) : seciliHarita ? (
              <HaritaKarti h={seciliHarita} baslik={kartBaslik} />
            ) : (
              <p>Bu kayıt bulunamadı.</p>
            )}
          </aside>
        ) : null}
      </div>

      {veri ? (
        <div className="t3-list t3h-liste">
          <h2>Yerler</h2>
          <p>
            Haritadaki her nokta Wikidata’daki bir kayıttır. Yapım yılı olan yer o yıldan, olmayan yer döneminin başından beri çizilir;
            yıkım yılı varsa o yıldan sonra çizilmez. {veri.yerMeta.sinir}
          </p>
          <div className="t3h-ara-sira">
            <label className="sr-only" htmlFor="t3h-ara">
              Yer ara
            </label>
            <input
              id="t3h-ara"
              type="search"
              className="t3h-ara"
              placeholder="Yer ara: Ayasofya, Yedikule…"
              value={ara}
              onChange={(e) => {
                setAra(e.target.value);
                setListeBoy(LISTE_ADIM);
              }}
            />
            <label className="t3h-sec t3h-sec-acik">
              <input type="checkbox" checked={yalnizYil} onChange={(e) => setYalnizYil(e.target.checked)} />
              <span>Yalnız {yilMetni} yılında çizilenler</span>
            </label>
          </div>
          <p className="t3-small" aria-live="polite">
            {SAYI.format(liste.length)} yer
          </p>
          <ul className="t3h-yerler">
            {liste.slice(0, listeBoy).map((y) => (
              <li key={y.q}>
                <button type="button" onClick={() => listedenSec(y)}>
                  {y.ad}
                </button>{' '}
                <span className="t3-small">
                  · {turAdi(y)}
                  {y.yapim != null ? ` · ${tarihYaz(y.yapim, y.yapimK)}` : ''}
                  {y.yikim != null ? ` – ${tarihYaz(y.yikim, y.yikimK)}` : y.yikik ? ' · yıkılmış' : ''}
                </span>
              </li>
            ))}
          </ul>
          {liste.length > listeBoy ? (
            <button type="button" className="t3h-daha" onClick={() => setListeBoy((n) => n + LISTE_ADIM)}>
              {SAYI.format(Math.min(LISTE_ADIM, liste.length - listeBoy))} yer daha göster
            </button>
          ) : null}

          <h2>Kıyı parçaları</h2>
          <p>{veri.kiyilar.meta.yontem}</p>
          <ul className="t3h-yerler">
            {veri.kiyilar.parcalar
              .filter((p) => p.alanHa >= 0.5)
              .map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => parcaSec(p)}>
                    {p.ad}
                  </button>{' '}
                  <span className="t3-small">
                    · {p.tur === 'liman' ? 'liman' : 'dolgu'} · {p.karaYili != null ? `${p.karaYili}’den beri kara` : 'kapanışı bilinmiyor'} · {p.kesinlik}
                  </span>
                </li>
              ))}
          </ul>

          <h2>Eski haritalar</h2>
          <p>
            Allmaps’te başkalarının oturttuğu haritalar. Görüntüleri bu sayfaya konmaz; her kayıtta oturtmanın sapması ve Allmaps bağlantısı var.{' '}
            {veri.haritaMeta.hata}
          </p>
          <ul className="t3h-yerler">
            {[...veri.haritalar]
              .sort((a, b) => (a.yil ?? 9999) - (b.yil ?? 9999))
              .map((hr) => (
                <li key={hr.id}>
                  <button type="button" onClick={() => haritaSec(hr)}>
                    {haritaAdi(hr)}
                  </button>{' '}
                  <span className="t3-small">
                    · {hr.yil ?? 'yılı yok'} · {hr.guven}
                    {hr.kullanilir ? ' · karşılaştırmaya uygun' : ''}
                  </span>
                </li>
              ))}
          </ul>

          <h2>Kaynaklar</h2>
          <p className="t3-small">{veri.kiyilar.meta.kaynak}</p>
          <p className="t3-small">
            {veri.yerMeta.kaynak}. {veri.haritaMeta.kaynak}. Sur çizgileri: Sémhur, Wikimedia Commons (CC BY-SA 4.0); yılları: iç kara suru 413, dış sur ve hendek 447, deniz surları 439, Blakherna duvarı 12. yüzyıl ortası, Galata surları 1303–1864.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function YerKarti({ yer, tur, yil, baslik }: { yer: Yer; tur: string; yil: number; baslik: Ref<HTMLHeadingElement> }) {
  const b = yerBaslangici(yer);
  const g = yerGorunumu(yer, yil, true);
  return (
    <>
      <p className="t3-eyebrow">{tur}</p>
      <h2 ref={baslik} tabIndex={-1}>
        {yer.ad}
      </h2>
      <dl className="t3h-dl">
        <dt>Yapım</dt>
        <dd>{yer.yapim != null ? `${tarihYaz(yer.yapim, yer.yapimK)} (Wikidata)` : b ? `Yılı yok. ${b.neden}` : 'Yılı ve dönemi bilinmiyor.'}</dd>
        {yer.yikim != null ? (
          <>
            <dt>Yıkım</dt>
            <dd>{tarihYaz(yer.yikim, yer.yikimK)}</dd>
          </>
        ) : yer.yikik ? (
          <>
            <dt>Bugün</dt>
            <dd>Yıkılmış; ne zaman yıkıldığı bilinmiyor. Bugünün haritasında çizilmez.</dd>
          </>
        ) : null}
        <dt>{tarihYaz(yil)}</dt>
        <dd>{g === 'yilli' ? 'Ayakta (yapım yılına göre).' : g === 'donemli' ? 'Muhtemelen ayakta (dönemine göre).' : g === 'bilinmiyor' ? 'Bilinmiyor.' : 'Henüz yok ya da yıkılmış.'}</dd>
      </dl>
      {yer.not ? <p className="t3-summary">{yer.not}</p> : null}
      <h3>Kaynak</h3>
      <ul className="t3-sources">
        <li>
          <a href={wikidataAdresi(yer.q)} target="_blank" rel="noreferrer">
            Wikidata Q{yer.q} <ExternalLink aria-hidden className="ml-0.5 inline h-3 w-3" />
          </a>{' '}
          <small>CC0</small>
        </li>
        {yer.pleiades ? (
          <li>
            <a href={pleiadesAdresi(yer.pleiades)} target="_blank" rel="noreferrer">
              Pleiades {yer.pleiades} <ExternalLink aria-hidden className="ml-0.5 inline h-3 w-3" />
            </a>{' '}
            <small>antik yerler sözlüğü</small>
          </li>
        ) : null}
      </ul>
      <p className="t3-small">Konum Wikidata’daki gibidir; kaybolmuş yapılarda yaklaşıktır.</p>
    </>
  );
}

function ParcaKarti({ p, yil, baslik, kaynak, sinir }: { p: KiyiParcasi; yil: number; baslik: Ref<HTMLHeadingElement>; kaynak: string; sinir: string }) {
  const su = parcaSuMu(p, yil);
  return (
    <>
      <p className="t3-eyebrow">{p.tur === 'liman' ? 'Kapanan liman' : 'Kıyı dolgusu'}</p>
      <h2 ref={baslik} tabIndex={-1}>
        {p.ad}
      </h2>
      <dl className="t3h-dl">
        <dt>Kara oluşu</dt>
        <dd>
          {p.karaYili != null ? p.karaYili : 'Bilinmiyor (1900’e kadar su çizilir)'}
          {p.belirsiz ? `; ${p.belirsiz[0]}–${p.belirsiz[1]} arasında dolarak kapandı (haritada taralı)` : ''}
        </dd>
        <dt>Kanıt</dt>
        <dd>{p.kesinlik}</dd>
        <dt>{tarihYaz(yil)}</dt>
        <dd>{su ? (parcaBelirsizMi(p, yil) ? 'Su, kapanmakta' : 'Su') : 'Kara'}</dd>
        <dt>Alan</dt>
        <dd>{new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(p.alanHa)} hektar</dd>
      </dl>
      <p className="t3-summary">{p.not}</p>
      <h3>Kaynak</h3>
      <p className="t3-small">{kaynak}</p>
      <p className="t3-small">{sinir}</p>
    </>
  );
}

function HaritaKarti({ h, baslik }: { h: EskiHarita; baslik: Ref<HTMLHeadingElement> }) {
  const m = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
  return (
    <>
      <p className="t3-eyebrow">Eski harita · Allmaps</p>
      <h2 ref={baslik} tabIndex={-1}>
        {haritaAdi(h)}
      </h2>
      <dl className="t3h-dl">
        <dt>Yıl</dt>
        <dd>{h.yil ?? 'Bilinmiyor'}</dd>
        <dt>Koleksiyon</dt>
        <dd>{h.saglayici}</dd>
        <dt>Oturtma</dt>
        <dd>
          {h.guven} · {h.n} kontrol noktası · sapma {m.format(h.rms)} m
          {h.loo != null ? ` · nokta dışarıda bırakılınca ${m.format(h.loo)} m` : ''}
        </dd>
        <dt>Kapladığı alan</dt>
        <dd>{new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(h.alan)} km²</dd>
      </dl>
      <p className="t3-summary">
        {h.kullanilir
          ? 'Oturtma kıyı ve sokak karşılaştırmasına yetecek kadar iyi.'
          : 'Oturtma kaba: haritanın kapladığı alanı gösterir, ayrıntı karşılaştırmasına yetmez.'}
      </p>
      <h3>Görüntü</h3>
      <ul className="t3-sources">
        <li>
          <a href={allmapsAdresi(h.id)} target="_blank" rel="noreferrer">
            Allmaps’te aç <ExternalLink aria-hidden className="ml-0.5 inline h-3 w-3" />
          </a>{' '}
          <small>{h.lisans}</small>
        </li>
      </ul>
      <p className="t3-small">Anotasyon CC0 (Allmaps). Harita görüntüsü bu sayfaya konmaz.</p>
    </>
  );
}
