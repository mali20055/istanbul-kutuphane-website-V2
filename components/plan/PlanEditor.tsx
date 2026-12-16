'use client';
// Kütüphane planı düzenleyici (K-30): kuşbakışı yerleşim + dolap yüzleri + canlı 3D.
// Her değişiklik geri alınabilir (Ctrl+Z / Ctrl+Y); kaydedilmemiş iş cihazda taslak olarak tutulur.
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { toast } from 'sonner';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Copy, Layers, PlayCircle, Plus, Redo2, RotateCw, Save, SquareDashed, Trash2, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import { useHalls, useShelves, useSyncStatus } from '@/lib/books/store';
import type { Hall } from '@/lib/shelves/schema';
import { addShelves } from '@/lib/shelves/mutations';
import { useIsDesktop } from '@/lib/hooks/useMediaQuery';
import { formatNumber } from '@/lib/format/number';
import { cn } from '@/lib/utils';
import { PageHead, WORDS } from '@/components/shell/PageHead';
import {
  PRESETS,
  clone,
  draftPlan,
  duplicateCodes,
  face,
  band,
  nextZone,
  normCode,
  parsePlan,
  planBounds,
  planCells,
  serializePlan,
  uid,
  type CellBox,
  type Piece,
  type Plan,
  type Rot,
} from '@/lib/plan/model';
import type { CellPath } from '@/lib/plan/ops';
import { savePlan } from '@/lib/plan/mutations';
import { usePlanFills } from '@/lib/plan/fills';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { TopView, type TopSel } from './TopView';
import { FaceEditor, NumField } from './FaceEditor';
import type { PlanPick, Selection } from './Plan3D';

const Plan3D = dynamic(() => import('./Plan3D').then((m) => m.Plan3D), {
  ssr: false,
  loading: () => <div className="skeleton h-full w-full rounded-l" aria-hidden />,
});

const DRAFT_KEY = (hallId: string | null) => `kitaplik:plan-taslak:${hallId ?? 'yeni'}`;

type Hist = { past: Plan[]; now: Plan; future: Plan[]; key: string | null; at: number };

function readDraft(hallId: string | null): { plan: Plan; at: number } | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY(hallId));
    if (!raw) return null;
    const o = JSON.parse(raw) as { plan?: string; at?: number };
    const plan = parsePlan(o.plan);
    return plan ? { plan, at: o.at ?? 0 } : null;
  } catch {
    return null;
  }
}

/** Salonu seçer, veri gelince düzenleyiciyi açar. Salon değişince düzenleyici baştan kurulur. */
export function PlanEditor() {
  const halls = useHalls();
  const status = useSyncStatus();
  const [hallId, setHallId] = useState<string | null>(null);
  const hall = halls.find((h) => h.id === hallId) ?? halls.find((h) => h.plan) ?? halls[0] ?? null;
  if (status.phase !== 'ready' && !halls.length)
    return (
      <div className="mx-auto max-w-[1400px] px-4 pt-8" aria-hidden>
        <div className="skeleton h-[60vh] rounded-l" />
      </div>
    );
  return <Editor key={hall?.id ?? 'yeni'} hall={hall} halls={halls} onHall={setHallId} />;
}

function Editor({ hall, halls, onHall }: { hall: Hall | null; halls: Hall[]; onHall: (id: string) => void }) {
  const saved0 = useMemo(() => {
    const p = parsePlan(hall?.plan);
    return p ? serializePlan(p) : '';
  }, [hall?.plan]);
  const [savedJson, setSavedJson] = useState(saved0);
  const [hist, setHist] = useState<Hist | null>(() => {
    const p = parsePlan(hall?.plan);
    return p ? { past: [], now: p, future: [], key: null, at: 0 } : null;
  });
  const [draft, setDraft] = useState(() => {
    const d = readDraft(hall?.id ?? null);
    return d && serializePlan(d.plan) !== saved0 ? d : null;
  });
  const [sel, setSel] = useState<TopSel>({ pieces: [], room: null });
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [path, setPath] = useState<CellPath | null>(null);
  const [tab, setTab] = useState<'plan' | '3d'>('plan');
  const [zoom, setZoom] = useState(1);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [confirmShelves, setConfirmShelves] = useState(false);
  const desktop = useIsDesktop();
  const shelves = useShelves();
  const { fills, countByCode, shelfByCode } = usePlanFills();

  const plan = hist?.now ?? null;
  const json = plan ? serializePlan(plan) : '';
  const dirty = !!plan && json !== savedJson;

  // Kaydedilmemiş taslak cihazda tutulur; kayıtla ya da "At" ile silinir. Sayfa açılınca (henüz hiçbir şey
  // değiştirilmemişken) silinmez: önceki taslak teklif ediliyorken sayfadan çıkılırsa kaybolmasın (H8).
  const edited = !!hist?.past.length;
  useEffect(() => {
    if (!plan) return;
    const t = setTimeout(() => {
      try {
        if (dirty) localStorage.setItem(DRAFT_KEY(hall?.id ?? null), JSON.stringify({ plan: json, at: Date.now() }));
        else if (edited && !draft) localStorage.removeItem(DRAFT_KEY(hall?.id ?? null));
      } catch {
        /* depolama dolu ya da kapalı: taslak tutulmaz */
      }
    }, 500);
    return () => clearTimeout(t);
  }, [json, dirty, plan, hall?.id, edited, draft]);

  useEffect(() => {
    if (!dirty) return;
    const fn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', fn);
    return () => window.removeEventListener('beforeunload', fn);
  }, [dirty]);

  const update = useCallback((fn: (p: Plan) => Plan, key: string | null = null) => {
    setHist((h) => {
      if (!h) return h;
      const next = fn(h.now);
      if (next === h.now) return h;
      const now = Date.now();
      if (key && key === h.key && now - h.at < 1500) return { ...h, now: next, at: now };
      return { past: [...h.past.slice(-79), h.now], now: next, future: [], key, at: now };
    });
  }, []);
  const undo = useCallback(() => setHist((h) => (h && h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future], key: null, at: 0 } : h)), []);
  const redo = useCallback(() => setHist((h) => (h && h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1), key: null, at: 0 } : h)), []);

  const cells = useMemo(() => (plan ? planCells(plan) : new Map<string, CellBox[]>()), [plan]);
  const dups = useMemo(() => (plan ? duplicateCodes(plan) : []), [plan]);
  const allCodes = useMemo(() => {
    const out: string[] = [];
    for (const list of cells.values()) for (const b of list) if (b.code) out.push(b.code);
    return [...new Set(out)];
  }, [cells]);
  const missingShelves = allCodes.filter((c) => !shelfByCode.has(c));

  const primary = plan?.pieces.find((p) => p.id === sel.pieces[sel.pieces.length - 1]) ?? null;
  const selected = plan ? plan.pieces.filter((p) => sel.pieces.includes(p.id)) : [];
  const room = plan?.rooms.find((r) => r.id === sel.room) ?? null;
  const faceSide = primary?.back ? side : 'front';

  const selection: Selection = primary ? { pieceId: primary.id, ...(path && { side: faceSide, ...path }) } : null;

  const codesFor = useCallback((p: Piece) => {
    const list = (cells.get(p.id) ?? []).filter((b) => b.code);
    return list.length ? `${list[0].code} … ${list[list.length - 1].code}` : '';
  }, [cells]);

  // ---------------------------------------------------------------- işlemler

  const setPieces = (ids: string[], fn: (p: Piece) => Piece, key: string | null = null) =>
    update((pl) => ({ ...pl, pieces: pl.pieces.map((p) => (ids.includes(p.id) ? fn(p) : p)) }), key);

  const addPreset = (key: string) => {
    if (!plan) return;
    const pr = PRESETS.find((p) => p.key === key)!;
    const b = planBounds(plan);
    const at = { x: Math.round((b.x0 + b.x1) / 10) * 5, y: Math.round((b.y0 + b.y1) / 10) * 5 };
    const made = pr.make(at, key === 'door' ? '' : nextZone(plan));
    update((pl) => ({ ...pl, pieces: [...pl.pieces, ...made] }));
    setSel({ pieces: made.map((p) => p.id), room: null });
    setPath(null);
    toast.success(`${pr.label} eklendi. Sürükleyip yerine koy.`);
  };

  const addRoom = () => {
    if (!plan) return;
    const b = planBounds(plan);
    const r = { id: uid('r'), label: 'Yeni oda', x: Math.round(b.x1 / 5) * 5 + 20, y: Math.round(b.y0 / 5) * 5, w: 300, d: 300 };
    update((pl) => ({ ...pl, rooms: [...pl.rooms, r] }));
    setSel({ pieces: [], room: r.id });
  };

  const duplicate = () => {
    if (!plan || !selected.length) return;
    const zones = new Set(selected.map((p) => p.zone));
    // Bir bölgenin tamamı seçiliyse (ör. H ada) kopyaya yeni harf; yoksa aynı bölgede numara sürer.
    const whole = zones.size === 1 && plan.pieces.filter((p) => p.zone === selected[0].zone).length === selected.length;
    const z = whole ? nextZone(plan) : null;
    const maxOrder = Math.max(0, ...plan.pieces.map((p) => p.order));
    const copies = selected.map((p, i) => ({ ...clone(p), id: uid(), x: p.x + 40, y: p.y + 40, zone: z ?? p.zone, order: z ? p.order : maxOrder + 1 + i }));
    update((pl) => ({ ...pl, pieces: [...pl.pieces, ...copies] }));
    setSel({ pieces: copies.map((p) => p.id), room: null });
  };

  const remove = () => {
    if (room) {
      update((pl) => ({ ...pl, rooms: pl.rooms.filter((r) => r.id !== room.id) }));
      setSel({ pieces: [], room: null });
      return;
    }
    if (!selected.length) return;
    update((pl) => ({ ...pl, pieces: pl.pieces.filter((p) => !sel.pieces.includes(p.id)) }));
    setSel({ pieces: [], room: null });
    setPath(null);
    toast(`${selected.length > 1 ? `${selected.length} parça` : 'Parça'} kaldırıldı.`, { action: { label: 'Geri al', onClick: undo } });
  };

  /** Seçimi 90° döndürür; birden çok parça seçiliyse grup ortasının etrafında (H ada birlikte döner). */
  const rotate = (dir: 1 | -1 = 1) => {
    if (!selected.length) return;
    const xs = selected.map((p) => p.x);
    const ys = selected.map((p) => p.y);
    const cx = Math.round((Math.min(...xs) + Math.max(...xs)) / 10) * 5;
    const cy = Math.round((Math.min(...ys) + Math.max(...ys)) / 10) * 5;
    setPieces(sel.pieces, (p) => {
      const dx = p.x - cx;
      const dy = p.y - cy;
      const [nx, ny] = dir === 1 ? [-dy, dx] : [dy, -dx];
      return { ...p, x: selected.length > 1 ? cx + nx : p.x, y: selected.length > 1 ? cy + ny : p.y, rot: (((p.rot + dir * 90) % 360) + 360) % 360 as Rot };
    });
  };

  const nudge = (dx: number, dy: number) => {
    if (room) update((pl) => ({ ...pl, rooms: pl.rooms.map((r) => (r.id === room.id ? { ...r, x: r.x + dx, y: r.y + dy } : r)) }), `nudge-r${room.id}`);
    else if (sel.pieces.length) setPieces(sel.pieces, (p) => ({ ...p, x: p.x + dx, y: p.y + dy }), `nudge-${sel.pieces.join()}`);
  };

  const selectZone = () => {
    if (!plan || !primary?.zone) return;
    setSel({ pieces: plan.pieces.filter((p) => p.zone === primary.zone).map((p) => p.id), room: null });
  };

  const save = async () => {
    if (!plan) return;
    setSaving(true);
    try {
      const id = await savePlan(hall?.id ?? null, plan);
      setSavedJson(serializePlan(plan));
      try {
        localStorage.removeItem(DRAFT_KEY(hall?.id ?? null));
      } catch {
        /* yok say */
      }
      if (missingShelves.length && hall)
        toast.success('Plan kaydedildi.', {
          description: `${formatNumber(missingShelves.length)} göz henüz raf olarak yok; kitap atayabilmek için rafları oluştur.`,
          action: { label: 'Rafları oluştur', onClick: () => setConfirmShelves(true) },
          duration: 10000,
        });
      else toast.success('Plan kaydedildi.');
      if (!hall) onHall(id);
    } catch {
      toast.error('Plan kaydedilemedi. Bağlantını kontrol edip yeniden dene.');
    } finally {
      setSaving(false);
    }
  };

  const createShelves = async () => {
    if (!hall || !missingShelves.length) return;
    setCreating(true);
    try {
      await addShelves(hall.id, missingShelves);
      toast.success(`${formatNumber(missingShelves.length)} raf oluşturuldu. Kitapları Raf sayımıyla yerleştirebilirsin.`);
    } catch {
      toast.error('Raflar oluşturulamadı.');
    } finally {
      setCreating(false);
      setConfirmShelves(false);
    }
  };

  // Klavye: geri al / yinele her yerde (yazı alanı dışında).
  useEffect(() => {
    const fn = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [undo, redo]);

  const onTopKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = e.shiftKey ? 25 : 5;
    const k = e.key;
    if (k === 'ArrowLeft') nudge(-step, 0);
    else if (k === 'ArrowRight') nudge(step, 0);
    else if (k === 'ArrowUp') nudge(0, -step);
    else if (k === 'ArrowDown') nudge(0, step);
    else if (k === 'r' || k === 'R') rotate(e.shiftKey ? -1 : 1);
    else if (k === 'Delete' || k === 'Backspace') remove();
    else if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'd') duplicate();
    else if (k === 'Escape') setSel({ pieces: [], room: null });
    else return;
    e.preventDefault();
  };

  const onMove = (kind: 'pieces' | 'room', pos: Map<string, { x: number; y: number }>) => {
    const key = `drag-${[...pos.keys()].join()}`;
    if (kind === 'room') update((pl) => ({ ...pl, rooms: pl.rooms.map((r) => (pos.has(r.id) ? { ...r, ...pos.get(r.id)! } : r)) }), key);
    else update((pl) => ({ ...pl, pieces: pl.pieces.map((p) => (pos.has(p.id) ? { ...p, ...pos.get(p.id)! } : p)) }), key);
  };

  const onPick = (pk: PlanPick | null) => {
    if (!pk) return;
    setSel({ pieces: [pk.pieceId], room: null });
    if (pk.box) {
      setSide(pk.box.side);
      setPath({ band: pk.box.band, col: pk.box.col, cell: pk.box.cell });
    } else setPath(null);
  };

  // ---------------------------------------------------------------- başlangıç (plan yok)

  if (!plan)
    return (
      <Shell hall={hall} halls={halls} onHall={onHall} dirty={false}>
        <div className="mt-6 grid gap-6 rounded-l border border-line bg-raised/70 p-5 md:grid-cols-[1.2fr_1fr] md:p-8">
          <div>
            <h2 className="font-display text-[28px] font-bold leading-tight text-ink">Kütüphaneyi çizelim</h2>
            <p className="mt-2 max-w-[54ch] text-[15px] text-ink-2">
              Önce kuşbakışı yerleşimi kur: odalar, dolaplar, kapı. Sonra her dolabın önünü raflarına göre böl: sütunları birleştir ya da ayır, katları ekle, pencere gibi boşlukları işaretle.
              Raf kodları (A1-6 gibi) kendiliğinden çıkar; 3D görünüm aynı veriden oluşur.
            </p>
            {draft ? (
              <p className="mt-4 rounded-m border border-amber/50 bg-amber/10 p-3 t-ui text-ink">
                Bu cihazda kaydedilmemiş bir taslağın var.{' '}
                <button type="button" className="font-bold text-gold underline underline-offset-4" onClick={() => setHist({ past: [], now: draft.plan, future: [], key: null, at: 0 })}>
                  Taslağı aç
                </button>
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-3">
            <Button size="l" onClick={() => setHist({ past: [], now: draftPlan(), future: [], key: null, at: 0 })} icon={<Layers className="h-5 w-5" aria-hidden />}>
              Krokinden taslakla başla
            </Button>
            <p className="t-ui-s text-muted">Gönderdiğin rehbere göre: A uzun duvar (Raf 1), B küp dolap (Raf 2), C kapı yanı (Raf 3), D ve E H adalar, F Boyut / Hasan Ali Yücel bölümü. Ölçüler tahmini; hepsi düzenlenebilir.</p>
            <Button
              variant="secondary"
              onClick={() => setHist({ past: [], now: { v: 1, wallH: 260, rooms: [{ id: uid('r'), label: 'Oda', x: 0, y: 0, w: 400, d: 500 }], pieces: [] }, future: [], key: null, at: 0 })}
            >
              Boş plan
            </Button>
          </div>
        </div>
      </Shell>
    );

  const view3d = <Plan3D plan={plan} fills={fills} selection={selection} onPick={onPick} className="h-full w-full" />;
  const top = (
    <TopView
      plan={plan}
      sel={sel}
      onSelect={(s) => {
        setSel(s);
        if (s.pieces[s.pieces.length - 1] !== primary?.id) setPath(null);
      }}
      onMove={onMove}
      onKey={onTopKey}
      zoom={zoom}
      codesFor={codesFor}
      className="h-full"
    />
  );

  return (
    <Shell
      hall={hall}
      halls={halls}
      onHall={onHall}
      dirty={dirty}
      actions={
        <>
          <Tool label="Geri al (Ctrl+Z)" onClick={undo} disabled={!hist?.past.length}>
            <Undo2 className="h-4.5 w-4.5" aria-hidden />
          </Tool>
          <Tool label="Yinele (Ctrl+Y)" onClick={redo} disabled={!hist?.future.length}>
            <Redo2 className="h-4.5 w-4.5" aria-hidden />
          </Tool>
          <Button onClick={save} loading={saving} disabled={!dirty} icon={<Save className="h-4.5 w-4.5" aria-hidden />}>
            {dirty ? 'Kaydet' : 'Kaydedildi'}
          </Button>
        </>
      }
    >
      {draft && !dirty && hist && !hist.past.length ? (
        <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-m border border-amber/50 bg-amber/10 px-3 py-2 t-ui text-ink">
          Bu cihazda kaydedilmemiş bir taslağın var.
          <button type="button" className="min-h-11 font-bold text-gold underline underline-offset-4" onClick={() => {
              update(() => draft.plan);
              setDraft(null);
            }}>
            Taslağı aç
          </button>
          <button
            type="button"
            className="min-h-11 text-ink-2 underline underline-offset-4"
            onClick={() => {
              setDraft(null);
              try {
                localStorage.removeItem(DRAFT_KEY(hall?.id ?? null));
              } catch {
                /* yok say */
              }
            }}
          >
            At
          </button>
        </p>
      ) : null}

      {/* Araç çubuğu: ekle + seçim işlemleri */}
      <div className="-mx-4 mt-3 flex items-center gap-1.5 overflow-x-auto border-y border-line bg-bg px-4 py-2 md:mx-0 md:rounded-m md:border">
        <span className="shrink-0 pr-1 t-eyebrow text-muted">Ekle</span>
        {PRESETS.map((p) => (
          <button key={p.key} type="button" onClick={() => addPreset(p.key)} title={p.hint} className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-m border border-line-strong px-3 t-ui-s font-bold text-ink hover:border-gold hover:text-gold-bright">
            <Plus className="h-3.5 w-3.5" aria-hidden /> {p.label}
          </button>
        ))}
        <button type="button" onClick={addRoom} className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-m border border-dashed border-line-strong px-3 t-ui-s font-bold text-ink-2 hover:border-gold hover:text-ink">
          <SquareDashed className="h-3.5 w-3.5" aria-hidden /> Oda
        </button>
        <span className="mx-1 h-7 w-px shrink-0 bg-line" aria-hidden />
        <Tool label="Döndür (R)" onClick={() => rotate(1)} disabled={!selected.length}>
          <RotateCw className="h-4.5 w-4.5" aria-hidden />
        </Tool>
        <Tool label="Çoğalt (Ctrl+D)" onClick={duplicate} disabled={!selected.length}>
          <Copy className="h-4.5 w-4.5" aria-hidden />
        </Tool>
        <Tool label="Bölgedeki tüm parçaları seç" onClick={selectZone} disabled={!primary?.zone}>
          <Layers className="h-4.5 w-4.5" aria-hidden />
        </Tool>
        <Tool label="Kaldır (Delete)" onClick={remove} disabled={!selected.length && !room} danger>
          <Trash2 className="h-4.5 w-4.5" aria-hidden />
        </Tool>
        <span className="mx-1 h-7 w-px shrink-0 bg-line" aria-hidden />
        <Tool label="Uzaklaş" onClick={() => setZoom((z) => Math.max(1, z / 1.5))} disabled={zoom <= 1}>
          <ZoomOut className="h-4.5 w-4.5" aria-hidden />
        </Tool>
        <Tool label="Yakınlaş" onClick={() => setZoom((z) => Math.min(4, z * 1.5))} disabled={zoom >= 4}>
          <ZoomIn className="h-4.5 w-4.5" aria-hidden />
        </Tool>
      </div>

      {/* Plan ve 3D: masaüstünde yan yana, telefonda sekme */}
      {desktop ? (
        <div className="mt-3 grid h-[min(62vh,640px)] grid-cols-2 gap-3">
          {top}
          {view3d}
        </div>
      ) : (
        <>
          <div role="tablist" aria-label="Görünüm" className="mt-3 grid grid-cols-2 rounded-m border border-line p-1">
            {(['plan', '3d'] as const).map((t) => (
              <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className={cn('min-h-11 rounded-s t-ui font-bold', tab === t ? 'bg-gold text-on-gold' : 'text-ink-2')}>
                {t === 'plan' ? 'Kuşbakışı' : '3D'}
              </button>
            ))}
          </div>
          <div className="mt-2 h-[58vh]">{tab === 'plan' ? top : view3d}</div>
        </>
      )}

      {/* İnceleyici + dolap yüzü */}
      <div className="mt-4 grid gap-4 pb-16 lg:grid-cols-[340px_1fr]">
        <aside className="flex flex-col gap-3">
          {primary && selected.length === 1 ? (
            <PieceInspector
              p={primary}
              codes={codesFor(primary)}
              boxes={cells.get(primary.id) ?? []}
              countByCode={countByCode}
              onChange={(fn, key) => setPieces([primary.id], fn, key)}
            />
          ) : selected.length > 1 ? (
            <Card title={`${formatNumber(selected.length)} parça seçili`}>
              <p className="t-ui-s text-muted">Sürükleyince birlikte taşınır, döndürünce grup olarak döner. Shift ile tıklayarak seçime ekleyip çıkarabilirsin.</p>
              <TextField label="Bölge harfi" value={selected.every((p) => p.zone === selected[0].zone) ? selected[0].zone : ''} max={3} upper onCommit={(v) => setPieces(sel.pieces, (p) => ({ ...p, zone: v }))} />
            </Card>
          ) : room ? (
            <Card title="Oda">
              <TextField label="Ad" value={room.label} max={60} onCommit={(v) => update((pl) => ({ ...pl, rooms: pl.rooms.map((r) => (r.id === room.id ? { ...r, label: v } : r)) }))} />
              {(['x', 'y', 'w', 'd'] as const).map((k) => (
                <NumField
                  key={k}
                  label={{ x: 'Konum (doğu)', y: 'Konum (güney)', w: 'En (doğu-batı)', d: 'Boy (kuzey-güney)' }[k]}
                  value={room[k]}
                  onCommit={(v) => update((pl) => ({ ...pl, rooms: pl.rooms.map((r) => (r.id === room.id ? { ...r, [k]: k === 'w' || k === 'd' ? Math.max(20, v) : v } : r)) }))}
                />
              ))}
            </Card>
          ) : (
            <Card title="Plan">
              <p className="t-ui text-ink-2">
                {formatNumber(plan.pieces.filter((p) => p.kind === 'cabinet').length)} dolap · {formatNumber(allCodes.length)} raf gözü
              </p>
              <p className="t-ui-s text-muted">Bir dolabı seç: kuşbakışında ya da 3D görünümde dokun. Sürükle-bırak 5 cm’ye oturur; ok tuşları 5 cm (Shift ile 25 cm) taşır.</p>
              <NumField label="Duvar yüksekliği" value={plan.wallH} onCommit={(v) => update((pl) => ({ ...pl, wallH: Math.min(600, Math.max(100, v)) }))} />
            </Card>
          )}

          {dups.length ? (
            <p className="rounded-m border border-coral/50 bg-coral/10 p-3 t-ui text-ink" role="alert">
              Aynı kod birden çok gözde: <strong className="tabular-nums">{dups.slice(0, 8).join(', ')}</strong>
              {dups.length > 8 ? ` ve ${dups.length - 8} kod daha` : ''}. Elle verdiğin kodları ya da bölge harflerini kontrol et.
            </p>
          ) : null}

          <Card title="Raflarla bağ">
            <p className="t-ui-s text-muted">Göz kodu raf koduyla aynıysa o raftaki kitaplar 3D’de görünür.</p>
            <p className="t-ui text-ink-2">
              {formatNumber(allCodes.length - missingShelves.length)} / {formatNumber(allCodes.length)} göz bir rafa bağlı
              {shelves.length ? ` · ${formatNumber(shelves.length)} raf tanımlı` : ''}
            </p>
            {missingShelves.length ? (
              <Button variant="secondary" size="s" className="h-11" disabled={dirty || !hall} onClick={() => setConfirmShelves(true)} title={dirty || !hall ? 'Önce planı kaydet' : undefined}>
                {formatNumber(missingShelves.length)} rafı plandan oluştur
              </Button>
            ) : null}
            {missingShelves.length && (dirty || !hall) ? <p className="t-ui-s text-muted">Önce planı kaydet.</p> : null}
            <Link href="/mekan" className="inline-flex min-h-11 items-center gap-1 t-ui-s font-bold text-gold">
              Kütüphane sayfasında gör <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Card>
        </aside>

        <section className="order-first min-w-0 rounded-l border border-line bg-raised/40 p-3 md:p-4 lg:order-none" aria-label="Dolabın önü">
          {primary && primary.kind === 'cabinet' && selected.length === 1 ? (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-[22px] font-bold text-ink">
                  {primary.zone || '?'} <span className="font-serif text-[16px] font-normal text-ink-2">{primary.label}</span>
                </h3>
                {primary.back ? (
                  <div role="tablist" aria-label="Yüz" className="flex rounded-m border border-line p-0.5">
                    {(['front', 'back'] as const).map((s) => (
                      <button key={s} role="tab" type="button" aria-selected={faceSide === s} onClick={() => {
                          setSide(s);
                          setPath(null);
                        }} className={cn('min-h-10 rounded-s px-4 t-ui-s font-bold', faceSide === s ? 'bg-gold text-on-gold' : 'text-ink-2')}>
                        {s === 'front' ? 'Ön yüz' : 'Arka yüz'}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <FaceEditor
                piece={primary}
                side={faceSide}
                boxes={cells.get(primary.id) ?? []}
                path={path}
                counts={countByCode}
                onPath={setPath}
                onChange={(f, p, key) => {
                  setPieces([primary.id], (x) => (faceSide === 'front' ? { ...x, front: f } : { ...x, back: f }), key ?? null);
                  setPath(p);
                }}
              />
            </>
          ) : (
            <div className="grid min-h-48 place-items-center p-6 text-center">
              <p className="max-w-[44ch] t-ui text-ink-2">{primary?.kind === 'door' ? 'Kapının rafı yok; yalnız konumu ve yönü var.' : 'Bir dolap seçince önü burada açılır: sütunları, katları ve gözleri buradan düzenlersin.'}</p>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmShelves}
        onOpenChange={setConfirmShelves}
        title={`${formatNumber(missingShelves.length)} raf oluşturulsun mu?`}
        description={`Plandaki ${missingShelves.slice(0, 4).join(', ')}${missingShelves.length > 4 ? '…' : ''} kodları “${hall?.name ?? ''}” salonuna raf olarak eklenir. Kitaplara dokunulmaz; raflar sonra tek tek silinebilir.`}
        confirmLabel="Rafları oluştur"
        busy={creating}
        onConfirm={createShelves}
      />
    </Shell>
  );
}

function Shell({ hall, halls, onHall, dirty, actions, children }: { hall: Hall | null; halls: Hall[]; onHall: (id: string) => void; dirty: boolean; actions?: ReactNode; children: ReactNode }) {
  return (
    <>
      <PageHead
        id="plan"
        title="Kütüphane planı"
        word={WORDS.plan}
        plate="vavassore"
        back={{ href: '/panel', label: 'Panel' }}
        inner="max-w-[1400px] px-4 md:px-6"
        lede={
          <Link href="/panel/plan/demo" className="inline-flex min-h-11 items-center gap-1.5 font-sans t-ui-s font-bold text-gold hover:text-gold-bright">
            <PlayCircle className="h-4 w-4" aria-hidden /> Yerleştirme animasyonu demosu
          </Link>
        }
        actions={
          <div className="flex items-center gap-1.5">
            {dirty ? <span className="mr-1 t-ui-s text-amber">Kaydedilmedi</span> : null}
            {actions}
          </div>
        }
      >
          {halls.length > 1 ? (
            <label className="mt-1 flex items-center gap-2 t-ui text-ink-2">
              Salon
              <select
                value={hall?.id ?? ''}
                disabled={dirty}
                title={dirty ? 'Önce kaydet' : undefined}
                onChange={(e) => onHall(e.target.value)}
                className="min-h-11 rounded-s border border-input bg-card px-2 text-ink"
              >
                {halls.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                    {h.plan ? '' : ' (plansız)'}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
      </PageHead>
      <div className="mx-auto max-w-[1400px] px-4 md:px-6">{children}</div>
    </>
  );
}

function Tool({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-m transition-colors disabled:opacity-35', danger ? 'text-coral hover:bg-coral/10' : 'text-ink-2 hover:bg-card hover:text-ink')}
    >
      {children}
    </button>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-l border border-line bg-raised/70 p-3">
      <h3 className="font-serif text-[17px] font-medium text-ink">{title}</h3>
      {children}
    </section>
  );
}

function TextField({ label, value, onCommit, max = 60, upper }: { label: string; value: string; onCommit: (v: string) => void; max?: number; upper?: boolean }) {
  const commit = (el: HTMLInputElement) => {
    const v = upper ? el.value.trim().toLocaleUpperCase('tr-TR') : el.value.trim();
    el.value = v;
    if (v !== value) onCommit(v);
  };
  return (
    <label className="flex min-h-11 items-center justify-between gap-2 rounded-s border border-line px-2">
      <span className="shrink-0 t-ui text-ink-2">{label}</span>
      <input
        key={value}
        defaultValue={value}
        maxLength={max}
        onBlur={(e) => commit(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit(e.currentTarget);
        }}
        className={cn('h-9 min-w-0 flex-1 rounded-s border border-input bg-card px-2 text-right text-[15px] text-ink outline-none focus:border-gold', upper && 'font-bold uppercase')}
      />
    </label>
  );
}

const DIRS: { rot: Rot; label: string; icon: ReactNode }[] = [
  { rot: 180, label: 'Kuzeye', icon: <ArrowUp className="h-4 w-4" aria-hidden /> },
  { rot: 90, label: 'Batıya', icon: <ArrowLeft className="h-4 w-4" aria-hidden /> },
  { rot: 270, label: 'Doğuya', icon: <ArrowRight className="h-4 w-4" aria-hidden /> },
  { rot: 0, label: 'Güneye', icon: <ArrowDown className="h-4 w-4" aria-hidden /> },
];

function PieceInspector({
  p,
  codes,
  boxes,
  countByCode,
  onChange,
}: {
  p: Piece;
  codes: string;
  boxes: CellBox[];
  countByCode: Map<string, number>;
  onChange: (fn: (p: Piece) => Piece, key?: string | null) => void;
}) {
  const door = p.kind === 'door';
  const coded = boxes.filter((b) => b.code);
  const books = coded.reduce((s, b) => s + (countByCode.get(normCode(b.code)) ?? 0), 0);
  return (
    <Card title={door ? 'Kapı' : `Dolap ${p.zone || '?'}`}>
      {!door ? (
        <p className="t-ui-s tabular-nums text-muted">
          {codes ? `${codes} · ` : ''}
          {formatNumber(coded.length)} göz{books ? ` · ${formatNumber(books)} kitap` : ''}
        </p>
      ) : null}
      <TextField label="Ad" value={p.label} onCommit={(v) => onChange((x) => ({ ...x, label: v }))} />
      {!door ? (
        <>
          <TextField label="Bölge harfi" value={p.zone} max={3} upper onCommit={(v) => onChange((x) => ({ ...x, zone: v }))} />
          <NumField label="Bölgedeki sırası" suffix="" step={1} value={p.order} onCommit={(v) => onChange((x) => ({ ...x, order: Math.max(0, Math.round(v)) }))} />
        </>
      ) : null}
      <div>
        <p className="mb-1 t-ui-s text-muted">Önü hangi yöne bakıyor</p>
        <div className="grid grid-cols-4 gap-1">
          {DIRS.map((d) => (
            <button
              key={d.rot}
              type="button"
              aria-pressed={p.rot === d.rot}
              onClick={() => onChange((x) => ({ ...x, rot: d.rot }))}
              className={cn('flex min-h-11 flex-col items-center justify-center rounded-s border t-ui-s', p.rot === d.rot ? 'border-gold bg-gold/15 font-bold text-ink' : 'border-line text-ink-2 hover:border-line-strong')}
            >
              {d.icon}
              {d.label}
            </button>
          ))}
        </div>
      </div>
      <NumField label="Konum (doğu)" value={p.x} onCommit={(v) => onChange((x) => ({ ...x, x: v }))} />
      <NumField label="Konum (güney)" value={p.y} onCommit={(v) => onChange((x) => ({ ...x, y: v }))} />
      <NumField label={door ? 'Genişlik' : 'En'} value={p.w} onCommit={(v) => onChange((x) => ({ ...x, w: Math.min(3000, Math.max(5, v)) }))} />
      {!door ? (
        <>
          <NumField label="Derinlik" value={p.d} onCommit={(v) => onChange((x) => ({ ...x, d: Math.min(500, Math.max(2, v)) }))} />
          <NumField label="Yükseklik" value={p.h} onCommit={(v) => onChange((x) => ({ ...x, h: Math.min(600, Math.max(5, v)) }))} />
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-s border border-line px-2">
            <span className="t-ui text-ink-2">
              İki yüzlü
              <span className="block t-ui-s text-muted">Arkasında da raf var (ada, ara dolap)</span>
            </span>
            <input
              type="checkbox"
              checked={!!p.back}
              onChange={(e) => {
                const on = e.currentTarget.checked;
                onChange((x) => ({ ...x, back: on ? clone(x.front) : null }));
              }}
              className="h-5 w-5 accent-[var(--gold)]"
            />
          </label>
          <button
            type="button"
            className="min-h-11 rounded-s border border-dashed border-line-strong px-3 text-left t-ui-s text-ink-2 hover:border-gold hover:text-ink"
            onClick={() => onChange((x) => ({ ...x, front: face(band(1, 1)), back: x.back ? face(band(1, 1)) : null }))}
          >
            Önü sıfırla (tek göz)
          </button>
        </>
      ) : null}
    </Card>
  );
}
