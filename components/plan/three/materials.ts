// Malzemeler ve dokular (K-33). Dokular kodla çizilir: indirme yok, her sahnede bir kez üretilir.
import * as THREE from 'three';

/** Tekrarlanabilir rastgele sayı (aynı doku her açılışta aynı görünsün). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function toTexture(c: HTMLCanvasElement, aniso: number) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  t.userData.shared = true;
  return t;
}

/** Ahşap damarı: yatayda ve dikeyde kesintisiz tekrar eder. 1024 px = 120 cm (damar yönü), 256 px = 30 cm. */
function woodCanvas(base: string, seed: number, contrast: number) {
  const W = 1024;
  const H = 256;
  const [c, g] = canvas(W, H);
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  // Geniş, yumuşak renk dalgaları (yıllık halkaların uzaktan görünüşü)
  for (let i = 0; i < 14; i++) {
    const y = r() * H;
    const h = 10 + r() * 40;
    g.fillStyle = r() < 0.5 ? `rgba(120,80,40,${0.05 * contrast})` : `rgba(255,240,210,${0.06 * contrast})`;
    for (const dy of [-H, 0, H]) g.fillRect(0, y + dy, W, h);
  }
  // İnce damarlar: periyodik dalgalı çizgiler (yatay kesintisiz)
  const waves = () => [1, 2, 3].map((k) => ({ k, a: (r() * 6) / k, p: r() * Math.PI * 2 }));
  for (let i = 0; i < 150; i++) {
    const y0 = r() * H;
    const ws = waves();
    const dark = r() < 0.72;
    g.strokeStyle = dark ? `rgba(90,55,25,${(0.05 + r() * 0.16) * contrast})` : `rgba(255,245,225,${(0.04 + r() * 0.1) * contrast})`;
    g.lineWidth = 0.6 + r() * (dark ? 2.2 : 1.4);
    for (const dy of [-H, 0, H]) {
      g.beginPath();
      for (let x = 0; x <= W; x += 8) {
        let y = y0 + dy;
        for (const w of ws) y += w.a * Math.sin((2 * Math.PI * w.k * x) / W + w.p);
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  // Gözenek: çok ince, kısa lekeler
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(70,40,15,${0.05 + r() * 0.08 * contrast})`;
    g.fillRect(r() * W, r() * H, 1 + r() * 5, 0.7);
  }
  return c;
}

/** Parke: 1024 px = 160 cm kare; dört sıra tahta, uçları rastgele kesilmiş. */
function parquetCanvas(seed: number) {
  const S = 1024;
  const [c, g] = canvas(S, S);
  const r = rng(seed);
  const rows = 8;
  const rowH = S / rows;
  const grain = woodCanvas('#7d5233', seed + 7, 0.9);
  for (let i = 0; i < rows; i++) {
    let x = -r() * 400;
    while (x < S) {
      const len = 260 + r() * 380;
      const tone = 0.86 + r() * 0.24;
      const sx = r() * (1024 - 300);
      // Tahtanın kendisi: damar dokusundan bir parça, tonu değişik
      g.save();
      g.beginPath();
      g.rect(x, i * rowH, len, rowH);
      g.clip();
      g.drawImage(grain, sx, r() * 128, 300, rowH, x, i * rowH, len, rowH);
      g.fillStyle = tone < 1 ? `rgba(30,15,5,${(1 - tone) * 0.9})` : `rgba(255,220,170,${(tone - 1) * 0.5})`;
      g.fillRect(x, i * rowH, len, rowH);
      g.restore();
      // Tahta uçlarındaki ek yeri (taşan uç karşı kenarda da çizilir: kesintisiz tekrar)
      g.fillStyle = 'rgba(25,12,4,.55)';
      for (const ox of [0, -S, S]) g.fillRect(x + ox, i * rowH, 1.5, rowH);
      if (x + len > S) {
        g.save();
        g.beginPath();
        g.rect(0, i * rowH, x + len - S, rowH);
        g.clip();
        g.drawImage(grain, sx, 0, 300, rowH, x - S, i * rowH, len, rowH);
        g.fillStyle = tone < 1 ? `rgba(30,15,5,${(1 - tone) * 0.9})` : `rgba(255,220,170,${(tone - 1) * 0.5})`;
        g.fillRect(0, i * rowH, x + len - S, rowH);
        g.restore();
      }
      x += len;
    }
    g.fillStyle = 'rgba(25,12,4,.6)';
    g.fillRect(0, i * rowH, S, 1.5);
  }
  return c;
}

/** Dolabın yere düşen yumuşak teması (her seviyede; GTAO olmasa da dolap yere basar). */
function blobCanvas() {
  const S = 128;
  const [c, g] = canvas(S, S);
  const img = g.createImageData(S, S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      // Köşeleri yuvarlatılmış dikdörtgen mesafesi
      const dx = Math.max(Math.abs(x + 0.5 - S / 2) - S * 0.3, 0);
      const dy = Math.max(Math.abs(y + 0.5 - S / 2) - S * 0.3, 0);
      const d = Math.hypot(dx, dy) / (S * 0.2);
      const a = Math.max(0, 1 - d) ** 2;
      const i = (y * S + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 0;
      img.data[i + 3] = Math.round(a * 255);
    }
  g.putImageData(img, 0, 0);
  return c;
}

/** Ahşap malzemesi: köşe renkleri (gömülü ortam kapanması) + kenar parlaması (pahlı kenar izlenimi). */
function woodMaterial(map: THREE.Texture, roughness: number) {
  const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness, metalness: 0 });
  m.userData.shared = true;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aEdge;\nvarying vec4 vEdge;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge = aEdge;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vEdge;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float ed = min(min(vEdge.x, vEdge.z - vEdge.x), min(vEdge.y, vEdge.w - vEdge.y));
        diffuseColor.rgb *= 1.0 + 0.16 * (1.0 - smoothstep(0.0, 0.28, ed));`,
      );
  };
  m.customProgramCacheKey = () => 'ahsap-kenar';
  return m;
}

export type Kit = {
  wood: THREE.MeshStandardMaterial;
  door: THREE.MeshStandardMaterial;
  floor: THREE.MeshStandardMaterial;
  floor2: THREE.MeshStandardMaterial;
  base: THREE.MeshStandardMaterial;
  wall: THREE.MeshStandardMaterial;
  spine: THREE.MeshStandardMaterial;
  blob: THREE.MeshBasicMaterial;
  hit: THREE.MeshBasicMaterial;
  unit: THREE.BoxGeometry;
  dispose: () => void;
};

/** Sahne boyunca paylaşılan malzemeler (yeniden kurulumda atılmaz). */
export function makeKit(aniso: number): Kit {
  const woodTex = toTexture(woodCanvas('#eadfc8', 11, 0.62), aniso);
  const doorTex = toTexture(woodCanvas('#6f4423', 23, 1.4), aniso);
  const floorTex = toTexture(parquetCanvas(5), aniso);
  const blobTex = new THREE.CanvasTexture(blobCanvas());
  const shared = <T extends THREE.Material>(m: T) => ((m.userData.shared = true), m);
  const floor = shared(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62, metalness: 0 }));
  const floor2 = shared(floor.clone());
  floor2.color.set('#e8d8c8');
  const kit: Kit = {
    wood: woodMaterial(woodTex, 0.72),
    door: woodMaterial(doorTex, 0.55),
    floor,
    floor2,
    base: shared(new THREE.MeshStandardMaterial({ color: '#3a2a1c', roughness: 0.6 })),
    wall: shared(new THREE.MeshStandardMaterial({ color: '#d8cfc0', transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide, roughness: 1 })),
    spine: shared(new THREE.MeshStandardMaterial({ roughness: 0.74, metalness: 0 })),
    blob: shared(new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })),
    hit: shared(new THREE.MeshBasicMaterial({ visible: false })),
    unit: new THREE.BoxGeometry(1, 1, 1),
    dispose: () => {
      for (const t of [woodTex, doorTex, floorTex, blobTex]) t.dispose();
      for (const m of [kit.wood, kit.door, kit.floor, kit.floor2, kit.base, kit.wall, kit.spine, kit.blob, kit.hit]) m.dispose();
      kit.unit.dispose();
    },
  };
  kit.unit.userData.shared = true;
  return kit;
}
