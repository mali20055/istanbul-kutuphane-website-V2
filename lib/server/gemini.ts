// Yalnızca sunucu (route handler) tarafından içe aktarılır.
import { GoogleGenAI } from '@google/genai';
import { HttpError } from './auth';

let client: GoogleGenAI | null = null;

export function gemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new HttpError(503, 'Kâtip yapılandırılmadı');
  client ??= new GoogleGenAI({ apiKey });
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
