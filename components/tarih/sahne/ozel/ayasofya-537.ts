// Yeni Ayasofya (537): atriumdaki çeşmenin suyu. Ortadaki lüleden fışkırır, üst çanağa düşer, çanağın kenarından havuza dökülür.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { OzelKur, OzelSahne } from './index';

const YER: [number, number, number] = [-74.5, 0, 0]; // çeşmenin ekseni (tarifle aynı)
const LULE = 2.92; // lüle ağzı
const CANAK = 2.48; // üst çanağın kenarı
const HAVUZ = 0.98; // havuzun su yüzü
const FISKIYE = 420;
const OLUK = 12;
const DAMLA = 26; // oluk başına

const TEPE = `attribute vec4 rs;attribute float tur;uniform float uZaman,yuk;varying float a;
void main(){
  float omur=mix(1.32,.62,tur);float t=fract(uZaman/omur+rs.x)*omur;vec3 p;
  if(tur<.5){float q=rs.y*6.2832,v=.16+.62*rs.z;p=vec3(cos(q)*v*t,${LULE.toFixed(2)}+(5.6+.5*rs.w)*t-4.9*t*t,sin(q)*v*t);p.y=max(p.y,${(CANAK - 0.04).toFixed(2)});}
  else{float q=rs.y;float v=.55+.25*rs.z;p=vec3(cos(q)*(1.54+v*t),${CANAK.toFixed(2)}-4.9*t*t*.98,sin(q)*(1.54+v*t));p.y=max(p.y,${HAVUZ.toFixed(2)});}
  vec4 v4=modelViewMatrix*vec4(p,1.);a=(.45+.4*rs.w)*smoothstep(0.,.06,t)*smoothstep(26.,3.,length(v4.xyz)*.32);
  gl_PointSize=clamp((tur<.5?.05:.045)*(.7+.8*rs.w)*yuk/max(.3,-v4.z),1.,14.);gl_Position=projectionMatrix*v4;
}`;
const PARCA = `varying float a;uniform vec3 renk;
void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q*vec2(1.7,1.),q*vec2(1.7,1.));if(r>1.)discard;gl_FragColor=vec4(renk*(.75+.5*(1.-r)),a*(1.-r*r));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

const kur: OzelKur = (s: SahneOrnek): OzelSahne => {
  let su: T.Points | null = null;
  const u = { uZaman: { value: 0 }, yuk: { value: 900 }, renk: { value: new T.Color(1.5, 1.6, 1.7) } };
  return {
    kur() {
      const n = FISKIYE + OLUK * DAMLA;
      const rs = new Float32Array(n * 4);
      const tur = new Float32Array(n);
      let a = 53719;
      const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < n; i++) {
        const oluk = i >= FISKIYE;
        rs[4 * i] = r();
        rs[4 * i + 1] = oluk ? (((i - FISKIYE) % OLUK) / OLUK) * Math.PI * 2 + (r() - 0.5) * 0.07 : r();
        rs[4 * i + 2] = r();
        rs[4 * i + 3] = r();
        tur[i] = oluk ? 1 : 0;
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute('rs', new T.BufferAttribute(rs, 4));
      g.setAttribute('tur', new T.BufferAttribute(tur, 1));
      g.boundingSphere = new T.Sphere(new T.Vector3(0, 2.5, 0), 4);
      const m = new T.ShaderMaterial({ uniforms: u, vertexShader: TEPE, fragmentShader: PARCA, transparent: true, depthWrite: false });
      su = new T.Points(g, m);
      su.position.set(...YER);
      su.renderOrder = 6;
      // Nokta boyu ekranın yüksekliğine göre: uzaklığa bölününce metre ölçüsünde kalır
      su.onBeforeRender = (rend, _s, kam) => {
        const k = kam as T.PerspectiveCamera;
        u.yuk.value = (rend.domElement.height * 0.5) / Math.tan(((k.fov ?? 45) * Math.PI) / 360);
      };
      s.kok.add(su);
    },
    kare(_dt, t) {
      u.uZaman.value = t;
    },
    birak() {
      if (!su) return;
      su.removeFromParent();
      su.geometry.dispose();
      (su.material as T.Material).dispose();
      su = null;
    },
  };
};
export default kur;
