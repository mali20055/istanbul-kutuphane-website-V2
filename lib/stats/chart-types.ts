// Grafik seçeneklerinin türleri (yalnız tür: pakete kod girmez).
import type { ComposeOption } from 'echarts/core';
import type { BarSeriesOption } from 'echarts/charts';
import type { AriaComponentOption, GridComponentOption, TooltipComponentOption } from 'echarts/components';

export type ChartOption = ComposeOption<BarSeriesOption | GridComponentOption | TooltipComponentOption | AriaComponentOption>;

/** Tema token'larından okunan grafik renkleri ve ölçüler. */
export type ChartTheme = {
  text: string;
  text2: string;
  muted: string;
  line: string;
  lineStrong: string;
  raised: string;
  card: string;
  c1: string;
  c2: string;
  hi: string;
  coral: string;
  font: string;
  /** Kabın genişliği (px): etiket kırpma ve sıklık için. */
  width: number;
  dark: boolean;
};
