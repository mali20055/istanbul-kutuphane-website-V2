// Sinema katmanı. Sıra: katı yüzeyler → köşe karartması (GTAO) ve cilalı zemin yansıması → su, duman, alev (arkalarındaki görüntüyü ve
// derinliği okuyarak) → havadaki ışık (güneşin gerçek gölgesini okuyan ışın yürüyüşü, meşale halesi) → kareler arası yumuşatma (TAA) →
// ışık taşması → renk. Canlı çizimde az örnek alınır, kalanını kareler arası birikim tamamlar; film ve durağan karede `alt` kadar alt kare toplanır.
import * as T from 'three';
import { HACIM } from './duman';
import { birimler, golgeCiz, type IsikBirimleri } from './isik';
import type { SahneOrnek } from './sahne';

export interface SinemaAyar {
  ao: number;
  aoYaricap: number;
  /** Havadaki ışık: güneş huzmesi ve meşale halesi */
  huzme: number;
  hale: number;
  /** Havanın yoğunluğu (1/m), tavanı (m), ışının en uzun yolu (m) */
  hava: number;
  tavan: number;
  uzun: number;
  parlama: number;
  esik: number;
  /** Renk: gölge ve ışık tonu, karşıtlık, doygunluk, köşe, kum */
  golgeTon: [number, number, number];
  isikTon: [number, number, number];
  karsit: number;
  doygun: number;
  kose: number;
  kum: number;
  poz: number;
  /** Mercek: açıklık (m, 0: her yer net) ve netlik uzaklığı (m) */
  aciklik: number;
  netlik: number;
  adim: number;
  /** Cilalı zemin: yansımanın gücü, pürüzü, zeminin kendi parlaklığı, yükseklik aralığı */
  yansima: number;
  puruz: number;
  zemin: number;
  yuk: [number, number];
  /** Tek piksellik parlak sızıntıları (kemer birleşimi) bastırır: 0 kapalı, 1 tam */
  leke: number;
}
/** Canlı çizimin inceliği: 3 tam, 2 dengeli, 1 yalnız renk ve ışık taşması. */
export type SinemaDuzey = 1 | 2 | 3;
/** Su, duman ve alev gölgelendiricilerinin okuduğu ortak birimler: arkalarındaki katı yüzeylerin rengi ve derinliği. */
export const EKRAN = {
  ekran: { value: null as T.Texture | null },
  ekranD: { value: null as T.Texture | null },
  ekranVar: { value: 0 },
  ekranPx: { value: new T.Vector2(1, 1) },
  ekranYF: { value: new T.Vector2(0.1, 1000) },
};
export const SINEMA: SinemaAyar = {
  ao: 0.9, aoYaricap: 1.1, huzme: 1, hale: 1, hava: 0.004, tavan: 40, uzun: 260, parlama: 0.07, esik: 1.1,
  golgeTon: [0.97, 1, 1.05], isikTon: [1.03, 1, 0.96], karsit: 1.05, doygun: 1.04, kose: 0.28, kum: 0.018, poz: 1, aciklik: 0, netlik: 12, adim: 32, yansima: 0, puruz: 0.03, zemin: 1, yuk: [-1, 1], leke: 0,
};

const VS = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
/**
 * Ara yüzeylerin ara düzeyi (mip) yoktur: hep 0. düzey okunur. Döngü içinde düz `texture` yazılınca Windows'taki derleyici
 * türev için döngüyü açar; derleme saniyeler sürer ve ekran kartı çizimi düşürebilir.
 */
const T2 = '#define T2(t,u) textureLod(t,u,0.)\n';
const ORTAK = /* glsl */ `varying vec2 v;uniform sampler2D tD;uniform mat4 uPT,uVT;uniform vec2 uYF,uPx;uniform float uTohum;
float ign(vec2 p){return fract(52.9829189*fract(dot(p+uTohum*5.588238,vec2(.06711056,.00583715))));}
float goruntuZ(float d){return uYF.x*uYF.y/((uYF.y-uYF.x)*d-uYF.y);}
vec3 yer(vec2 u){float d=T2(tD,u).r;vec4 p=uPT*vec4(u*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}`;

const AO = /* glsl */ `${ORTAK}
uniform float uR,uPr;uniform int uD,uS;
void main(){
  float d0=T2(tD,v).r;if(d0>=1.){gl_FragColor=vec4(1.);return;}
  vec3 P=yer(v);
  vec3 a=yer(v+vec2(uPx.x,0.))-P,b=P-yer(v-vec2(uPx.x,0.)),c=yer(v+vec2(0.,uPx.y))-P,e=P-yer(v-vec2(0.,uPx.y));
  vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
  vec3 V=normalize(-P);P+=N*.002*-P.z;
  float rp=min(uR*uPr/-P.z,.22);if(rp<uPx.y*1.5){gl_FragColor=vec4(1.);return;}
  float n0=ign(gl_FragCoord.xy),n1=fract(n0*7.13+.37),top=0.;
  for(int i=0;i<4;i++){if(i>=uD)break;
    float f=(float(i)+n0)*3.14159265/float(uD);vec2 y=vec2(cos(f),sin(f));
    vec3 yv=vec3(y,0.),O=yv-dot(yv,V)*V,A=normalize(cross(yv,V)),Np=N-A*dot(N,A);
    float nl=length(Np)+1e-5,cn=clamp(dot(Np,V)/nl,-1.,1.),n=sign(dot(O,Np))*acos(cn),h0=-1.,h1=-1.;
    for(int s=0;s<8;s++){if(s>=uS)break;
      float t=(float(s)+n1)/float(uS);t=t*t*rp+uPx.y*1.2;vec2 o=y*t*vec2(uPx.x/uPx.y,1.);
      vec3 q=yer(v+o)-P;float l=length(q);h0=max(h0,mix(-1.,dot(q/l,V),clamp(1.-l*l/(uR*uR),0.,1.)));
      q=yer(v-o)-P;l=length(q);h1=max(h1,mix(-1.,dot(q/l,V),clamp(1.-l*l/(uR*uR),0.,1.)));
    }
    float a0=n+min(acos(clamp(h0,-1.,1.))-n,1.5707963),a1=n+max(-acos(clamp(h1,-1.,1.))-n,-1.5707963);
    top+=nl*.25*((cn+2.*a0*sin(n)-cos(2.*a0-n))+(cn+2.*a1*sin(n)-cos(2.*a1-n)));
  }
  gl_FragColor=vec4(vec3(clamp(top/float(uD),0.,1.)),1.);
}`;

const MESALE = 24;
const HAVA = /* glsl */ `${ORTAK}
uniform highp sampler2DShadow uG;uniform sampler2D hacimUz;uniform float hacimVar;uniform mat4 uGM;uniform vec3 uGozY,uGunY,uGunR,uHaleR;uniform vec4 uM[${MESALE}];uniform float uGVar,uYog,uTavan,uUzun,uHuz,uHal,uZaman,uAdim,uMB;uniform int uMN;
float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(12.566*k*sqrt(k));}
float gur(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 s=vec2(1.,0.);
  #define H(q) fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453)
  return mix(mix(mix(H(i),H(i+s.xyy),f.x),mix(H(i+s.yxy),H(i+s.xxy),f.x),f.y),mix(mix(H(i+s.yyx),H(i+s.xyx),f.x),mix(H(i+s.yxx),H(i+s.xxx),f.x),f.y),f.z);}
void main(){
  float d=T2(tD,v).r;vec4 q=uPT*vec4(v*2.-1.,d*2.-1.,1.);vec3 P=q.xyz/q.w;
  vec3 W=mat3(uVT)*P;float L=length(W);vec3 Y=W/L;L=min(L,uUzun);
  float n=ign(gl_FragCoord.xy),top=0.,gec=1.,on=0.;vec3 S=vec3(0.);
  // Dumanın arkasında kalan pus görünmez: o uzaklıktan ötesi dumanın örttüğü kadar eksilir
  vec2 du=vec2(1e9,0.);if(hacimVar>.5){vec4 h=T2(hacimUz,v);if(h.a>.004)du=vec2(h.r/h.a,min(h.a,1.));}
  if(uGVar>.5&&uHuz>0.){
    for(float i=0.;i<128.;i++){
      if(i>=uAdim)break;
      float t=(i+n)/uAdim;t=t*t*L;float dt=(t-on);on=t;
      vec3 p=uGozY+Y*t;float yg=uYog*exp(-max(p.y,0.)/uTavan)*(.45+1.1*gur(p*.16+vec3(uZaman*.05,0.,uZaman*.03)));
      vec3 g=(uGM*vec4(p,1.)).xyz;float k=1.;
      if(g.x>0.&&g.y>0.&&g.x<1.&&g.y<1.&&g.z<1.)k=textureLod(uG,g,0.);
      top+=k*yg*dt*gec*(t>du.x?1.-du.y:1.);gec*=exp(-yg*dt);
    }
    float c=dot(Y,uGunY);S+=uGunR*uHuz*top*(hg(c,.72)*.8+hg(c,.1)*.5)*12.;
  }
  for(int i=0;i<${MESALE};i++){
    if(i>=uMN)break;
    vec3 m=uM[i].xyz-uGozY;float tp=dot(m,Y),h=max(length(m-Y*tp),.16);
    float a=(atan((L-tp)/h)+atan(tp/h))/h;
    S+=uHaleR*uHal*a*uMB*uM[i].w*(.9+.2*sin(uZaman*9.+float(i)*4.));
  }
  gl_FragColor=vec4(S,gec);
}`;

const SUZ = /* glsl */ `${ORTAK}uniform sampler2D tA;uniform vec2 uY;
void main(){float z=goruntuZ(T2(tD,v).r);vec4 t=vec4(0.);float a=0.;for(int i=-3;i<=3;i++){vec2 o=v+uY*float(i);float w=exp(-float(i*i)*.14)*exp(-abs(goruntuZ(T2(tD,o).r)-z)/(.03*-z+.02));t+=T2(tA,o)*w;a+=w;}gl_FragColor=t/a;}`;

/** Cilalı zeminin ekran yansıması: yukarı bakan yüzeylerde ışın, derinlik görüntüsünde yürütülür. */
const YAN = /* glsl */ `${ORTAK}uniform sampler2D tR;uniform mat4 uP;uniform vec3 uUst;uniform vec2 uYuk;uniform float uPuruz;uniform int uN;
void main(){
  gl_FragColor=vec4(0.);float d=T2(tD,v).r;if(d>=1.)return;vec3 P=yer(v);
  vec3 a=yer(v+vec2(uPx.x,0.))-P,b=P-yer(v-vec2(uPx.x,0.)),c=yer(v+vec2(0.,uPx.y))-P,e=P-yer(v-vec2(0.,uPx.y));
  vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));if(dot(N,uUst)<.93)return;
  float yw=(uVT*vec4(P,1.)).y;if(yw<uYuk.x||yw>uYuk.y)return;
  float n=ign(gl_FragCoord.xy),n2=ign(gl_FragCoord.yx+37.),n3=ign(gl_FragCoord.xy+91.);
  vec3 V=normalize(P),H=normalize(uUst+(vec3(n,n2,n3)-.5)*uPuruz),R=reflect(V,H);
  float F=.05+.95*pow(1.-max(dot(-V,uUst),0.),4.);
  float t=.04*-P.z*.2+.03,on=0.;vec2 u=v;bool k=false;
  for(int i=0;i<56;i++){if(i>=uN)break;
    vec3 q=P+uUst*.01+R*t;if(q.z>-.05)break;vec4 h=uP*vec4(q,1.);u=h.xy/h.w*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;
    float z=goruntuZ(T2(tD,u).r),f=z-q.z;
    if(f>0.&&f<.25+t*.12){for(int j=0;j<5;j++){float m=(on+t)*.5;q=P+R*m;h=uP*vec4(q,1.);u=h.xy/h.w*.5+.5;if(goruntuZ(T2(tD,u).r)>q.z)t=m;else on=m;}k=true;break;}
    on=t;t*=1.+.13*(.7+.6*n);t+=.02;
  }
  if(!k)return;vec2 w=smoothstep(vec2(0.),vec2(.1),u)*smoothstep(vec2(1.),vec2(.9),u);
  float A=F*w.x*w.y;gl_FragColor=vec4(min(T2(tR,u).rgb,vec3(8.))*A,A);
}`;

/** Katı yüzeylerin son hâli: köşe karartması ve zemin yansıması renge işlenir, derinlik sonraki (saydam) çizime aktarılır. */
const KATI = /* glsl */ `${ORTAK}uniform sampler2D tR,tO,tY;uniform float uAo,uYan,uZem,uLeke;
vec3 al(vec2 k){return min(T2(tR,v+k*uPx).rgb,vec3(60.));}
void main(){float d=T2(tD,v).r;gl_FragDepth=d;vec3 c=al(vec2(0.));
  if(uLeke>0.){vec3 m=max(max(al(vec2(1.5,0.)),al(vec2(-1.5,0.))),max(al(vec2(0.,1.5)),al(vec2(0.,-1.5))));float l=max(max(c.r,c.g),c.b),e=max(max(m.r,m.g),m.b)*1.25+.02;if(l>e)c*=mix(1.,e/l,uLeke);}
  if(uYan>0.){vec4 y=T2(tY,v);float z=clamp(y.a*uYan,0.,.9);c=mix(c*mix(1.,uZem,smoothstep(0.,.02,y.a)),y.rgb/max(y.a,.0001),z);}
  if(uAo>0.&&d<1.){float z0=goruntuZ(d),a=0.,w=0.;vec2 tb=vec2(textureSize(tO,0)),f=v*tb-.5,b=floor(f);f-=b;
    for(int i=0;i<4;i++){vec2 k=vec2(float(i%2),float(i/2)),u=(b+k+.5)/tb;vec2 g=mix(1.-f,f,k);float q=g.x*g.y*exp(-abs(goruntuZ(T2(tD,u).r)-z0)/(.04*-z0+.02))+1e-4;a+=T2(tO,u).r*q;w+=q;}
    a/=w;float l=dot(c,vec3(.2126,.7152,.0722));a=mix(1.,a,uAo*(1.-smoothstep(3.,9.,l)));vec3 alb=clamp(c/(max(max(c.r,c.g),c.b)+.001),0.,1.)*.5;
    vec3 A=2.0404*alb-.3324,B=-4.7951*alb+.6417,C=2.7552*alb+.6903;c*=max(vec3(a),((a*A+B)*a+C)*a);}
  gl_FragColor=vec4(c,1.);}`;
const KAT = /* glsl */ `varying vec2 v;uniform sampler2D tR,tH;uniform float uHv;
void main(){vec3 c=min(T2(tR,v).rgb,vec3(60.));if(uHv>.5){vec4 h=T2(tH,v);c=c*h.a+h.rgb;}gl_FragColor=vec4(c,1.);}`;

/** Kareler arası birikim: önceki kare dünya konumuyla yerine taşınır, komşuluğun renk aralığına kırpılır (iz bırakmaz). */
const TAA = /* glsl */ `${ORTAK}uniform sampler2D tR,tG,tK;uniform mat4 uOnce;uniform vec2 uKay;uniform float uYeni;
vec3 ic(vec3 c){c/=1.+max(max(c.r,c.g),c.b);return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 dis(vec3 y){vec3 c=vec3(y.x+y.y-y.z,y.x+y.z,y.x-y.y-y.z);c=clamp(c,0.,.985);return c/(1.-max(max(c.r,c.g),c.b));}
vec3 gecmis(vec2 u){ // Catmull-Rom, beş okuma: taşınan kare bulanıklaşmaz
  vec2 n=1./uPx,s=u*n,c=floor(s-.5)+.5,f=s-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2;
  vec2 a=(c-1.)*uPx,b=(c+w2/w)*uPx,e=(c+2.)*uPx;
  vec4 t=vec4(T2(tG,vec2(b.x,a.y)).rgb,1.)*w.x*w0.y+vec4(T2(tG,vec2(a.x,b.y)).rgb,1.)*w0.x*w.y+vec4(T2(tG,b).rgb,1.)*w.x*w.y+vec4(T2(tG,vec2(e.x,b.y)).rgb,1.)*w3.x*w.y+vec4(T2(tG,vec2(b.x,e.y)).rgb,1.)*w.x*w3.y;
  return max(t.rgb/t.a,vec3(0.));}
void main(){
  vec3 o=ic(T2(tR,v).rgb),m=o,m2=o*o;float dy=T2(tD,v).r;vec2 yk=vec2(0.);
  for(int i=0;i<9;i++){if(i==4)continue;vec2 k=vec2(float(i%3)-1.,float(i/3)-1.);vec3 c=ic(T2(tR,v+k*uPx).rgb);m+=c;m2+=c*c;float e=T2(tD,v+k*uPx).r;if(e<dy){dy=e;yk=k;}}
  m/=9.;vec3 s=sqrt(max(m2/9.-m*m,0.))*1.15+.0015;
  vec2 g=v+yk*uPx;vec4 p=uPT*vec4(g*2.-1.,dy*2.-1.,1.),q=uOnce*vec4(p.xyz/p.w,1.);vec2 u=q.xy/q.w*.5+.5+(v-g)+uKay;
  float al=uYeni;if(q.w<=0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.)al=1.;
  if(al<1.){vec3 h=ic(gecmis(u)),r=h-m,z=abs(r/s);float e=max(z.x,max(z.y,z.z));if(e>1.)h=m+r/e;float hz=length((u-v)/uPx);al=max(al,min(.35,.012*hz));
    // Kımıldayan kişi (isik.ts canli): geçmişi kırpıldıkça yeni kareye pay; duran kişi eskisi gibi birikir
    al=max(al,clamp((1.-T2(tK,g).a)*2.,0.,1.)*min(.6,.24+.35*max(e-.5,0.)));o=mix(h,o,al);}
  gl_FragColor=vec4(dis(o),1.);
}`;

const INDIR = /* glsl */ `varying vec2 v;uniform sampler2D tR;uniform vec2 uPx;uniform float uIlk,uEsik;
vec3 o(vec2 k){vec3 c=T2(tR,v+k*uPx).rgb;if(uIlk>.5){float l=max(max(c.r,c.g),c.b);c*=max(l-uEsik,0.)/max(l,.001);c/=1.+.06*l;}return c;}
void main(){vec3 a=o(vec2(-1.))+o(vec2(1.,-1.))+o(vec2(-1.,1.))+o(vec2(1.));vec3 b=o(vec2(-2.,0.))+o(vec2(2.,0.))+o(vec2(0.,-2.))+o(vec2(0.,2.))+o(vec2(-2.))+o(vec2(2.))+o(vec2(-2.,2.))+o(vec2(2.,-2.));gl_FragColor=vec4(a*.17+b*.03+o(vec2(0.))*.08,1.);}`;
const CIKAR = /* glsl */ `varying vec2 v;uniform sampler2D tR,tU;uniform vec2 uPx;uniform float uK;
void main(){vec3 c=vec3(0.);c+=T2(tU,v+vec2(-1.,-1.)*uPx).rgb+T2(tU,v+vec2(1.,-1.)*uPx).rgb+T2(tU,v+vec2(-1.,1.)*uPx).rgb+T2(tU,v+uPx).rgb;c+=2.*(T2(tU,v+vec2(uPx.x,0.)).rgb+T2(tU,v-vec2(uPx.x,0.)).rgb+T2(tU,v+vec2(0.,uPx.y)).rgb+T2(tU,v-vec2(0.,uPx.y)).rgb);c+=4.*T2(tU,v).rgb;gl_FragColor=vec4(T2(tR,v).rgb+c/16.*uK,1.);}`;

const SON = /* glsl */ `varying vec2 v;uniform sampler2D tR,tB;uniform vec2 uPx;uniform float uKes;uniform float uPar,uKar,uDoy,uKose,uKum,uTohum,uEn;uniform vec3 uGT,uIT;
void main(){
  vec2 q=(v-.5)*vec2(uEn,1.);float r2=dot(q,q);
  vec3 c=T2(tR,v).rgb;
  if(uKes>0.){vec3 a=T2(tR,v+vec2(uPx.x,0.)).rgb,b=T2(tR,v-vec2(uPx.x,0.)).rgb,e=T2(tR,v+vec2(0.,uPx.y)).rgb,f=T2(tR,v-vec2(0.,uPx.y)).rgb;
    vec3 lo=min(c,min(min(a,b),min(e,f))),hi=max(c,max(max(a,b),max(e,f)));c=clamp(c+(c-(a+b+e+f)*.25)*uKes,lo,hi);}
  c+=T2(tB,v).rgb*uPar;
  c*=1.-uKose*smoothstep(.12,1.05,r2);
  c=CustomToneMapping(c);
  vec3 g=pow(max(c,0.),vec3(1./2.2));float l=dot(g,vec3(.2126,.7152,.0722));
  g*=mix(uGT,uIT,smoothstep(.08,.8,l));g=(g-.42)*uKar+.42;l=dot(g,vec3(.2126,.7152,.0722));g=mix(vec3(l),g,uDoy);
  float n=fract(sin(dot(gl_FragCoord.xy+uTohum*17.,vec2(12.9898,78.233)))*43758.5453)+fract(sin(dot(gl_FragCoord.xy+uTohum*31.,vec2(39.346,11.135)))*24634.634)-1.;
  g+=n*uKum*(1.-.6*l);
  gl_FragColor=vec4(clamp(g,0.,1.),1.);
  gl_FragColor=vec4(pow(gl_FragColor.rgb,vec3(2.2)),1.);
  #include <colorspace_fragment>
}`;

/** Mercek: netlik düzleminden uzaklaştıkça açılan daire. İlk geçiş yarı boyda rengi ve daire yarıçapını (piksel) yazar. */
const MER1 = /* glsl */ `varying vec2 v;uniform sampler2D tR,tD;uniform vec2 uPx,uYF;uniform float uNet,uAc,uEnC;
float z(vec2 u){float d=T2(tD,u).r;return uYF.x*uYF.y/(uYF.y-(uYF.y-uYF.x)*d);}
void main(){vec3 c=T2(tR,v+uPx*vec2(.5,.5)).rgb+T2(tR,v+uPx*vec2(-.5,.5)).rgb+T2(tR,v+uPx*vec2(.5,-.5)).rgb+T2(tR,v-uPx*.5).rgb;
 float a=z(v);gl_FragColor=vec4(c*.25,clamp((1./uNet-1./max(a,.05))*uAc,-uEnC,uEnC));}`;
/** Yarı boyda 28 örnekli toplama: arkadaki bulanıklık öndeki net nesnenin üstüne taşmaz. */
const MER2 = /* glsl */ `varying vec2 v;uniform sampler2D tR;uniform vec2 uPx;uniform float uEnC;
void main(){vec4 m=T2(tR,v);vec3 t=m.rgb;float w=1.;float r=.6;
 for(int i=1;i<29;i++){float a=float(i)*2.39996,q=sqrt(float(i)/28.)*uEnC;vec4 s=T2(tR,v+vec2(cos(a),sin(a))*q*uPx);
  float c=abs(s.a);if(s.a>m.a)c=min(c,abs(m.a)*2.);float k=smoothstep(q-.75,q+.75,c);t+=mix(t/w,s.rgb,k);w+=1.;}
 gl_FragColor=vec4(t/w,m.a);}`;
/** Birleştirme: net ile bulanığın sınırı tam boyda dokuz noktanın ortalamasıdır; tek örnekle kesilince saç ve fes kenarı tırtıklı kalıyordu. */
const MER3 = /* glsl */ `varying vec2 v;uniform sampler2D tR,tB,tD;uniform vec2 uPx,uYF;uniform float uNet,uAc;
float k(vec2 u){float d=T2(tD,u).r,a=uYF.x*uYF.y/(uYF.y-(uYF.y-uYF.x)*d);return smoothstep(.35,1.4,abs((1./uNet-1./max(a,.05))*uAc));}
void main(){float f=k(v)*.25;
 f+=(k(v+vec2(uPx.x,0.))+k(v-vec2(uPx.x,0.))+k(v+vec2(0.,uPx.y))+k(v-vec2(0.,uPx.y)))*.125;
 f+=(k(v+uPx)+k(v-uPx)+k(v+uPx*vec2(1.,-1.))+k(v+uPx*vec2(-1.,1.)))*.0625;
 gl_FragColor=vec4(mix(T2(tR,v).rgb,T2(tB,v).rgb,f),1.);}`;

type U = Record<string, { value: unknown }>;
const gec = (fs: string, u: U, o: Partial<T.ShaderMaterialParameters> = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: T2 + fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending, ...o });
const ht = (i: number) => {
  // R2 dizisi: az örnekle düzgün dağılım
  const a = 0.7548776662, b = 0.569840291;
  return [(0.5 + a * (i + 1)) % 1, (0.5 + b * (i + 1)) % 1] as const;
};
/** Canlı çizimin en çok kaç noktadan hesaplandığı (milyon); ekran daha sıksa son geçişte büyütülür. */
const NOKTA: Record<SinemaDuzey, number> = { 3: 3.7e6, 2: 2.1e6, 1: 1.7e6 };
export const SAYDAM = 1;

export class Sinema {
  a: SinemaAyar = { ...SINEMA };
  duzey: SinemaDuzey = 3;
  /** İç çözünürlük çarpanı (yavaş ekran kartında iner) */
  olcek = 1;
  private kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private q = new T.Mesh(new T.PlaneGeometry(2, 2));
  private sah = new T.Scene();
  private yz = new Map<string, T.WebGLRenderTarget>();
  private gol = new WeakMap<SahneOrnek, IsikBirimleri>();
  private boy: [number, number] = [0, 0];
  private ort: U = { tD: { value: null }, uPT: { value: new T.Matrix4() }, uVT: { value: new T.Matrix4() }, uYF: { value: new T.Vector2() }, uPx: { value: new T.Vector2() }, uTohum: { value: 0 } };
  private mAo = gec(AO, { ...this.ort, uR: { value: 1 }, uPr: { value: 1 }, uD: { value: 3 }, uS: { value: 6 } });
  private mHa = gec(HAVA, {
    ...this.ort, hacimUz: HACIM.hacimUz, hacimVar: HACIM.hacimVar, uG: { value: null }, uGM: { value: new T.Matrix4() }, uGozY: { value: new T.Vector3() }, uGunY: { value: new T.Vector3() }, uGunR: { value: new T.Color() }, uHaleR: { value: new T.Color('#ff8a3a') },
    uM: { value: Array.from({ length: MESALE }, () => new T.Vector4()) }, uGVar: { value: 0 }, uYog: { value: 0 }, uTavan: { value: 1 }, uUzun: { value: 1 }, uHuz: { value: 1 }, uHal: { value: 1 }, uZaman: { value: 0 }, uAdim: { value: 32 }, uMB: { value: 1 }, uMN: { value: 0 },
  });
  private mSu = gec(SUZ, { ...this.ort, tA: { value: null }, uY: { value: new T.Vector2() } });
  private mYa = gec(YAN, { ...this.ort, tR: { value: null }, uP: { value: new T.Matrix4() }, uUst: { value: new T.Vector3() }, uYuk: { value: new T.Vector2() }, uPuruz: { value: 0.03 }, uN: { value: 56 } });
  private mKi = gec(KATI, { ...this.ort, tR: { value: null }, tO: { value: null }, tY: { value: null }, uAo: { value: 1 }, uYan: { value: 0 }, uZem: { value: 1 }, uLeke: { value: 0 } }, { depthTest: true, depthWrite: true, depthFunc: T.AlwaysDepth });
  private mKa = gec(KAT, { tR: { value: null }, tH: { value: null }, uHv: { value: 1 } });
  private mTa = gec(TAA, { ...this.ort, tR: { value: null }, tG: { value: null }, tK: { value: null }, uOnce: { value: new T.Matrix4() }, uKay: { value: new T.Vector2() }, uYeni: { value: 1 } });
  private mIn = gec(INDIR, { tR: { value: null }, uPx: { value: new T.Vector2() }, uIlk: { value: 0 }, uEsik: { value: 1 } });
  private mCi = gec(CIKAR, { tR: { value: null }, tU: { value: null }, uPx: { value: new T.Vector2() }, uK: { value: 1 } });
  private mTo = gec('varying vec2 v;uniform sampler2D tR;uniform float uK;void main(){gl_FragColor=vec4(texture2D(tR,v).rgb*uK,1.);}', { tR: { value: null }, uK: { value: 1 } }, { blending: T.AdditiveBlending, transparent: true });
  private mSo = gec(SON, { tR: { value: null }, tB: { value: null }, uPx: { value: new T.Vector2() }, uKes: { value: 0 }, uPar: { value: 0 }, uKar: { value: 1 }, uDoy: { value: 1 }, uKose: { value: 0 }, uKum: { value: 0 }, uTohum: { value: 0 }, uEn: { value: 1 }, uGT: { value: new T.Vector3() }, uIT: { value: new T.Vector3() } }, { toneMapped: true });
  private mM1 = gec(MER1, { ...this.ort, tR: { value: null }, uNet: { value: 10 }, uAc: { value: 0 }, uEnC: { value: 12 } });
  private mM2 = gec(MER2, { tR: { value: null }, uPx: { value: new T.Vector2() }, uEnC: { value: 12 } });
  private mM3 = gec(MER3, { ...this.ort, tR: { value: null }, tB: { value: null }, uNet: { value: 10 }, uAc: { value: 0 } });
  // ---- kareler arası durum
  private no = 0;
  private birikim = 0;
  private onceki: SahneOrnek | null = null;
  private onceVP = new T.Matrix4();
  private onceYer = new T.Vector3();
  private onceBak = new T.Vector3();
  private P0 = new T.Matrix4();
  private PT0 = new T.Matrix4();
  private v2 = new T.Vector2();
  private bak = new T.Vector3();
  private L: { p: T.Vector3; b: number; d: number }[] = [];
  constructor(private r: T.WebGLRenderer) {
    this.q.frustumCulled = false;
    this.sah.add(this.q);
  }
  private isindi: Promise<void> | null = null;
  /** Ara geçişlerin gölgelendiricileri ilk kareden önce, beklemeden derlenir. */
  isit(): Promise<void> {
    return (this.isindi ??= (async () => {
      const { r } = this, rt = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType });
      const soz = [this.mAo, this.mHa, this.mSu, this.mYa, this.mKi, this.mKa, this.mTa, this.mIn, this.mCi, this.mSo, this.mM1, this.mM2, this.mM3].map((m) => {
        const ag = new T.Mesh(this.q.geometry, m), once = r.getRenderTarget();
        r.setRenderTarget(m === this.mSo ? null : rt);
        const p = r.compileAsync(ag, this.kam, this.sah);
        r.setRenderTarget(once);
        return p;
      });
      await Promise.all(soz);
      rt.dispose();
    })());
  }
  private yuz(ad: string, w: number, h: number, o: T.RenderTargetOptions = {}) {
    w = Math.max(1, Math.round(w));
    h = Math.max(1, Math.round(h));
    let t = this.yz.get(ad);
    if (!t) this.yz.set(ad, (t = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, ...o })));
    else if (t.width !== w || t.height !== h) t.setSize(w, h);
    return t;
  }
  private boyut(w: number, h: number) {
    if (this.boy[0] === w && this.boy[1] === h) return;
    this.boy = [w, h];
    this.birikim = 0;
  }
  private ana() {
    const [w, h] = this.boy;
    return this.yuz('ana', w, h, { depthBuffer: true, samples: 4, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) });
  }
  private ana2() {
    const [w, h] = this.boy;
    return this.yuz('ana2', w, h, { depthBuffer: true, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) });
  }
  private cek(m: T.ShaderMaterial, t: T.WebGLRenderTarget | null) {
    this.q.material = m;
    this.r.setRenderTarget(t);
    this.r.render(this.sah, this.kam);
  }
  /** Saydamlar (su, duman, alev, cam) ayrı katmanda: katı yüzeyler bitince çizilir. Işıklar iki katmanda da yanar. */
  static katmanla(kok: T.Object3D) {
    kok.traverse((x) => {
      if ((x as T.Light).isLight) x.layers.enable(SAYDAM);
      const m = (x as T.Mesh).material as T.Material | T.Material[] | undefined;
      if (m && (Array.isArray(m) ? m[0]! : m).transparent && !x.userData.katman) {
        x.layers.set(SAYDAM);
        x.userData.katman = true;
      }
    });
  }
  /** Havadaki ışığın gölge haritası: dış sahnede motorun kendisi, iç mekânda pencerelerden giren güneş için ayrıca, dilim dilim çizilir. */
  *hazirla(o: SahneOrnek): Generator<void, void> {
    Sinema.katmanla(o.kok);
    if (o.u.uGolgeVar.value > 0.5 || this.gol.has(o)) return;
    const u = birimler();
    const yon = new T.Vector3(...o.v.gunes.yon).normalize();
    const m = new T.Vector3(o.v.odak[0], 10, o.v.odak[1]);
    yield* golgeCiz(this.r, o.kok, u, { yon, merkez: m, yari: Math.min(o.v.yaricap * 1.2, 70), boy: this.duzey === 3 ? 4096 : 2048 }, (rt) => o.at.push(() => rt.dispose()));
    this.gol.set(o, u);
  }
  private golge(o: SahneOrnek): IsikBirimleri | null {
    if (o.u.uGolgeVar.value > 0.5) return o.u;
    if (!this.gol.has(o)) for (const _ of this.hazirla(o)) void _;
    return this.gol.get(o) ?? null;
  }
  /** Bir kareyi (ya da alt kareyi) ışıklı ham görüntü olarak çizer; sonucu taşıyan yüzeyi döner. */
  private altKare(o: SahneOrnek, kam: T.PerspectiveCamera, tohum: number, tam: boolean): T.WebGLRenderTarget {
    const { r, a, ort } = this;
    const [w, h] = this.boy;
    const ana = this.ana();
    Sinema.katmanla(o.kok);
    o.u.uGolgeTohum.value = tohum;
    if (!tam && this.duzey === 1) {
      o.u.uGolgeTohum.value = -1;
      EKRAN.ekranVar.value = 0;
      kam.layers.set(0);
      kam.layers.enable(SAYDAM);
      o.hava?.hacimAc(kam);
      r.setRenderTarget(ana);
      r.render(o.kok, kam);
      kam.layers.set(0);
      kam.layers.enable(SAYDAM);
      return ana;
    }
    kam.layers.set(0);
    r.setRenderTarget(ana);
    r.render(o.kok, kam);
    const oto = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    (ort.uPT!.value as T.Matrix4).copy(kam.projectionMatrixInverse);
    (ort.uVT!.value as T.Matrix4).copy(kam.matrixWorld);
    (ort.uYF!.value as T.Vector2).set(kam.near, kam.far);
    (ort.uPx!.value as T.Vector2).set(1 / w, 1 / h);
    ort.uTohum!.value = tohum;
    ort.tD!.value = ana.depthTexture;
    const suz = (x: T.WebGLRenderTarget, y: T.WebGLRenderTarget, pw: number, ph: number) => {
      const S = this.mSu.uniforms;
      S.tA!.value = x.texture; (S.uY!.value as T.Vector2).set(pw, 0); this.cek(this.mSu, y);
      S.tA!.value = y.texture; (S.uY!.value as T.Vector2).set(0, ph); this.cek(this.mSu, x);
    };
    // ---- köşe karartması
    const K = this.mKi.uniforms;
    K.uAo!.value = a.ao;
    if (a.ao > 0) {
      const b = tam ? 1 : 2, A = this.mAo.uniforms;
      const o1 = this.yuz('ao1' + b, w / b, h / b, { type: T.UnsignedByteType }), o2 = this.yuz('ao2' + b, w / b, h / b, { type: T.UnsignedByteType });
      A.uR!.value = a.aoYaricap;
      A.uPr!.value = kam.projectionMatrix.elements[5]! * 0.5;
      A.uD!.value = tam ? 3 : this.duzey - 1;
      A.uS!.value = tam ? 6 : 5;
      this.cek(this.mAo, o1);
      suz(o1, o2, b / w, b / h);
      K.tO!.value = o1.texture;
    }
    // ---- cilalı zemin
    // Yağmurda ıslanan açık zemin de yansıtır
    const islak = o.u.uIslak.value > 0.1 && !o.v.gok.ic, yan = islak ? Math.max(a.yansima, 1.2 * o.u.uIslak.value) : a.yansima;
    K.uYan!.value = yan;
    if (yan > 0) {
      const b = tam ? 1 : 2, Y = this.mYa.uniforms, y1 = this.yuz('ya1' + b, w / b, h / b), y2 = this.yuz('ya2' + b, w / b, h / b);
      Y.tR!.value = ana.texture; (Y.uP!.value as T.Matrix4).copy(kam.projectionMatrix); (Y.uUst!.value as T.Vector3).set(0, 1, 0).transformDirection(kam.matrixWorldInverse); if (islak) (Y.uYuk!.value as T.Vector2).set(-50, 50); else (Y.uYuk!.value as T.Vector2).set(...a.yuk);
      Y.uPuruz!.value = a.puruz; Y.uN!.value = tam ? 56 : this.duzey === 3 ? 40 : 28;
      this.cek(this.mYa, y1);
      suz(y1, y2, b / w, (1.6 * b) / h);
      K.tY!.value = y1.texture;
    }
    // ---- katıların son hâli + saydamlar
    const ana2 = this.ana2();
    K.tR!.value = ana.texture; K.uZem!.value = islak ? 1 : a.zemin; K.uLeke!.value = a.leke;
    this.cek(this.mKi, ana2);
    EKRAN.ekran.value = ana.texture; EKRAN.ekranD.value = ana.depthTexture; EKRAN.ekranVar.value = 1;
    EKRAN.ekranPx.value.set(1 / w, 1 / h); EKRAN.ekranYF.value.set(kam.near, kam.far);
    HACIM.hacimVar.value = 0;
    o.hava?.hacimCiz(kam, () => this.yuz('duman', w / 2, h / 2, { count: 2 }));
    const sil = r.autoClear, guncel = o.kok.matrixWorldAutoUpdate;
    r.autoClear = false;
    o.kok.matrixWorldAutoUpdate = false;
    kam.layers.set(SAYDAM);
    r.setRenderTarget(ana2);
    r.render(o.kok, kam);
    kam.layers.enable(0);
    o.kok.matrixWorldAutoUpdate = guncel;
    r.autoClear = sil;
    // ---- havadaki ışık
    ort.tD!.value = ana2.depthTexture;
    const M = this.mKa.uniforms;
    const havali = a.hava > 0 || a.hale > 0;
    if (havali) {
      const H = this.mHa.uniforms, g = a.huzme > 0 && a.hava > 0 ? this.golge(o) : null, h1 = this.yuz('ha1', w / 2, h / 2), h2 = this.yuz('ha2', w / 2, h / 2);
      H.uG!.value = g?.uGolge.value ?? null;
      if (g) (H.uGM!.value as T.Matrix4).copy(g.uGolgeM.value);
      H.uGVar!.value = g?.uGolge.value ? 1 : 0;
      (H.uGozY!.value as T.Vector3).setFromMatrixPosition(kam.matrixWorld);
      (H.uGunY!.value as T.Vector3).set(...o.v.gunes.yon).normalize();
      (H.uGunR!.value as T.Color).set(o.v.gunes.renk).multiplyScalar(o.v.gunes.guc > 0 ? o.v.gunes.guc : 3);
      H.uYog!.value = a.hava; H.uTavan!.value = a.tavan; H.uUzun!.value = a.uzun; H.uHuz!.value = a.huzme; H.uHal!.value = a.hale; H.uZaman!.value = o.t;
      H.uAdim!.value = tam ? a.adim : Math.min(a.adim, this.duzey === 3 ? 20 : 12);
      H.uMN!.value = a.hale > 0 ? this.mesale(o, kam, H.uM!.value as T.Vector4[], H) : 0;
      this.cek(this.mHa, h1);
      suz(h1, h2, 2 / w, 2 / h);
      M.tH!.value = h1.texture;
    }
    M.uHv!.value = havali ? 1 : 0;
    M.tR!.value = ana2.texture;
    const bir = this.yuz('bir', w, h);
    this.cek(this.mKa, bir);
    r.shadowMap.autoUpdate = oto;
    return bir;
  }
  private mesale(o: SahneOrnek, kam: T.Camera, M: T.Vector4[], H: U) {
    const g = this.bak.setFromMatrixPosition(kam.matrixWorld), L = this.L;
    if (L.length === 0 || this.onceki !== o || this.mesaleSahip !== o) {
      L.length = 0;
      this.mesaleSahip = o;
      for (const h of o.v.hava ?? []) {
        if (h.tur !== 'ates') continue;
        const b = h.boy ?? 0.35;
        for (const y of h.yerler ?? [h.yer!]) L.push({ p: new T.Vector3(y[0], y[1] + b * 0.5, y[2]), b, d: 0 });
      }
    }
    for (const m of L) m.d = m.p.distanceTo(g) / Math.max(m.b, 0.05);
    L.sort((x, y) => x.d - y.d);
    const n = Math.min(MESALE, L.length);
    // Hale alevin boyuyla büyür: ocağın yanındaki kandil, ocak kadar parlamaz
    let enb = 0.01;
    for (let i = 0; i < n; i++) enb = Math.max(enb, L[i]!.b);
    for (let i = 0; i < n; i++) M[i]!.set(L[i]!.p.x, L[i]!.p.y, L[i]!.p.z, (L[i]!.b / enb) ** 1.5);
    H.uMB!.value = 0.055 * Math.min(1, enb / 0.35);
    return n;
  }
  private mesaleSahip: SahneOrnek | null = null;
  /** Kamerayı piksel altında kaydırır; `geri` eski hâline döndürür. */
  private kaydir(kam: T.PerspectiveCamera, x: number, y: number) {
    this.P0.copy(kam.projectionMatrix);
    this.PT0.copy(kam.projectionMatrixInverse);
    kam.projectionMatrix.elements[8]! += (x * 2) / this.boy[0];
    kam.projectionMatrix.elements[9]! += (y * 2) / this.boy[1];
    kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert();
  }
  private geri(kam: T.PerspectiveCamera) {
    kam.projectionMatrix.copy(this.P0);
    kam.projectionMatrixInverse.copy(this.PT0);
  }
  /** Alan derinliği (kareler birleştikten sonra, tek geçişte). Açıklık 0 ise görüntü olduğu gibi döner. */
  private mercek(kay: T.WebGLRenderTarget, kam: T.PerspectiveCamera) {
    const { a } = this;
    if (a.aciklik <= 0) return kay;
    const [w, h] = this.boy;
    const A = this.mM1.uniforms, B = this.mM2.uniforms, C = this.mM3.uniforms;
    const m1 = this.yuz('me1', w / 2, h / 2), m2 = this.yuz('me2', w / 2, h / 2), m3 = this.yuz('me3', w, h);
    this.ort.tD!.value = this.ana2().depthTexture;
    A.tR!.value = kay.texture;
    A.uNet!.value = a.netlik;
    // Yarı boydaki piksel: açıklık (m) × odak ölçeği × 1/uzaklık farkı
    A.uAc!.value = a.aciklik * 0.5 * kam.projectionMatrix.elements[5]! * 0.5 * (h / 2);
    A.uEnC!.value = B.uEnC!.value = Math.min(18, (h / 1080) * 11 + 1);
    this.cek(this.mM1, m1);
    B.tR!.value = m1.texture;
    (B.uPx!.value as T.Vector2).set(2 / w, 2 / h);
    this.cek(this.mM2, m2);
    C.tR!.value = kay.texture;
    C.tB!.value = m2.texture;
    C.uNet!.value = a.netlik;
    C.uAc!.value = A.uAc!.value;
    this.cek(this.mM3, m3);
    return m3;
  }
  /** Canlı kare: az örnekli çizim, önceki karelerle birleştirilir. */
  canli(o: SahneOrnek, kam: T.PerspectiveCamera, poz: number) {
    const { r } = this, t = r.getDrawingBufferSize(this.v2), s = Math.min(1, Math.sqrt(NOKTA[this.duzey] / (t.x * t.y))) * this.olcek;
    this.boyut(Math.round(t.x * s), Math.round(t.y * s));
    const [w, h] = this.boy;
    kam.updateMatrixWorld();
    // Kesme (yeni sahne, sıçrayan kamera): birikim sıfırdan başlar
    const bak = kam.getWorldDirection(this.bak);
    if (this.onceki !== o || this.onceYer.distanceTo(kam.position) > 4 || this.onceBak.dot(bak) < 0.94) this.birikim = 0;
    this.onceYer.copy(kam.position);
    this.onceBak.copy(bak);
    let kay: T.WebGLRenderTarget;
    if (this.duzey === 1) {
      kay = this.altKare(o, kam, this.no++ % 64, false);
      this.birikim = 0;
    } else {
      const i = this.no++ % 16, [jx, jy] = ht(i);
      this.kaydir(kam, jx - 0.5, jy - 0.5);
      const bir = this.altKare(o, kam, this.no % 64, false);
      const H = this.mTa.uniforms, [yeni, eski] = this.no % 2 ? [this.yuz('ga', w, h), this.yuz('gb', w, h)] : [this.yuz('gb', w, h), this.yuz('ga', w, h)];
      H.tR!.value = bir.texture;
      H.tG!.value = eski.texture;
      H.tK!.value = this.ana().texture;
      (H.uOnce!.value as T.Matrix4).multiplyMatrices(this.onceVP, kam.matrixWorld);
      (H.uKay!.value as T.Vector2).set(-(jx - 0.5) / w, -(jy - 0.5) / h);
      H.uYeni!.value = this.birikim ? Math.max(0.07, 1 / (this.birikim + 1)) : 1;
      this.birikim++;
      this.cek(this.mTa, yeni);
      this.geri(kam);
      this.onceVP.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse);
      kay = yeni;
    }
    this.onceki = o;
    this.bitir(o, this.duzey === 1 ? kay : this.mercek(kay, kam), poz, this.duzey === 1 ? 0 : 0.35);
  }
  /** Durağan kare ya da film karesi. `ilerle`: her alt karede sahneyi dt kadar ilerletir (hareket bulanıklığı). */
  ciz(o: SahneOrnek, kam: T.PerspectiveCamera, poz: number, alt = 1, ilerle?: (i: number) => void) {
    const { r, a } = this;
    const t = r.getDrawingBufferSize(this.v2);
    this.boyut(t.x, t.y);
    const [w, h] = this.boy;
    this.birikim = 0;
    let kay: T.WebGLRenderTarget;
    if (alt <= 1) kay = this.altKare(o, kam, 0, true);
    else {
      const top = this.yuz('top', w, h, { type: T.FloatType });
      r.setRenderTarget(top); r.setClearColor(0, 1); r.clear();
      const yer = kam.position.clone(), oto = r.autoClear;
      const sag = new T.Vector3().setFromMatrixColumn(kam.matrixWorld, 0), ust = new T.Vector3().setFromMatrixColumn(kam.matrixWorld, 1);
      for (let i = 0; i < alt; i++) {
        ilerle?.(i);
        const [x, y] = ht(i);
        this.kaydir(kam, x - 0.5, y - 0.5);
        if (a.aciklik > 0 && alt >= 16) {
          const q = Math.sqrt((i + 0.5) / alt) * a.aciklik * 0.5, f = i * 2.39996, dx = Math.cos(f) * q, dy = Math.sin(f) * q;
          kam.position.copy(yer).addScaledVector(sag, dx).addScaledVector(ust, dy);
          kam.projectionMatrix.elements[8]! -= (dx / a.netlik) * this.P0.elements[0]!;
          kam.projectionMatrix.elements[9]! -= (dy / a.netlik) * this.P0.elements[5]!;
          kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert();
          kam.updateMatrixWorld();
        }
        const bir = this.altKare(o, kam, i, true);
        r.autoClear = false;
        this.mTo.uniforms.tR!.value = bir.texture; this.mTo.uniforms.uK!.value = 1 / alt;
        this.cek(this.mTo, top);
        r.autoClear = oto;
        this.geri(kam);
      }
      if (a.aciklik > 0) { kam.position.copy(yer); kam.updateMatrixWorld(); }
      kay = top;
    }
    // Az alt karede mercek örnekle değil tek geçişle yumuşar (yoksa çift görüntü oluşur)
    if (alt < 16) kay = this.mercek(kay, kam);
    this.onceki = null;
    this.bitir(o, kay, poz, 0);
  }
  private bitir(o: SahneOrnek, kay: T.WebGLRenderTarget, poz: number, kes: number) {
    const { r, a } = this, [w, h] = this.boy, I = this.mIn.uniforms, C = this.mCi.uniforms, N = 6;
    let on = kay;
    I.uEsik!.value = a.esik;
    for (let i = 0; i < N; i++) {
      const b = this.yuz('bi' + i, w / 2 ** (i + 1), h / 2 ** (i + 1));
      I.tR!.value = on.texture; (I.uPx!.value as T.Vector2).set(1 / on.width, 1 / on.height); I.uIlk!.value = i ? 0 : 1;
      this.cek(this.mIn, b);
      on = b;
    }
    for (let i = N - 2; i >= 0; i--) {
      const b = this.yz.get('bi' + i)!, y = this.yuz('by' + i, b.width, b.height);
      C.tR!.value = b.texture; C.tU!.value = on.texture; (C.uPx!.value as T.Vector2).set(1 / on.width, 1 / on.height); C.uK!.value = 0.95;
      this.cek(this.mCi, y);
      on = y;
    }
    const S = this.mSo.uniforms;
    S.tR!.value = kay.texture; S.tB!.value = on.texture; (S.uPx!.value as T.Vector2).set(1 / w, 1 / h); S.uKes!.value = kes;
    S.uPar!.value = a.parlama; S.uKar!.value = a.karsit; S.uDoy!.value = a.doygun; S.uKose!.value = a.kose; S.uKum!.value = a.kum; S.uTohum!.value = (o.t * 24) % 61; S.uEn!.value = w / h;
    (S.uGT!.value as T.Vector3).set(...a.golgeTon); (S.uIT!.value as T.Vector3).set(...a.isikTon);
    r.toneMappingExposure = poz * a.poz;
    this.cek(this.mSo, null);
  }
  /** Kesme: bir sonraki kare öncekilerle karışmaz. */
  kes() {
    this.birikim = 0;
  }
  birak() {
    this.yz.forEach((t) => { t.depthTexture?.dispose(); t.dispose(); });
    this.yz.clear();
    [this.mAo, this.mHa, this.mSu, this.mYa, this.mKi, this.mKa, this.mTa, this.mIn, this.mCi, this.mTo, this.mSo, this.mM1, this.mM2, this.mM3].forEach((m) => m.dispose());
    this.q.geometry.dispose();
  }
}
