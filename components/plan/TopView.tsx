'use client';
// Kuşbakışı plan düzenleyici (K-30): odalar ve dolaplar sürüklenir, 5 cm'ye oturur.
// Klavye: ok tuşları 5 cm (Shift 25), R döndürür, Delete siler.
import { useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react';
import { footprint, frontNormal, planBounds, type Piece, type Plan, type Room } from '@/lib/plan/model';
import { cn } from '@/lib/utils';

export type TopSel = { pieces: string[]; room: string | null };

const SNAP = 5;
const snap = (v: number) => Math.round(v / SNAP) * SNAP;

type Drag = {
  kind: 'pieces' | 'room';
  ids: string[];
  sx: number;
  sy: number;
  start: Map<string, { x: number; y: number }>;
  moved: boolean;
};

export function TopView({
  plan,
  sel,
  onSelect,
  onMove,
  onKey,
  zoom = 1,
  codesFor,
  className,
}: {
  plan: Plan;
  sel: TopSel;
  onSelect: (s: TopSel) => void;
  /** Sürükleme: kimlik → yeni merkez (oda için sol-üst). `done` bırakınca true. */
  onMove: (kind: 'pieces' | 'room', pos: Map<string, { x: number; y: number }>, done: boolean) => void;
  onKey: (e: KeyboardEvent<SVGSVGElement>) => void;
  zoom?: number;
  /** Parça başına ilk–son raf kodu (etiket için). */
  codesFor?: (p: Piece) => string;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  const [dragging, setDragging] = useState(false);
  const b = planBounds(plan);
  const pad = 40;
  const vb = { x: b.x0 - pad, y: b.y0 - pad, w: b.x1 - b.x0 + pad * 2, h: b.y1 - b.y0 + pad * 2 };

  const toPlan = (e: { clientX: number; clientY: number }) => {
    const el = svg.current;
    const m = el?.getScreenCTM();
    if (!el || !m) return { x: 0, y: 0 };
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const r = pt.matrixTransform(m.inverse());
    return { x: r.x, y: r.y };
  };

  const begin = (e: RPointerEvent, kind: Drag['kind'], id: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const multi = e.shiftKey || e.metaKey || e.ctrlKey;
    let ids: string[];
    if (kind === 'room') {
      ids = [id];
      onSelect({ pieces: [], room: id });
    } else {
      const already = sel.pieces.includes(id);
      ids = multi ? (already ? sel.pieces.filter((x) => x !== id) : [...sel.pieces, id]) : already ? sel.pieces : [id];
      onSelect({ pieces: ids, room: null });
      if (multi && already) return;
    }
    const p = toPlan(e);
    const start = new Map<string, { x: number; y: number }>();
    if (kind === 'room') {
      const r = plan.rooms.find((x) => x.id === id);
      if (r) start.set(id, { x: r.x, y: r.y });
    } else for (const pid of ids) {
      const pc = plan.pieces.find((x) => x.id === pid);
      if (pc) start.set(pid, { x: pc.x, y: pc.y });
    }
    drag.current = { kind, ids, sx: p.x, sy: p.y, start, moved: false };
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const move = (e: RPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = toPlan(e);
    const dx = snap(p.x - d.sx);
    const dy = snap(p.y - d.sy);
    if (!d.moved && Math.abs(dx) < SNAP && Math.abs(dy) < SNAP) return;
    if (!d.moved) setDragging(true);
    d.moved = true;
    const out = new Map<string, { x: number; y: number }>();
    for (const [id, s] of d.start) out.set(id, { x: s.x + dx, y: s.y + dy });
    onMove(d.kind, out, false);
  };

  const end = (e: RPointerEvent) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d?.moved) return;
    const p = toPlan(e);
    const out = new Map<string, { x: number; y: number }>();
    for (const [id, s] of d.start) out.set(id, { x: s.x + snap(p.x - d.sx), y: s.y + snap(p.y - d.sy) });
    onMove(d.kind, out, true);
  };

  const grid: number[] = [];
  for (let g = Math.ceil(vb.x / 50) * 50; g < vb.x + vb.w; g += 50) grid.push(g);
  const gridY: number[] = [];
  for (let g = Math.ceil(vb.y / 50) * 50; g < vb.y + vb.h; g += 50) gridY.push(g);
  const unit = Math.max(vb.w, vb.h) / 100; // ~1% of span: çizgi ve yazı ölçüsü

  return (
    <div className={cn('overflow-auto rounded-l border border-line bg-sunken', className)}>
      <svg
        ref={svg}
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%`, touchAction: dragging ? 'none' : 'pan-x pan-y' }}
        className="block max-w-none select-none outline-none focus-visible:ring-2 focus-visible:ring-gold"
        tabIndex={0}
        role="application"
        aria-label="Kuşbakışı plan. Bir dolabı seçip ok tuşlarıyla taşı, R ile döndür, Delete ile sil."
        onKeyDown={onKey}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onPointerDown={(e) => {
          if (e.target === svg.current) onSelect({ pieces: [], room: null });
        }}
      >
        <g aria-hidden>
          {grid.map((g) => (
            <line key={`x${g}`} x1={g} x2={g} y1={vb.y} y2={vb.y + vb.h} stroke="var(--color-line)" strokeWidth={g % 100 ? unit * 0.06 : unit * 0.14} />
          ))}
          {gridY.map((g) => (
            <line key={`y${g}`} y1={g} y2={g} x1={vb.x} x2={vb.x + vb.w} stroke="var(--color-line)" strokeWidth={g % 100 ? unit * 0.06 : unit * 0.14} />
          ))}
        </g>
        {plan.rooms.map((r) => (
          <RoomRect key={r.id} r={r} on={sel.room === r.id} unit={unit} onDown={(e) => begin(e, 'room', r.id)} />
        ))}
        {plan.pieces.map((p) => (
          <PieceRect key={p.id} p={p} on={sel.pieces.includes(p.id)} unit={unit} codes={codesFor?.(p)} onDown={(e) => begin(e, 'pieces', p.id)} />
        ))}
        {/* Pusula: kuzey yukarı */}
        <g transform={`translate(${vb.x + unit * 5} ${vb.y + unit * 5})`} aria-hidden>
          <path d={`M0 ${-unit * 3} L${unit * 1.4} ${unit * 1.6} L0 ${unit * 0.8} L${-unit * 1.4} ${unit * 1.6}Z`} fill="var(--gold)" />
          <text y={unit * 4.6} textAnchor="middle" fontSize={unit * 2.2} fill="var(--color-muted)" fontFamily="var(--font-sans)" fontWeight={700}>
            K
          </text>
        </g>
      </svg>
    </div>
  );
}

/** Etiketi kutuya sığacak kadar kısaltır (yaklaşık harf genişliğiyle). */
const fit = (s: string, chars: number) => (s.length <= chars ? s : `${s.slice(0, Math.max(1, Math.floor(chars) - 1))}…`);

function RoomRect({ r, on, unit, onDown }: { r: Room; on: boolean; unit: number; onDown: (e: RPointerEvent) => void }) {
  return (
    <g onPointerDown={onDown} className="cursor-move">
      <rect x={r.x} y={r.y} width={r.w} height={r.d} fill="var(--color-raised)" stroke={on ? 'var(--gold)' : 'var(--color-line-strong)'} strokeWidth={unit * (on ? 0.5 : 0.3)} strokeDasharray={on ? `${unit} ${unit * 0.6}` : undefined} />
      {r.label ? (
        <text x={r.x + unit * 1.5} y={r.y + r.d - unit * 1.5} fontSize={unit * 2} fill="var(--color-muted)" fontFamily="var(--font-sans)" pointerEvents="none">
          {fit(r.label, (r.w - unit * 3) / (unit * 1.05))}
        </text>
      ) : null}
    </g>
  );
}

function PieceRect({ p, on, unit, codes, onDown }: { p: Piece; on: boolean; unit: number; codes?: string; onDown: (e: RPointerEvent) => void }) {
  const f = footprint(p);
  const [nx, ny] = frontNormal(p.rot);
  // Ön kenar: dışa bakan yüzün çizgisi.
  const fe =
    nx === 1 ? [f.x1, f.y0, f.x1, f.y1] : nx === -1 ? [f.x0, f.y0, f.x0, f.y1] : ny === 1 ? [f.x0, f.y1, f.x1, f.y1] : [f.x0, f.y0, f.x1, f.y0];
  const be = p.back ? (nx === 1 ? [f.x0, f.y0, f.x0, f.y1] : nx === -1 ? [f.x1, f.y0, f.x1, f.y1] : ny === 1 ? [f.x0, f.y0, f.x1, f.y0] : [f.x0, f.y1, f.x1, f.y1]) : null;
  const door = p.kind === 'door';
  const vertical = f.D > f.W;
  const short = Math.min(f.W, f.D);
  const fs = Math.max(unit * 1.6, Math.min(short * 0.7, unit * 4));
  const cx = (f.x0 + f.x1) / 2;
  const cy = (f.y0 + f.y1) / 2;
  const title = door ? 'Kapı' : `${p.zone || '?'}${p.label ? ` · ${p.label}` : ''}${codes ? ` (${codes})` : ''}`;
  return (
    <g onPointerDown={onDown} className="cursor-move" role="button" aria-pressed={on} aria-label={title}>
      <title>{title}</title>
      {door ? (
        <>
          <rect x={f.x0} y={f.y0} width={f.W} height={f.D} fill="var(--color-bg)" stroke="var(--color-muted)" strokeWidth={unit * 0.25} />
          {/* Kapı açılış yayı, odanın içine (ön yüz tarafına) */}
          <path
            d={
              vertical
                ? `M${fe[0]} ${f.y0} L${fe[0]} ${f.y1} A ${f.D} ${f.D} 0 0 ${nx >= 0 ? 0 : 1} ${fe[0] + nx * f.D} ${f.y0} Z`
                : `M${f.x0} ${fe[1]} L${f.x1} ${fe[1]} A ${f.W} ${f.W} 0 0 ${ny >= 0 ? 1 : 0} ${f.x0} ${fe[1] + ny * f.W} Z`
            }
            fill="color-mix(in oklab, var(--color-muted) 10%, transparent)"
            stroke="var(--color-muted)"
            strokeWidth={unit * 0.2}
            strokeDasharray={`${unit * 0.8} ${unit * 0.5}`}
          />
        </>
      ) : (
        <>
          <rect x={f.x0} y={f.y0} width={f.W} height={f.D} fill={on ? 'color-mix(in oklab, var(--gold) 28%, var(--color-card))' : 'var(--color-card)'} stroke={on ? 'var(--gold)' : 'var(--color-ink-2)'} strokeWidth={unit * (on ? 0.45 : 0.25)} />
          <line x1={fe[0]} y1={fe[1]} x2={fe[2]} y2={fe[3]} stroke="var(--gold)" strokeWidth={unit * 0.9} strokeLinecap="butt" />
          {be ? <line x1={be[0]} y1={be[1]} x2={be[2]} y2={be[3]} stroke="var(--gold)" strokeWidth={unit * 0.9} opacity={0.55} /> : null}
          <text
            x={cx}
            y={cy}
            fontSize={fs}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--color-ink)"
            fontFamily="var(--font-display)"
            fontWeight={700}
            pointerEvents="none"
            transform={vertical && short < fs * 1.2 ? `rotate(-90 ${cx} ${cy})` : undefined}
          >
            {p.zone || '?'}
          </text>
        </>
      )}
      {/* Dokunma hedefi: ince dolaplar da parmakla tutulabilsin */}
      <rect x={cx - Math.max(f.W, unit * 6) / 2} y={cy - Math.max(f.D, unit * 6) / 2} width={Math.max(f.W, unit * 6)} height={Math.max(f.D, unit * 6)} fill="transparent" />
    </g>
  );
}
