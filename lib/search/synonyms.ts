// Sorgu tarafında açılan kısaltmalar (SEARCH.md §4.3). Değerler katlanmış biçimde.
export const SYNONYMS: Record<string, string[]> = {
  ibb: ['istanbul', 'buyuksehir', 'belediyesi'],
  yky: ['yapi', 'kredi'],
  ito: ['istanbul', 'ticaret', 'odasi'],
  ttk: ['turk', 'tarih', 'kurumu'],
  isbank: ['turkiye', 'is', 'bankasi'],
};

/** Tek terimi açar; kollektif/kolektif birbirine eşlenir (her ikisi de önek olarak "kol" ile başlar). */
export function expandTerm(t: string): string[] {
  if (t === 'kolektif') return ['kollektif'];
  return SYNONYMS[t] ?? [t];
}
