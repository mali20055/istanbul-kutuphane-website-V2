// Altın gravürün gölgelendiricileri (K-88): koyu zeminde altın kazıma çizgileri. Çizgiler her ölçekte ekran pikseline
// göre çizilir, bu yüzden harita yakında da uzakta da keskindir; raster görüntü yoktur.
import { DIS, IC, VE } from './alan';

const s = (v: number) => v.toFixed(1);
/** Köşe gölgelendiricisinde türev yok: ortak parçadaki fwidth orada sabittir. */
export const KOSE = '#define fwidth(x) 1.\n';
export const ORTAK = /* glsl */ `precision highp float;
uniform sampler2D uH,uS,uDH,uDS; uniform float uT,uUzak,uDalga,uGece; uniform vec4 uHalka; uniform vec3 uKam,uSis,uGun;
const vec2 ICB=vec2(${s(IC.w)},${s(IC.h)}); const vec2 DO=vec2(${s(DIS.x0)},${s(DIS.z0)}); const vec2 DB=vec2(${s(DIS.w)},${s(DIS.h)});
float icte(vec2 p){vec2 q=abs(p)/(ICB*.5);return 1.-smoothstep(.94,.998,max(q.x,q.y));}
// Çoğu yerde tek katman yeter: öbürü okunmaz (arazi yüzeyi haritanın en pahalı parçası).
// px: bir ekran pikselinin metre karşılığı; iç alanın ince dokusu uzaktan bakınca titremesin diye dış alana bırakılır
float yk(vec2 p,float px){float i=icte(p)*(1.-smoothstep(18.,40.,px));if(i<=0.)return textureLod(uDH,(p-DO)/DB,0.).r;float a=textureLod(uH,p/ICB+.5,0.).r;return i>=1.?a:mix(textureLod(uDH,(p-DO)/DB,0.).r,a,i);}
float ky(vec2 p,float px){float i=icte(p)*(1.-smoothstep(45.,80.,px));if(i<=0.)return textureLod(uDS,(p-DO)/DB,0.).r;float a=textureLod(uS,p/ICB+.5,0.).r;return i>=1.?a:mix(textureLod(uDS,(p-DO)/DB,0.).r,a,i);}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return gn(p)*.5+gn(p*2.03+7.)*.25+gn(p*4.1+3.)*.125;}
// ekranda genişliği sabit çizgi
float cz(float x,float w){float f=fwidth(x);float d=abs(fract(x-.5)-.5);return (1.-smoothstep(w*f*.5,w*f*.5+f,d))*(1.-smoothstep(.28,.5,f));}
float cg(float d,float w){float f=fwidth(d);return 1.-smoothstep(w*f*.5,w*f*.5+f,abs(d));}
vec3 sisle(vec3 c,vec3 p){float d=distance(p,uKam);float k=smoothstep(uUzak*.55,uUzak*1.35,d);vec2 e=smoothstep(vec2(.5),vec2(.42),abs((p.xz-DO)/DB-.5));return mix(uSis,c,(1.-k)*e.x*e.y);}
vec3 geceye(vec3 c){return mix(c,c*vec3(.46,.54,.78),uGece);}
`;

export const ZEMIN_V = `${KOSE}${ORTAK}varying vec3 vP;void main(){vec3 p=position;p.y=yk(p.xz,0.)*${VE};vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const ZEMIN_F = `${ORTAK}varying vec3 vP;
void main(){
  vec2 p=vP.xz; float px=length(fwidth(p)); float d=ky(p,px); float h=yk(p,px); float a0=max(9.,px*.9); vec2 e=vec2(a0,0.);
  vec3 n=normalize(vec3((yk(p-e.xy,px)-yk(p+e.xy,px))*2.6,2.*a0,(yk(p-e.yx,px)-yk(p+e.yx,px))*2.6));
  float is=clamp(dot(n,uGun),0.,1.); vec3 c;
  if(d>0.){
    c=mix(vec3(.105,.075,.050),vec3(.30,.205,.115),smoothstep(.15,.95,is)); c*=.86+.28*fb(p/520.);
    // kabartma gravürü: yükseltiyle bükülen çizgiler, gölgede kalın
    float ar=exp2(floor(log2(px*7.))); float fr=fract(log2(px*7.)); float w=mix(2.1,.55,smoothstep(.2,.85,is));
    float s=dot(p,normalize(vec2(.18,1.)))+h*2.2;
    float gr=max(cz(s/ar,w)*(1.-fr),cz(s/(ar*2.),w));
    c=mix(c,vec3(.055,.038,.026),gr*(1.-smoothstep(.35,.9,is))*.85);
    c=mix(c,vec3(.86,.64,.33),gr*smoothstep(.45,1.,is)*.34);
    float ea=px>24.?60.:20.; c=mix(c,vec3(.80,.60,.30),cz(h/ea,1.)*.30*smoothstep(3.,8.,h));
    c*=mix(.55,1.,smoothstep(0.,110.,d));
  }else{
    float a=-d; c=mix(vec3(.040,.105,.120),vec3(.014,.034,.045),smoothstep(0.,900.,a));
    float ge=max(1.,px/9.); // uzaktan bakınca kıyı dalgaları seyrekleşir
    float lg=a/(26.*ge+a*.055); c+=vec3(.78,.62,.36)*cz(lg-uT*.10,1.1)*exp(-a/(420.*ge))*.62;
    // açıkta oyma dalga
    float s=p.y+sin(p.x/95.+uT*.55+fb(p/420.)*6.)*13.+sin(p.x/37.-uT*.8)*4.; float ar=exp2(ceil(log2(px*9.)));
    float kr=smoothstep(.42,.75,gn(p/(vec2(330.,85.)*ge)+vec2(uT*.035,0.))); c+=vec3(.42,.52,.48)*cz(s/ar,1.)*kr*.30*smoothstep(60.,300.,a);
  }
  c=mix(c,vec3(.98,.78,.42),cg(d,2.6)); c+=vec3(.9,.6,.25)*exp(-abs(d)/(px*9.))*.16;
  c=geceye(c);
  if(uHalka.w>.001){float hd=distance(p,uHalka.xy); vec3 hc=vec3(1.,.80,.42); c=mix(c,hc,cg(hd-uHalka.z,2.6)*uHalka.w); c=mix(c,hc,cg(hd-uHalka.z*.62,1.6)*uHalka.w*.6);}
  gl_FragColor=vec4(sisle(c,vP),1.);
}`;

/** Yapı, ev, gemi: iki tonlu ışık ve gölgede tarama. `ORNEK`: örneklenen ev ve ağaçlar (uEv: semtin yoğunluğu). */
export const YAPI_V = `${KOSE}${ORTAK}attribute float mat; uniform float uB; varying vec3 vP,vN; varying float vM;
#ifdef ORNEK
attribute vec2 bil; uniform float uEv[12];
#endif
void main(){vec3 q=position;
#ifdef ORNEK
mat4 m=modelMatrix*instanceMatrix; float b=smoothstep(0.,.07,uEv[int(bil.x+.5)]-bil.y); q*=b;
#else
mat4 m=modelMatrix; q.y*=uB;
#endif
vN=normalize(mat3(m)*normal); vec4 w=m*vec4(q,1.); vP=w.xyz; vM=mat; gl_Position=projectionMatrix*viewMatrix*w;}`;
export const YAPI_F = `${ORTAK}uniform vec3 uPal[14]; uniform float uVur,uB; varying vec3 vP,vN; varying float vM;
void main(){ if(uB<.004) discard; vec3 k=uPal[int(vM+.5)];
#ifdef ORNEK
k*=vec3(.80,.74,.68);
#endif
vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.); float is=clamp(dot(n,uGun)*.62+.42,0.,1.);
float tr=cz((gl_FragCoord.x+gl_FragCoord.y)/5.,mix(2.6,.2,smoothstep(.1,.62,is))); vec3 c=k*mix(.30,1.05,smoothstep(.08,.85,is)); c=mix(c,vec3(.06,.04,.027),tr*(1.-smoothstep(.25,.62,is))*.55); c=geceye(c);
#if defined(ORNEK) && !defined(AGAC)
c+=vec3(.50,.31,.11)*uGece*step(.62,hs(floor(vP.xz/26.)))*.75;
#endif
c+=vec3(.35,.22,.07)*uVur; gl_FragColor=vec4(sisle(c,vP),1.);}`;
export const KENAR_V = `${KOSE}${ORTAK}uniform float uB; varying vec3 vP; void main(){vec3 q=position;q.y*=uB; vec4 w=modelMatrix*vec4(q,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; gl_Position.z-=.00025*gl_Position.w;}`;
export const KENAR_F = `${ORTAK}varying vec3 vP; uniform float uVur,uB; void main(){ if(uB<.004) discard; gl_FragColor=vec4(sisle(geceye(mix(vec3(.10,.065,.035),vec3(1.,.86,.55),.42+.5*uVur)),vP),.85);}`;

/** Surlar: baştan sona yükselerek çizilir, ucu parlar. */
export const SUR_V = `${KOSE}${ORTAK}attribute float a; uniform float uI; varying vec3 vP,vN; varying float vA; void main(){ vec3 q=position; float b=smoothstep(0.,.025,uI*1.03-a); q.y-=(1.-b)*46.; vA=a; vN=normal; vP=q; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
export const SUR_F = `${ORTAK}uniform float uI; varying vec3 vP,vN; varying float vA; void main(){ float t=uI*1.03-vA; if(t<0.) discard; vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.); float is=clamp(dot(n,uGun)*.6+.45,0.,1.); vec3 c=geceye(mix(vec3(.42,.28,.12),vec3(1.,.80,.44),is)); c+=vec3(1.,.72,.34)*exp(-t*42.)*step(uI,.999); gl_FragColor=vec4(sisle(c,vP),1.);}`;

/** Araziye serili çizgi: kalınlığı ekranda sabit. `yon`: çizginin doğrultusu; `o`: yana ve ileri kayma (kalınlık biriminde). */
export const HAT_V = `${KOSE}${ORTAK}attribute vec3 yon; attribute vec2 o; attribute float a; uniform vec2 uEkran; uniform float uKal; varying float vA,vO; varying vec3 vP;
void main(){ vec4 p=projectionMatrix*viewMatrix*vec4(position,1.); vec4 q=projectionMatrix*viewMatrix*vec4(position+yon*40.,1.); vec2 u=normalize((q.xy/q.w-p.xy/p.w)*uEkran+vec2(1e-5,0.)); vec2 n=vec2(-u.y,u.x); p.xy+=(n*o.x+u*o.y)*uKal/uEkran*2.*p.w; p.z-=.0009*p.w; vA=a; vO=o.x; vP=position; gl_Position=p; }`;
export const HAT_F = `${ORTAK}uniform vec3 uRenk; uniform float uI,uCizik,uOp; varying float vA,vO; varying vec3 vP;
void main(){ if(vA>uI) discard; float k=1.-smoothstep(.34,.5,abs(vO)); float op=mix(1.,k,step(vA,.9999)); if(uCizik>0.) op*=smoothstep(.0,.08,abs(fract(vA*uCizik)-.5)-.18); vec3 c=uRenk+vec3(1.,.85,.5)*exp(-(uI-vA)*26.)*step(uI,.999)*.8; gl_FragColor=vec4(sisle(c,vP),op*uOp); }`;

/** Açılışın bulutu: ekranı kaplayan üç kat, kamera içinden geçerken dışa açılır. Kenarı haritanın kıyı çizgisi gibi altın eş çizgili. */
export const BULUT_V = /* glsl */ `
varying vec2 vP;
void main() { vP = position.xy; gl_Position = vec4(position.xy, 0., 1.); }`;
export const BULUT_F = /* glsl */ `
varying vec2 vP;
uniform float uK, uEn, uT, uSiddet;
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float g2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (6. * f - 15.) + 10.); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
float yigin(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * g2(p); p = mat2(1.62, 1.18, -1.18, 1.62) * p; a *= .5; } return s; }
void main() {
  vec2 q = vP * vec2(max(uEn, 1.), max(1. / uEn, 1.)) * .62;
  vec4 C = vec4(0.);
  for (int i = 0; i < 3; i++) {
    float n = float(i), yol = clamp(uK * 1.5 - n * .22, 0., 1.), b = 1. + 3.4 * yol * yol * (1. + n * .4);
    vec2 p = q / b * (2.1 - n * .35) + vec2(n * 7.3 + uT * .012, n * 3.1);
    float taban = yigin(p), d = taban + .34 * yigin(p * 2.3 + 4.) - .17, acik = length(q) * (.55 - .2 * n);
    float esik = mix(.24, .98 + .25 * n, yol) - acik * .22 * (1. - yol), k = smoothstep(esik, esik + .2, d);
    float w = fwidth(d) * 1.1, e = abs(fract((d - esik) * 8. + .5) - .5) / 8., ciz = (1. - smoothstep(w * .5, w * 1.6, e)) * k * smoothstep(.55, .0, d - esik);
    float isik = clamp(.45 + (taban - yigin(p + vec2(.07, .09))) * 3.8, 0., 1.);
    vec3 r = mix(vec3(.022, .018, .016), vec3(.44, .33, .21), isik * isik * smoothstep(esik - .05, esik + .5, d + .12)) + vec3(.55, .37, .16) * ciz * (.16 + .1 * n);
    float a = k * (1. - smoothstep(.72, 1., yol));
    C.rgb = mix(C.rgb, r, a); C.a = a + C.a * (1. - a);
  }
  if (C.a < .003) discard;
  gl_FragColor = vec4(C.rgb, C.a) * uSiddet;
  #include <colorspace_fragment>
}`;
