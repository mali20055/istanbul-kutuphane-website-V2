// Yalnızca sunucu (route handler) tarafından içe aktarılır.
import { GoogleGenAI } from '@google/genai';
import { HttpError } from './auth';

let client: GoogleGenAI | null = null;
const GEMINI_TIMEOUT_MS = 45_000;

export function gemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new HttpError(503, 'Kâtip yapılandırılmadı');
  // Zaman aşımı (H14): asılı kalan bir model çağrısı sunucu işlevini dakikalarca tutmasın.
  client ??= new GoogleGenAI({ apiKey, httpOptions: { timeout: GEMINI_TIMEOUT_MS } });
  return client;
}

/**
 * Model adları SABİT (K-22): kayan takma adlar (`gemini-flash-latest`) fiyatı ve davranışı habersiz değiştirir.
 * GEMINI_MODEL genişletme + seçim; GEMINI_SELECT_MODEL verilirse sadece seçim/gerekçe adımı onu kullanır.
 */
export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

export function model() {
  return process.env.GEMINI_MODEL || DEFAULT_MODEL;
}

export function selectModel() {
  return process.env.GEMINI_SELECT_MODEL || model();
}

/** Geçici mi? 408/429/5xx ve ağ kopmaları yeniden denenir; 400/401/403/404 denenmez (yine aynı sonuç). */
export function isTransient(e: unknown) {
  const status = typeof (e as { status?: unknown })?.status === 'number' ? (e as { status: number }).status : null;
  if (status != null) return status === 408 || status === 429 || status >= 500;
  const msg = e instanceof Error ? `${e.name} ${e.message}` : String(e);
  return /fetch failed|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket hang up|network|UNAVAILABLE|RESOURCE_EXHAUSTED|DEADLINE/i.test(msg);
}

/**
 * Gemini çağrısını geçici hatalarda üstel bekleme + rastgele sapmayla yeniden dener (varsayılan 3 deneme,
 * ~0.4 s ve ~1.2 s bekleme). Kâtibin "bazen cevap vermiyor" hissini büyük ölçüde ortadan kaldırır.
 */
export async function withRetry<T>(fn: () => Promise<T>, { tries = 3, base = 400, sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)) } = {}): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (i === tries - 1 || !isTransient(e)) break;
      await sleep(base * 3 ** i * (0.75 + Math.random() * 0.5));
    }
  }
  throw last;
}

/**
 * Model metninden JSON nesnelerini çıkarır: satır satır (JSON Lines) yazmadıysa, dizi ya da kod bloğu
 * içinde yazdıysa da yakalar. Dizge içindeki süslü parantezleri sayar, yarım nesneyi atlar.
 */
export function extractJsonObjects(text: string): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  let depth = 0;
  let start = -1;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = depth > 0;
    else if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '}' && depth > 0) {
      depth--;
      if (depth === 0 && start >= 0) {
        try {
          const o = JSON.parse(text.slice(start, i + 1)) as unknown;
          if (o && typeof o === 'object' && !Array.isArray(o)) out.push(o as Record<string, unknown>);
        } catch {
          /* bozuk nesne: atla */
        }
        start = -1;
      }
    }
  }
  return out;
}
