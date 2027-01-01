// Gravür haritanın işçisi (K-88): veri çözme ve ağ üretimi ana iş parçacığını bekletmez.
import { yap, type Is } from './uret';

const diziler = (o: unknown, L: Transferable[] = []): Transferable[] => {
  if (ArrayBuffer.isView(o)) {
    if (!L.includes(o.buffer as ArrayBuffer)) L.push(o.buffer as ArrayBuffer);
  } else if (o && typeof o === 'object') for (const v of Object.values(o)) diziler(v, L);
  return L;
};
const ben = self as unknown as Worker;
let sira = Promise.resolve();
self.onmessage = (e: MessageEvent<{ no: number; is: Is }>) => {
  const { no, is } = e.data;
  // işler sırayla: büyük işler üst üste binip belleği doldurmasın
  sira = sira.then(async () => {
    try {
      const o = await yap(is);
      ben.postMessage({ no, o }, diziler(o));
    } catch (h) {
      ben.postMessage({ no, hata: String(h) });
    }
  });
};
