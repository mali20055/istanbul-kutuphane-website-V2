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

/** Model adı ortamdan; verilmezse Google'ın güncel hızlı model takma adı. */
export function model() {
  return process.env.GEMINI_MODEL || 'gemini-flash-latest';
}
