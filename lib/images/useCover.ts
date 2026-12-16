'use client';
// Kapak denetleyicisi (ADD_BOOK.md §4): kırpılınca önizleme hemen, yeni kitapta yükleme arka planda başlar.
// Düzenlemede yükleme Kaydet'e kadar bekler: aynı yola yazıldığı için, kaydetmeden çıkılırsa eski kapak bozulmasın.
import { useCallback, useEffect, useRef, useState } from 'react';
import { getBackend } from '@/lib/backend';
import type { UploadedCover } from '@/lib/backend/types';
import { queueCover } from './pending';
import type { Encoded } from './pipeline';

export type CoverState =
  | { kind: 'none' }
  | { kind: 'ready'; preview: string; enc: Encoded; status: 'idle' | 'uploading' | 'done' | 'failed'; progress: number; result?: UploadedCover };

export type CoverResult = (UploadedCover & { coverColor: string; pending?: false }) | { pending: true; coverColor: string; imageUrl: string; thumbUrl: string; coverPath: string };

export function useCover(id: string | null, mode: 'new' | 'edit') {
  const [state, setState] = useState<CoverState>({ kind: 'none' });
  const abort = useRef<AbortController | null>(null);
  const job = useRef<Promise<UploadedCover> | null>(null);
  const uploadedUnsaved = useRef<string | null>(null);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const start = useCallback(
    (enc: Encoded) => {
      if (!id || !navigator.onLine) return null;
      abort.current?.abort();
      const ac = new AbortController();
      abort.current = ac;
      setState((s) => (s.kind === 'ready' ? { ...s, status: 'uploading', progress: 0 } : s));
      const p = getBackend().then((b) =>
        b.uploadCover(id, enc.full, enc.thumb, (f) => !ac.signal.aborted && setState((s) => (s.kind === 'ready' ? { ...s, progress: f } : s)), ac.signal),
      );
      job.current = p;
      p.then(
        (result) => {
          if (ac.signal.aborted) return;
          uploadedUnsaved.current = id;
          setState((s) => (s.kind === 'ready' ? { ...s, status: 'done', progress: 1, result } : s));
        },
        () => {
          // Reddedilmiş iş saklanmaz: yoksa Kaydet her seferinde aynı eski hatayı alırdı (H6).
          if (job.current === p) job.current = null;
          if (ac.signal.aborted) return;
          setState((s) => (s.kind === 'ready' ? { ...s, status: 'failed' } : s));
        },
      );
      return p;
    },
    [id],
  );

  const set = useCallback(
    (enc: Encoded) => {
      setState((s) => {
        if (s.kind === 'ready') URL.revokeObjectURL(s.preview);
        return { kind: 'ready', preview: URL.createObjectURL(enc.thumb), enc, status: 'idle', progress: 0 };
      });
      job.current = null;
      if (mode === 'new') queueMicrotask(() => start(enc));
    },
    [mode, start],
  );

  const clear = useCallback(() => {
    abort.current?.abort();
    job.current = null;
    setState((s) => {
      if (s.kind === 'ready') URL.revokeObjectURL(s.preview);
      return { kind: 'none' };
    });
  }, []);

  const retry = useCallback(() => {
    const s = stateRef.current;
    if (s.kind === 'ready') start(s.enc);
  }, [start]);

  /** Kaydet anında: yüklemeyi bekler; çevrimdışıysa kuyruğa alır. Kapak yoksa null. */
  const finalize = useCallback(async (): Promise<CoverResult | null> => {
    const s = stateRef.current;
    if (s.kind !== 'ready' || !id) return null;
    if (s.result) return { ...s.result, coverColor: s.enc.color };
    if (!navigator.onLine) {
      await queueCover({ id, full: s.enc.full, thumb: s.enc.thumb, color: s.enc.color });
      return { pending: true, coverColor: s.enc.color, imageUrl: '', thumbUrl: '', coverPath: `kapak_gorselleri/${id}.jpg` };
    }
    const p = job.current ?? start(s.enc);
    if (!p) throw new Error('Yükleme başlatılamadı');
    const result = await p;
    return { ...result, coverColor: s.enc.color };
  }, [id, start]);

  /** Belge yazması kuyruğa girmek üzere: yüklenen dosyalar artık belgeye bağlı, çıkışta silinmez (H5).
   * Yazma reddedilirse `markUnsaved` ile geri alınır. */
  const markSaved = useCallback(() => {
    const prev = uploadedUnsaved.current;
    uploadedUnsaved.current = null;
    return prev;
  }, []);
  const markUnsaved = useCallback((prev: string | null) => {
    if (prev) uploadedUnsaved.current = prev;
  }, []);

  // Yeni kitapta kaydetmeden çıkılırsa yalnızca bu oturumda yüklenen, belgeye bağlanmamış dosyalar silinir.
  useEffect(
    () => () => {
      abort.current?.abort();
      const s = stateRef.current;
      if (s.kind === 'ready') URL.revokeObjectURL(s.preview);
      const orphan = uploadedUnsaved.current;
      if (orphan && mode === 'new') void getBackend().then((b) => b.deleteCover(orphan));
    },
    [mode],
  );

  return { state, set, clear, retry, finalize, markSaved, markUnsaved };
}
