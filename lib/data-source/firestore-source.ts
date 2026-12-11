// Canlı ve emülatör modu: `books` koleksiyonunu tek dinleyiciyle izler (ARCHITECTURE.md §5).
import { collection, onSnapshot } from 'firebase/firestore';
import { firestore } from '@/lib/firebase/client';
import type { BooksSource } from './types';

export const firestoreBooksSource: BooksSource = {
  subscribe(onSnap, onError) {
    return onSnapshot(
      collection(firestore(), 'books'),
      { includeMetadataChanges: true },
      (snap) => {
        onSnap({
          changes: snap.docChanges().map((c) => ({ type: c.type, id: c.doc.id, data: c.doc.data() })),
          fromCache: snap.metadata.fromCache,
          hasPendingWrites: snap.metadata.hasPendingWrites,
        });
      },
      (err) => onError(err),
    );
  },
};
