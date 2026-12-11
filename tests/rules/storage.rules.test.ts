// Storage kural testleri (FIREBASE.md §5). Emülatörde koşar: npm run test:rules
import { afterAll, beforeAll, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteObject, getBytes, ref, uploadBytes } from 'firebase/storage';
import { OWNER, STRANGER, emulatorHost, loadRules } from './helpers';

const PROJECT = 'demo-istanbulkutuphane';
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);

describe('storage.rules', () => {
  let env: RulesTestEnvironment;

  beforeAll(async () => {
    env = await initializeTestEnvironment({
      projectId: PROJECT,
      storage: { rules: loadRules('storage.rules'), ...emulatorHost('FIREBASE_STORAGE_EMULATOR_HOST', 9199) },
    });
    await env.withSecurityRulesDisabled(async (ctx) => {
      const st = ctx.storage();
      for (const p of ['kapak_gorselleri/a.jpg', 'kapak_kucuk/a.webp', 'kapak_resimleri/a.jpg', 'updates/app.apk', 'logs/l.txt']) {
        await uploadBytes(ref(st, p), JPEG, { contentType: 'image/jpeg' });
      }
    });
  });

  afterAll(async () => {
    await env?.cleanup();
  });

  const owner = () => env.authenticatedContext(OWNER).storage();
  const stranger = () => env.authenticatedContext(STRANGER).storage();
  const anon = () => env.unauthenticatedContext().storage();

  it('kapaklar herkese okunur (K-07)', async () => {
    for (const p of ['kapak_gorselleri/a.jpg', 'kapak_kucuk/a.webp', 'kapak_resimleri/a.jpg']) {
      await assertSucceeds(getBytes(ref(anon(), p)));
    }
  });

  it('sahip kapak yükler ve siler; boyut ve tür sınırlı', async () => {
    await assertSucceeds(uploadBytes(ref(owner(), 'kapak_gorselleri/yeni.jpg'), JPEG, { contentType: 'image/jpeg' }));
    await assertSucceeds(uploadBytes(ref(owner(), 'kapak_kucuk/yeni.webp'), JPEG, { contentType: 'image/webp' }));
    await assertFails(uploadBytes(ref(owner(), 'kapak_gorselleri/x.pdf'), JPEG, { contentType: 'application/pdf' }));
    await assertFails(
      uploadBytes(ref(owner(), 'kapak_gorselleri/buyuk.jpg'), new Uint8Array(8 * 1024 * 1024 + 1), { contentType: 'image/jpeg' }),
    );
    await assertSucceeds(deleteObject(ref(owner(), 'kapak_gorselleri/yeni.jpg')));
  });

  it('girişsiz ve başka UID kapak yazamaz/silemez', async () => {
    for (const st of [anon(), stranger()]) {
      await assertFails(uploadBytes(ref(st, 'kapak_gorselleri/k.jpg'), JPEG, { contentType: 'image/jpeg' }));
      await assertFails(deleteObject(ref(st, 'kapak_gorselleri/a.jpg')));
    }
  });

  it('eski klasör sahibe bile salt okunur', async () => {
    await assertFails(uploadBytes(ref(owner(), 'kapak_resimleri/k.jpg'), JPEG, { contentType: 'image/jpeg' }));
  });

  it('updates/ ve logs/ herkese kapalı (A-15), dosyalar silinmez', async () => {
    await assertFails(getBytes(ref(anon(), 'updates/app.apk')));
    await assertFails(getBytes(ref(owner(), 'logs/l.txt')));
    await assertFails(deleteObject(ref(owner(), 'updates/app.apk')));
  });
});
