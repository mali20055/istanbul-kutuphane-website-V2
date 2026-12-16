// Firestore kural testleri (FIREBASE.md §5). Emülatörde koşar: npm run test:rules
import { afterAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, getDocs, collection, setDoc, updateDoc } from 'firebase/firestore';
import { OWNER, STRANGER, emulatorHost, loadRules } from './helpers';

const PROJECT = 'demo-istanbulkutuphane';

for (const variant of ['A', 'B'] as const) {
  describe(`firestore.rules — Seçenek ${variant}`, () => {
    let env: RulesTestEnvironment;

    beforeEach(async () => {
      if (!env) {
        env = await initializeTestEnvironment({
          projectId: PROJECT,
          firestore: { rules: loadRules('firestore.rules', variant), ...emulatorHost('FIRESTORE_EMULATOR_HOST', 8080) },
        });
      }
      await env.clearFirestore();
      await env.withSecurityRulesDisabled(async (ctx) => {
        const db = ctx.firestore();
        await setDoc(doc(db, 'books/100001'), { id: '100001', title: 'ÖRNEK', current_value: 10 });
        await setDoc(doc(db, 'debug_logs/x'), { m: 'log' });
      });
    });

    afterAll(async () => {
      await env?.cleanup();
    });

    const owner = () => env.authenticatedContext(OWNER).firestore();
    const stranger = () => env.authenticatedContext(STRANGER).firestore();
    const anon = () => env.unauthenticatedContext().firestore();

    it('sahip books okur, ekler, günceller, siler', async () => {
      await assertSucceeds(getDoc(doc(owner(), 'books/100001')));
      await assertSucceeds(getDocs(collection(owner(), 'books')));
      await assertSucceeds(setDoc(doc(owner(), 'books/yeni'), { id: 'yeni', title: 'YENİ KİTAP' }));
      await assertSucceeds(updateDoc(doc(owner(), 'books/100001'), { current_value: 20 }));
      await assertSucceeds(deleteDoc(doc(owner(), 'books/100001')));
    });

    it('sahip bile adsız (boş title) kitap yazamaz', async () => {
      await assertFails(setDoc(doc(owner(), 'books/bos'), { title: '' }));
      await assertFails(setDoc(doc(owner(), 'books/tipsiz'), { title: 42 }));
      await assertFails(setDoc(doc(owner(), 'books/uzun'), { title: 'A'.repeat(501) }));
    });

    it('girişsiz ve başka UID hiçbir şey yazamaz/silemez', async () => {
      for (const db of [anon(), stranger()]) {
        await assertFails(setDoc(doc(db, 'books/yeni'), { title: 'X' }));
        await assertFails(updateDoc(doc(db, 'books/100001'), { title: 'DEĞİŞTİ' }));
        await assertFails(deleteDoc(doc(db, 'books/100001')));
      }
    });

    if (variant === 'A') {
      it('A: girişsiz ve başka UID books okuyamaz', async () => {
        await assertFails(getDoc(doc(anon(), 'books/100001')));
        await assertFails(getDocs(collection(anon(), 'books')));
        await assertFails(getDoc(doc(stranger(), 'books/100001')));
      });
    } else {
      it('B: books okuma herkese açık (geçici), yazma yine kapalı', async () => {
        await assertSucceeds(getDoc(doc(anon(), 'books/100001')));
        await assertSucceeds(getDocs(collection(anon(), 'books')));
      });
    }

    it('books_trash yalnız sahibe açık', async () => {
      await assertSucceeds(setDoc(doc(owner(), 'books_trash/a'), { title: 'x' }));
      await assertSucceeds(getDoc(doc(owner(), 'books_trash/a')));
      await assertFails(getDoc(doc(anon(), 'books_trash/a')));
      await assertFails(setDoc(doc(stranger(), 'books_trash/a'), { title: 'x' }));
    });

    it('Ö2: wishlist (aranan kitaplar) yalnız sahibe açık; adsız kayıt yazılamaz', async () => {
      await assertSucceeds(setDoc(doc(owner(), 'wishlist/w1'), { title: 'ARANAN', author: 'X' }));
      await assertSucceeds(getDoc(doc(owner(), 'wishlist/w1')));
      await assertSucceeds(getDocs(collection(owner(), 'wishlist')));
      await assertSucceeds(updateDoc(doc(owner(), 'wishlist/w1'), { note: 'sahafta sor' }));
      await assertFails(setDoc(doc(owner(), 'wishlist/w2'), { title: '' }));
      await assertFails(setDoc(doc(owner(), 'wishlist/w3'), { author: 'adsız' }));
      for (const db of [anon(), stranger()]) {
        await assertFails(getDoc(doc(db, 'wishlist/w1')));
        await assertFails(getDocs(collection(db, 'wishlist')));
        await assertFails(setDoc(doc(db, 'wishlist/w4'), { title: 'x' }));
        await assertFails(deleteDoc(doc(db, 'wishlist/w1')));
      }
      await assertSucceeds(deleteDoc(doc(owner(), 'wishlist/w1')));
    });

    it('K-26: halls, shelves, book_vectors herkese okunur, yalnız sahip yazar', async () => {
      for (const path of ['halls/a', 'shelves/a', 'book_vectors/a']) {
        await assertSucceeds(setDoc(doc(owner(), path), { title: 'x' }));
        await assertSucceeds(getDoc(doc(anon(), path)));
        await assertFails(setDoc(doc(anon(), path), { title: 'y' }));
        await assertFails(setDoc(doc(stranger(), path), { title: 'y' }));
        await assertFails(deleteDoc(doc(stranger(), path)));
      }
    });

    it('K-26: books_public herkese okunur; yalnız sahip p00–p15 parçalarını yazar', async () => {
      await assertSucceeds(setDoc(doc(owner(), 'books_public/p03'), { items: { a: { title: 'A' } }, count: 1 }));
      await assertSucceeds(getDoc(doc(anon(), 'books_public/p03')));
      await assertSucceeds(getDocs(collection(anon(), 'books_public')));
      await assertFails(setDoc(doc(owner(), 'books_public/baska'), { items: {} }));
      await assertFails(setDoc(doc(anon(), 'books_public/p03'), { items: {} }));
      await assertFails(setDoc(doc(stranger(), 'books_public/p04'), { items: {} }));
    });

    it('debug_logs ve bilinmeyen koleksiyonlar herkese kapalı (sahip dahil)', async () => {
      await assertFails(getDoc(doc(owner(), 'debug_logs/x')));
      await assertFails(setDoc(doc(owner(), 'debug_logs/y'), { m: 1 }));
      await assertFails(getDoc(doc(anon(), 'debug_logs/x')));
      await assertFails(setDoc(doc(owner(), 'baska/z'), { a: 1 }));
    });
  });
}
