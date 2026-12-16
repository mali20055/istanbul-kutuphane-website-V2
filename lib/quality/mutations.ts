'use client';
// Veri bakımı yazmaları (Ö5, Ö6). Kurallar (CLAUDE.md §4): önce etkilenen kayıtların yedeği indirilir
// (arayüz yapar: backupBooks), yazmalar merge ile, arka uç 450'lik parçalara böler, her işlemin "geri al"ı var.
// Kitap silinmez: çift kayıtta fazlası çöp kutusuna taşınır.
import { getBackend } from '@/lib/backend';
import { DELETE_FIELD, SERVER_TIME, type WriteOp } from '@/lib/backend/types';
import { booksStore } from '@/lib/books/store';
import { refreshBookVector } from '@/lib/katip/client';
import { serializeDocs } from '@/lib/backup/serialize';
import { download, stamp } from '@/lib/export';
import type { MergeChange, NameField } from './names';
import type { FillPlan } from './duplicates';

/** Etkilenecek kitapların ham kopyasını indirir (scripts/backup.mjs biçimi). Dönen: dosyadaki belge sayısı. */
export function backupBooks(name: string, ids: readonly string[]): number {
  const entries = ids.flatMap((id) => {
    const raw = booksStore.raw(id);
    return raw ? [[id, raw] as const] : [];
  });
  const file = {
    generatedAt: new Date().toISOString(),
    source: 'panel',
    format: 1,
    purpose: name,
    collections: ['books'],
    totalDocs: entries.length,
    data: { books: serializeDocs(entries) },
  };
  download(`istanbul-kitapligi-${name}-yedek-${stamp()}.json`, JSON.stringify(file, null, 1), 'application/json');
  return entries.length;
}

const prevValue = (v: unknown) => (v === undefined ? DELETE_FIELD : v);

/** Ad birleştirme: her kitapta yalnız `author` ya da `publisher` alanı yazılır. */
export async function applyNameMerge(field: NameField, plan: readonly MergeChange[]) {
  const before = new Map(plan.map((c) => [c.id, booksStore.raw(c.id)?.[field]]));
  const backend = await getBackend();
  const res = await backend.commit(
    plan.map((c) => ({ kind: 'set' as const, col: 'books' as const, id: c.id, data: { [field]: c.after, updatedAt: SERVER_TIME }, merge: true })),
  );
  /** Geri al: yalnız o arada başka biçimde düzenlenmemiş kitaplar eski haline döner. */
  const undo = async () => {
    const ops: WriteOp[] = [];
    for (const c of plan) {
      const now = booksStore.raw(c.id)?.[field];
      if (typeof now === 'string' && now.replace(/\s+/g, ' ').trim() !== c.after) continue;
      ops.push({ kind: 'set', col: 'books', id: c.id, data: { [field]: prevValue(before.get(c.id)), updatedAt: SERVER_TIME }, merge: true });
    }
    if (!ops.length) return { synced: true, count: 0 };
    return { ...(await backend.commit(ops)), count: ops.length };
  };
  return { ...res, undo };
}

/** "Ayrı kitaplar": her kayda öbürlerinin kimliği yazılır (`notDuplicateOf`), liste bir daha önermez. */
export async function dismissDuplicates(ids: readonly string[]) {
  const prev = new Map(ids.map((id) => [id, booksStore.raw(id)?.notDuplicateOf]));
  const ops: WriteOp[] = ids.map((id) => {
    const old = prev.get(id);
    const list = new Set(Array.isArray(old) ? old.filter((x): x is string => typeof x === 'string') : []);
    for (const o of ids) if (o !== id) list.add(o);
    return { kind: 'set', col: 'books', id, data: { notDuplicateOf: [...list] }, merge: true };
  });
  const backend = await getBackend();
  const res = await backend.commit(ops);
  const undo = () => backend.commit(ids.map((id) => ({ kind: 'set' as const, col: 'books' as const, id, data: { notDuplicateOf: prevValue(prev.get(id)) }, merge: true })));
  return { ...res, undo };
}

/**
 * Çift kaydı birleştir: tutulan kayıttaki boş alanlar fazladan doldurulur, fazlası çöp kutusuna taşınır.
 * Hepsi tek toplu yazmada (yarım kalmaz). Kapak taşınmaz: çöpteki kaydın kapağı kalıcı silmede silinir.
 */
export async function mergeDuplicate(keepId: string, dropId: string, fill: FillPlan, topics: readonly string[], tags: readonly string[]) {
  const keepRaw = booksStore.raw(keepId);
  const dropRaw = booksStore.raw(dropId);
  const keepBook = booksStore.get(keepId);
  if (!keepRaw || !dropRaw || !keepBook) throw new Error('Kayıtlardan biri artık yok');

  const data: Record<string, unknown> = {};
  const restore: Record<string, unknown> = {};
  for (const f of fill) {
    data[f.firestore] = f.value;
    restore[f.firestore] = prevValue(keepRaw[f.firestore]);
  }
  if ('location' in data) {
    data.shelfPos = DELETE_FIELD;
    restore.shelfPos = prevValue(keepRaw.shelfPos);
  }
  if (topics.length) {
    data.categories = [...keepBook.topics, ...topics];
    restore.categories = prevValue(keepRaw.categories);
  }
  if (tags.length) {
    data.tags = [...keepBook.tags, ...tags];
    restore.tags = prevValue(keepRaw.tags);
  }

  const ops: WriteOp[] = [];
  if (Object.keys(data).length) ops.push({ kind: 'set', col: 'books', id: keepId, data: { ...data, updatedAt: SERVER_TIME }, merge: true });
  ops.push({ kind: 'set', col: 'books_trash', id: dropId, data: { ...dropRaw, deletedAt: SERVER_TIME, mergedInto: keepId }, merge: false });
  ops.push({ kind: 'delete', col: 'books', id: dropId });

  const backend = await getBackend();
  const res = await backend.commit(ops);
  const desc = fill.find((f) => f.field === 'description');
  if (desc) void refreshBookVector(keepId, keepBook.title, String(desc.value));

  const undo = () => {
    const back: WriteOp[] = [
      { kind: 'set', col: 'books', id: dropId, data: { ...dropRaw, updatedAt: SERVER_TIME }, merge: false },
      { kind: 'delete', col: 'books_trash', id: dropId },
    ];
    if (Object.keys(restore).length) back.push({ kind: 'set', col: 'books', id: keepId, data: { ...restore, updatedAt: SERVER_TIME }, merge: true });
    return backend.commit(back);
  };
  return { ...res, undo };
}
