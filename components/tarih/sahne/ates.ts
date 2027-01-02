// Ateş: meşale, ocak ve yangın, gerçek bir yanma benzetiminin kareleridir (scripts/sahneler/alev): her kaynak, farklı anda başlayan birkaç
// levhadır; kareler taşınma bilgisiyle kaynaşır, renk kor sıcaklığından gelir. Kandil ve mum damla biçiminde tek kattır. Kıvılcımlar
// aynı çizimin içindedir. Her şey uZaman'ın işlevidir.
import * as T from 'three';
import type { V3 } from './tipler';
import type { IsikBirimleri } from './isik';
import { EKRAN_Z, HACIM, HACIM_UZ, hacimGurultu, IGN, SARMA, type HacimOrtam } from './duman';
import { EKRAN } from './sinema';
import { derle, EKRAN_ISI, KOK } from './yukle';
import type { Seviye } from '@/components/tarih3d/kalite';

/** Kor rengi: f 0 (kızıl uç) … 1 (sarı-ak öz). Kurum alevinin 1000–1900 K arası görünen rengi; 0'ın altı is, asla soğuk renk değil. */
export const KOR = /* glsl */ `
vec3 kor(float f){f=clamp(f,0.,1.);vec3 c=mix(vec3(.30,.012,.0),vec3(1.,.13,.008),smoothstep(0.,.30,f));c=mix(c,vec3(1.,.36,.045),smoothstep(.26,.62,f));return mix(c,vec3(1.,.70,.28),smoothstep(.58,1.,f));}`;

// ---------------------------------------------------------------- doku
/** buyuk: odun yığını, yangın. mesale: dar ve tek dilli. su: yayvan, alçak (su yüzünde yanan sıvı). */
export type AlevTur = 'buyuk' | 'mesale' | 'su';
/** en, boy: karenin gösterdiği alan (m). gor: alevin görünen boyu (m): `boy` ayarı buna oranlanır. yay: enine genişletme. Hepsi atlas.mjs ile aynı. */
const TUR: Record<AlevTur, { en: number; boy: number; gor: number; yay: number; levha: Record<Seviye, number> }> = {
  buyuk: { en: 1.5, boy: 2.6, gor: 1.75, yay: 1.3, levha: { hafif: 1, dengeli: 2, yuksek: 3 } },
  mesale: { en: 0.7, boy: 1.75, gor: 1.0, yay: 1.15, levha: { hafif: 1, dengeli: 1, yuksek: 2 } },
  su: { en: 2.3, boy: 1.6, gor: 1.15, yay: 1.7, levha: { hafif: 1, dengeli: 2, yuksek: 2 } },
};
/** Benzetimin kare hızı ve taşınmanın kodlandığı aralık (atlas.mjs) */
const SN = 24;
const ENV = 0.16;
interface AlevDoku {
  /** R ışıma (karekök), G örtme */
  alevT: { value: T.Texture | null };
  /** R, G: bir karede taşınma */
  alevV: { value: T.Texture | null };
  soz?: Promise<ImageBitmap | null>;
}
const dokular = new WeakMap<T.WebGLRenderer, Record<AlevTur, AlevDoku>>();
const doku = (r: T.WebGLRenderer) => {
  let d = dokular.get(r);
  if (!d) dokular.set(r, (d = { buyuk: { alevT: { value: null }, alevV: { value: null } }, mesale: { alevT: { value: null }, alevV: { value: null } }, su: { alevT: { value: null }, alevV: { value: null } } }));
  return d;
};
/** Alevin boyundan türü; 0,14 m ve altı kandildir, doku istemez. */
export const alevTuru = (boy: number): AlevTur | null => (boy <= 0.14 ? null : boy > 0.8 ? 'buyuk' : 'mesale');
/** Kareleri ağdan ister; kurulum sırası gelmeden inmiş olsun diye erken çağrılır. */
export function alevIste(r: T.WebGLRenderer, t: AlevTur) {
  const d = doku(r)[t];
  d.soz ??= fetch(`${KOK}/hava/alev-${t}.webp`)
    .then((y) => (y.ok ? y.blob() : Promise.reject(new Error(String(y.status)))))
    .then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
    .catch(() => ((d.soz = undefined), null)); // inmezse sahne alevsiz kurulur, sonraki kurulumda yeniden denenir
  return d;
}
/** Gri karelerden iki dokuya ayırır: ışıma-örtme ve taşınma. */
export function* alevUret(r: T.WebGLRenderer, t: AlevTur): Generator<unknown, void> {
  const d = alevIste(r, t);
  if (d.alevT.value) return;
  let im: ImageBitmap | null | undefined;
  void d.soz!.then((b) => (im = b));
  for (let i = 0; im === undefined && i < 1800; i++) yield EKRAN_ISI;
  if (!im || d.alevT.value) return;
  const g = new T.Texture(im);
  g.flipY = false;
  g.colorSpace = T.NoColorSpace;
  g.generateMipmaps = false;
  g.minFilter = T.LinearFilter;
  g.needsUpdate = true;
  const w = im.width / 2;
  const h = (im.height * 2) / 3;
  const m = new T.ShaderMaterial({
    uniforms: { t: { value: g }, a: { value: new T.Vector4() }, k: { value: 0 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec4 a;uniform float k;void main(){vec2 u=v*a.zw;gl_FragColor=vec4(texture2D(t,a.xy+u).r,texture2D(t,a.xy+u+vec2(k,0.)).r,0.,1.);}',
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    blending: T.NoBlending,
  });
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), m);
  q.frustumCulled = false;
  const s = new T.Scene();
  s.add(q);
  const kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const rg = (x: number, y: number, mip: boolean) => new T.WebGLRenderTarget(x, y, { format: T.RGFormat, type: T.UnsignedByteType, depthBuffer: false, generateMipmaps: mip, minFilter: mip ? T.LinearMipmapLinearFilter : T.LinearFilter, magFilter: T.LinearFilter });
  const A = rg(w, h, true);
  const V = rg(w / 2, h / 2, false);
  try {
    yield* derle(r, A, s, kam);
    const once = r.getRenderTarget();
    const golge = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    (m.uniforms.a!.value as T.Vector4).set(0, 0, 0.5, 2 / 3);
    m.uniforms.k!.value = 0.5;
    r.setRenderTarget(A);
    r.render(s, kam);
    (m.uniforms.a!.value as T.Vector4).set(0, 2 / 3, 0.25, 1 / 3);
    m.uniforms.k!.value = 0.25;
    r.setRenderTarget(V);
    r.render(s, kam);
    r.setRenderTarget(once);
    r.shadowMap.autoUpdate = golge;
    d.alevT.value = A.texture;
    d.alevV.value = V.texture;
    yield EKRAN_ISI;
  } finally {
    g.dispose();
    im.close();
    d.soz = undefined;
    q.geometry.dispose();
    m.dispose();
    if (!d.alevT.value) (A.dispose(), V.dispose());
  }
}
/** Benzetim karesi: k 0..64 (kesirli kare), q: kare içindeki yer (0..1, y yukarı), d: türevler. R ışıma (karekök), G örtme. */
const KARE = /* glsl */ `uniform sampler2D alevT,alevV;
vec2 hucre(float k,vec2 q){k=mod(k,64.);vec2 g=vec2(mod(k,8.),floor(k/8.));return (g+clamp(vec2(q.x,1.-q.y),vec2(.012,.006),vec2(.988,.994)))/8.;}
vec2 alevKare(float k,vec2 q,vec2 dx,vec2 dy){
  float a=floor(k),f=k-a;vec2 v0=(texture2D(alevV,hucre(a,q)).rg-.5)*${(2 * ENV).toFixed(3)},v1=(texture2D(alevV,hucre(a+1.,q)).rg-.5)*${(2 * ENV).toFixed(3)};
  // Her kare, aradaki ana taşınmış hâliyle okunur: diller iki kare arasında çift görünmez, akar
  return mix(textureGrad(alevT,hucre(a,q-v0*f),dx,dy).rg,textureGrad(alevT,hucre(a+1.,q+v1*(1.-f)),dx,dy).rg,f);}`;

export interface AlevAyar {
  yerler: V3[];
  /** Her alevin boy katı (verilmezse .85–1.2 arası) */
  olcek?: number[];
  boy: number;
  parlak: number;
  renk: T.Color;
  /** Alevi yatıran rüzgâr (boyun katı) */
  ruzgar: [number, number];
  tohum: () => number;
  az: number;
  kivilcim: boolean;
  tur?: AlevTur;
}
const TEPE = /* glsl */ `
attribute vec4 yer,rs;attribute float kt;uniform float uZaman,boy,guc,nAlev;uniform vec2 rz,olcu;uniform float kareSn,dipte;varying vec2 vP;varying vec3 vY;varying float tur,vZ;flat varying vec3 vK;flat varying float vB;
void main(){
  tur=step(nAlev-.5,float(gl_InstanceID));float b=boy*yer.w*(.55+.45*guc);vB=b;
  vec3 bak=cameraPosition-yer.xyz;
  if(tur<.5){
    // Levhalar kaynağın içinde yanlara ve derinliğe dağılır; her biri döngünün başka anında, yarısı aynadan
    float yan=(kt-.5)*(rs.z>.5?1.:-1.),s=fract(rs.x+kt*.37+rs.w*.11);b*=1.-.45*kt*(.4+.6*rs.y);
    vec3 sag=normalize(vec3(bak.z,0.,-bak.x)+vec3(1e-4,0.,0.)),on=normalize(vec3(bak.x,0.,bak.z)+vec3(0.,0.,1e-4));
    vec2 o=olcu*b;vec3 p=yer.xyz+(kt>0.?sag*yan*o.x*1.1+on*(rs.w-.5)*o.x*.5:vec3(0.));p.y-=dipte*.8*o.y; // aşınan dip yakıtın içinde kalır
    float y=position.y*.5+.5;vP=vec2(position.x*.5+.5,y);if(fract(rs.y*3.3+kt*.5)>.5)vP.x=1.-vP.x;
    // Yukarıdan bakınca levha bakışa doğru biraz yatar
    vec3 ust=normalize(mix(vec3(0.,1.,0.),vec3(0.,1.,0.)-normalize(bak)*normalize(bak).y,.35));
    p+=sag*position.x*.5*o.x+ust*y*o.y+vec3(rz.x,0.,rz.y)*b*y*y*1.7;
    vK=vec3(uZaman*kareSn/sqrt(max(b,.05))+s*64.,s*61.,rs.w*17.);vY=p;
  }else{
    // Kıvılcım: alevin içinden kopar, girdaplarla savrulur, sönerken yavaşlar
    float om=(.7+1.5*rs.y)*sqrt(max(boy,.5)),t=fract(uZaman/om+rs.x);
    #define YOL(k) (yer.xyz+vec3((rs.y-.5)*b*.5,0.,(rs.z-.5)*b*.5)+vec3(sin(k*7.+rs.w*40.)*.16+sin(k*17.+rs.x*9.)*.05+rz.x*k*k*1.6,0.,cos(k*6.+rs.x*31.)*.16+rz.y*k*k*1.6)*boy*(.35+k)+vec3(0.,boy*(.25+(1.3+1.8*rs.z)*(1.-pow(1.-k,1.7))),0.))
    vec3 p=YOL(t),p2=YOL(min(t+.018/om,1.)),f=p2-p;vec3 k=normalize(cross(f,cameraPosition-p)+vec3(0.,1e-5,0.));float d=distance(cameraPosition,p);
    float e=max(.0035*(.6+.8*rs.w)*(1.+boy*.12),d*.00055);p+=k*position.x*e+f*(position.y*.5+.5)*.9+normalize(f+1e-5)*position.y*e;
    vP=position.xy;vK=vec3(t,rs.zx);vY=p;
  }
  vec4 v=viewMatrix*vec4(vY,1.);vZ=-v.z;gl_Position=projectionMatrix*v;
}`;
const PARCA = /* glsl */ `precision highp sampler3D;
varying vec2 vP;varying vec3 vY;varying float tur,vZ;flat varying vec3 vK;flat varying float vB;uniform sampler3D hG;uniform float uZaman,isi,guc,uSisUzak,dipte;uniform vec2 olcu;uniform vec3 renk;
${KOR}${KARE}${EKRAN_Z}
void main(){
  float pus=exp(-distance(cameraPosition,vY)/uSisUzak);
  if(tur>.5){
    float t=vK.x,r=length(vP*vec2(1.,.8)),a=(1.-smoothstep(.25,1.,r))*smoothstep(0.,.05,t)*(1.-smoothstep(.55,1.,t))*(.55+.45*sin(uZaman*(11.+9.*vK.y)+vK.z*60.))*guc;
    if(a<.01)discard;gl_FragColor=vec4(mix(vec3(1.,.5,.13),vec3(1.,.16,.015),smoothstep(0.,.7,t))*min(isi,4.)*1.5*pus*a,0.);
    #include <colorspace_fragment>
    return;
  }
  vec2 g=vec2(.125,-.125),dx=dFdx(vP)*g,dy=dFdy(vP)*g;
  // Karelerin göstermediği ince kıvrım: yükselen gürültü, dilin kenarını birkaç santimetre oynatır
  vec3 c=vec3(vP*olcu*1.35-vec2(0.,uZaman*1.1/sqrt(max(vB,.05))),vK.z);vec4 n=textureLod(hG,c,0.);vec2 k=(n.ba-.5)*.075*smoothstep(.02,.4,vP.y)/olcu;
  vec2 o=alevKare(vK.x,vP+k,dx,dy);float L=o.r*o.r,O=o.g;
  // Dip: yakıtın üstünde düz bir çizgi değil, parça parça başlar
  float in1=textureLod(hG,c*vec3(2.3,1.2,1.)+vec3(0.,0.,.37),0.).g,dip=smoothstep(0.,.10,vP.y-dipte*(.35+1.1*n.r*in1))*smoothstep(1.,.84,vP.y)*smoothstep(0.,.07,min(vP.x,1.-vP.x)); // karenin dışına taşan dil çizgiyle kesilmez
  L*=dip;O*=dip;
  // Öz sarı-ak, ince yerler ve uçlar kızıl; ince perdelerin arası koyulur
  float ince=smoothstep(.18,.75,in1),sic=clamp(pow(L,.62)*1.28*(.72+.42*ince)-.16*smoothstep(.45,1.,vP.y),0.,1.),a=clamp(O*1.15,0.,1.);
  a*=clamp((ekranZ(gl_FragCoord.xy*ekranPx)-vZ)/(.10*vB+.02)+.15,0.,1.)*smoothstep(.15,.7,vZ)*min(guc*1.4,1.);
  if(a<.004)discard;
  vec3 e=kor(sic)*mix(vec3(1.),renk*vec3(1.,2.1,6.),.5)*(.05+2.6*sic*sic*sic+.35*sic);
  gl_FragColor=vec4(e*isi*a*pus,a*.62);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** Kandil, mum: damla biçiminde, durgun; fitil çevresi koyu ve mavimsi, özü sarı-ak. */
const KANDIL_TEPE = /* glsl */ `
attribute vec4 yer,rs;uniform float boy,guc;varying vec2 vP;varying float vS;varying vec3 vY;
void main(){vec3 sag=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);float b=boy*yer.w*(.45+.55*guc);vP=vec2(position.x*1.35,(position.y*.5+.5)*1.5-.06);vS=rs.x;vY=yer.xyz+sag*vP.x*.42*b;vY.y+=vP.y*b;gl_Position=projectionMatrix*viewMatrix*vec4(vY,1.);}`;
const KANDIL = /* glsl */ `
varying vec2 vP;varying vec3 vY;varying float vS;uniform float uZaman,isi,guc,uSisUzak,uTitresim;uniform vec3 renk;
void main(){
  float s=vS*40.,y=(vP.y+.02)/.98,sal=sin(uZaman*2.1+s)*.05+sin(uZaman*5.3+s*1.7)*.025+sin(uZaman*13.+s*2.3)*.008;
  y/=.95+.05*sin(uZaman*7.3+s)+.03*sin(uZaman*17.+s);float x=vP.x-sal*y*y*2.2;
  // Dolgun alt, sivri uç
  float w=.34*pow(clamp(y,0.,1.),.42)*pow(clamp(1.-y,0.,1.),.72)*1.75,k=w>.001?abs(x)/w:9.;
  float g=smoothstep(1.,.72,k)*step(0.,y)*step(y,1.),oz=smoothstep(1.,.15,k)*smoothstep(.06,.36,y),koyu=exp(-(x*x*60.+pow(y-.13,2.)*70.));
  float alt=smoothstep(.24,.02,y);vec3 c=mix(vec3(1.,.30,.045)*.24,vec3(1.,.66,.24)*.5,oz*oz)*mix(.35,1.1,smoothstep(.08,.45,y));c=mix(c,vec3(.10,.22,.75)*.2,alt*(1.-oz));c*=1.-.72*koyu;
  float hal=exp(-dot(vec2(vP.x,(y-.42)*.85),vec2(vP.x,(y-.42)*.85))*7.)*smoothstep(1.35,.8,abs(vP.x))*smoothstep(1.44,1.,vP.y)*smoothstep(-.06,.22,vP.y);
  float a2=g*mix(.55,.96,oz),pus=exp(-distance(cameraPosition,vY)/uSisUzak);vec3 hl=renk*hal*.045*isi*guc*pus;
  float alfa=a2+(1.-a2)*.2*hal;if(alfa<.004)discard;
  gl_FragColor=vec4((c*isi*guc*uTitresim*pus*a2+hl)/alfa,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #ifndef TONE_MAPPING
  // Ara yüzeye doğrusal ışıkla çizilirken: güneşli duvarın önünde alev silinmesin diye daha çok örter
  gl_FragColor=vec4(gl_FragColor.rgb*mix(vec3(.72,.42,.28),vec3(1.05,.86,.70),alfa)*alfa,min(1.28*a2,1.));
  #else
  gl_FragColor=vec4(gl_FragColor.rgb*alfa,.8*a2);
  #endif
}`;
const ONCARPIM: Partial<T.ShaderMaterialParameters> = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const levha = () => {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
};

export function alevKur(r: T.WebGLRenderer, u: IsikBirimleri, seviye: Seviye, a: AlevAyar): { ag: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>; guc: (v: number) => void } {
  const tur = a.tur ?? alevTuru(a.boy);
  const E = tur ? TUR[tur] : null;
  const L = E ? E.levha[seviye] : 1;
  const kv = !a.kivilcim || a.boy < 0.45 ? 0 : Math.round((a.boy > 1 ? 18 : 7) * a.az);
  const yer: number[] = [];
  const rs: number[] = [];
  const kt: number[] = [];
  a.yerler.forEach((p, i) => {
    const k = a.olcek?.[i] ?? 0.85 + 0.35 * a.tohum();
    const q = [a.tohum(), a.tohum(), a.tohum(), a.tohum()];
    for (let l = 0; l < L; l++) (yer.push(...p, k), rs.push(...q), kt.push(l / L));
  });
  const n = a.yerler.length * L;
  for (const p of a.yerler) for (let i = 0; i < kv; i++) (yer.push(...p, 1), rs.push((i + a.tohum()) / kv, a.tohum(), a.tohum(), a.tohum()), kt.push(0));
  const g = levha();
  g.setAttribute('yer', new T.InstancedBufferAttribute(new Float32Array(yer), 4));
  g.setAttribute('rs', new T.InstancedBufferAttribute(new Float32Array(rs), 4));
  g.setAttribute('kt', new T.InstancedBufferAttribute(new Float32Array(kt), 1));
  g.instanceCount = yer.length / 4;
  const guc = { value: 1 };
  const d = tur ? alevIste(r, tur) : null;
  const m = new T.ShaderMaterial({
    uniforms: {
      ...u,
      ...(E && d ? { ...EKRAN, hG: { value: hacimGurultu(r) }, alevT: d.alevT, alevV: d.alevV, olcu: { value: new T.Vector2((E.en / E.gor) * E.yay, E.boy / E.gor) }, kareSn: { value: SN * Math.sqrt(E.gor) }, dipte: { value: tur === 'su' ? 0.2 : 0.16 }, nAlev: { value: n }, rz: { value: new T.Vector2(...a.ruzgar) } } : {}),
      guc,
      boy: { value: a.boy },
      // Alevin parlaklığı dar bir aralıktadır: ayar üç kat artınca görüntü yarı yarıya parlar, öz yanıp düz beyaz kalmaz
      isi: { value: E ? 1.8 * (a.parlak / 2.4) ** 0.35 : a.parlak },
      renk: { value: a.renk },
    },
    ...ONCARPIM,
    vertexShader: E ? TEPE : KANDIL_TEPE,
    fragmentShader: E ? PARCA : KANDIL,
  });
  const ag = new T.Mesh(g, m);
  ag.frustumCulled = false;
  ag.renderOrder = 12;
  ag.name = tur ? 'alev' : 'kandil';
  return { ag, guc: (v) => ((guc.value = v), (ag.visible = v > 0.01)) };
}

// ---------------------------------------------------------------- alev demeti
/** Çıkan parçanın yolu: havada yavaşlayan atış, yerçekimi; kızgın gaz sonunda yükselir. a: çıkışından beri geçen süre. */
const DEMET_YOL = /* glsl */ `uniform vec3 agiz,yonu;uniform vec2 pus;uniform float uZaman,hizi,omur;
vec3 yol(float a){vec3 p=agiz+yonu*hizi*(1.-exp(-.42*a))/.42;float s=max(a-omur*.5,0.);p.y+=-3.7*a*a+3.4*s*s;return p;}
float yari(float a){return .10+hizi*(.020*a+.100*a*a/omur);}`;
/**
 * Basınçla püskürtülen yanan sıvı (rum ateşi): eğri bir hacim, ışın yürütülür. Lülenin içinden akkor bir çubuk olarak çıkar, yol
 * aldıkça açılıp kabarır, üstünden yalazlar kopar, sonunda ise döner. Alevin her parçası çıktığı andan taşınır: püskürtme kesilince
 * demet ağızdan kopup ilerler. `Hava.hacimEkle` ile sahneye girer.
 */
export class AlevDemeti {
  ag: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>;
  constructor(o: Pick<HacimOrtam, 'r' | 'u' | 'seviye' | 'ortam'>, a: { agiz: T.Vector3; yon: T.Vector3; hiz: number; omur: number; parlak: number; /** Püskürtmenin başı ve sonu (uZaman) */ pus: T.Vector2 }) {
    const g = levha();
    g.instanceCount = 1;
    const m = new T.ShaderMaterial({
      defines: { ADIM: { hafif: 10, dengeli: 20, yuksek: 36 }[o.seviye] },
      uniforms: { ...o.u, ...EKRAN, hacimPx: HACIM.hacimPx, hG: { value: hacimGurultu(o.r) }, agiz: { value: a.agiz }, yonu: { value: a.yon }, hizi: { value: a.hiz }, omur: { value: a.omur }, pus: { value: a.pus }, isi: { value: a.parlak }, ort: { value: o.ortam.clone() } },
      ...ONCARPIM,
      vertexShader: `${DEMET_YOL}${SARMA}
void main(){gl_Position=vec4(2.,2.,2.,1.);if(uZaman<pus.x||uZaman>pus.y+omur)return;sarBas(yol(0.),yol(omur));for(int i=0;i<9;i++){float a=omur*float(i)/8.;sar(yol(a),yari(a)*1.5);}gl_Position=sarSon();}`,
      fragmentShader: `precision highp sampler3D;${HACIM_UZ}${DEMET_YOL}varying vec3 vDir;uniform sampler3D hG;uniform float isi,uSisUzak;uniform vec2 hacimPx;uniform vec3 ort;${IGN}${EKRAN_Z}${KOR}
void main(){
  float zs=ekranZ(gl_FragCoord.xy*hacimPx),boy=length(vDir),za=1e9,zb=-1e9;vec3 Y=vDir/boy,o=cameraPosition-agiz;
  // Işının demete girip çıktığı aralık
  vec3 c0=vec3(0.);for(int i=0;i<8;i++){float a=omur*(float(i)+1.)/8.;vec3 c1=yol(a)-agiz,m=o-(c0+c1)*.5;float R=yari(a)*1.45,l=length(c1-c0)*.5,h=dot(m,Y),k=h*h-dot(m,m)+R*R+l*l*.8;if(k>0.){k=sqrt(k);za=min(za,-h-k);zb=max(zb,-h+k);}c0=c1;}
  za=max(za,.1);zb=min(zb,zs*boy);if(zb<=za)discard;
  float ch=length(yonu.xz),N=clamp(ceil((zb-za)/.16),8.,float(ADIM)),dz=(zb-za)/N,j=.5+(ign(gl_FragCoord.xy,uZaman)-.5)*.9,T=1.;vec3 hy=vec3(yonu.x,0.,yonu.z)/ch,yn=vec3(-hy.z,0.,hy.x),S=vec3(0.);
  // Desen alevle birlikte ilerler: yol boyunca sıklık kalınlıkla ters orantılı, akış hızı ortadaki parçanınkidir
  float kb=hizi*.075,ua=.34*hizi*.85/kb,om=.34*hizi*.72/yari(omur*.55);
  for(int i=0;i<ADIM;i++){
    if(float(i)>=N)break;
    vec3 p=o+Y*(za+dz*(float(i)+j));float s=dot(p,hy),u=1.-.42*s/(hizi*ch);if(s<-.02||u<=.02)continue;
    float a=-log(u)/.42;if(a>omur)continue;float te=uZaman-a,ac=smoothstep(pus.x-.02,pus.x+.05,te)*(1.-smoothstep(pus.y-.3,pus.y,te));if(ac<.01)continue;
    float R=yari(a),k=a/omur;vec3 d=p+agiz-yol(a);vec2 q=vec2(dot(d,yn),d.y)/R;if(dot(q,q)>3.4)continue;
    vec3 c=vec3(q*.36,ua*log(1.+kb*a/.09)-uZaman*om);vec4 g=textureLod(hG,c,0.);vec2 gd=g.ba-.5;
    float in1=textureLod(hG,c*vec3(2.3,2.3,1.6)+vec3(gd*.55,uZaman*.35),0.).g,in2=textureLod(hG,c*vec3(6.1,6.1,3.1)+vec3(gd.yx*.8,-uZaman*.6),.5).g;in1=in1*.68+in2*.32;
    // Üst yanda diller uzar, alt yan toplu kalır; uzaklaştıkça yüzeyi iri kabarcıklar bozar
    float kk=sqrt(k),yu=q.y;vec2 e=q+gd*(.25+1.3*k);float r=length(e)*mix(1.,mix(1.25,.72,smoothstep(-.7,1.1,yu)),smoothstep(.08,.5,k));
    float f=(1.-r)*mix(2.2,1.25,kk)+(g.r-.62)*mix(.15,1.9,kk)-(1.-in1)*mix(.05,.95,kk)+.30*kk-.9*smoothstep(.76,1.,k);f=clamp(f*1.7,0.,1.)*ac*clamp((zs*boy-za-dz*(float(i)+j))/(.25+.3*R),0.,1.);
    if(f<.01)continue;
    // Öz akkor; dışa, yukarı ve yaşla soğur. Soğuyan dış kabuk istir: ışımaz, örter
    float sic=clamp(1.12-.70*k-.62*smoothstep(.2,1.05,r)*(.30+kk)+(in1-.5)*mix(.2,1.45,kk)+(g.r-.6)*1.1*kk-.20*max(yu,0.)*kk,0.,1.),is=smoothstep(.36,.10,sic)*smoothstep(.22,.6,k);
    float al=1.-exp(-f*dz/R*mix(3.6,2.6,k)*mix(1.,1.6,is)*mix(3.,1.,smoothstep(0.,.15,k)));
    vec3 L=mix(kor(sic)*(.06+3.4*sic*sic*sic+.5*sic)*isi,ort*.05*(.4+.6*smoothstep(-1.,1.,yu))+vec3(.35,.05,.005)*in1*isi*.25,is);
    S+=T*al*L;T*=1.-al;if(T<.02)break;
  }
  float A=1.-T;if(A<.004)discard;gl_FragColor=vec4(S*exp(-za/uSisUzak),A*.9);hacimUz=vec4(za*A,0.,0.,A);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
    });
    this.ag = new T.Mesh(g, m);
    this.ag.frustumCulled = false;
    this.ag.renderOrder = 11;
    this.ag.name = 'rum-atesi';
  }
}
