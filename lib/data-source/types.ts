// Veri kaynağı soyutlaması: canlı Firestore, emülatör ve fixture aynı arayüzü sunar.

export type RawChange = {
  type: 'added' | 'modified' | 'removed';
  id: string;
  data?: unknown;
};

export type RawSnapshot = {
  changes: RawChange[];
  fromCache: boolean;
  hasPendingWrites: boolean;
};

export interface BooksSource {
  /** Dinlemeye başlar; dönen fonksiyon dinleyiciyi kapatır. */
  subscribe(onSnapshot: (s: RawSnapshot) => void, onError: (e: Error) => void): () => void;
}
