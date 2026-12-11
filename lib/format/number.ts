export const nf = new Intl.NumberFormat('tr-TR');
const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 2, minimumFractionDigits: 0 });
const pct = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 0, signDisplay: 'exceptZero' });
const dateFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const formatNumber = (n: number) => nf.format(n);
export const formatMoney = (n: number | null) => (n == null ? '—' : money.format(n));
export const formatPercent = (n: number) => pct.format(n);
export const formatDate = (ms: number | null) => (ms == null ? '—' : dateFmt.format(ms));
export const formatDateTime = (ms: number | null) => (ms == null ? '—' : dateTimeFmt.format(ms));

/** "1.250,50" veya "1250.5" → 1250.5 (tr-TR para girişi). */
export function parseMoney(s: string): number | null {
  const t = s.replace(/[₺\s]/g, '');
  if (!t) return null;
  // "1.250" Türkçede bin ayırıcılı 1250'dir; "1250.5" ise ondalık nokta.
  const norm = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t;
  const n = Number(norm);
  return Number.isFinite(n) ? n : null;
}

export function moneyInput(n: number | null) {
  return n == null ? '' : new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(n);
}
