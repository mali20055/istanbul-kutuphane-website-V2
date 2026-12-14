'use client';
// Dolap yüzü düzenleyici (K-30): önden görünüş. Göze dokun, sonra böl / birleştir / boşluk yap.
// Bölge (yatay kuşak) her biri kendi sütun düzenine sahip: "altta iki sütun, üstte birleşik tek sütun".
import { useId, type CSSProperties, type ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { CellBox, Face, Piece } from '@/lib/plan/model';
import {
  canMergeBandUp,
  clampPath,
  mergeBandUp,
  mergeCellUp,
  mergeColumnRight,
  removeBand,
  removeColumn,
  setBandLevels,
  setCellCode,
  setColumnCount,
  setLevelCount,
  setSize,
  splitBand,
  splitCell,
  splitColumn,
  toggleVoid,
  type CellPath,
} from '@/lib/plan/ops';
import { formatNumber } from '@/lib/format/number';
import { cn } from '@/lib/utils';

const sum = (a: number[]) => a.reduce((s, v) => s + v, 0) || 1;
const cm = (v: number) => `${formatNumber(Math.round(v))} cm`;

export function FaceEditor({
  piece,
  side,
  boxes,
  path,
  counts,
  onPath,
  onChange,
}: {
  piece: Piece;
  side: 'front' | 'back';
  /** Bu parçanın kodlu gözleri (planCells). */
  boxes: CellBox[];
  path: CellPath | null;
  /** Raf koduna göre kitap sayısı. */
  counts?: Map<string, number>;
  onPath: (p: CellPath | null) => void;
  onChange: (f: Face, path: CellPath | null) => void;
}) {
  const f = (side === 'front' ? piece.front : piece.back) ?? piece.front;
  const sel = path ? clampPath(f, path) : null;
  const codeAt = new Map(boxes.filter((b) => b.side === side).map((b) => [`${b.band}:${b.col}:${b.cell}`, b]));
  const maxCols = Math.max(...f.bands.map((b) => b.cols.length));
  const levels = f.bands.reduce((s, b) => s + Math.max(...b.cols.map((c) => c.cells.length)), 0);
  const apply = (next: Face, p: CellPath | null = sel) => onChange(next, p ? clampPath(next, p) : null);

  const bandH = (bi: number) => (f.bands[bi].h / sum(f.bands.map((b) => b.h))) * piece.h;
  const colW = (bi: number, ci: number) => (f.bands[bi].cols[ci].w / sum(f.bands[bi].cols.map((c) => c.w))) * piece.w;
  const cellH = (p: CellPath) => {
    const list = f.bands[p.band].cols[p.col].cells;
    return (list[p.cell].h / sum(list.map((k) => k.h))) * bandH(p.band);
  };

  const b = sel ? f.bands[sel.band] : null;
  const c = sel && b ? b.cols[sel.col] : null;
  const k = sel && c ? c.cells[sel.cell] : null;
  const box = sel ? codeAt.get(`${sel.band}:${sel.col}:${sel.cell}`) : undefined;

  return (
    <div>
      <div className="overflow-x-auto pb-1">
        <div
          className="mx-auto flex flex-col-reverse gap-[3px] rounded-s border-[5px] border-[#5a3a22] bg-[#5a3a22] p-0"
          style={{ aspectRatio: `${piece.w} / ${piece.h}`, minWidth: `${Math.max(maxCols * 48, 260)}px`, minHeight: `${Math.max(levels * 42, 160)}px`, maxHeight: '62vh' }}
          role="grid"
          aria-label={`${side === 'front' ? 'Ön' : 'Arka'} yüz: ${f.bands.length} bölge`}
        >
          {f.bands.map((band, bi) => (
            <div key={bi} className={cn('flex gap-[3px]', sel?.band === bi && 'outline outline-2 outline-offset-1 outline-gold/40')} style={{ flex: `${band.h} 1 0` }}>
              {band.cols.map((col, ci) => (
                <div key={ci} className="flex min-w-0 flex-col-reverse gap-[3px]" style={{ flex: `${col.w} 1 0` }}>
                  {col.cells.map((cell, ki) => {
                    const bx = codeAt.get(`${bi}:${ci}:${ki}`);
                    const on = sel?.band === bi && sel.col === ci && sel.cell === ki;
                    const n = bx?.code ? counts?.get(bx.code) : undefined;
                    return (
                      <button
                        key={ki}
                        type="button"
                        onClick={() => onPath({ band: bi, col: ci, cell: ki })}
                        aria-pressed={on}
                        aria-label={cell.void ? 'Boşluk (raf değil)' : `Göz ${bx?.code ?? ''}${n ? `, ${n} kitap` : ''}`}
                        className={cn(
                          'relative flex min-h-0 min-w-0 flex-col items-center justify-center overflow-hidden rounded-[2px] px-0.5 text-center transition-colors',
                          cell.void ? 'void-cell text-muted' : 'bg-[#e9dcc3] text-[#2a1d12] hover:bg-[#f4ead6]',
                          on && 'z-10 !bg-gold text-on-gold ring-2 ring-gold-bright',
                        )}
                        style={{ flex: `${cell.h} 1 0` } as CSSProperties}
                      >
                        {cell.void ? (
                          <span className="t-ui-s">boşluk</span>
                        ) : (
                          <>
                            <span className={cn('font-sans text-[13px] font-bold leading-none tabular-nums', bx && bx.code !== bx.auto && 'underline decoration-dotted underline-offset-2')}>{bx?.code}</span>
                            {n ? <span className="mt-0.5 text-[11px] leading-none tabular-nums opacity-75">{formatNumber(n)}</span> : null}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-1 text-center t-ui-s text-muted">
        {side === 'front' ? 'Önden' : 'Arkadan'} bakış · {cm(piece.w)} × {cm(piece.h)} · {f.bands.length} bölge · {formatNumber(boxes.filter((x) => x.side === side && x.code).length)} göz
      </p>

      {!sel || !b || !c || !k ? (
        <div className="mt-4 rounded-m border border-dashed border-line-strong p-4 t-ui text-ink-2">
          <p>Bir göze dokun; o gözü, sütununu ve bölgesini değiştirebilirsin.</p>
          <p className="mt-2 t-ui-s text-muted">
            Altta iki ayrı sütun, üstte birleşik tek sütun mu var? Üst kısımdan bir göz seç → <strong className="text-ink-2">Bölgeyi buradan ayır</strong> → üst bölgede{' '}
            <strong className="text-ink-2">Sağdakiyle birleştir</strong>.
          </p>
          {f.bands.length === 1 ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Stepper label="Sütun sayısı" value={f.bands[0].cols.length} onChange={(n) => apply(setColumnCount(f, 0, n), null)} />
              <Stepper label="Her sütunda kat" value={Math.max(...f.bands[0].cols.map((x) => x.cells.length))} onChange={(n) => apply(setBandLevels(f, 0, n), null)} />
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <Group title={k.void ? 'Boşluk' : `Göz ${box?.code ?? ''}`} sub={cm(cellH(sel))}>
            <Act onClick={() => apply(splitCell(f, sel))}>Yatay böl (raf tahtası ekle)</Act>
            <Act onClick={() => apply(mergeCellUp(f, sel))} disabled={c.cells.length < 2}>
              {sel.cell + 1 < c.cells.length ? 'Üstündekiyle birleştir' : 'Altındakiyle birleştir'}
            </Act>
            <Act onClick={() => apply(toggleVoid(f, sel))}>{k.void ? 'Rafa çevir' : 'Boşluk yap (pencere, açıklık)'}</Act>
            {!k.void ? (
              <CodeField
                key={`${piece.id}:${side}:${sel.band}:${sel.col}:${sel.cell}`}
                auto={box?.auto ?? ''}
                value={k.code ?? ''}
                onCommit={(v) => apply(setCellCode(f, sel, v))}
              />
            ) : null}
            <Size label="Göz yüksekliği" value={cellH(sel)} disabled={c.cells.length < 2} onCommit={(v) => apply(setSize(f, sel, 'cell', v, bandH(sel.band)))} />
          </Group>

          <Group title={`Sütun ${sel.col + 1} / ${b.cols.length}`} sub={cm(colW(sel.band, sel.col))}>
            <Act onClick={() => apply(splitColumn(f, sel))}>Dikey böl (iki sütun yap)</Act>
            <Act onClick={() => apply(mergeColumnRight(f, sel))} disabled={sel.col + 1 >= b.cols.length}>
              Sağdakiyle birleştir
            </Act>
            <Act onClick={() => apply(removeColumn(f, sel), { ...sel, col: Math.max(0, sel.col - 1) })} disabled={b.cols.length < 2} danger>
              Sütunu kaldır
            </Act>
            <Stepper label="Kat sayısı" value={c.cells.length} onChange={(n) => apply(setLevelCount(f, sel, n))} />
            <Size label="Sütun genişliği" value={colW(sel.band, sel.col)} disabled={b.cols.length < 2} onCommit={(v) => apply(setSize(f, sel, 'col', v, piece.w))} />
          </Group>

          <Group title={`Bölge ${sel.band + 1} / ${f.bands.length}`} sub={`${cm(bandH(sel.band))} · ${sel.band === 0 ? 'en alt' : sel.band === f.bands.length - 1 ? 'en üst' : 'orta'}`}>
            <Act onClick={() => apply(splitBand(f, sel), { band: sel.band + 1, col: sel.col, cell: 0 })}>
              Bölgeyi buradan ayır
            </Act>
            <Act
              onClick={() => apply(mergeBandUp(f, sel.band))}
              disabled={!canMergeBandUp(f, sel.band)}
              hint={sel.band + 1 >= f.bands.length ? 'Üstünde bölge yok' : !canMergeBandUp(f, sel.band) ? 'Önce iki bölgenin sütun sayılarını eşitle' : undefined}
            >
              Üstündeki bölgeyle birleştir
            </Act>
            <Act onClick={() => apply(removeBand(f, sel.band), { band: Math.max(0, sel.band - 1), col: 0, cell: 0 })} disabled={f.bands.length < 2} danger>
              Bölgeyi kaldır
            </Act>
            <Stepper label="Sütun sayısı" value={b.cols.length} onChange={(n) => apply(setColumnCount(f, sel.band, n))} />
            <Stepper label="Her sütunda kat" value={Math.max(...b.cols.map((x) => x.cells.length))} onChange={(n) => apply(setBandLevels(f, sel.band, n))} />
            <Size label="Bölge yüksekliği" value={bandH(sel.band)} disabled={f.bands.length < 2} onCommit={(v) => apply(setSize(f, sel, 'band', v, piece.h))} />
          </Group>
        </div>
      )}
    </div>
  );
}

function Group({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="rounded-m border border-line bg-raised/70 p-3">
      <h4 className="flex items-baseline justify-between gap-2">
        <span className="font-serif text-[16px] font-medium text-ink">{title}</span>
        {sub ? <span className="t-ui-s tabular-nums text-muted">{sub}</span> : null}
      </h4>
      <div className="mt-2 flex flex-col gap-1.5">{children}</div>
    </section>
  );
}

function Act({ children, onClick, disabled, danger, hint }: { children: ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean; hint?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={hint}
      className={cn(
        'min-h-11 rounded-s border px-3 py-1.5 text-left t-ui transition-colors disabled:cursor-not-allowed disabled:opacity-45',
        danger ? 'border-coral/40 text-coral hover:bg-coral/10' : 'border-line-strong text-ink hover:border-gold hover:bg-gold/10',
      )}
    >
      {children}
      {disabled && hint ? <span className="block t-ui-s text-muted">{hint}</span> : null}
    </button>
  );
}

export function Stepper({ label, value, onChange, min = 1, max = 40 }: { label: string; value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2 rounded-s border border-line px-2">
      <span className="t-ui text-ink-2">{label}</span>
      <span className="flex items-center gap-1">
        <button type="button" aria-label={`${label} azalt`} disabled={value <= min} onClick={() => onChange(value - 1)} className="grid h-11 w-11 place-items-center rounded-s text-ink-2 hover:bg-card hover:text-ink disabled:opacity-35">
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <span className="w-7 text-center font-sans text-[16px] font-bold tabular-nums text-ink" aria-live="polite">
          {value}
        </span>
        <button type="button" aria-label={`${label} artır`} disabled={value >= max} onClick={() => onChange(value + 1)} className="grid h-11 w-11 place-items-center rounded-s text-ink-2 hover:bg-card hover:text-ink disabled:opacity-35">
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </span>
    </div>
  );
}

/** Sayı alanı: odak kaybında ya da Enter'da işlenir (yazarken plan zıplamasın). */
export function NumField({ label, value, onCommit, suffix = 'cm', disabled, step = 5 }: { label: string; value: number; onCommit: (v: number) => void; suffix?: string; disabled?: boolean; step?: number }) {
  const id = useId();
  const commit = (el: HTMLInputElement) => {
    const v = Number(el.value.replace(',', '.'));
    if (Number.isFinite(v) && Math.round(v) !== Math.round(value)) onCommit(v);
    else el.value = String(Math.round(value));
  };
  return (
    <label htmlFor={id} className={cn('flex min-h-11 items-center justify-between gap-2 rounded-s border border-line px-2', disabled && 'opacity-50')}>
      <span className="t-ui text-ink-2">{label}</span>
      <span className="flex items-center gap-1">
        <input
          id={id}
          key={Math.round(value)}
          type="number"
          inputMode="numeric"
          step={step}
          disabled={disabled}
          defaultValue={Math.round(value)}
          onBlur={(e) => commit(e.currentTarget)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit(e.currentTarget);
          }}
          className="h-9 w-20 rounded-s border border-input bg-card px-2 text-right font-sans text-[15px] tabular-nums text-ink outline-none focus:border-gold"
        />
        {suffix ? <span className="w-6 t-ui-s text-muted">{suffix}</span> : null}
      </span>
    </label>
  );
}

const Size = ({ label, value, onCommit, disabled }: { label: string; value: number; onCommit: (v: number) => void; disabled?: boolean }) => (
  <NumField label={label} value={value} onCommit={onCommit} disabled={disabled} />
);

function CodeField({ auto, value, onCommit }: { auto: string; value: string; onCommit: (v: string) => void }) {
  const id = useId();
  const commit = (el: HTMLInputElement) => {
    const v = el.value.trim().toLocaleUpperCase('tr-TR');
    if (v === auto) el.value = '';
    if ((v === auto ? '' : v) !== value) onCommit(v === auto ? '' : v);
  };
  return (
    <label htmlFor={id} className="flex min-h-11 items-center justify-between gap-2 rounded-s border border-line px-2">
      <span className="t-ui text-ink-2">Raf kodu</span>
      <input
        id={id}
        defaultValue={value}
        placeholder={auto}
        maxLength={24}
        onBlur={(e) => commit(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit(e.currentTarget);
        }}
        className="h-9 w-28 rounded-s border border-input bg-card px-2 text-right font-sans text-[15px] font-bold uppercase tabular-nums text-ink outline-none placeholder:font-normal placeholder:text-muted focus:border-gold"
        aria-describedby={`${id}-h`}
      />
      <span id={`${id}-h`} className="sr-only">
        Boş bırakırsan otomatik kod: {auto}
      </span>
    </label>
  );
}
