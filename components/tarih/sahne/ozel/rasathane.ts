// Takiyüddin'in rasathanesi, 12 Kasım 1577 akşamı: alacakaranlık göğü, o akşamın yıldızları, hilal, Satürn ve kuyruklu yıldız.
// Yerler hesap: gözlemci 41,032 K 28,976 D, yerel saat 17.45 (Jülyen 12 Kasım, Gregoryen 22 Kasım 1577). Kuyruklu yıldız JPL öğeleriyle
// (C/1577 V1, Woldstedt), Ay ve gezegenler astronomy-engine ile, yıldızlar Hipparcos kataloğundan (5,15 kadire kadar). Sahnenin −Z'si pusulada 38°.
// Ayrıca: halkalı kürenin iç takımı gözlemcilerin elinde ağır ağır döner, saatin saniye ibresi beş saniyede bir atar.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { OzelSahne } from './index';

const D = Math.PI / 180;
/** Sahne yönü (gerçek yön − 38°) ve yükseklik, derece */
const KOMET = [195.33, 14.14] as const;
const KUYRUK = [188.12, 22.42] as const;
const AY = [185.79, 4.89] as const;
const GUNES = [216.16, -12.25] as const;
/** Yıldız başına altı harf: yön (2), yükseklik (2), kadir, renk. */
const YILDIZ =
  'J0QWs7JHObmnL392r6K8H6n8JZLVrmJ5OXoYD7iDT90OkZVJ6FmSrJJgHpqLG1aYZ5IsMVsmE_d8plJoFKmn9OkUoBA5jpnBIkLRfdKN5PqnEmaPrm2ejZp7' +
  '_ZhWkD2qjAr76hj2smAUgQm72xj6g5BheYmVBEf3de1ziPVc4Iimp75eiUqEIZDkTYHqIEpY59iPn8CYbFjaFTSVmk47h_q7DyXVrM1bhPeO7jgpn6GPN2pl' +
  '0VgRpN1Fggpd1CgVoX0ggDU88PfIiDCKZemWJ15Yl6EoR5lW6Sf4rCGoGCebwCWTld5LfOlA8vcnTl2gfWmE9zbAsGCEWmoYAGabnaBRY3oZGJGxsKEmN4sB' +
  'AfYTpA1heUqQ5ldbqZF-FogZGdByqd14doYD-gcWpZ5jcxpKHD7VsADwM_qhCURYgX1Qd8oX6iaykM4ecEge5rbJrV6saGq8DbLKmg6IadqOEkGGrh3-bsj7' +
  'G69JfRCwMklWFKBfoIFDBehb96V1eLB0Qci8DSIgoW09b8e6AjR9YE-jaWr8GQ4MqiB8PRsWA6RypHG84qjl-8ZqnEDCHQhA2naGr8zkZViA5zXrUgA0QQrD' +
  '9rQiTb6wVzpC9KRSrI7XUubD8QSpqSB-J8mV5LXDqj7VTgqO7aTVjA3hXApkEH6iq9BXH1l8_AYRmDvhUsTPER4TpK6lSRsjBgEfqVCFBaj5Dn5LpK5iSZqO' +
  'BlCYfC82Nno7Du3ol73iUvkMAlFhlHEQ1MnL7fNrna7yMmg75vQwlI23Vfho6WPenl2mUgiSCt4ria6yNjs95TQPoB6JOlqd8fJ1oBASDCo7B1AYXn2TTnaR' +
  '5VPLdk1kUPpY51PkUA3GSLjO4EQthX5DOuoa8XGimYzNVvqABO6drN8FGtq9CG2XpF2tRzra61Lzqj30RQr8Aa80qQ_VUlp76rJfnl4JP0qB83Fksd2-QpRL' +
  '_kUFsx9fA1gV9VA3h834QBr70mS_kK2zQBo70_ShnL1kRqsA9AAOs93FPamgBK2Wp78xB5ka36P0l8AR4LlN_wSgrn5VI_r834OCb75jI4iA6yERh73-M5hK' +
  '6uEZl76uERi8_sSPpS6xEBk86tE6a88g7_r76rDtg86qDvr8_LSdms5THnsB-1TfoB5YGjaGAL0fmQ0FQ-ri_pRUq849Jga54pHpjA8772e78v3fiA0ZPrrL' +
  '6iB1mZ2CMjl92eLXi9xmU5sO893rqT3iH-oY2PLAkW893Tl86Y8nqG20LaoB7867gX5XBZrb4UEpqW2bJmp96o6ehX7q2isB6n6SpD658bkD6g6WlB5_8jlG' +
  '6y5InG734roX6o5Oqb6r5BiW6Q6jfY6r58eE7D3mrF6l53pE6q40oG7O1blE6Y4YKl36F_lc6_2NlD6Y3prD6X3soD19KfrZ5X6tl73LCuqi5o3prF6M1Voq' +
  '3OCEpi-bOal96K0kjb3mA5Yj0lJRm933C5qAxXSqsf29EbbM2YDGgb563moD_XLjjW5r0ho82QCxc60vHirI5L1sqP2dAxpE3L7trF1XEEDT3B7wne2HB9oP' +
  '4Z2CqW3381rGxsRerM2V9Gri3Z4gQ64L1Eq62n7Vrh2x5qoG1e7qnW1p6gpn1a7cjb2u1Qn9_OFtqB_UEqhY0g9ySB1b5qY80YARlo200NlY-BHOrsz5LKpA' +
  '-UFzmA_YAKqt_w5Rpd_c6KrjzwEgqC_h4BreyuJ0s6yhJes7zqDVmU_A5eqAxZNvng_J1Kqi-D6yrC-16LoAwbQMqnvySxrmyrBWqCym5qpBxhBCeUxHDOoc' +
  'xZ1tcFwiFFplxS1CfAwdEeskx943mHwaEopLwiCGoJwu5apEwIBigIwV3jcLw4GRnSwR3ynAvnOXljvvI5sYw27Osmvw8jhHvx5DnBvDDKq8uy6bpNvBKZqX' +
  'utDYsduwFwrhuL5tsguB7FWAuKB0RZu7Gjhmse2agcsm6lWBuBMwsIsT9kdBrs6ZpVtBI0rntBIUi7qq0jlOtBIgqfrWAmR9rPBLqIpY2RqZpT2xpHqL8Ls8' +
  'qlBmVBqkBtjEpt90oDoe2IqJoT20pFqMCeonpbA5S7rPIinlns2Bpmr9JDg8oT8gsjt9PgpgpJDKnFpCDJpFoXAZkCnE55pZp4EEjMshPUlimE3lffnB7tbE' +
  'm43inIlR2-polS3QWXsDPnTjqgMyommiBofXki4FpknhFQpPku5TndkY4lqKqjOVsNlQ9oeXrZQArgrXQMbBkp9BrNllChlHp5M3dckX98gHm5ExrmsdSMrl' +
  'm4F3rCkiAok7k08oVAhv17hGljEasnlHDyo7iu6FnBjk9YhAsgSwlBh40PYciB4ogBh813mOiU6PkmjXAFoTkrEqpYin83pklsHwoNhw6BiLjQBakdnrNDqG' +
  'i47osXjlDPr8oWOsjMijAGpBmEKRp7hm8IrWlxKdl9kYHBpYs5TvqJlyMIi6hgB1hHfE2VpIjNGKqXosRWZVgs94nAqRTNq8k_LbpfhmD9ZWf543hAgI8pqj' +
  'k-MQk9mxQBr9m6PBqlpOTUqdi_IzZPkBM5fWndS7qJfW98sktbVDkVlMPLpCct0SoLheHIrefUAxm7pRUhqLfFB2cbiPL1i9dM4upjflDzrmmuTRqLfUDdqD' +
  'pWVhc7jzPurebd0VWBfRFcZch0KLcCj5P8cidM8ipaiMO0p6j7PdoBepESrlfpI1rnbf31lAgoKysMizQJk9deCDmjcR7dnJm6VUZWgoMvmiq4XRrZmnWDqG' +
  'ukVSmAmnWDqGeYHNTDqFXmpKap3hfGbi7SnDkWUzh5a_5QlCr8XwnKZt1AqLd8EaZcgePbeSclEChBgCP1sblXX8rBsQXjrMn3YXhciGUNigldY4VkgcRfgW' +
  'gmS7mJao94dXZ71lp9eNMaoecZGap7bVCSoJcLFuiAf7OylJc5FCmBasAOpJc7GGjUf5PpqngcTMrMcwJeoWd1K3gDjTXbrWgFSki9emPYm6edPDsEYm2-qZ' +
  'gfUJqnY_4diEp6aWrKYC1ponhSWzlbeaRYqmr4a8l7bhIbqVXo0eZhftUXsFrSZufLasFKdWkkaRrma2CKoWeRRvicnVbVrCiAYasBYg64pfpUbJpcY33cZY' +
  'ZC9poBYi7usAm-cJpOZPCRsWZiD-ifhjZ-DAZMEHoImWdHr8ZPEsqahob9oEhnb9oEhEaemEadKjr8XJ4Lc7dSU9kLeeWupcc-TEmDZgHElag1ZyfAnkdzoc' +
  'kyeCqVXS7aqhrJbypbgpbgllYABorDdWWGnSXR7irgX35aT6ipdXjhaSNBoDaSNBrEZAHgpZXZ95rDXV8sfbfcatd8byTHjafRapqjjgelrEY_IDjZWU45YB' +
  'XB96hYbWTNbAYvJAe7WY5ldcb0S6r8spansHX49-aJn0g5sYqVe2bXZUO3s8g_enm6nKgDrbWT7vqNs5cHmecRYOp8gdermelpgshWW-BvqYZ7NusbYGKJrW' +
  'q0f7oAWxCxiFX7E5nBd-c-r7WB98rFbjYmsYZ4PneHYhOHoNccbSmklEiHhDY7MrrqdJd8badJd9s7f3fkp6rLeUoSZGT7mcbJZrr7X6IZsbkfj3nJVk9no8' +
  'Y1OKm8XOKtq8dXf8oXajZbmSimjNrKaZZQmZWHFkrHfciFqWiajraAZ9WEZkVoDkqZeKhOrLaSaigfrmf0iVaVbBrCltkRreYgViJFYtWdsNb6dCq6XZRBiP' +
  'nljts7bKeCn8YRVpoYY5UigUlil1qDUwACoSfhk2q8oJjlrmePj6iYUp9jnjVhHJrBa3cUflUpAUqVU74em6e_kBs6bugroEkjlurbUZ9jmnrPgpnfTq38pi' +
  'UB6_rdZpdSsZaWfYr6tjbxm8ealMq6WQRhd8jAnQpCnplwlCj8nTheYObkqBeNm0qDaXhUp5jengiib7idneV3KdlWenmnpJV2KefVdRlysPUvKgp8UkJMbT' +
  'finuVQc5lXmgUDHTr8UAHppJb7lPjJqikbkEVHRlqbkSpHq8Web7j7conzomW_dOoCUxSSqmWrdXgKUzTVlWX-hap9YfjEr6W6aqrQV2UdsZWweWh8TfICsn' +
  'iJquNCWWeJmHYUkWqcqwm5eVpNoAnMa9nSlZT0DekKbSo-XYWTfEsLWTfElZbapGqfceq5n8TrOShMU8RTmnS214sIiwropNSS7zqYhRrzrESiClknYRmFnU' +
  'TcP3pHhgsOp6YXn0rjf8sbiAkDsxp8S59PoVSUI5pEhGtthmSXJzj9katinlS9EdnmScOAnWT_cyoGXXp_cXThd5nMbdt_hJTCZviNcXumlCZ8s_m7RT9xoB' +
  'hHvbr8sgnCWGR73_pAUAk6jaRmKnlVROG-hYuIi8d5RJHSnVT-n6nmRgSxaTk3xKjVZfwVqabcxUrEQ-JHn5RERUoEtfo7pGRSYesYQvLJgHgNyPsmulhona' +
  'quvRo7QkJopUtVqWl_TArGnMRQe7WkRojOmbSbp9kKQQ9qm8QpQlsat_oylLqTwsl7QaLoaEQLBMrBSasUrARXpds6QINirJQ16rb8uunLslvJgarKPqVsp7' +
  'vJmglJvMoLrFPia-qiPgXAaXtn-bslPb5MngPcNYl8PfpPhKPW9znBPW9ErkvahBpWP5uzlLPSAHqLPNbofCvorEelvpqNrEMBzUnhwEs1kGPH44pTMZy3ki' +
  'PF3tsWP1RqkX_Kz1n7NVrMp9OOfzp6OvH_sZOgWKi8y7vEmYzYx0nCONYFp5O7aYpZOBXCgJxMqrjSOr2WjY0BxlmoOq2Lkl93z4n8OJPdp8-Jw8hAOdAIlA' +
  'NmW_j8wCg8rJ-Tv0oGNlU2rbyXreskF9wwq56-xknfO9Dvk7MqeWe8KOr5p9JyrcaUOL3nqYNrJeogAtxBsXL2n1jZMKfFkMvrZQpeNPNAjlxNl3fZKUnWfW' +
  '8ZwIqlNq9am9N0RIhnvqYaoiNDLTdBLxcaqANh9kkW1wuQrqNXBkMD-BqWsY9Uuxg791uusCNT7_sHIAogWnLjYln72HtYoZKagOXAzlokq8MzFZnVNe1wlK' +
  'L2cOnlIZmqpewleZmTMkHGgcKxblrjMmGMoQNb0kiYKnbfsD3HsunHLlRVllLrPLlaLjQDqmKwXhgW3osRpoLlPBm6y7i_pUMq94maLjOrr9KXYvrcHnkdnE' +
  'M5HTiaJbdHsfzmmAqoHUj-mOL-GzmjKVVlqAJyZ4lZJ6d7nW_Gnmq7MZ4zm7LhGSoAEQnJrhMj1joB60qUhX81qLl8w-cZcYK-KdrGJIXkkM7Lq7k8L7I6pT' +
  'JaV5nEKtKFn9IWaSsoESlEqW64pSraJ9Vtq__vmUqbz2i2rALTApoAGWevrm0dmKncEqhbomJDQPqW1WmUq8I2WxjKW_96HU';
const HARF = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

const yon = (az: number, yuk: number, o = new T.Vector3()) => o.set(Math.sin(az * D) * Math.cos(yuk * D), Math.sin(yuk * D), -Math.cos(az * D) * Math.cos(yuk * D));
/** Sonsuzdaki nokta: kameranın yeri sayılmaz, derinliği en uzaktır (önündeki her şey kapatır). */
const UZAK = 'vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(yer,1.);gl_Position=p.xyww;';
const SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export default function rasathane(s: SahneOrnek): OzelSahne {
  const at: { dispose(): void }[] = [];
  const kokler: T.Object3D[] = [];
  const boy = new T.Vector2();
  const px = { value: 1 };
  const zaman = { value: 0 };
  const ekle = (o: T.Object3D, sira: number) => {
    o.frustumCulled = false;
    o.renderOrder = sira;
    kokler.push(o);
  };

  // ---- alacakaranlık göğü
  const gokGeo = new T.SphereGeometry(10, 48, 24);
  const gunes = yon(...GUNES);
  const gokMat = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    side: T.BackSide,
    uniforms: { g: { value: gunes } },
    vertexShader: `varying vec3 v;void main(){v=position;vec3 yer=position;${UZAK}}`,
    fragmentShader: `varying vec3 v;uniform vec3 g;
void main(){
  vec3 y=normalize(v);float h=max(y.y,0.);float a=max(dot(normalize(y.xz+1e-5),normalize(g.xz)),0.);
  vec3 r=mix(vec3(.026,.042,.098),vec3(.0045,.0085,.030),smoothstep(0.,.75,h));
  r+=vec3(.012,.030,.055)*exp(-h*7.)*(.45+.55*a);
  r+=vec3(.30,.105,.030)*exp(-h*15.)*pow(a,5.);
  r+=vec3(.085,.060,.045)*exp(-h*7.5)*pow(a,3.);
  gl_FragColor=vec4(r*1.15,1.);${SON}}`,
  });
  const gok = new T.Mesh(gokGeo, gokMat);
  gok.onBeforeRender = (r) => {
    r.getDrawingBufferSize(boy);
    px.value = boy.y / 1080;
  };
  ekle(gok, -999);
  at.push(gokGeo, gokMat);

  // ---- yıldızlar
  const N = YILDIZ.length / 6;
  const yer = new Float32Array(N * 3);
  const oz = new Float32Array(N * 3);
  const v = new T.Vector3();
  const al = (i: number) => HARF.indexOf(YILDIZ[i]!);
  for (let i = 0; i < N; i++) {
    const o = i * 6;
    yon(((al(o) * 64 + al(o + 1)) / 4095) * 360, ((al(o + 2) * 64 + al(o + 3)) / 4095) * 90, v).toArray(yer, i * 3);
    oz[i * 3] = al(o + 4) / 8 - 1.6;
    oz[i * 3 + 1] = al(o + 5) / 24 - 0.4;
    oz[i * 3 + 2] = (i * 0.618) % 1;
  }
  const yGeo = new T.BufferGeometry();
  yGeo.setAttribute('position', new T.BufferAttribute(yer, 3));
  yGeo.setAttribute('oz', new T.BufferAttribute(oz, 3));
  const toplam = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
  const yMat = new T.ShaderMaterial({
    ...toplam,
    uniforms: { px, zaman },
    vertexShader: `attribute vec3 oz;uniform float px,zaman;varying vec3 r;varying float k;
void main(){vec3 yer=position;${UZAK}
  float m=oz.x,h=position.y;float isik=pow(10.,-.4*(m-1.));float son=exp(-.16/max(h,.03));
  float t=1.+.22*sin(zaman*(5.+7.*oz.z)+oz.z*60.)*(1.-smoothstep(.1,.8,h));
  r=mix(vec3(.72,.82,1.),vec3(1.,.74,.48),clamp((oz.y+.1)/1.6,0.,1.))*t*son*clamp(pow(isik,.55)*1.5,.10,3.);
  float b=clamp(2.1+1.5*pow(isik,.42),2.1,7.)*max(px,.6);gl_PointSize=b;k=b;}`,
    fragmentShader: `varying vec3 r;varying float k;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);float a=exp(-d*3.4)*(1.-smoothstep(.7,1.,d));gl_FragColor=vec4(r*a,1.);${SON}}`,
  });
  ekle(new T.Points(yGeo, yMat), 5);
  at.push(yGeo, yMat);

  // ---- kuyruklu yıldız: baş ve kavisli kuyruk (kuyruk yönü Güneş'in tersi; boyu ~22°, Tycho'nun ölçüsü)
  const bas = yon(...KOMET);
  const uc = yon(...KUYRUK);
  const boyuna = uc.clone().addScaledVector(bas, -uc.dot(bas)).normalize();
  const enine = new T.Vector3().crossVectors(bas, boyuna).normalize();
  const NU = 48;
  const NV = 10;
  const kGeo = new T.PlaneGeometry(1, 1, NU, NV);
  const kP = kGeo.getAttribute('position') as T.BufferAttribute;
  const kU = kGeo.getAttribute('uv') as T.BufferAttribute;
  for (let i = 0; i < kP.count; i++) {
    const t = kU.getX(i);
    const e = kU.getY(i) * 2 - 1;
    const a = (t * 25 - 1.2) * D;
    const yan = (e * (0.6 + 3.5 * t) + 2.6 * t * t) * D;
    v.copy(bas).multiplyScalar(Math.cos(a)).addScaledVector(boyuna, Math.sin(a)).addScaledVector(enine, Math.tan(yan)).normalize();
    kP.setXYZ(i, v.x, v.y, v.z);
  }
  const kMat = new T.ShaderMaterial({
    ...toplam,
    side: T.DoubleSide,
    uniforms: { zaman },
    vertexShader: `varying vec2 q;void main(){q=vec2(uv.x,uv.y*2.-1.);vec3 yer=position;${UZAK}}`,
    fragmentShader: `varying vec2 q;uniform float zaman;
float g1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*91.7)*43758.5),fract(sin((i+1.)*91.7)*43758.5),f);}
void main(){float t=max(q.x-.045,0.)/.955,e=q.y;
  float kenar=1.-e*e;kenar*=kenar;float lif=.62+.38*g1(e*9.+3.)+.22*g1(e*23.+zaman*.05);
  float uz=exp(-t*3.1)*(1.-smoothstep(.45,1.,t))*smoothstep(-.02,.03,q.x-.03);
  float ek=exp(-abs(e)*3.2)*exp(-t*5.)*.9;
  vec3 r=mix(vec3(1.,.95,.84),vec3(1.,.80,.62),smoothstep(0.,.6,t))*(uz*kenar*lif*.30+ek*uz*.42);
  gl_FragColor=vec4(r*(1.+.03*sin(zaman*1.7)),1.);${SON}}`,
  });
  ekle(new T.Mesh(kGeo, kMat), 6);
  at.push(kGeo, kMat);

  /** Gökte küçük bir levha: ortası (yön), yarı açı (derece) */
  const levha = (o: T.Vector3, yari: number, mat: T.ShaderMaterial, sira: number, yukari = new T.Vector3(0, 1, 0)) => {
    const g = new T.PlaneGeometry(2, 2);
    const p = g.getAttribute('position') as T.BufferAttribute;
    const x = new T.Vector3().crossVectors(o, yukari).normalize();
    const y = new T.Vector3().crossVectors(x, o).normalize();
    const k = Math.tan(yari * D);
    for (let i = 0; i < p.count; i++) {
      v.copy(o).addScaledVector(x, p.getX(i) * k).addScaledVector(y, p.getY(i) * k);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    ekle(new T.Mesh(g, mat), sira);
    at.push(g, mat);
  };
  const levhaV = `varying vec2 q;void main(){q=uv*2.-1.;vec3 yer=position;${UZAK}}`;
  levha(
    bas,
    2.6,
    new T.ShaderMaterial({ ...toplam, side: T.DoubleSide, vertexShader: levhaV, fragmentShader: `varying vec2 q;void main(){float d=length(q);float k=1.-smoothstep(.75,1.,d);gl_FragColor=vec4((vec3(1.,.93,.80)*(2.6*exp(-d*d*900.)+.85*exp(-d*24.))+vec3(.8,.86,1.)*.16*exp(-d*6.))*k,1.);${SON}}` }),
    7,
  );
  // Hilal: %9 aydınlık; aydınlık kenar Güneş'e döner, karanlık yüzde yer ışığı. Çapı seçilsin diye iki kat.
  const ay = yon(...AY);
  const ayGun = gunes.clone().addScaledVector(ay, -gunes.dot(ay)).normalize();
  levha(
    ay,
    2.6,
    new T.ShaderMaterial({
      ...toplam,
      side: T.DoubleSide,
      vertexShader: levhaV,
      fragmentShader: `varying vec2 q;void main(){vec2 p=q*2.6/.52;float d=length(p);float e=fwidth(d)*1.2;
  float disk=1.-smoothstep(1.-e,1.+e,d);float x=p.x,yy=sqrt(max(1.-min(x*x,1.),0.));
  float sinir=.815*yy;float isik=smoothstep(sinir-.05,sinir+.05,p.y);
  vec3 r=vec3(1.,.86,.62)*(disk*(isik*2.3+.006)+.014*exp(-max(d-1.,0.)*1.2)*(1.-smoothstep(3.4,5.,d)));gl_FragColor=vec4(r,1.);${SON}}`,
    }),
    7,
    ayGun,
  );

  // ---- halkalı küre ve saat
  const kutup = yon(-38, 41.03);
  const Y = new T.Vector3(0, 1, 0);
  const temel = new T.Quaternion().setFromUnitVectors(Y, kutup);
  const donus = new T.Quaternion();
  const halka = s.hareketli.get('halka-ic')?.[0]?.kok;
  const ibre = s.hareketli.get('ibre')?.[0]?.kok;
  const kare = (_dt: number, t: number) => {
    zaman.value = t % 3600;
    if (halka) {
      // ayar: durur, biraz döner, durur
      const u = (t / 16) % 2;
      const f = T.MathUtils.smootherstep(u < 1 ? u : 2 - u, 0.25, 0.75);
      donus.setFromAxisAngle(Y, 0.55 + f * 0.62);
      halka.quaternion.copy(temel).multiply(donus);
    }
    if (ibre) {
      const k = t / 5;
      const vur = Math.min(1, (k % 1) * 28);
      ibre.rotation.z = -(((Math.floor(k) + vur) % 12) * Math.PI) / 6;
    }
  };
  return {
    kur() {
      s.kok.add(...kokler);
      kare(0, 0);
    },
    kare,
    birak() {
      s.kok.remove(...kokler);
      at.forEach((x) => x.dispose());
    },
  };
}
