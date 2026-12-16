// Grafik seçenek kurucuları (Ö3). dataviz kuralları: ince çubuk (≤ 24 px), veri ucunda 4 px yuvarlak, kıl çizgi
// ızgara, tek eksen, metin her zaman metin renginde (dizi renginde değil), tek dizide açıklama yok.
import type { ChartOption, ChartTheme } from './chart-types';

export const nf = new Intl.NumberFormat('tr-TR');
const pct0 = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 0 });
const pct1 = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
/** Pay: %1'in altında ve %99'un üstünde tek ondalık (%0,4 · %99,8), arada tam sayı (%73). Eksik varken asla
 * "%100", hiç yokken asla "%0" yazmaz: uçlar aşağı/yukarı değil, içeri doğru yuvarlanır. */
export function pctText(r: number): string {
  if (r > 0 && r < 0.01) return pct1.format(Math.max(0.001, Math.floor(r * 1000) / 1000));
  if (r > 0.99 && r < 1) return pct1.format(Math.floor(r * 1000) / 1000);
  return pct0.format(r);
}

/** Araç ipucu kutusu: değer önde ve iri, ad arkada ve soluk (interaction.md). */
export function tipBox(t: ChartTheme, lines: { value: string; label: string; note?: string }) {
  return (
    `<div style="font-family:${t.font};min-width:120px">` +
    `<div style="font-size:16px;font-weight:700;color:${t.text};line-height:1.25">${lines.value}</div>` +
    `<div style="font-size:13px;color:${t.text2};margin-top:2px;white-space:normal;max-width:260px">${lines.label}</div>` +
    (lines.note ? `<div style="font-size:12px;color:${t.muted};margin-top:4px;white-space:normal;max-width:260px">${lines.note}</div>` : '') +
    `</div>`
  );
}

function tooltipBase(t: ChartTheme) {
  return {
    trigger: 'axis' as const,
    confine: true,
    transitionDuration: 0.12,
    backgroundColor: t.raised,
    borderColor: t.lineStrong,
    borderWidth: 1,
    padding: [8, 12] as [number, number],
    textStyle: { color: t.text, fontFamily: t.font },
    extraCssText: 'border-radius:10px;box-shadow:0 14px 30px -12px rgba(10,6,3,.7);',
    axisPointer: { type: 'shadow' as const, shadowStyle: { color: t.dark ? 'rgba(241,210,122,0.07)' : 'rgba(138,101,16,0.08)' } },
  };
}

export type RankRow = { label: string; value: number; valueText: string; color?: string };

/** Sıralı yatay çubuk satırı: ad çubuğun üstünde solda, değer sağda; iz (track) satırın tamamı. */
export const RANK_ROW_H = 38;
export const rankedHeight = (n: number) => n * RANK_ROW_H + 22;

export function rankedBars(t: ChartTheme, rows: RankRow[], o: { selected?: number | null; max?: number; tip: (i: number) => string }): ChartOption {
  const max = o.max ?? Math.max(1, ...rows.map((r) => r.value));
  const valueW = Math.max(...rows.map((r) => r.valueText.length), 1) * 7.4 + 14;
  const font = { fontFamily: t.font };
  return {
    grid: { left: 0, right: 0, top: 22, bottom: 0 },
    xAxis: { type: 'value', max, show: false },
    yAxis: { type: 'category', inverse: true, data: rows.map((r) => r.label), show: false },
    tooltip: { ...tooltipBase(t), formatter: (ps: unknown) => o.tip((ps as { dataIndex: number }[])[0]?.dataIndex ?? 0) },
    series: [
      {
        id: 'iz',
        type: 'bar',
        silent: true,
        barWidth: 8,
        barGap: '-100%',
        data: rows.map(() => max),
        itemStyle: { color: t.line, borderRadius: 4 },
        label: {
          show: true,
          position: 'insideTopRight',
          distance: 0,
          offset: [0, -19],
          formatter: (p: { dataIndex: number }) => rows[p.dataIndex]?.valueText ?? '',
          color: t.text2,
          fontSize: 13,
          ...font,
        },
        emphasis: { disabled: true },
        tooltip: { show: false },
        animation: false,
        z: 1,
      },
      {
        id: 'deger',
        type: 'bar',
        barWidth: 8,
        barGap: '-100%',
        data: rows.map((r, i) => ({ value: Math.min(r.value, max), itemStyle: i === o.selected ? { color: t.hi } : r.color ? { color: r.color } : undefined })),
        itemStyle: { color: t.c1, borderRadius: [0, 4, 4, 0] },
        emphasis: { itemStyle: { color: t.hi } },
        label: {
          show: true,
          position: 'insideTopLeft',
          distance: 0,
          offset: [0, -19],
          formatter: (p: { dataIndex: number }) => rows[p.dataIndex]?.label ?? '',
          color: t.text,
          fontSize: 14,
          width: Math.max(80, t.width - valueW),
          overflow: 'truncate',
          ellipsis: '…',
          ...font,
        },
        z: 2,
      },
    ],
  };
}

export type ColumnSeries = { name: string; values: number[]; color?: string };

/** Sütun grafiği (zaman ya da sıralı sınıflar). İki dizi yan yana olabilir; ikinci dizi lapis. */
export function columns(
  t: ChartTheme,
  cats: string[],
  series: ColumnSeries[],
  o: { tip: (i: number) => string; selected?: number | null; percent?: boolean; money?: boolean; labelEvery?: number },
): ChartOption {
  const many = cats.length > 30;
  const two = series.length > 1;
  const yFmt = (v: number) => (o.percent ? pct0.format(v) : o.money ? `₺${nf.format(v)}` : nf.format(v));
  const axisText = { color: t.muted, fontSize: 11, fontFamily: t.font };
  return {
    grid: { left: 0, right: 6, top: 12, bottom: 0, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    xAxis: {
      type: 'category',
      data: cats,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: t.lineStrong } },
      axisLabel: { ...axisText, interval: o.labelEvery != null ? o.labelEvery - 1 : 'auto', hideOverlap: true },
    },
    yAxis: {
      type: 'value',
      splitNumber: 4,
      minInterval: o.percent ? undefined : 1,
      axisLabel: { ...axisText, formatter: yFmt },
      splitLine: { lineStyle: { color: t.line, width: 1 } },
    },
    tooltip: { ...tooltipBase(t), formatter: (ps: unknown) => o.tip((ps as { dataIndex: number }[])[0]?.dataIndex ?? 0) },
    series: series.map((s, si) => ({
      id: `s${si}`,
      name: s.name,
      type: 'bar' as const,
      barMaxWidth: two ? 12 : 24,
      barGap: two ? '18%' : undefined,
      barCategoryGap: many ? '22%' : '32%',
      data: s.values.map((v, i) => ({ value: v, itemStyle: si === 0 && i === o.selected ? { color: t.hi } : undefined })),
      itemStyle: { color: s.color ?? (si === 0 ? t.c1 : t.c2), borderRadius: many ? [2, 2, 0, 0] : [4, 4, 0, 0] },
      emphasis: { itemStyle: { color: si === 0 ? t.hi : t.c2, opacity: 1 } },
    })),
  };
}
