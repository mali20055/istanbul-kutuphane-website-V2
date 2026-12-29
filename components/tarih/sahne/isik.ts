// Işık ve malzeme: bütün yüzeyler aynı ışığı görür. Dolaylı ışık önceden pişmiştir (ışık haritası ya da ortam
// ızgarası), güneşin gölgesi sahne yüklenirken bir kez çizilir; her karede yalnız insanların gölgesi yenilenir.
import * as T from 'three';

export interface IsikBirimleri {
  [k: string]: { value: unknown };
  uZaman: { value: number };
  uGolge: { value: T.Texture | null };
  uGolgeM: { value: T.Matrix4 };
  uGolgeVar: { value: number };
  uGolgeBoy: { value: number };
  uOrtam: { value: T.Texture | null };
  uOrtamAlan: { value: T.Vector4 };
  uOrtamGuc: { value: number };
  uSisRenk: { value: T.Color };
  uSisGunes: { value: T.Color };
  uSisUzak: { value: number };
  uSisTavan: { value: number };
  uGunesYon: { value: T.Vector3 };
  uYansima: { value: number };
  uTitresim: { value: number };
}
export function birimler(): IsikBirimleri {
  return {
    uZaman: { value: 0 },
    uGolge: { value: null },
    uGolgeM: { value: new T.Matrix4() },
    uGolgeVar: { value: 0 },
    uGolgeBoy: { value: 1 / 2048 },
    uOrtam: { value: null },
    uOrtamAlan: { value: new T.Vector4(0, 0, 1, 1) },
    uOrtamGuc: { value: 1 },
    uSisRenk: { value: new T.Color(0.7, 0.75, 0.8) },
    uSisGunes: { value: new T.Color(1, 0.9, 0.7) },
    uSisUzak: { value: 1e9 },
    uSisTavan: { value: 0 },
    uGunesYon: { value: new T.Vector3(0, 1, 0) },
    uYansima: { value: 1 },
    uTitresim: { value: 1 },
  };
}

/** Sis: uzaklıkla üstel, istenirse yükseldikçe seyrelir, güneşe doğru ısınır. */
export const SIS = /* glsl */ `
uniform vec3 uSisRenk,uSisGunes,uGunesYon;uniform float uSisUzak,uSisTavan;
vec3 sisle(vec3 renk,vec3 yer){
  vec3 v=yer-cameraPosition;float d=length(v);v/=max(d,.001);
  float k=d/uSisUzak;
  if(uSisTavan>0.){float a=max(cameraPosition.y,0.)/uSisTavan,b=max(yer.y,0.)/uSisTavan,e=b-a;k*=abs(e)<.001?exp(-a):(exp(-a)-exp(-b))/e;}
  float f=1.-exp(-k*sqrt(k+.02)*1.6);
  float g=pow(max(dot(v,uGunesYon),0.),10.);
  return mix(renk,mix(uSisRenk,uSisGunes,g*.75),clamp(f,0.,.985));
}`;

/** Bir kez çizilen güneş gölgesi (donanım karşılaştırmalı, 5 örnek). */
const GOLGE = /* glsl */ `
uniform highp sampler2DShadow uGolge;uniform float uGolgeVar,uGolgeBoy;uniform mat4 uGolgeM;
float sabitGolge(vec3 yer,vec3 n){
  if(uGolgeVar<.5)return 1.;
  vec4 q=uGolgeM*vec4(yer+n*.05,1.);vec3 p=q.xyz;
  if(p.x<=.002||p.y<=.002||p.x>=.998||p.y>=.998||p.z>=1.)return 1.;
  float e=uGolgeBoy*1.1,s=texture(uGolge,p)*2.;
  s+=texture(uGolge,p+vec3(e,e*.4,0.))+texture(uGolge,p+vec3(-e*.4,e,0.))+texture(uGolge,p+vec3(-e,-e*.4,0.))+texture(uGolge,p+vec3(e*.4,-e,0.));
  vec2 k=min(p.xy,1.-p.xy);
  return mix(1.,s/6.,smoothstep(.002,.03,min(k.x,k.y)));
}`;

const degis = (s: string, a: string, b: string) => {
  if (!s.includes(a)) throw new Error(`gölgelendiricide yok: ${a.slice(0, 60)}`);
  return s.replace(a, b);
};
export type EkGolge = { tepe?: (v: string) => string; parca?: (f: string) => string; birim?: Record<string, { value: unknown }>; ad?: string };

/**
 * Standart malzemeyi sahnenin ışığına bağlar. Işık haritası olan yüzey onu, olmayan (insan, eşya, ağaç) ortam ızgarasını okur.
 * `ek` ile köşe hareketi (rüzgâr, iskelet) eklenir. Aynı `ad`lı ekler gölgelendiricisini bütün sahnelerle paylaşır.
 */
export function bagla(m: T.MeshStandardMaterial, u: IsikBirimleri, ek: EkGolge = {}) {
  const anahtar = `sahne3|${ek.ad ?? ''}`;
  m.customProgramCacheKey = () => anahtar;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, ek.birim);
    let v = s.vertexShader;
    v = degis(v, '#include <common>', '#include <common>\nvarying vec3 vDunya;varying vec3 vDunyaN;');
    v = degis(
      v,
      '#include <project_vertex>',
      `#include <project_vertex>
  {vec4 q=vec4(transformed,1.);vec3 dn=objectNormal;
  #ifdef USE_INSTANCING
   q=instanceMatrix*q;dn=mat3(instanceMatrix)*dn;
  #endif
  vDunya=(modelMatrix*q).xyz;vDunyaN=normalize(mat3(modelMatrix)*dn);}`,
    );
    s.vertexShader = ek.tepe ? ek.tepe(v) : v;
    let f = s.fragmentShader;
    f = degis(
      f,
      '#include <common>',
      `#include <common>
varying vec3 vDunya;varying vec3 vDunyaN;float gSabit;
uniform float uZaman,uOrtamGuc,uYansima,uTitresim;uniform sampler2D uOrtam;uniform vec4 uOrtamAlan;
${GOLGE}${SIS}
vec3 ortamIsik(vec3 yer,vec3 n){
  vec2 q=clamp((yer.xz-uOrtamAlan.xy)*uOrtamAlan.zw,.006,.994);
  vec3 ust=texture2D(uOrtam,vec2(q.x,q.y*.5)).rgb,alt=texture2D(uOrtam,vec2(q.x,.5+q.y*.5)).rgb;
  return mix(alt,ust,clamp(n.y*.5+.5,0.,1.))*uOrtamGuc*uTitresim;
}`,
    );
    f = degis(f, '#include <lights_pars_begin>', T.ShaderChunk.lights_pars_begin.replace('light.color = directionalLight.color;', 'light.color = directionalLight.color * gSabit;'));
    f = degis(f, '#include <lights_fragment_begin>', 'vec3 dunyaN=inverseTransformDirection(normal,viewMatrix);\ngSabit=sabitGolge(vDunya,normalize(vDunyaN)*(gl_FrontFacing?1.:-1.));\n#include <lights_fragment_begin>');
    f = degis(
      f,
      '#include <lights_fragment_maps>',
      `
#if defined(RE_IndirectDiffuse)
  vec3 dolayli;
  #ifdef USE_LIGHTMAP
   dolayli=texture2D(lightMap,vLightMapUv).rgb*lightMapIntensity*uTitresim;
   // Işık haritası düz yüzeyindir; kabartma, haritadaki yönü bilmediğinden yalnız hafifçe tartılır
   dolayli*=.86+.14*clamp(dot(dunyaN,normalize(vDunyaN))*1.6-.6,0.,1.);
  #else
   dolayli=ortamIsik(vDunya,dunyaN);
  #endif
  irradiance+=dolayli;
#endif
#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
  // Yansıma, pişmiş ışığın az olduğu yerde söner: kapalı köşe göğü yansıtmaz
  radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*uYansima*clamp(dot(dolayli,vec3(.3,.5,.2))*.55,0.,1.);
#endif`,
    );
    f = degis(f, '#include <tonemapping_fragment>', 'gl_FragColor.rgb=sisle(gl_FragColor.rgb,vDunya);\n#include <tonemapping_fragment>');
    s.fragmentShader = ek.parca ? ek.parca(f) : f;
  };
  return m;
}

/** AgX, orta-yüksek karşıtlık (Blender'daki görünüme yakın). */
export function tonKur() {
  const c = T.ShaderChunk as unknown as Record<string, string>;
  if (c.tonemapping_pars_fragment.includes('sahneTon')) return;
  c.tonemapping_pars_fragment = c.tonemapping_pars_fragment.replace(
    /vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,
    `vec3 CustomToneMapping( vec3 color ){ /* sahneTon */
  vec3 c=AgXToneMapping(color);
  vec3 g=pow(max(c,0.),vec3(1./2.2));
  g=mix(g,smoothstep(vec3(0.),vec3(1.),g),.30);
  g=pow(g,vec3(1.04));
  float l=dot(g,vec3(.2126,.7152,.0722));g=mix(vec3(l),g,1.16);
  return pow(clamp(g,0.,1.),vec3(2.2));
}`,
  );
}

/** Güneşin sabit gölgesi: sahne kurulurken bir kez. Yapraklar delikli çizilir. */
export function golgeCiz(r: T.WebGLRenderer, sahne: T.Object3D, u: IsikBirimleri, o: { yon: T.Vector3; merkez: T.Vector3; yari: number; boy: number }) {
  const { yon, merkez, yari, boy } = o;
  const kam = new T.OrthographicCamera(-yari, yari, yari, -yari, 1, yari * 6);
  kam.position.copy(merkez).addScaledVector(yon, yari * 3);
  kam.up.set(0, Math.abs(yon.y) > 0.98 ? 0 : 1, Math.abs(yon.y) > 0.98 ? 1 : 0);
  kam.lookAt(merkez);
  kam.updateMatrixWorld();
  const d = new T.DepthTexture(boy, boy, T.UnsignedIntType);
  d.compareFunction = T.LessEqualCompare;
  d.minFilter = d.magFilter = T.LinearFilter;
  const rt = new T.WebGLRenderTarget(boy, boy, { depthTexture: d, depthBuffer: true });
  const eski = new Map<T.Mesh, T.Material | T.Material[]>();
  const gizli: T.Object3D[] = [];
  const mats = new Map<string, T.Material>();
  const derin = (m: T.Material): T.Material => {
    const s = m as T.MeshStandardMaterial;
    const k = s.alphaTest > 0 && s.map ? s.map.uuid : m.side === T.DoubleSide ? 'iki' : 'tek';
    let q = mats.get(k);
    if (!q) {
      q = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide, map: s.alphaTest > 0 ? s.map : null, alphaTest: s.alphaTest > 0 ? 0.35 : 0, polygonOffset: true, polygonOffsetFactor: 1.2, polygonOffsetUnits: 2 });
      mats.set(k, q);
    }
    return q;
  };
  sahne.traverse((x) => {
    const m = x as T.Mesh;
    if (!m.isMesh && !(x as T.Points).isPoints) return;
    if (!m.isMesh || !m.userData.golgeAtar || !m.visible) {
      if (x.visible) {
        x.visible = false;
        gizli.push(x);
      }
      return;
    }
    eski.set(m, m.material);
    m.material = Array.isArray(m.material) ? m.material.map(derin) : derin(m.material);
  });
  const h = r.getRenderTarget();
  const oto = r.shadowMap.autoUpdate;
  r.shadowMap.autoUpdate = false;
  r.setRenderTarget(rt);
  r.clear();
  r.render(sahne as T.Scene, kam);
  r.setRenderTarget(h);
  r.shadowMap.autoUpdate = oto;
  eski.forEach((m, x) => (x.material = m));
  gizli.forEach((x) => (x.visible = true));
  mats.forEach((m) => m.dispose());
  u.uGolge.value = d;
  u.uGolgeBoy.value = 1 / boy;
  u.uGolgeVar.value = 1;
  u.uGolgeM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(kam.projectionMatrix).multiply(kam.matrixWorldInverse);
  return rt;
}

/** Gök kubbesi: Poly Haven görüntüsü (CC0), güneşi sahnenin yönüne döndürülmüş. */
export function gokKubbe(tex: T.Texture, o: { ust: number; don: number; siddet: number; gunes: number; gunesRenk: T.Color }, u: IsikBirimleri) {
  const m = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    side: T.BackSide,
    uniforms: { ...u, gok: { value: tex }, ust: { value: o.ust * o.siddet }, don: { value: o.don / 360 }, gunes: { value: o.gunes }, gunesRenk: { value: o.gunesRenk } },
    vertexShader: `varying vec3 vYon;void main(){vYon=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `#include <common>
varying vec3 vYon;uniform sampler2D gok;uniform float ust,don,gunes;uniform vec3 gunesRenk;${SIS}
void main(){
  vec3 y=normalize(vYon);float c=atan(y.x,-y.z)/6.2831853;
  float v=acos(clamp(max(y.y,.004),-1.,1.))/3.14159265;
  vec3 r=textureLod(gok,vec2(fract(c-don),v),0.).rgb*ust;
  float g=max(dot(y,uGunesYon),0.);
  if(gunes>0.)r+=gunesRenk*gunes*(smoothstep(.99988,.99996,g)*22.+pow(g,900.)*1.6+pow(g,60.)*.10);
  float h=1.-smoothstep(-.01,.12,y.y);
  r=mix(r,mix(uSisRenk,uSisGunes,pow(g,10.)*.75),h*(uSisUzak<1e6?.82:0.));
  gl_FragColor=vec4(r,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const k = new T.Mesh(new T.SphereGeometry(10, 48, 24), m);
  k.frustumCulled = false;
  k.renderOrder = -1000;
  return k;
}

/** Yansıma ortamı: gökten küçük bir küre haritası (yalnız parlak yüzeylerde görülür). */
export function yansimaOrtami(r: T.WebGLRenderer, tex: T.Texture, o: { ust: number; don: number; siddet: number }) {
  const s = new T.Scene();
  const m = new T.ShaderMaterial({
    side: T.BackSide,
    depthTest: false,
    depthWrite: false,
    uniforms: { gok: { value: tex }, ust: { value: o.ust * o.siddet }, don: { value: o.don / 360 } },
    vertexShader: `varying vec3 vYon;void main(){vYon=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 vYon;uniform sampler2D gok;uniform float ust,don;void main(){vec3 y=normalize(vYon);float c=atan(y.x,-y.z)/6.2831853,v=acos(clamp(y.y,-1.,1.))/3.14159265;vec3 r=textureLod(gok,vec2(fract(c-don),min(v,.5)),2.).rgb*ust;if(v>.5)r*=.38;gl_FragColor=vec4(r,1.);}`,
  });
  const k = new T.Mesh(new T.SphereGeometry(5, 32, 16), m);
  s.add(k);
  const p = new T.PMREMGenerator(r);
  const rt = p.fromScene(s, 0, 0.1, 20);
  p.dispose();
  m.dispose();
  k.geometry.dispose();
  return rt;
}
