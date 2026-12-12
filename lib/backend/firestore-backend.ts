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
import { deleteObject, getDownloadURL, getStorage, ref, uploadBytesResumable } from 'firebase/storage';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { firebaseApp, firebaseAuth, firestore } from '@/lib/firebase/client';
import { DELETE_FIELD, SERVER_TIME, isPlainObject, vectorValues, type Backend, type WriteOp } from './types';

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
  const storage = getStorage(firebaseApp());
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (signal?.aborted) throw new DOMException('İptal edildi', 'AbortError');
    try {
      const task = uploadBytesResumable(ref(storage, path), blob, { contentType, cacheControl: 'public,max-age=31536000' });
      const onAbort = () => task.cancel();
      signal?.addEventListener('abort', onAbort, { once: true });
      await new Promise<void>((resolve, reject) => {
        task.on('state_changed', (s) => onProgress?.(s.bytesTransferred / Math.max(1, s.totalBytes)), reject, () => resolve());
      });
      signal?.removeEventListener('abort', onAbort);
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
  async commit(ops: WriteOp[]) {
    // Firestore toplu yazma sınırı 500. Daha büyük işler parçalanır.
    for (let i = 0; i < ops.length; i += 450) {
      const batch = writeBatch(firestore());
      for (const op of ops.slice(i, i + 450)) {
        const r = doc(firestore(), op.col, op.id);
        if (op.kind === 'delete') batch.delete(r);
        else batch.set(r, prepare(op.data), { merge: op.merge ?? true });
      }
      // Çevrimdışıyken söz (promise) ancak sunucuya ulaşınca çözülür; yazma yerelde hemen görünür ve
      // Firestore kuyruğa alır (PRODUCT.md §6). Bu yüzden çevrimdışıyken beklemeyiz.
      const p = batch.commit();
      if (typeof navigator === 'undefined' || navigator.onLine) await p;
      else p.catch((e: unknown) => console.error('[commit] kuyruktaki yazma reddedildi', e));
    }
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
