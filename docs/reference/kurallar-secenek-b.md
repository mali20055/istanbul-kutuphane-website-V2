# Firestore kuralları — Seçenek B farkı (FIREBASE.md §6)

Repodaki `firestore.rules` **Seçenek A**'dır (hemen kilitle). Kullanıcı B'yi seçerse sadece
`books` okuma satırı değişir; yazma ve silme her iki seçenekte de sahibe kilitlidir.

```diff
     match /books/{bookId} {
-      allow read: if isOwner();
+      allow read: if true;   // GEÇİCİ (Seçenek B): Android sadece okuyabilsin. Faz 6 bitince isOwner()'a döner.
       allow create, update: if isOwner() && validBook();
       allow delete: if isOwner();
     }
```

B'nin riski: o haftalarda fiyat/değer (`price`, `current_value`) ve açıklamalar internette herkese
açık kalır (bugün de açık). Silme/değiştirme riski iki seçenekte de kapanır.

Kural testleri (`tests/rules/firestore.rules.test.ts`) her iki seçeneği de koşar: B varyantı bu farkı
test sırasında uygular.
