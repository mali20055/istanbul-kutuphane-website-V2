// K-21 adım 1 — Mevcut vektörleri hangi model/ayar üretmiş? (SALT OKUNUR: Firestore'a bağlanmaz.)
// En yeni yerel yedekten birkaç kitabın açıklamasını aday ayarlarla yeniden gömer, kayıtlı
// `descriptionEmbedding` ile kosinüs benzerliğini ölçer. ≥ 0,99 olan ayar "aynı model" sayılır.
// Gemini API'ye sadece bu birkaç açıklama gider (ücretsiz katmanda kalır, birkaç kuruş bile tutmaz).
// Kullanım: npm run scripts:embed-probe            (ek model denemek için: -- --model=<ad>)
import { cleanDescription, cosine, embedBatch, embedText, geminiClient, loadBackupBooks, sleep, vectorArray, writeReport } from './lib/vectors.mjs';

const extra = process.argv.filter((a) => a.startsWith('--model=')).map((a) => a.slice(8));
const MODELS = [...new Set(['gemini-embedding-001', 'text-embedding-004', 'gemini-embedding-2', ...extra])];
const TASKS = ['', 'RETRIEVAL_DOCUMENT', 'SEMANTIC_SIMILARITY'];
const MODES = ['aciklama', 'ad+aciklama'];
const MATCH = 0.99;

const books = loadBackupBooks();
const usable = Object.entries(books)
  .filter(([, b]) => cleanDescription(b.description) && vectorArray(b.descriptionEmbedding)?.length === 768)
  .sort(([a], [b]) => a.localeCompare(b));
if (usable.length < 6) {
  console.error('✖ Yedekte açıklamalı ve vektörlü yeterli kitap yok.');
  process.exit(1);
}
// Yedeğe yayılmış 6 örnek (ilk turda 2'si, doğrulamada 6'sı)
const sample = Array.from({ length: 6 }, (_, i) => usable[Math.floor(((i + 0.5) * usable.length) / 6)]);
const ai = await geminiClient();

async function score(cfg, set) {
  const texts = set.map(([, b]) => embedText(b.title, b.description, cfg.mode));
  const vecs = await embedBatch(ai, texts, { model: cfg.model, task: cfg.task });
  return vecs.map((v, i) => cosine(v, vectorArray(set[i][1].descriptionEmbedding)));
}

console.log(`Yedekte açıklamalı + vektörlü kitap: ${usable.length}. Aday ayarlar deneniyor…\n`);
const results = [];
const deadModels = new Set();
for (const model of MODELS) {
  for (const task of TASKS) {
    for (const mode of MODES) {
      if (deadModels.has(model)) continue;
      const cfg = { model, task, mode };
      try {
        const s = await score(cfg, sample.slice(0, 2));
        const mean = s.reduce((a, b) => a + b, 0) / s.length;
        results.push({ ...cfg, mean, scores: s });
        console.log(`${mean.toFixed(4)}  ${model} · görev=${task || '(yok)'} · metin=${mode}`);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (/not found|404|not supported|is not found/i.test(msg)) {
          deadModels.add(model);
          console.log(`  —  ${model}: bu anahtarla kullanılamıyor (${msg.slice(0, 80)})`);
        } else {
          console.log(`  ✖  ${model} · ${task || '(yok)'} · ${mode}: ${msg.slice(0, 120)}`);
        }
      }
      await sleep(700);
    }
  }
}

results.sort((a, b) => b.mean - a.mean);
const best = results[0];
let verdict;
if (best && best.mean >= MATCH) {
  const all = await score(best, sample);
  const min = Math.min(...all);
  verdict = { eslesme: min >= MATCH, best, dogrulama: all };
  console.log(`\nEn iyi: ${best.model} · görev=${best.task || '(yok)'} · metin=${best.mode} → 6 örnekte en düşük ${min.toFixed(4)}`);
} else {
  verdict = { eslesme: false, best };
}

const queryTask = (t) => (t === 'RETRIEVAL_DOCUMENT' ? 'RETRIEVAL_QUERY' : t || 'NONE');
if (verdict.eslesme) {
  console.log('\n✓ Mevcut vektörlerin modeli bulundu. .env.local ve Vercel ortam değişkenlerine şunları ekle:\n');
  console.log(`KATIP_EMBED_MODEL=${best.model}`);
  console.log(`KATIP_EMBED_DOC_TASK=${best.task || 'NONE'}`);
  console.log(`KATIP_EMBED_QUERY_TASK=${queryTask(best.task)}`);
  console.log(`KATIP_EMBED_TEXT=${best.mode}`);
  console.log('\nSonra: npm run scripts:migrate-vectors (önce deneme).');
} else {
  console.log(`\n✖ Hiçbir aday ayar kayıtlı vektörlerle eşleşmedi (en iyi ${best ? best.mean.toFixed(4) : '-'}).`);
  console.log('  K-21 (2): tüm açıklamalar tek modelle yeniden gömülecek. .env.local ve Vercel\'e şunları ekle:\n');
  console.log('KATIP_EMBED_MODEL=gemini-embedding-001');
  console.log('KATIP_EMBED_DOC_TASK=RETRIEVAL_DOCUMENT');
  console.log('KATIP_EMBED_QUERY_TASK=RETRIEVAL_QUERY');
  console.log('KATIP_EMBED_TEXT=aciklama');
  console.log('\nSonra: npm run scripts:embed-books -- --all (önce deneme, maliyet tahmini gösterir).');
}
writeReport('embed-probe', { generatedAt: new Date().toISOString(), sampleIds: sample.map(([id]) => id), results, verdict });
