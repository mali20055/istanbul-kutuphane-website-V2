import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ZXING_WASM_SHA256, ZXING_WASM_VERSION } from 'zxing-wasm/reader';

// Barkod okuyucunun WASM'ı public/ altında kendi sunucumuzdan veriliyor. Paket güncellenip
// dosya güncellenmezse iPhone'da okuyucu sessizce çalışmaz; bu test onu yakalar.
describe('zxing wasm', () => {
  it('public/zxing altındaki dosya paketin beklediği sürüm ve özetle aynı', () => {
    const file = join(process.cwd(), 'public', 'zxing', ZXING_WASM_VERSION, 'zxing_reader.wasm');
    const sha = createHash('sha256').update(readFileSync(file)).digest('hex');
    expect(sha).toBe(ZXING_WASM_SHA256);
  });
});
