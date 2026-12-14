// Rafa yerleştirme animasyonları (K-32). Plan3D sahnesinin içinde oynar; yalnız geçici nesneler ekler,
// bitince kitabı tam da yeniden kurulan sahnedeki yerine bırakır (geçiş görünmez).
import * as THREE from 'three';
import type { AssignAnim } from '@/lib/plan/anims';

export type Pose = { pos: THREE.Vector3; target: THREE.Vector3 };

export type AnimSlot = {
  /** Dolabın grubu (sallanma için). */
  g: THREE.Group;
  /** Kitabın son yeri ve boyu (dünya). */
  final: THREE.Vector3;
  quat: THREE.Quaternion;
  size: THREE.Vector3;
  /** Gözün ön yüzünün ortası ve dışa bakan yön (dünya). */
  front: THREE.Vector3;
  normal: THREE.Vector3;
  /** Gözün iç boyu (m): en, yükseklik. */
  cellW: number;
  cellH: number;
  /** Göz kutusu (parıltı için): dünya matrisi. */
  cellMatrix: THREE.Matrix4;
};

export type AnimCtx = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  tween: (ms: number, fn: (k: number) => void) => Promise<void>;
  wait: (ms: number) => Promise<void>;
  flyTo: (pose: Pose, ms: number, o?: { lift?: number }) => Promise<void>;
  cellPose: (dist?: number) => Pose;
  overviewPose: () => Pose;
  /** Gözün önünden geniş açı (uzak ve yüksek). */
  widePose: () => Pose;
  /** Ortam ışığını (güneş, gök, yansıma, lambalar) ölçekler: 1 = olağan. */
  ambient: (k: number) => void;
  /** Kapının oda içindeki önü (zemin); yoksa null. */
  door: THREE.Vector3 | null;
  /** Kitap yerinde kalır; sahne yeniden kurulunca kaldırılır. */
  keep: (o: THREE.Object3D) => void;
  reduce: boolean;
  code: string;
  slot: AnimSlot;
  /** Uçan kitabın kapağı: görsel (CORS izin verirse) ya da başlıklı bir kapak çizimi. */
  cover?: { title: string; author?: string; url?: string };
};

export const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
const easeOutBack = (k: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};
const bezier = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, t: number, out: THREE.Vector3) => {
  const u = 1 - t;
  return out.set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(b, 2 * u * t).addScaledVector(c, t * t);
};

const GOLD = '#e8b85a';
const UP = new THREE.Vector3(0, 1, 0);

function dispose(o: THREE.Object3D) {
  o.parent?.remove(o);
  o.traverse((n) => {
    const m = n as THREE.Mesh;
    m.geometry?.dispose();
    const mats = (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) as THREE.MeshStandardMaterial[];
    for (const x of new Set(mats)) {
      x.map?.dispose();
      x.dispose();
    }
  });
}

function wrap(g: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (g.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] += '…';
  }
  return lines;
}

/** Kapak dokusu: önce başlıklı çizim; gerçek kapak yüklenebilirse üstüne o çizilir. */
function coverTexture(color: string, cover: NonNullable<AnimCtx['cover']>, onUpdate: () => void) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 384;
  const g = cv.getContext('2d')!;
  g.fillStyle = color;
  g.fillRect(0, 0, 256, 384);
  g.strokeStyle = 'rgba(232,184,90,.85)';
  g.lineWidth = 4;
  g.strokeRect(14, 14, 228, 356);
  g.fillStyle = '#f6ead2';
  g.textAlign = 'center';
  g.font = '600 26px Georgia, serif';
  const lines = wrap(g, cover.title.toLocaleUpperCase('tr-TR'), 200, 5);
  lines.forEach((l, i) => g.fillText(l, 128, 120 + i * 32));
  if (cover.author) {
    g.font = '18px system-ui, sans-serif';
    g.fillStyle = 'rgba(246,234,210,.8)';
    g.fillText(wrap(g, cover.author, 200, 1)[0], 128, 330);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (cover.url) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        g.drawImage(img, 0, 0, 256, 384);
        tex.needsUpdate = true;
        onUpdate();
      } catch {
        /* CORS izni yoksa başlıklı çizim kalır */
      }
    };
    img.src = cover.url;
  }
  return tex;
}

function makeBook(c: AnimCtx, color: string) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.7, emissive: new THREE.Color(GOLD), emissiveIntensity: 0 });
  // Kapaklar kutunun ±X yüzlerinde (raftaki kitabın yanları); sırt ve kenarlar düz renk.
  const coverMat = c.cover ? mat.clone() : mat;
  if (c.cover) {
    coverMat.color.set('#ffffff');
    coverMat.map = coverTexture(color, c.cover, () => (coverMat.needsUpdate = true));
  }
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), c.cover ? [coverMat, coverMat, mat, mat, mat, mat] : mat);
  m.scale.copy(c.slot.size);
  m.position.copy(c.slot.final);
  m.quaternion.copy(c.slot.quat);
  m.castShadow = true;
  c.scene.add(m);
  // Parıltı ve saydamlık bütün yüzlere birlikte uygulanır.
  const all = c.cover ? [mat, coverMat] : [mat];
  const proxy = {
    set emissiveIntensity(v: number) {
      for (const x of all) x.emissiveIntensity = v;
    },
    get emissiveIntensity() {
      return mat.emissiveIntensity;
    },
    set opacity(v: number) {
      for (const x of all) x.opacity = v;
    },
    set transparent(v: boolean) {
      for (const x of all) x.transparent = v;
    },
  };
  return Object.assign(m, { mat: proxy });
}

function makeGlow(c: AnimCtx) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.matrixAutoUpdate = false;
  m.matrix.copy(c.slot.cellMatrix);
  m.renderOrder = 6;
  c.scene.add(m);
  return m as THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
}

function codeSprite(text: string) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 96;
  const g = cv.getContext('2d')!;
  g.fillStyle = 'rgba(21,17,13,.88)';
  g.beginPath();
  g.roundRect(4, 4, 248, 88, 18);
  g.fill();
  g.strokeStyle = GOLD;
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = '#f6ead2';
  g.font = 'bold 52px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 128, 52);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(0.34, 0.1275, 1);
  sp.renderOrder = 12;
  return sp;
}

/** Gözün üstüne kırmızı işaret: dolgu + biraz büyük yumuşak hale + kenar çizgisi. Tonu sahne ışığından bağımsız. */
function makeMarker(c: AnimCtx) {
  const RED = '#e5372b';
  const mk = (scale: number, opacity: number) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    );
    m.matrixAutoUpdate = false;
    m.matrix.copy(c.slot.cellMatrix).multiply(new THREE.Matrix4().makeScale(scale, scale, scale));
    m.renderOrder = 6;
    m.userData.peak = opacity;
    c.scene.add(m);
    return m;
  };
  const fill = mk(1.02, 0.5);
  const halo = mk(1.22, 0.16);
  const glow = mk(1.6, 0.07); // uzaktan da seçilsin diye geniş, soluk bir hale
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#ff5a48', transparent: true, opacity: 0, toneMapped: false }));
  edges.matrixAutoUpdate = false;
  edges.matrix.copy(c.slot.cellMatrix).multiply(new THREE.Matrix4().makeScale(1.04, 1.04, 1.04));
  edges.renderOrder = 7;
  c.scene.add(edges);
  return {
    /** 0–1 arası yoğunluk. */
    set(v: number) {
      fill.material.opacity = fill.userData.peak * v;
      halo.material.opacity = halo.userData.peak * v;
      glow.material.opacity = glow.userData.peak * v;
      edges.material.opacity = Math.min(1, v * 1.1);
    },
    dispose() {
      for (const o of [fill, halo, glow, edges]) dispose(o);
    },
  };
}

/** 0. Kırmızı işaret: geniş açıda göz kırmızı yanar, kamera yavaşça yaklaşır, kitap yerine girer. */
async function isaret(c: AnimCtx, color: string) {
  const s = c.slot;
  const mark = makeMarker(c);
  await c.flyTo(c.widePose(), 1400);
  // Yanıp sönerek dikkat çeker (iki nabız), sonra yanık kalır
  await c.tween(1700, (k) => mark.set(k < 0.18 ? k / 0.18 : 0.62 + 0.38 * Math.cos(((k - 0.18) / 0.82) * Math.PI * 4)));
  mark.set(1);
  // Yavaş yaklaşma: düz çizgide, kavissiz; işaret hafifçe nefes alır
  await Promise.all([
    c.flyTo(c.cellPose(), 3400, { lift: 0 }),
    c.tween(3400, (k) => mark.set(0.82 + 0.18 * Math.cos(k * Math.PI * 3))),
  ]);
  // Kitap gözün önünde belirir ve içeri kayar
  const b = makeBook(c, color);
  b.mat.transparent = true;
  b.mat.opacity = 0;
  const from = s.final.clone().addScaledVector(s.normal, 0.28);
  b.position.copy(from);
  await c.tween(900, (k) => {
    b.mat.opacity = Math.min(1, k * 2.5);
    b.position.lerpVectors(from, s.final, easeInOut(k));
  });
  b.mat.transparent = false;
  b.mat.opacity = 1;
  await c.tween(900, (k) => mark.set(1 - k));
  mark.dispose();
  c.keep(b);
}

/** 1. Süzülüş: havada dönerek gelir, yerine oturur. */
async function suzulus(c: AnimCtx, color: string) {
  const s = c.slot;
  await c.flyTo(c.cellPose(), 1100);
  const glow = makeGlow(c);
  const b = makeBook(c, color);
  const start = s.front.clone().addScaledVector(s.normal, 0.55).addScaledVector(UP, 0.24);
  const ctrl = s.front.clone().addScaledVector(s.normal, 0.3).addScaledVector(UP, 0.4);
  const q0 = s.quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.55, Math.PI / 2, 0.3)));
  await Promise.all([
    c.tween(380, (k) => (glow.material.opacity = 0.32 * k)),
    c.tween(1100, (k) => {
      bezier(start, ctrl, s.final, easeInOut(k), b.position);
      b.quaternion.slerpQuaternions(q0, s.quat, easeOut(k));
      b.mat.emissiveIntensity = 0.35 * (1 - k);
    }),
  ]);
  await c.tween(240, (k) => b.position.copy(s.final).addScaledVector(UP, Math.sin(k * Math.PI) * 0.012));
  b.position.copy(s.final);
  await c.tween(520, (k) => (glow.material.opacity = 0.32 * (1 - k)));
  dispose(glow);
  c.keep(b);
}

/** 2. Kandil ışığı: oda kararır, yukarıdan ışık; kitap ışığın içinden iner. */
async function kandil(c: AnimCtx, color: string) {
  const s = c.slot;
  await c.flyTo(c.cellPose(1.7), 900);
  const top = s.front.clone().addScaledVector(s.normal, 0.5).addScaledVector(UP, 1.3);
  const spot = new THREE.SpotLight('#ffd9a0', 0, 5, 0.32, 0.55, 1.4);
  spot.position.copy(top);
  spot.target.position.copy(s.front);
  c.scene.add(spot, spot.target);
  const len = top.distanceTo(s.front);
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.3, len, 40, 1, true),
    new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  );
  cone.position.copy(top).add(s.front).multiplyScalar(0.5);
  cone.quaternion.setFromUnitVectors(UP, top.clone().sub(s.front).normalize());
  c.scene.add(cone);
  await c.tween(600, (k) => {
    c.ambient(1 - 0.75 * k);
    spot.intensity = 9 * k;
    cone.material.opacity = 0.14 * k;
  });
  const b = makeBook(c, color);
  b.mat.emissiveIntensity = 0.55;
  const p0 = top.clone().lerp(s.front, 0.12);
  const p1 = s.front.clone().addScaledVector(s.normal, 0.14);
  p1.y = s.final.y;
  await c.tween(1150, (k) => {
    b.position.lerpVectors(p0, p1, easeOut(k));
    b.quaternion.copy(s.quat).multiply(new THREE.Quaternion().setFromAxisAngle(UP, (1 - easeOut(k)) * Math.PI * 2));
  });
  await c.tween(420, (k) => b.position.lerpVectors(p1, s.final, easeInOut(k)));
  await c.tween(700, (k) => {
    c.ambient(0.25 + 0.75 * k);
    spot.intensity = 9 * (1 - k);
    cone.material.opacity = 0.14 * (1 - k);
    b.mat.emissiveIntensity = 0.55 * (1 - k);
  });
  c.ambient(1);
  c.scene.remove(spot, spot.target);
  spot.dispose();
  dispose(cone);
  c.keep(b);
}

/** 3. Altın iz: kapıdan rafa yerde bir yol çizilir, ışık topu izler, kitap rafta belirir. */
async function iz(c: AnimCtx, color: string) {
  const s = c.slot;
  await c.flyTo(c.overviewPose(), 900);
  const end = s.front.clone().addScaledVector(s.normal, 0.45);
  end.y = 0.02;
  const start = (c.door ?? end.clone().addScaledVector(s.normal, 2)).clone();
  start.y = 0.02;
  const mid = start.clone().lerp(end, 0.5).addScaledVector(s.normal, 0.35);
  mid.y = 0.02;
  const curve = new THREE.CatmullRomCurve3([start, mid, end]);
  const geo = new THREE.TubeGeometry(curve, 140, 0.02, 8, false);
  const total = geo.index ? geo.index.count : 0;
  geo.setDrawRange(0, 0);
  const tube = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 1 }));
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff0c8' }));
  const halo = new THREE.PointLight('#ffcf7a', 1.6, 2.2, 1.5);
  orb.add(halo);
  c.scene.add(tube, orb);
  await c.tween(1600, (k) => {
    const e = easeInOut(k);
    geo.setDrawRange(0, Math.floor((total * e) / 3) * 3);
    curve.getPointAt(e, orb.position);
    orb.position.y = 0.07;
  });
  const r0 = orb.position.clone();
  const r1 = s.front.clone().addScaledVector(s.normal, 0.06);
  await Promise.all([c.flyTo(c.cellPose(), 1000), c.tween(1000, (k) => orb.position.lerpVectors(r0, r1, easeInOut(k)))]);
  const b = makeBook(c, color);
  b.mat.emissiveIntensity = 0.9;
  b.scale.setScalar(0.0001);
  await c.tween(650, (k) => {
    b.scale.copy(s.size).multiplyScalar(Math.max(0.0001, easeOutBack(k)));
    orb.scale.setScalar(Math.max(0.0001, 1 - k));
    halo.intensity = 1.6 * (1 - k);
    b.mat.emissiveIntensity = 0.9 * (1 - k);
  });
  dispose(orb);
  await c.tween(700, (k) => (tube.material.opacity = 1 - k));
  dispose(tube);
  c.keep(b);
}

/** 4. Nabız: göz parlar, halkalar yayılır, kitap yerinde canlanır, kod yükselir. */
async function nabiz(c: AnimCtx, color: string) {
  const s = c.slot;
  await c.flyTo(c.cellPose(1.5), 950);
  const glow = makeGlow(c);
  const rings = [0, 1, 2].map(() => {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    r.position.copy(s.front).addScaledVector(s.normal, 0.015);
    r.lookAt(r.position.clone().add(s.normal));
    r.scale.setScalar(0.0001);
    c.scene.add(r);
    return r;
  });
  const b = makeBook(c, color);
  b.scale.setScalar(0.0001);
  const label = codeSprite(c.code);
  const y0 = s.front.y + s.cellH / 2 + 0.07;
  label.position.copy(s.front).addScaledVector(s.normal, 0.05);
  label.position.y = y0;
  label.material.opacity = 0;
  c.scene.add(label);
  const reach = Math.max(s.cellW, s.cellH) * 0.9 + 0.15;
  await Promise.all([
    ...rings.map((r, i) =>
      c.wait(i * 200).then(() =>
        c.tween(1050, (k) => {
          r.scale.setScalar(0.04 + reach * easeOut(k));
          r.material.opacity = 0.85 * (1 - k);
        }),
      ),
    ),
    c.wait(260).then(() =>
      c.tween(560, (k) => {
        b.scale.copy(s.size).multiplyScalar(Math.max(0.0001, easeOutBack(k)));
        b.mat.emissiveIntensity = 0.6 * (1 - k);
      }),
    ),
    c.tween(380, (k) => (glow.material.opacity = 0.42 * k)).then(() => c.tween(800, (k) => (glow.material.opacity = 0.42 * (1 - k)))),
    c.tween(1700, (k) => {
      label.position.y = y0 + 0.22 * easeOut(k);
      label.material.opacity = k < 0.15 ? k / 0.15 : k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    }),
  ]);
  b.scale.copy(s.size);
  rings.forEach(dispose);
  dispose(glow);
  dispose(label);
  c.keep(b);
}

/** 5. Elden rafa: kitap kapağı dönük yakında belirir, rafa götürülüp itilir, dolap sallanır. */
async function el(c: AnimCtx, color: string) {
  const s = c.slot;
  await c.flyTo(c.cellPose(1.45), 950);
  const b = makeBook(c, color);
  b.mat.transparent = true;
  b.mat.opacity = 0;
  const dir = c.camera.getWorldDirection(new THREE.Vector3());
  const right = new THREE.Vector3().crossVectors(dir, UP).normalize();
  const p0 = c.camera.position.clone().addScaledVector(dir, 0.58).addScaledVector(UP, -0.06).addScaledVector(right, 0.06);
  // Kapak (geniş yüz) kameraya dönük: sırtın ekseni etrafında çeyrek tur.
  const q0 = s.quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, -Math.PI / 2 + 0.25, 0)));
  b.position.copy(p0);
  b.quaternion.copy(q0);
  await c.tween(260, (k) => (b.mat.opacity = k));
  b.mat.transparent = false;
  await c.wait(380);
  const pre = s.final.clone().addScaledVector(s.normal, 0.06);
  const ctrl = p0.clone().lerp(pre, 0.5).addScaledVector(UP, 0.16);
  await c.tween(1150, (k) => {
    const e = easeInOut(k);
    bezier(p0, ctrl, pre, e, b.position);
    b.quaternion.slerpQuaternions(q0, s.quat, easeInOut(Math.min(1, k * 1.15)));
  });
  await c.tween(260, (k) => b.position.lerpVectors(pre, s.final, easeOut(k)));
  const r0 = s.g.rotation.z;
  await c.tween(560, (k) => (s.g.rotation.z = r0 + Math.sin(k * Math.PI * 3) * 0.006 * (1 - k)));
  s.g.rotation.z = r0;
  c.keep(b);
}

const RUN: Record<AssignAnim, (c: AnimCtx, color: string) => Promise<void>> = { isaret, suzulus, kandil, iz, nabiz, el };

export async function playAssign(c: AnimCtx, variant: AssignAnim, color: string) {
  if (c.reduce) {
    // Hareket azaltılmışsa: kamera doğrudan rafa, kitap yerinde, kısa bir parıltı.
    await c.flyTo(c.cellPose(), 0);
    const mark = makeMarker(c);
    const b = makeBook(c, color);
    mark.set(1);
    await c.wait(900);
    mark.dispose();
    c.keep(b);
    return;
  }
  await RUN[variant](c, color);
}
