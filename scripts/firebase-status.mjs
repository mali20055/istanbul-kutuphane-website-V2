// Firebase durum okuması (SALT OKUNUR): yayındaki Firestore/Storage kural metinleri, Auth kullanıcı
// sayısı ve sağlayıcılar, bucket konumu. Hiçbir ayarı değiştirmez.
// Kullanım: node --env-file-if-exists=.env.local scripts/firebase-status.mjs [--save-rules <klasör>]
import fs from 'node:fs';
import path from 'node:path';
import { getAuth } from 'firebase-admin/auth';
import { getSecurityRules } from 'firebase-admin/security-rules';
import { BUCKET, REPO_ROOT, bucket, initAdmin } from './lib/firebase.mjs';

const args = process.argv.slice(2);
const saveIdx = args.indexOf('--save-rules');
const saveDir = saveIdx >= 0 ? path.resolve(args[saveIdx + 1]) : null;

async function attempt(fn) {
  try {
    return { ok: true, value: await fn() };
  } catch (err) {
    return { ok: false, error: `${err.code ?? ''} ${err.message ?? err}`.trim() };
  }
}

async function main() {
  initAdmin();
  const rules = getSecurityRules();
  const fsRules = await attempt(() => rules.getFirestoreRuleset());
  const stRules = await attempt(() => rules.getStorageRuleset(BUCKET));
  const users = await attempt(async () => {
    let count = 0;
    const providers = new Map();
    let token;
    do {
      const page = await getAuth().listUsers(1000, token);
      for (const u of page.users) {
        count += 1;
        for (const p of u.providerData) providers.set(p.providerId, (providers.get(p.providerId) ?? 0) + 1);
        if (!u.providerData.length) providers.set('(sağlayıcısız/anonim)', (providers.get('(sağlayıcısız/anonim)') ?? 0) + 1);
      }
      token = page.pageToken;
    } while (token);
    return { count, providers: Object.fromEntries(providers) };
  });
  const authCfg = await attempt(async () => (await getAuth().projectConfigManager().getProjectConfig()).toJSON());
  const meta = await attempt(async () => {
    const [m] = await bucket().getMetadata();
    return { location: m.location, locationType: m.locationType, storageClass: m.storageClass, created: m.timeCreated };
  });

  const out = {
    firestoreRules: fsRules.ok ? { name: fsRules.value.name, createTime: fsRules.value.createTime, source: fsRules.value.source?.[0]?.content } : fsRules,
    storageRules: stRules.ok ? { name: stRules.value.name, createTime: stRules.value.createTime, source: stRules.value.source?.[0]?.content } : stRules,
    authUsers: users.ok ? users.value : users,
    authProjectConfig: authCfg.ok ? authCfg.value : authCfg,
    bucket: meta.ok ? meta.value : meta,
  };

  if (saveDir) {
    fs.mkdirSync(saveDir, { recursive: true });
    if (out.firestoreRules.source) fs.writeFileSync(path.join(saveDir, 'firestore.rules'), out.firestoreRules.source);
    if (out.storageRules.source) fs.writeFileSync(path.join(saveDir, 'storage.rules'), out.storageRules.source);
    console.log(`Kural metinleri kaydedildi: ${path.relative(REPO_ROOT, saveDir)}`);
  }
  console.log(JSON.stringify(out, null, 2));
}

main().catch((err) => {
  console.error('Durum okuması hata ile sonlandı:', err);
  process.exit(1);
});
