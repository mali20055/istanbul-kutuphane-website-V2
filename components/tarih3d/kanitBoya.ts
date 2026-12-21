// Kanıt katmanının boyası (Faz 14, K-75): düzeye göre renk + ekran deseni, gölgelendiricide. Katman bir malzeme
// değişimidir: çizim çağrısı ve üçgen artmaz; `k` (0–1) katmanın açıklığı, 0 iken eski görünüş birebir korunur.
// Desen ekran uzayında (CSS pikseli): uzaktaki evde de yakındaki kulede de aynı sıklıkta, titremez.
import * as T from 'three/webgpu';
import { dot, float, fract, length, max, mix, screenCoordinate, select, step, uniform, vec2, vec3 } from 'three/tsl';
import type { Node } from 'three/webgpu';
import { EVIDENCE_ORDER } from '@/lib/tarih3d/kanit';
import { KANIT_RENK } from '@/lib/tarih3d/kanitKatmani';

/** Katmanın açıklığı: motorun `kanit` uniform'u ya da ondan türeyen float (ör. sur henüz ayakta değilken 0). */
type UF = Node<'float'>;
type TslFloat = Node<'float'>;
type TslVec3 = Node<'vec3'>;

/** Ekranın piksel oranı: desen aralığı CSS pikseli olsun (motor her boyutlamada yazar). */
export const kanitOlcek = uniform(1);

const lin = (n: number) => {
  const c = new T.Color(n);
  return vec3(c.r, c.g, c.b);
};
const RENK = EVIDENCE_ORDER.map((e) => lin(KANIT_RENK[e]));

/** Düzey (0 ayakta … 4 bilinmiyor) → doğrusal renk. */
export function kanitRengi(d: TslFloat): TslVec3 {
  return select(d.lessThan(0.5), RENK[0], select(d.lessThan(1.5), RENK[1], select(d.lessThan(2.5), RENK[2], select(d.lessThan(3.5), RENK[3], RENK[4])))) as unknown as TslVec3;
}

/**
 * Desen çizgisi (0 boş, 1 çizgi): 2 güçlü tahmin = eğik tarama, 3 temsilî = nokta, 4 bilinmiyor = kafes; 0–1 dolu.
 * Aralıklar 7, 6 ve 8 CSS pikseli; çizgiler yumuşak kenarsız (ekran uzayında kenar yumuşatma gerekmiyor: düz renk).
 */
export function kanitDeseni(d: TslFloat): TslFloat {
  const p = screenCoordinate.xy.div(kanitOlcek);
  const tarama = step(float(0.55), fract(p.x.add(p.y).div(7)));
  const hucre = fract(p.div(6)).sub(vec2(0.5, 0.5));
  const nokta = float(1).sub(step(float(0.24), length(hucre)));
  const a = step(float(0.7), fract(p.x.add(p.y).div(8)));
  const b = step(float(0.7), fract(p.x.sub(p.y).div(8)));
  const kafes = max(a, b);
  return select(d.lessThan(1.5), float(0), select(d.lessThan(2.5), tarama, select(d.lessThan(3.5), nokta, kafes))) as unknown as TslFloat;
}

/** Desenli kanıt rengi: desen çizgileri aynı rengin koyusu (renk yine okunur, desen siyah-beyazda da). */
export function kanitBoyasi(d: TslFloat): TslVec3 {
  return kanitRengi(d).mul(mix(float(1), float(0.5), kanitDeseni(d))) as unknown as TslVec3;
}

/** Arazinin kanıt görünüşü: rengi çekilir, koyulaşır (renkli nesneler öne çıksın; zemin iddia taşımaz). */
export function araziKanit(renk: TslVec3, k: UF): TslVec3 {
  const l = dot(renk, vec3(0.2126, 0.7152, 0.0722));
  return mix(renk, vec3(l, l, l).mul(0.32).add(vec3(0.012, 0.011, 0.01)), k.mul(0.92)) as unknown as TslVec3;
}

/**
 * Lambert malzemesini kanıt katmanına bağla. `temel` katman kapalıykenki renk (köşe rengi dahil: bu yüzden malzemenin
 * `vertexColors`'ı kapatılır ve köşe rengi `temel`in içinde verilir). Açıkken ışık biçimi okutur, kendi ışığı rengi
 * gölgede de korur; gece pencereleri söner.
 */
export function kanitla(mat: T.MeshLambertNodeMaterial, duzey: TslFloat, temel: TslVec3, k: UF) {
  const boya = kanitBoyasi(duzey);
  mat.colorNode = mix(temel, boya.mul(0.78), k);
  const eski = mat.emissiveNode as TslVec3 | null;
  const ek = boya.mul(k.mul(0.34));
  mat.emissiveNode = eski ? eski.mul(float(1).sub(k)).add(ek) : ek;
}

/** Hayalet (biçimi bilinmeyen) dolgusu: katman açıkken mor, kafes çizgileri daha opak. */
export function hayaletKanit(mat: T.MeshBasicNodeMaterial, temel: TslVec3, opaklik: number, k: UF) {
  const d = float(4);
  mat.colorNode = mix(temel, kanitRengi(d).mul(1.15), k);
  mat.opacityNode = mix(float(opaklik), mix(float(0.3), float(0.75), kanitDeseni(d)), k);
}

/** Kontur çizgisi: altından mora. */
export function konturKanit(mat: T.LineBasicNodeMaterial, temel: TslVec3, k: UF) {
  mat.colorNode = mix(temel, kanitRengi(float(4)).mul(1.4), k);
}

