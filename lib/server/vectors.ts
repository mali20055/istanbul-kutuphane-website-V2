// Kâtip vektör araması, sunucu tarafı (K-21).
// Soru, mevcut kitap vektörleriyle AYNI model/görev tipiyle gömülür; en yakın kitaplar Firestore REST
// `runQuery` + `findNearest` ile, KULLANICININ ID belirteciyle istenir: güvenlik kuralları bu kullanıcı adına
// uygulanır, sunucuda hiçbir servis hesabı tutulmaz (K-13). Ziyaretçi belirteçsiz okur (book_vectors herkese açık, K-26).
import { EMBED_DIM, NEAREST_LIMIT, VECTOR_COLLECTION, type EmbedTextMode } from '@/lib/katip/vectors';
import { gemini } from './gemini';

/** Boş = varsayılan; `NONE` = görev tipi gönderme (mevcut vektörler görevsiz üretildiyse). */
function task(v: string | undefined, fallback: string) {
  if (!v) return fallback;
  return v === 'NONE' ? '' : v;
}

/** Gömme ayarları ortamdan (scripts:embed-probe sonucuna göre .env.local / Vercel'e yazılır). */
export function embedConfig() {
  const mode = process.env.KATIP_EMBED_TEXT === 'ad+aciklama' ? 'ad+aciklama' : 'aciklama';
  return {
    model: process.env.KATIP_EMBED_MODEL || 'gemini-embedding-001',
    docTask: task(process.env.KATIP_EMBED_DOC_TASK, 'RETRIEVAL_DOCUMENT'),
    queryTask: task(process.env.KATIP_EMBED_QUERY_TASK, 'RETRIEVAL_QUERY'),
    textMode: mode as EmbedTextMode,
  };
}

export async function embed(text: string, task: string): Promise<number[]> {
  const { model } = embedConfig();
  const res = await gemini().models.embedContent({
    model,
    contents: text,
    config: { outputDimensionality: EMBED_DIM, ...(task ? { taskType: task } : {}) },
  });
  const values = res.embeddings?.[0]?.values;
  if (!values || values.length !== EMBED_DIM) throw new Error(`Gömme boyutu beklenmedik: ${values?.length ?? 0}`);
  return values;
}

/** Firestore REST `runQuery` gövdesi (saf; testlenir). */
export function nearestQueryBody(vector: number[], limit = NEAREST_LIMIT) {
  return {
    structuredQuery: {
      from: [{ collectionId: VECTOR_COLLECTION }],
      select: { fields: [{ fieldPath: '__name__' }] },
      findNearest: {
        vectorField: { fieldPath: 'embedding' },
        queryVector: {
          mapValue: {
            fields: {
              __type__: { stringValue: '__vector__' },
              value: { arrayValue: { values: vector.map((v) => ({ doubleValue: v })) } },
            },
          },
        },
        distanceMeasure: 'COSINE',
        limit,
        distanceResultField: 'mesafe',
      },
    },
  };
}

export type Neighbor = { id: string; mesafe: number | null };

/** `runQuery` yanıtından kitap kimliklerini yakınlık sırasıyla çıkarır (saf; testlenir). */
export function parseNearest(json: unknown): Neighbor[] {
  if (!Array.isArray(json)) return [];
  const out: Neighbor[] = [];
  for (const row of json) {
    const d = (row as { document?: { name?: unknown; fields?: Record<string, { doubleValue?: unknown }> } })?.document;
    if (!d || typeof d.name !== 'string') continue;
    const id = d.name.slice(d.name.lastIndexOf('/') + 1);
    const m = d.fields?.mesafe?.doubleValue;
    out.push({ id, mesafe: typeof m === 'number' ? m : null });
  }
  return out;
}

export class VectorSearchError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function nearestBooks(idToken: string | null, vector: number[], signal?: AbortSignal): Promise<Neighbor[]> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) throw new VectorSearchError(503, 'Proje kimliği yok');
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}) },
    body: JSON.stringify(nearestQueryBody(vector)),
    signal: signal ?? AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    // Ayrıntı sadece sunucu günlüğüne (dizin eksik / kural reddi teşhisi için); istemciye kısa durum gider.
    const text = await res.text().catch(() => '');
    console.error('[katip] vektör araması reddedildi', res.status, text.slice(0, 500));
    throw new VectorSearchError(res.status, 'Vektör araması başarısız');
  }
  return parseNearest(await res.json());
}
