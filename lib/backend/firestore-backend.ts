// Canlı (ve emülatör) arka ucu: Firestore + Storage + Auth.
import {
  collection,
  deleteField,
  doc,
  onSnapshot,
  serverTimestamp,
  vector,
  writeBatch,
} from 'firebase/firestore';
// Storage SDK yalnız kapak yüklerken/silerken iner: ziyaretçi hiç indirmez (H25)
const storageSdk = () => import('firebase/storage');
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { firebaseApp, firebaseAuth, firestore } from '@/lib/firebase/client';
import { CommitError, DELETE_FIELD, SERVER_TIME, isPlainObject, vectorValues, type Backend, type CommitResult, type WriteOp } from './types';
import { settleWithin, trackWrite } from './pending';

/** Toplu yazma parça boyu (Firestore sınırı 500). */
const BATCH = 450;
/** Sunucu onayını en fazla bu kadar bekle; sonra yazma cihazda kuyrukta sayılır (H3). */
const ACK_MS = 8000;
/** Yükleme bu kadar süre hiç ilerlemezse takılmış sayılır ve yeniden denenir (H6). */
const STALL_MS = 30_000;
/** SDK'nın kendi iç yeniden deneme süresi (varsayılan 10 dk): bizim üç denememiz yeterli. */
const SDK_RETRY_MS = 60_000;

// İç içe düz nesnelerde de yer tutucular çevrilir (ör. raf belgesindeki `pending.{anahtar}` haritası;
// merge ile Firestore iç içe haritaları alan alan birleştirir). Timestamp gibi sınıf örneklerine dokunulmaz.
function prepare(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    const vec = vectorValues(v);
    out[k] =
      v === SERVER_TIME ? serverTimestamp() : v === DELETE_FIELD ? deleteField() : vec ? vector(vec) : isPlainObject(v) ? prepare(v) : v;
  }
  return out;
}

async function uploadWithRetry(path: string, blob: Blob, contentType: string, onProgress?: (f: number) => void, signal?: AbortSignal) {
  const { getDownloadURL, getStorage, ref, uploadBytesResumable } = await storageSdk();
  const storage = getStorage(firebaseApp());
  storage.maxUploadRetryTime = SDK_RETRY_MS;
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (signal?.aborted) throw new DOMException('İptal edildi', 'AbortError');
    try {
      const task = uploadBytesResumable(ref(storage, path), blob, { contentType, cacheControl: 'public,max-age=31536000' });
      const onAbort = () => task.cancel();
      signal?.addEventListener('abort', onAbort, { once: true });
      // Bekçi: ilerleme durursa (lie-fi) görev iptal edilir, deneme hata sayılır. Yoksa söz dakikalarca asılı kalır.
      let stalled = false;
      let watchdog: ReturnType<typeof setTimeout> | undefined;
      const arm = () => {
        clearTimeout(watchdog);
        watchdog = setTimeout(() => {
          stalled = true;
          task.cancel();
        }, STALL_MS);
      };
      arm();
      try {
        await new Promise<void>((resolve, reject) => {
          task.on(
            'state_changed',
            (s) => {
              arm();
              onProgress?.(s.bytesTransferred / Math.max(1, s.totalBytes));
            },
            (e) => reject(stalled ? Object.assign(new Error('Yükleme ilerlemiyor'), { code: 'storage/stalled' }) : e),
            () => resolve(),
          );
        });
      } finally {
        clearTimeout(watchdog);
        signal?.removeEventListener('abort', onAbort);
      }
      return await getDownloadURL(task.snapshot.ref);
    } catch (e) {
      lastErr = e;
      if (signal?.aborted) throw e;
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt)); // 1 sn, 2 sn, 4 sn (ADD_BOOK.md §4)
    }
  }
  throw lastErr;
}

export const firestoreBackend: Backend = {
  kind: 'live',
  subscribe(col, onSnap, onError) {
    return onSnapshot(
      collection(firestore(), col),
      { includeMetadataChanges: true },
      (snap) =>
        onSnap({
          changes: snap.docChanges().map((c) => ({ type: c.type, id: c.doc.id, data: c.doc.data() })),
          fromCache: snap.metadata.fromCache,
          hasPendingWrites: snap.metadata.hasPendingWrites,
        }),
      (err) => onError(err),
    );
  },
  newId(col) {
    return doc(collection(firestore(), col)).id;
  },
  async commit(ops: WriteOp[]): Promise<CommitResult> {
    // Firestore toplu yazma sınırı 500. Daha büyük işler 450'lik parçalara bölünür; her parça kendi içinde
    // ya hep ya hiç yazılır.
    let synced = true;
    for (let i = 0; i < ops.length; i += BATCH) {
      const batch = writeBatch(firestore());
      for (const op of ops.slice(i, i + BATCH)) {
        const r = doc(firestore(), op.col, op.id);
        if (op.kind === 'delete') batch.delete(r);
        else batch.set(r, prepare(op.data), { merge: op.merge ?? true });
      }
      // Söz (promise) ancak sunucu onaylayınca çözülür; yazma yerelde hemen görünür ve Firestore kuyruğa alır
      // (PRODUCT.md §6). Çevrimdışıyken hiç, sinyal var ama veri gitmiyorsa (lie-fi) en fazla ACK_MS beklenir:
      // sonra arayüz "cihaza kaydedildi" der ve devam eder (H3). Onay arkadan gelir, pending.ts sayar.
      const p = batch.commit();
      trackWrite(p);
      const online = typeof navigator === 'undefined' || navigator.onLine;
      if (!online || !synced) {
        synced = false;
        p.catch((e: unknown) => console.error('[commit] kuyruktaki yazma reddedildi', e));
        continue;
      }
      try {
        if (!(await settleWithin(p, ACK_MS))) {
          synced = false;
          p.catch((e: unknown) => console.error('[commit] kuyruktaki yazma reddedildi', e));
        }
      } catch (e) {
        const code = (e as { code?: string }).code;
        // Önceki parçalar yazıldı; bu ve sonrakiler yazılmadı (H24). Tek parçalı işte committed = 0.
        throw new CommitError(e instanceof Error ? e.message : String(e), i, ops.length, code);
      }
    }
    return { synced };
  },
  async uploadCover(id, full, thumb, onProgress, signal) {
    let a = 0;
    let b = 0;
    const report = () => onProgress?.(a * 0.85 + b * 0.15);
    const [imageUrl, thumbUrl] = await Promise.all([
      uploadWithRetry(`kapak_gorselleri/${id}.jpg`, full, 'image/jpeg', (f) => ((a = f), report()), signal),
      uploadWithRetry(`kapak_kucuk/${id}.webp`, thumb, thumb.type || 'image/webp', (f) => ((b = f), report()), signal),
    ]);
    return { imageUrl, thumbUrl, coverPath: `kapak_gorselleri/${id}.jpg` };
  },
  async deleteCover(id) {
    const { deleteObject, getStorage, ref } = await storageSdk();
    const storage = getStorage(firebaseApp());
    await Promise.allSettled([
      deleteObject(ref(storage, `kapak_gorselleri/${id}.jpg`)),
      deleteObject(ref(storage, `kapak_kucuk/${id}.webp`)),
    ]);
  },
  async changePassword(oldPassword, newPassword) {
    const user = firebaseAuth().currentUser;
    if (!user?.email) throw Object.assign(new Error('Oturum yok'), { code: 'auth/no-current-user' });
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, oldPassword));
    await updatePassword(user, newPassword);
  },
  async idToken() {
    return (await firebaseAuth().currentUser?.getIdToken()) ?? null;
  },
};
