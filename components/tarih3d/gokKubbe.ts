// Gök kubbesi (Faz 10, K-71): sahnenin arka planı olarak tek gölgelendirici (three'in arka plan küresi; sahneye ek
// ağ yok). Renk bakış yönünden: tepe–ufuk geçişi, Güneş diski ve hâlesi, evreli Ay diski ve üstünde yerin gölgesi
// (tutulma), gece seyrek yıldızlar. Bütün değerler `uniform`: kip değişince gölgelendirici yeniden derlenmez.
//
// Ayrıca pencere ışıkları: evlerin duvarlarına geceleyin sıcak pencere ızgarası (geometriye dokunmadan, ham konum ve
// normalden). Pencerelerin yeri ve yanan oranı temsilîdir.
import * as T from 'three/webgpu';
import {
  abs,
  attribute,
  clamp,
  dot,
  float,
  floor,
  fract,
  hash,
  instanceIndex,
  length,
  max,
  mix,
  normalWorld,
  normalWorldGeometry,
  normalize,
  positionView,
  positionWorld,
  pow,
  select,
  smoothstep,
  sqrt,
  step,
  uniform,
  varying,
  vec3,
} from 'three/tsl';
import type { Node, UniformNode } from 'three/webgpu';
import type { GokAyari } from '@/lib/tarih3d/gokIsik';

type UF = UniformNode<'float'>;
type TslFloat = Node<'float'>;

/** Ekranda Güneş ve Ay'ın açısal yarıçapı (gerçeğin iki katı; maket ölçeğinde görünsün diye). */
const CIZIM_R = (0.53 * Math.PI) / 180;

export class GokKubbe {
  readonly zenit = uniform(new T.Color());
  readonly ufuk = uniform(new T.Color());
  readonly zemin = uniform(new T.Color());
  readonly gunesYon = uniform(new T.Vector3(0, 1, 0));
  readonly gunesRenk = uniform(new T.Color());
  readonly gunesDisk = uniform(0);
  readonly gunesHale = uniform(0);
  readonly ayYon = uniform(new T.Vector3(0, -1, 0));
  readonly ayParlak = uniform(0);
  readonly golge = uniform(new T.Vector3(9, 9, 9));
  readonly umbra = uniform(2.7);
  readonly yari = uniform(4.6);
  readonly yildiz = uniform(0);
  readonly node;

  constructor() {
    const d = normalize(normalWorldGeometry);
    const h = d.y;
    // gök: ufuktan tepeye; ufkun altı (maketin ötesi) zemine kararır
    const yuk = pow(clamp(h, 0, 1), float(0.5));
    let gok = mix(this.ufuk, this.zenit, yuk);
    gok = mix(gok, this.zemin, smoothstep(0.0, -0.22, h));
    const ufukUstu = smoothstep(-0.004, 0.004, h);

    // Güneş: hâle (ufka yakınken geniş ve sıcak) ve disk
    const cg = max(dot(d, this.gunesYon), 0);
    const hale = pow(cg, float(5)).mul(0.28).add(pow(cg, float(48)).mul(0.55)).mul(this.gunesHale);
    gok = gok.add(this.gunesRenk.mul(hale).mul(smoothstep(-0.12, 0.02, h)));
    const disk = smoothstep(Math.cos(CIZIM_R * 1.08), Math.cos(CIZIM_R * 0.92), cg);
    gok = gok.add(vec3(1.0, 0.93, 0.8).mul(disk.mul(this.gunesDisk).mul(ufukUstu).mul(3.0)));

    // Ay: diskteki nokta → Ay küresinin bize bakan yüzü → Güneş'e göre aydınlık mı (evre kendiliğinden çıkar)
    const md = dot(d, this.ayYon);
    const p = d.sub(this.ayYon.mul(md)).div(Math.sin(CIZIM_R));
    const r2 = dot(p, p);
    const icinde = smoothstep(1.0, 0.86, r2).mul(step(0, md)).mul(ufukUstu);
    const n = p.sub(this.ayYon.mul(sqrt(max(float(1).sub(r2), 0))));
    const aydin = smoothstep(-0.06, 0.06, dot(n, this.gunesYon));
    // yerin gölgesi Ay'ın üstünde: tam gölge bakır kırmızısı, yarı gölge hafif karartır
    const u = length(p.sub(this.golge));
    const tam = smoothstep(this.umbra.add(0.06), this.umbra.sub(0.06), u);
    const yariK = mix(float(0.62), float(1), smoothstep(this.umbra, this.yari, u));
    const kenar = float(0.82).add(sqrt(max(float(1).sub(r2), 0)).mul(0.18));
    const ayAcik = vec3(0.93, 0.91, 0.85).mul(yariK).mul(kenar);
    const bakir = vec3(0.34, 0.12, 0.06).mul(kenar);
    const ayRenk = mix(ayAcik, bakir, tam).mul(aydin).mul(this.ayParlak);
    gok = gok.add(ayRenk.mul(icinde));

    // yıldızlar: yön ızgarasında seyrek, sabit noktalar (temsilî); ufka ve Ay'a yakın söner
    const g = d.mul(300);
    // tohum artı tam sayı olsun (hash işaretsiz tam sayıya çevirir)
    const hucre = floor(g).add(400.0);
    const tohum = dot(hucre, vec3(1.0, 811.0, 657721.0));
    const r = hash(tohum);
    const merkez = fract(g).sub(0.5);
    const yildiz = step(0.982, r)
      .mul(smoothstep(0.3, 0.05, length(merkez)))
      .mul(hash(tohum.add(7.0)).mul(0.6).add(0.25))
      .mul(smoothstep(0.03, 0.25, h))
      .mul(float(1).sub(icinde))
      .mul(this.yildiz);
    gok = gok.add(vec3(0.85, 0.88, 1.0).mul(yildiz));

    this.node = gok;
  }

  ayarla(a: GokAyari) {
    this.zenit.value.setHex(a.zenit);
    this.ufuk.value.setHex(a.ufuk);
    this.zemin.value.setHex(a.zemin);
    this.gunesYon.value.set(...a.gunes.yon);
    this.gunesRenk.value.setHex(a.gunes.renk);
    this.gunesDisk.value = a.gunes.disk;
    this.gunesHale.value = a.gunes.hale;
    this.ayYon.value.set(...a.ay.yon);
    this.ayParlak.value = a.ay.parlak;
    this.golge.value.set(...a.ay.golge);
    this.umbra.value = a.ay.umbra;
    this.yari.value = a.ay.yari;
    this.yildiz.value = a.yildiz;
  }
}

/**
 * Bugünkü şehrin pencereleri (Faz 13): birleşik ağda örnek yok, normal niteliği yok (düz gölgeleme). Dünya konumu ve
 * düz normalden 3,2 m × 3 m ızgara; bina tohumu `tohum` (köşe niteliği), `taban` zeminden kat yüksekliği.
 */
export function pencereIsigiDunya(gece: UF, tohum: TslFloat, taban: TslFloat) {
  const duvar = step(abs(normalWorld.y), float(0.35));
  const yanX = abs(normalWorld.x).greaterThan(abs(normalWorld.z));
  const su = select(yanX, positionWorld.z, positionWorld.x).div(3.2).add(5000.0);
  const sv = positionWorld.y.sub(taban).div(3.0);
  const fu = fract(su);
  const fv = fract(sv);
  const goz = step(0.25, fu).mul(step(fu, 0.75)).mul(step(0.4, fv)).mul(step(fv, 0.8)).mul(step(1.0, sv));
  const ev = tohum.mul(9000.0).add(17.0);
  const yanik = step(hash(ev.add(floor(su).mul(37.0)).add(floor(sv).mul(3.0)).add(select(yanX, float(1), float(0)))), float(0.38));
  const uzak = smoothstep(900, 2600, positionView.z.negate());
  const evYanik = step(hash(ev.add(2000.0)), float(0.4)).mul(0.14);
  const k = mix(goz.mul(yanik), evYanik, uzak);
  return vec3(1.0, 0.7, 0.36).mul(k.mul(duvar).mul(gece).mul(1.6));
}

/**
 * Pencere ışığı (emissive): duvarlarda (normali yataya yakın yüzler) 2,6 m × 3,3 m ızgarada pencere gözleri, ev başına
 * ve göz başına rastgele üçte biri yanar. Uzakta göz seçilmez (titremesin): evlerin üçte biri loş parlar. `gece` 0 iken sıfır.
 */
export function pencereIsigi(gece: UF) {
  const p = attribute<'vec3'>('position', 'vec3');
  const n = attribute<'vec3'>('normal', 'vec3');
  const duvar = step(abs(n.y), float(0.35));
  const yanX = abs(n.x).greaterThan(abs(n.z));
  const su = select(yanX, p.z, p.x).div(2.6);
  const sv = p.y.div(3.3);
  const fu = fract(su);
  const fv = fract(sv);
  const goz = step(0.3, fu).mul(step(fu, 0.7)).mul(step(0.35, fv)).mul(step(fv, 0.75));
  // tohumlar artı tam sayı (hash işaretsiz tam sayıya çevirir)
  const ev = varying(float(instanceIndex).mul(4099.0));
  const yanik = step(hash(ev.add(floor(su).add(64.0).mul(37.0)).add(floor(sv).add(8.0).mul(3.0)).add(select(yanX, float(1), float(0)))), float(0.33));
  // uzakta pencere gözü seçilmez (titrer): evlerin üçte birinin duvarı loş parlar, şehir serpilmiş ışık gibi görünür
  const uzak = smoothstep(700, 2200, positionView.z.negate());
  const evYanik = step(hash(ev.add(2000.0)), float(0.3)).mul(0.13);
  const k = mix(goz.mul(yanik), evYanik, uzak);
  return vec3(1.0, 0.6, 0.24).mul(k.mul(duvar).mul(gece).mul(1.7));
}
