// Selimiye'deki hastane: elinde kâğıt fanusla yatak yatak dolaşan Nightingale (fenerin ışığı canlıdır, onunla yürür) ve
// koridorun ucundan sedyeyle gelen yeni yaralı: iki hademe boş yatağa bırakır, boş sedyeyle döner.
import * as T from "three";
import type { OzelKur } from "./index";
import type { GrupDenetim } from "../kalabalik";

type Kisi = GrupDenetim["kisiler"][number];

/** Duraklar: [x, z, bakış yönü (derece), bekleme (sn)]. Kamera kuzeye bakar; tur kadrajın içinde döner. */
const DURAK: readonly [number, number, number, number][] = [
  [0.1, -10.4, 0, 0],
  [0.62, -0.95, 78, 13],
  [-0.5, -3.1, -82, 9],
  [0.55, -3.55, 95, 8],
  [0, -11.2, 180, 1.5],
  [-0.62, -8.4, -90, 8],
];
const HIZ = 0.62;
/** Yaralının bırakıldığı boş yataklar (sırayla): koridor z'si; sahnedeki 'yeni' yataklarla aynı sırada */
const BIRAK: readonly number[] = [-12.66, -11.34, -25.34];
const GIRIS = -39.2;
const SEDYE_HIZ = 0.72;
const INDIR = 1.6;
const BEKLE = 9;
const YOK = 16;

const kur: OzelKur = (s) => {
  const florence = s.kisi?.gruplar.get("florence");
  const tasiyan = s.kisi?.gruplar.get("tasiyan");
  const sedye = s.hareketli.get("sedye")?.[0]?.kok;
  const sedyeli = ["sedyeli", "sedye-ortu"].map(
    (a) => s.hareketli.get(a)?.[0]?.kok,
  );
  const yeni = [s.hareketli.get("yeni") ?? [], s.hareketli.get("yenih") ?? []];
  const isik = new T.PointLight("#ffb163", 0, 11, 2);
  const parilti = new T.Sprite(
    new T.SpriteMaterial({
      color: "#ff9f4a",
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.34,
    }),
  );
  parilti.scale.setScalar(1.15);
  let t0 = 0;
  let i = 1;
  let bekle = 0;
  let durus: "yuru" | "dur" | null = null;

  /** İki hareketi karışık tutar: `a` altta sürer, `b` üstüne `oran` kadar biner. */
  const karis = (
    q: Kisi,
    a: "yuru" | "dur" | "egil",
    b: "tut",
    oran: number,
  ) => {
    if (!s.kisi) return;
    s.kisi.hareket(q, a, 0.01);
    s.kisi.hareket(q, b, 0.01);
    q.kar = oran;
    q.karHiz = 0;
  };
  const basla = () => {
    t0 = s.t;
    i = 1;
    bekle = 0;
    durus = null;
    const q = florence?.kisiler[0];
    if (q) {
      q.x = DURAK[0]![0];
      q.z = DURAK[0]![1];
      q.r = q.hr = 0;
      q.hiz = HIZ;
    }
    for (const L of yeni) for (const y of L) y.kok.visible = false;
  };

  const yuruFlorence = (dt: number, t: number) => {
    const q = florence?.kisiler[0];
    if (!q || !s.kisi) return;
    const d = DURAK[i]!;
    if (bekle > 0) {
      bekle -= dt;
      q.hr = (d[2] * Math.PI) / 180;
      if (durus !== "dur") {
        durus = "dur";
        karis(q, "egil", "tut", 0.7);
      }
      if (bekle <= 0) i = (i + 1) % DURAK.length || 1;
    } else {
      const dx = d[0] - q.x;
      const dz = d[1] - q.z;
      const L = Math.hypot(dx, dz);
      if (durus !== "yuru") {
        durus = "yuru";
        karis(q, "yuru", "tut", 0.52);
      }
      if (L < 0.06) bekle = Math.max(0.01, d[3]);
      else {
        q.hr = Math.atan2(dx, dz);
        const a = Math.min(L, HIZ * dt);
        q.x += (dx / L) * a;
        q.z += (dz / L) * a;
      }
    }
    // Fenerin yeri: kalkık sağ ön kolun ucu (figürün −X yanı), fanusun ortası elin 0,27 m altında
    const si = Math.sin(q.r);
    const co = Math.cos(q.r);
    const on = 0.34;
    const yan = -0.17;
    isik.position.set(
      q.x + si * on + co * yan,
      q.y + 0.82,
      q.z + co * on - si * yan,
    );
    parilti.position.copy(isik.position);
    const k =
      1 +
      0.05 * Math.sin(t * 9.1) +
      0.035 * Math.sin(t * 14.7 + 1.3) +
      0.03 * Math.sin(t * 4.3);
    isik.intensity = 5.2 * k;
    parilti.material.opacity = 0.3 * k;
  };

  const yuruSedye = (t: number) => {
    if (!tasiyan || !sedye || !s.kisi) return;
    const T0 = t - t0 + 14; // film başlarken sedye koridora girmiş olsun
    let kalan = T0;
    let n = 0;
    let gel = 0;
    let cevrim = 0;
    for (; n < BIRAK.length; n++) {
      gel = (BIRAK[n]! - GIRIS) / SEDYE_HIZ;
      cevrim = 2 * gel + 2 * INDIR + BEKLE + YOK;
      if (kalan < cevrim) break;
      kalan -= cevrim;
    }
    const son = n >= BIRAK.length;
    for (const L of yeni)
      L.forEach(
        (y, k) =>
          (y.kok.visible =
            son || k < n || (k === n && kalan > gel + INDIR + BEKLE * 0.55)),
      );
    const hedef = son ? GIRIS : BIRAK[n]!;
    let z = GIRIS;
    let y = 0.5;
    let yon = 0;
    let yuru = true;
    let dolu = true;
    if (son || kalan > 2 * gel + 2 * INDIR + BEKLE) dolu = false;
    else if (kalan < gel) z = GIRIS + kalan * SEDYE_HIZ;
    else if (kalan < gel + 2 * INDIR + BEKLE) {
      const a = kalan - gel;
      const in1 = Math.min(1, a / INDIR);
      const in2 = Math.min(1, Math.max(0, (a - INDIR - BEKLE) / INDIR));
      const k = in1 * in1 * (3 - 2 * in1) - in2 * in2 * (3 - 2 * in2);
      z = hedef;
      y = 0.5 - 0.68 * k;
      yuru = false;
      dolu = a < INDIR + BEKLE * 0.55;
    } else {
      z = hedef - (kalan - gel - 2 * INDIR - BEKLE) * SEDYE_HIZ;
      yon = Math.PI;
      dolu = false;
    }
    const var_ = z > GIRIS + 0.05;
    const x = 0.32 * Math.min(1, Math.max(0, (z + 34) / 6));
    const sal = yuru ? 0.012 * Math.sin(t * 7.4) : 0;
    sedye.visible = var_;
    sedye.position.set(x, y + sal, z);
    for (const o of sedyeli) {
      if (!o) continue;
      o.visible = var_ && dolu;
      o.position.copy(sedye.position);
    }
    tasiyan.goster(var_);
    tasiyan.kisiler.forEach((q, k) => {
      q.x = x + (k ? -0.02 : 0.02);
      q.z = z + (k ? -1.42 : 1.42);
      if (Math.abs(q.hr - yon) > 0.1 && !var_) q.r = yon;
      q.hr = yuru ? yon : k ? 0 : Math.PI;
      q.hiz = SEDYE_HIZ;
      s.kisi!.hareket(q, yuru ? "yuru" : "egil", 0.7);
    });
  };

  return {
    kur() {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d")!;
      const r = g.createRadialGradient(32, 32, 1, 32, 32, 32);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(0.25, "rgba(255,255,255,.35)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      parilti.material.map = new T.CanvasTexture(c);
      s.kok.add(isik, parilti);
      if (florence) florence.yol = null;
      basla();
    },
    an: basla,
    kare(dt, t) {
      yuruFlorence(dt, t);
      yuruSedye(t);
    },
    birak() {
      parilti.material.map?.dispose();
      parilti.material.dispose();
      isik.dispose();
      s.kok.remove(isik, parilti);
    },
  };
};
export default kur;
