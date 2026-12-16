'use client';
// "Bu cihazda sahip oturumu var mı?" (Paket C). Ziyaretçi Firebase Auth SDK'sını indirmesin diye oturum dinleyicisi
// yalnız gerektiğinde açılır: giriş ve panel sayfalarında ya da bu cihazda sahip girişi bilindiğinde.
// İşaret localStorage'da: '1' sahip, '0' bakıldı, sahip yok. Oturum dinleyicisi her bildirimde işareti günceller.
// İşaret yoksa (bu sürümden önce girilmiş oturum) Firebase'in kendi oturum kaydına bir kez bakılır.
// Hata ya da belirsizlikte sahip varsayılır: Auth yüklenir (eski davranış); yanlışlıkla ziyaretçi sayılmak olmaz.

const KEY = 'kitaplik-sahip-cihaz';
const AUTH_PREFIX = 'firebase:authUser:';
// Firebase Auth'un IndexedDB kalıcılığı (firebase/auth: indexedDBLocalPersistence)
const IDB_NAME = 'firebaseLocalStorageDb';
const IDB_STORE = 'firebaseLocalStorage';

export function markOwnerDevice(owner: boolean) {
  try {
    localStorage.setItem(KEY, owner ? '1' : '0');
  } catch {
    // depolama kapalı: bir dahaki açılışta yine Auth yüklenir
  }
}

/** Firebase Auth'un IndexedDB'sinde oturum kaydı var mı? Veritabanı yoksa oluşturmadan çıkar. */
function firebaseIdbHasUser(timeoutMs = 1500): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(false);
    let settled = false;
    const done = (v: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(v);
    };
    const timer = setTimeout(() => done(true), timeoutMs);
    let created = false;
    let req: IDBOpenDBRequest;
    try {
      req = indexedDB.open(IDB_NAME);
    } catch {
      return done(true);
    }
    req.onupgradeneeded = () => {
      // Veritabanı hiç yoktu: boş bir tane bırakmayalım
      created = true;
      req.transaction?.abort();
    };
    req.onerror = () => done(!created);
    req.onblocked = () => done(true);
    req.onsuccess = () => {
      const db = req.result;
      try {
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.close();
          return done(false);
        }
        const keys = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).getAllKeys();
        keys.onsuccess = () => {
          db.close();
          done(keys.result.some((k) => String(k).startsWith(AUTH_PREFIX)));
        };
        keys.onerror = () => {
          db.close();
          done(true);
        };
      } catch {
        db.close();
        done(true);
      }
    };
  });
}

/** Bu cihazda sahip oturumu olabilir mi? (Olabiliyorsa Auth yüklenir ve kesin cevabı o verir.) */
export async function ownerHint(): Promise<boolean> {
  try {
    const v = localStorage.getItem(KEY);
    if (v === '1') return true;
    if (v === '0') return false;
    for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i)?.startsWith(AUTH_PREFIX)) return true;
  } catch {
    return true;
  }
  const has = await firebaseIdbHasUser();
  if (!has) markOwnerDevice(false);
  return has;
}
