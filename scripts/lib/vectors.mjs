// Vektör script'lerinin ortak yardımcıları (K-21).
// Metin ve hash kuralları lib/katip/vectors.ts ile AYNI olmalı (tests/unit/katip-vectors.test.ts hash'i karşılaştırır).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, REPO_ROOT, ensureDir, fail, timestampSlug } from './firebase.mjs';

export const EMBED_DIM = 768;
export const VECTOR_COLLECTION = 'book_vectors';

const NO_DESCRIPTION = new Set(['AÇIKLAMA YOK']);

export function cleanDescription(raw) {
  const d = typeof raw === 'string' ? raw.trim() : '';
  return NO_DESCRIPTION.has(d.toLocaleUpperCase('tr-TR')) ? '' : d;
}

export function embedText(title, description, mode) {
  const d = cleanDescription(description);
  if (!d) return '';
  return mode === 'ad+aciklama' ? `${String(title ?? '').trim()}\n${d}` : d;
}

export function textHash(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16);
}

/** Gömme ayarları: .env.local'daki KATIP_EMBED_* (scripts:embed-probe önerir). */
export function embedConfig() {
  return {
    model: process.env.KATIP_EMBED_MODEL || 'gemini-embedding-001',
    docTask: !process.env.KATIP_EMBED_DOC_TASK ? 'RETRIEVAL_DOCUMENT' : process.env.KATIP_EMBED_DOC_TASK === 'NONE' ? '' : process.env.KATIP_EMBED_DOC_TASK,
    textMode: process.env.KATIP_EMBED_TEXT === 'ad+aciklama' ? 'ad+aciklama' : 'aciklama',
    explicit: Boolean(process.env.KATIP_EMBED_MODEL),
  };
}

/** Firestore VectorValue / yedekteki biçim → düz dizi. */
export function vectorArray(v) {
  if (!v) return null;
  if (Array.isArray(v)) return v;
  if (typeof v.toArray === 'function') return v.toArray();
  const arr = v._values ?? v.values ?? v.value;
  return Array.isArray(arr) ? arr : null;
}

export function cosine(a, b) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

export function latestBackup() {
  const dir = path.join(DATA_DIR, 'backups');
  const name = fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => n.startsWith('firestore-') && n.endsWith('.json')).sort().at(-1) : null;
  return name ? path.join(dir, name) : null;
}

/** Canlıya yazan her script: son 24 saatte alınmış yedek şart (CLAUDE.md §4). */
export function requireFreshBackup(maxHours = 24) {
  const file = latestBackup();
  if (!file) fail('Yedek yok. Önce: npm run scripts:backup');
  const ageH = (Date.now() - fs.statSync(file).mtimeMs) / 36e5;
  if (ageH > maxHours) fail(`En yeni yedek ${ageH.toFixed(1)} saat önce alınmış. Önce taze yedek: npm run scripts:backup`);
  console.log(`Yedek: ${path.relative(REPO_ROOT, file)} (${ageH.toFixed(1)} saat önce)`);
  return file;
}

export function loadBackupBooks(file = latestBackup()) {
  if (!file) fail('Yedek yok. Önce: npm run scripts:backup');
  const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
  return backup.data?.books ?? backup.books ?? backup;
}

export function writeReport(name, report) {
  const out = path.join(ensureDir(path.join(DATA_DIR, 'reports')), `${name}-${timestampSlug()}.json`);
  fs.writeFileSync(out, JSON.stringify(report, null, 2));
  console.log(`Rapor: ${path.relative(REPO_ROOT, out)}`);
  return out;
}

export function parseArgs(argv = process.argv.slice(2)) {
  const flags = new Set(argv.filter((a) => a.startsWith('--')));
  return { apply: flags.has('--apply'), verify: flags.has('--verify'), flags };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Gemini istemcisi (GEMINI_API_KEY .env.local'dan). */
export async function geminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) fail('GEMINI_API_KEY .env.local içinde yok.');
  const { GoogleGenAI } = await import('@google/genai');
  return new GoogleGenAI({ apiKey });
}

/** Birden çok metni tek istekte gömer (toplu). Boyut 768 değilse durur. */
export async function embedBatch(ai, texts, { model, task }) {
  const res = await ai.models.embedContent({
    model,
    contents: texts,
    config: { outputDimensionality: EMBED_DIM, ...(task ? { taskType: task } : {}) },
  });
  const out = (res.embeddings ?? []).map((e) => e.values);
  if (out.length !== texts.length || out.some((v) => !v || v.length !== EMBED_DIM)) {
    throw new Error(`Beklenmeyen gömme yanıtı (${out.length}/${texts.length})`);
  }
  return out;
}
