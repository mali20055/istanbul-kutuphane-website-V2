// Görsel → KTX2 (Basis). Ortak doku kitaplığı: aynı doku bütün sahnelerde tek dosyadır.
import fs from 'node:fs';
import sharp from 'sharp';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { encodeToKTX2 } from 'ktx2-encoder';

const cozucu = async (b) => {
  const { data, info } = await sharp(b).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data: new Uint8Array(data), width: info.width, height: info.height };
};
/** tur: 'renk' (sRGB, ETC1S) · 'duz' (doğrusal, ETC1S) · 'normal' · 'alfa' (sRGB + saydamlık) · 'bolge' (doğrusal, UASTC: ETC1S 4×4 blokta tek ton tuttuğundan iki bölgenin sınırı basamaklı çıkar) */
async function kodla(girdi, cikti, { tur = 'renk', boy = 1024, kalite } = {}) {
  if (fs.existsSync(cikti)) return fs.statSync(cikti).size;
  let im = sharp(girdi);
  const m = await im.metadata();
  const w = Math.min(boy, 2 ** Math.round(Math.log2(m.width))), h = Math.min(boy, 2 ** Math.round(Math.log2(m.height)));
  const png = await im.resize(Math.max(4, w), Math.max(4, h), { fit: 'fill', kernel: 'lanczos3' }).png().toBuffer();
  const out = await encodeToKTX2(new Uint8Array(png), {
    isUASTC: tur === 'bolge', ...(tur === 'bolge' ? { needSupercompression: true } : {}), generateMipmap: true, imageDecoder: cozucu,
    isPerceptual: tur === 'renk' || tur === 'alfa', isSetKTX2SRGBTransferFunc: tur === 'renk' || tur === 'alfa',
    isNormalMap: tur === 'normal', qualityLevel: kalite ?? (tur === 'normal' ? 200 : 170), compressionLevel: 1,
  });
  fs.mkdirSync(cikti.replace(/[^/]+$/, ''), { recursive: true });
  const gecici = `${cikti}.${process.pid}.yeni`; fs.writeFileSync(gecici, out); fs.renameSync(gecici, cikti);
  return out.length;
}

// ---- İşçi havuzu: kodlama ayrı iş parçacıklarında; `ktx2` işi sıraya koyup hemen döner, `ktxBitir` hepsini bekler
if (!isMainThread) parentPort?.on('message', async (o) => { if (o?.tur2 !== 'ktx') return; try { await kodla(o.girdi, o.cikti, o.ayar); parentPort.postMessage({ cikti: o.cikti }); } catch (e) { parentPort.postMessage({ cikti: o.cikti, hata: String(e?.message ?? e) }); } });
const ISCI = 3, havuz = [], sira = [], bekleyen = new Map();
const sur = () => { while (sira.length) { let w = havuz.find((q) => !q.is); if (!w && havuz.length < ISCI) { w = new Worker(new URL('./doku.mjs', import.meta.url)); w.is = null; havuz.push(w); const x = w; w.on('message', (m) => { const b = bekleyen.get(m.cikti); bekleyen.delete(m.cikti); x.is = null; if (m.hata) b.hata(new Error(`${m.cikti}: ${m.hata}`)); else b.tamam(); sur(); }); } if (!w) return; const o = sira.shift(); w.is = o.cikti; w.postMessage(o); } };
export function ktx2(girdi, cikti, ayar = {}) {
  if (fs.existsSync(cikti) || bekleyen.has(cikti)) return Promise.resolve();
  const s = new Promise((tamam, hata) => bekleyen.set(cikti, { tamam, hata })); bekleyen.get(cikti).s = s; s.catch(() => {}); sira.push({ tur2: 'ktx', girdi, cikti, ayar }); sur(); return Promise.resolve();
}
export async function ktxBitir() { while (bekleyen.size) await Promise.all([...bekleyen.values()].map((b) => b.s)); await Promise.all(havuz.splice(0).map((w) => w.terminate())); }
