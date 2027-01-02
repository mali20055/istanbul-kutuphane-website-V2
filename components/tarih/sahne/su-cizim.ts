// Su yüzeyinin gölgelendiricisi (Deniz kullanır). Uzunluklar metre, ışık doğrusal ve HDR.
// Dal ve döngü içinde doku hep açık türevle (textureGrad) ya da düzeyle (textureLod) okunur: örtük türev orada tanımsızdır.
import { BULUT_GOLGE, SIS } from './isik';
import { DALGA_BIRIM, DALGA_GLSL, KIVIR } from './su-dalga';
import { KIR_BOY } from './su-doku';
import { SU_KIYI, SU_YATIK } from './su-isik';

const DERIN = /* glsl */ `uniform sampler2D dibi;uniform vec4 dibiAlan;uniform float suTaban;
/** Suyun derinliği (m): arazinin bilinen yükseltisinden; haritanın dışı açık deniz sayılır */
float derinlikOku(vec2 p){if(dibiAlan.z<=0.)return suTaban;vec2 t=(p-dibiAlan.xy)*dibiAlan.zw,k=min(t,1.-t);float m=min(k.x,k.y);return m<=0.?60.:mix(60.,textureLod(dibi,t,0.).r,smoothstep(0.,.04,m));}`;

const [UZUN, KISA] = KIR_BOY.map((x) => x.toFixed(3)) as [string, string];
/** Gemi gövdesinin su çizgisindeki yarı eni kaç kesitte tutulur (iki vec4). */
export const KESIT = 8;
/** Aynası olmayan kapalı suda (hafif) yansıyan en çok kandil. */
export const KANDIL = 6;

export const suTepe = (n: number) => /* glsl */ `
uniform vec3 merkez;uniform vec2 merkezDon,aralik;uniform float suY,esik,uZaman;varying vec3 vYer;varying vec2 vP;varying vec2 vK;
${DERIN}${DALGA_GLSL(n)}${SU_KIYI}
float katla(vec2 p,float t){float a=1.,b=1.,c=0.;p=kivir(p);for(int i=0;i<${n};i++){vec4 w=dA[i],g=dB[i];float s=sin(w.z*dot(w.xy,p)+g.z+w.w*t)*w.z*g.y;a-=w.x*w.x*s;b-=w.y*w.y*s;c+=w.x*w.y*s;}return a*b-c*c;}
void main(){
 vec2 o=position.xz;float u=length(o);vec2 p=vec2(o.x*merkezDon.x+o.y*merkezDon.y,o.y*merkezDon.x-o.x*merkezDon.y)+merkez.xz;
 float su=derinlikOku(p),sg=(.1+.9*smoothstep(-.1,1.1,su))*(1.-smoothstep(260.,800.,u));
 vec3 q=dalgaKay(p,max(aralik.x,u*aralik.y))*sg;
 // Kıyıda su kuma tırmanır ve çekilir
 q.y+=uKiyi*(1.-smoothstep(.05,1.1,abs(su)))*kiyiYuk(p,uZaman);
 // Kırılan tepenin köpüğü su parçasıyla kalır: aynı noktanın az önceki katlanması
 float k=0.;if(esik>.2&&u<240.)for(int i=1;i<5;i++){float g=float(i)*float(i)*.22+.2;k=max(k,smoothstep(esik+.03,esik-.1,katla(p,g))*exp(-g*.42));}
 vK=vec2(k*sg,q.y);vP=p;vYer=vec3(p.x,suY,p.y)+q;gl_Position=projectionMatrix*viewMatrix*vec4(vYer,1.);
}`;

/** `k`: 0 hafif, 1 dengeli, 2 yüksek; g: aynı anda iz bırakan en çok gemi */
export const suParca = (n: number, k: number, g: number) => /* glsl */ `#include <common>
#define KALITE ${k}
varying vec3 vYer;varying vec2 vP;varying vec2 vK;
uniform sampler2D kirA,kirB,kopT,gok,yans,ekran,aks;uniform highp sampler2D ekranD;uniform highp sampler2DShadow uGolge;uniform sampler2D uOrtam;
uniform vec4 uOrtamAlan,ekranP;uniform vec3 gunesRenk,derin,sonum;uniform vec2 ruz,kisa,ekranYF,ekranPx;
uniform float ust,don,uZaman,yansVar,ekranVar,kopukVar,suY,esik,yonlu,damla,kapali,uGolgeVar,uOrtamGuc,uTitresim,izGuc,ayna;uniform mat4 uGolgeM,yansM;
uniform vec4 gA[${g}],gB[${g}],gC[${g}],gD[${g}],gE[${g}];uniform int gN,adim;
${k ? '' : `uniform vec4 kandil[${KANDIL}],sutun;uniform int kandilN;uniform float sutunR;
/** Pişmiş ortam ızgarasının bir yerdeki ışığı (yukarı ve aşağı bakan yüzlerin toplamı) */
vec3 cevre(vec2 p){vec2 o=clamp((p-uOrtamAlan.xy)*uOrtamAlan.zw,.006,.994);return (textureLod(uOrtam,vec2(o.x,o.y*.5),0.).rgb+textureLod(uOrtam,vec2(o.x,.5+o.y*.5),0.).rgb)*(uOrtamGuc*uTitresim);}`}
${SIS}${BULUT_GOLGE}${SU_YATIK}
${DERIN}${DALGA_BIRIM(n)}
${KIVIR}
const vec3 PAR=vec3(.2126,.7152,.0722);
float kar(float x){return x*x;}
vec2 h2(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
vec3 gokOku(vec3 y,float l){float c=atan(y.x,-y.z)/6.2831853,v=acos(clamp(max(y.y,.012),-1.,1.))/3.14159265;return textureLod(gok,vec2(fract(c-don),v),l).rgb*ust;}
/** Yansıyan gök: kubbenin gösterdiğinin aynısı (ufuktaki pus ve güneşin çevresindeki parlaklıkla) */
vec3 gokYan(vec3 y,float l){float g=max(dot(y,uGunesYon),0.);return mix(gokOku(y,l)+gunesRenk*(.1*pow(g,60.)),mix(uSisRenk,uSisGunes,pow(g,10.)*.75),(1.-smoothstep(-.01,.12,y.y))*(uSisUzak<1e6?.82:0.));}
/** Kırışık: döndürülmüş döşemeden eğim; süzülüp kaybolan ayrıntı değişinti (pürüz) olarak geri gelir. Döşeme ekranda
 * birkaç piksele inince (tekrarı örgü gibi görünür) bütünüyle pürüze bırakılır. */
void kir(sampler2D t,vec2 q,vec2 gx,vec2 gy,float boy,vec2 d,float g,inout vec2 e,inout float v){
 mat2 M=mat2(d.x,-d.y,d.y,d.x)/boy;gx=M*gx;gy=M*gy;float s=1.-smoothstep(.003,.022,sqrt(dot(gx,gx)*dot(gy,gy)));
 vec4 a=textureGrad(t,M*q,gx*.8,gy*.8);e+=vec2(d.x*a.x-d.y*a.y,d.y*a.x+d.x*a.y)*(g*s);v+=g*g*mix(1.,max(a.w-dot(a.xy,a.xy),0.),s*s);}
float derinZ(vec2 u){return ekranYF.x*ekranYF.y/(ekranYF.y-(ekranYF.y-ekranYF.x)*textureLod(ekranD,u,0.).r);}
vec2 izdus(vec3 q){return vec2(ekranP.x*q.x/-q.z-ekranP.z,ekranP.y*q.y/-q.z-ekranP.w)*.5+.5;}

float yariEn(vec4 a,vec4 b,float il,float L){float u=clamp((il/L*.5+.5)*${KESIT - 1}.,0.,${KESIT - 1}.);int i=int(min(u,${KESIT - 2}.));float x=i<4?a[i]:b[i-4],y=i<3?a[i+1]:b[i-3];return mix(x,y,u-float(i))*step(abs(il),L);}
/** Geminin suya etkisi. c: taze köpük, y: eskimiş köpük, dz: düzleşme, e: dalga eğimi; içi kuru teknede doğru döner */
bool gemiler(vec2 p,float d0,inout vec2 e,inout float c,inout float y,inout float dz){
 bool kuru=false;
 for(int i=0;i<${g};i++){
  if(i>=gN)break;vec4 A=gA[i],B=gB[i],C=gC[i];vec2 q=p-A.xy,f=A.zw,s=vec2(-f.y,f.x);float il=dot(q,f)-C.w,yn=dot(q,s),ay=abs(yn),L=B.x,W=B.y,U=B.z;
  float govde=yariEn(gD[i],gE[i],il,L),ds=ay-govde;
  // Gövdenin içi kurudur (kesit, su çizgisinin az üstünden alınır; tahtanın kalınlığı payı)
  if(C.z>.5&&ds<-.045)kuru=true;
  float bas=L-il,lo=.5+.5*sin(uZaman*1.9+il*1.3+yn*2.+float(i));
  // Su çizgisi: duran teknede yalayan dar bir iz, yürüyende taşan köpük
  if(abs(il)<L+.2)c=max(c,smoothstep(.07+.09*lo,.0,ds)*step(-.06,ds)*(.16+.2*lo+.3*smoothstep(.2,1.4,U)));
  if(U<.12||bas<-2.||il<-L-U*34.-10.||ay>W*2.+bas*.42+1.)continue;
  float gk=smoothstep(.25,2.6,U),x=max(bas,.05);
  // Baş dalgası: iki yana açılan kabarık şerit, arkası dağılır
  float kol=exp(-kar((ds-.05-bas*.085)/(.1+bas*.05)))*exp(-max(bas,0.)/(1.2+U*2.6))*smoothstep(-.35,.15,bas);
  c=max(c,kol*(.5+gk*.5));
  c=max(c,exp(-max(ds,0.)/.2)*step(0.,ds)*step(abs(il),L)*(.2+.4*gk)*smoothstep(L*2.,0.,bas));
  #if KALITE>0
  // Kelvin dalgası: durağan evrenin iki kökü (enine ve açılan dalga)
  {float X=bas-L*.06,al=ay/max(X,.01);if(X>.1&&al<.3535){
   float kok=sqrt(1.-8.*al*al),k0=9.81/max(U*U,.3),gn=.062*min(U*U,16.)*inversesqrt(1.+X*.14)*smoothstep(.3535,.325,al)*min(pow(max(1.-8.*al*al,.02),-.25),2.2),kb=.55+.9*textureLod(kopT,p*.05,1.).a;
   for(int j=0;j<2;j++){float t=al<.002?(j==0?0.:9.):(j==0?(1.-kok):(1.+kok))/(4.*al);if(t>2.)continue;float se=sqrt(1.+t*t),K=k0*se*se;
    float fz=k0*se*(X-ay*t),w=exp(-kar(K*(d0+2.)*.0034))*(j==0?.5:1.)*smoothstep(2.,.8,t)*kb;vec2 yd=(-f+s*(sign(yn)*-t))/se;e+=yd*(gn*K/9.81*3.*w*cos(fz));}}}
  #endif
  // Kıçtaki çalkantı: köpük önce sık, sonra dantel; ardında düz bir yol kalır
  float a=-il-L*.92;if(a>0.){float en=W*.62+.16*sqrt(a*W),r=smoothstep(en*1.15,en*.35,ay+.25*en*(lo-.5));float so=exp(-a/(.5+U*4.5));
   c=max(c,r*so*(.35+.6*gk));y=max(y,r*exp(-a/(1.+U*13.))*(.3+.42*gk));dz=max(dz,r*exp(-a/(4.+U*30.))*.75);}
  // Kürek izleri: palanın suya girdiği yerde kalan girdaplar; gemi ilerledikçe geride sıralanır
  if(C.x>0.){float yol=il+B.w,ad=max(.9,U*C.y*.5),h=floor(yol/ad),z=fract(yol/ad)-.5;float kn=ay-C.x-.25*(h2(vec2(h,float(i)+step(0.,yn)*7.)).x-.5);
   float b=exp(-(kn*kn*9.+z*z*ad*ad*11.)),on=smoothstep(L*.66,L*.5,il),gr=max(0.,-il-L*.55);
   y=max(y,b*on*exp(-gr/(.6+U*6.))*.72);c=max(c,b*on*step(gr,.01)*smoothstep(.15,.95,sin(uZaman*6.2831853/C.y+il*.05+gA[i].x*.7))*.62);}
 }
 return kuru;
}
#if KALITE>0
/** Ekrandaki noktanın dünyadaki yeri */
vec3 ekranYer(vec2 u){float z=derinZ(u);vec3 q=vec3((u*2.-1.+ekranP.zw)/ekranP.xy*z,-z);return q*mat3(viewMatrix)+cameraPosition;}
/** Su çizgisine uzaklık (m): bu pikselin ve çevresinin arkasındaki yüzey suya değiyor mu (ayak, tomruk, halat, kaya) */
float temas(vec2 uv,float zw){
 float m=9.;vec2 r=ekranP.xy*(.06/zw);
 for(int i=0;i<4;i++){vec3 o=ekranYer(uv+r*(i==0?vec2(0.):i==1?vec2(-1.,.15):i==2?vec2(1.,.15):vec2(0.,1.)))-vYer;m=min(m,length(vec3(o.x,max(abs(o.y)-.06,0.)*2.,o.z)));}
 return m;
}
/**
 * Ekrandaki sahnenin yansıması (rengi payıyla çarpılmış). Işın, yalnız dalganın eğimiyle yürür: uzaklığı komşu pikseller arasında
 * sıçramaz. Kırışık, bulunan uzaklıkta okunan yeri kaydırır; pürüz, yarı boy görüntünün küçültülmüş düzeylerinden okunur. Pay da
 * (gök ve su altı sıfır) aynı görüntüden süzülerek gelir, bu yüzden cismin aksi sert kenarla değil yumuşayarak biter.
 */
vec4 ekranYansi(vec3 Rd,vec3 V,vec3 N,vec3 dik,float sp){
 mat3 G=mat3(viewMatrix);vec3 P=(viewMatrix*vec4(vYer,1.)).xyz,R=G*Rd;
 float t=.12+.012*-P.z,on=0.,tb=-1.,ya=.3;
 for(int i=0;i<24;i++){if(i>=adim)break;vec3 q=P+R*t;if(q.z>-.15)break;vec2 u=izdus(q);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float f=-q.z-derinZ(u);
  if(f>0.){if(f<.5+t*.4){for(int j=0;j<4;j++){float m=(on+t)*.5;q=P+R*m;if(-q.z>derinZ(izdus(q)))t=m;else on=m;}tb=t;ya=0.;break;}}
  // Kıl payı geçiş (cismin kıyısı): su altında kalan yüzey sayılmaz
  else if(-f<ya*t&&textureLod(aks,u,0.).a>.5){ya=-f/t;tb=t;}
  on=t;t=t*1.36+.06;}
 if(tb<0.)return vec4(0.);
 if(ya>0.){float o=tb;for(int j=0;j<2;j++){float m=o*(j==0?.86:1.16);vec3 q=P+R*m;vec2 u=izdus(q);float y=(q.z+derinZ(u))/m;if(textureLod(aks,u,0.).a>.5&&y<ya){ya=max(y,0.);tb=m;}}}
 vec4 s=vec4(0.);
 for(int j=0;j<3;j++){
  vec3 r2=reflect(-V,normalize(N+dik*(sp*1.15*(float(j)-1.))));r2.y=abs(r2.y)+.003;vec3 q=P+G*r2*tb;if(q.z>-.1)continue;vec2 u=izdus(q);
  vec2 k=smoothstep(vec2(0.),vec2(.17,.03),u)*smoothstep(vec2(0.),vec2(.17,.12),1.-u);
  // Öndeki cisim (kameraya sudan yakın) aksine karışmaz
  float w=k.x*k.y*smoothstep(-.9,-.15,derinZ(clamp(u,0.,1.))+P.z);
  s+=textureLod(aks,u,clamp(log2(1.+sp*.8*tb/-q.z*ekranP.y*.25/ekranPx.y),0.,5.))*w;}
 return s*((1.-smoothstep(.02,.3,ya))*.3333);
}
#endif

void main(){
 vec3 V=cameraPosition-vYer;float d=length(V);V/=d;vec2 p=vYer.xz;
 float su=derinlikOku(p),sg=.1+.9*smoothstep(-.1,1.1,su),kal=su+vK.y;
 // ---- eğim: dalgalar (pikselde), kırışıklar (canlı doku), gemi izi, damla halkası
 vec2 e=vec2(0.),wp=kivir(vP),gx=dFdx(wp),gy=dFdy(wp),pk=p+(wp-vP)*.6,q=vec2(dot(pk,ruz),dot(pk,vec2(-ruz.y,ruz.x))),qx=dFdx(q),qy=dFdy(q);
 // Esinti lekeleri: rüzgârın pürüzlendirdiği ve durgun bıraktığı yerler; dalgalar da kümelenir
 float le=mix(texture2D(kopT,(q-vec2(uZaman*1.1,0.))*vec2(.0042,.0071)).a*.65+texture2D(kopT,(q-vec2(uZaman*.8,0.))*vec2(.019,.031)+.4).a*.35,
  texture2D(kopT,(q-vec2(uZaman*1.4,0.))*vec2(.00061,.00147)).a*.6+texture2D(kopT,q*vec2(.00173,.00319)+.7).a*.4,smoothstep(180.,750.,d));
 float es=mix(1.,.56+.88*smoothstep(.15,.85,le),yonlu),kume=sg*mix(1.,.5+le,yonlu*smoothstep(8.,50.,d));
 float ayk=.5*max(dot(gx,gx),dot(gy,gy)),s2=0.,Jx=1.,Jz=1.,Jk=0.;
 for(int i=0;i<${n};i++){vec4 a=dA[i],b=dB[i];float f=a.z*dot(a.xy,wp)+b.z,w=exp(-.3*a.z*a.z*(kar(dot(a.xy,gx))+kar(dot(a.xy,gy))+ayk)),h=a.z*b.x*kume,S=sin(f)*a.z*b.y*w;
  s2+=.5*h*h*(1.-w*w);e+=a.xy*(h*w*cos(f));Jx-=a.x*a.x*S;Jz-=a.y*a.y*S;Jk+=a.x*a.y*S;}
 float J=Jx*Jz-Jk*Jk;e/=clamp(Jx+Jz-1.,.45,2.);
 float fT=0.,fE=0.,fD=0.;vec2 eG=vec2(0.);bool kuru=gN>0&&gemiler(p,d,eG,fT,fE,fD);
 vec2 eD=e;float sD=s2+kar(kisa.x*es),kg=kisa.x*es*(1.-fD*.8)*(.35+.65*sg);
 // İkinci katman rüzgârlı suda birinciye yakın gider (dik konursa örgü gibi durur), kapalı suda her yana dağılır
 vec2 yA=yonlu>.5?vec2(.777,.629):vec2(-.32,.947),yB=yonlu>.5?vec2(.669,-.743):vec2(-.55,-.835);
 kir(kirA,q,qx,qy,${UZUN},vec2(1.,0.),kg*.42,e,s2);kir(kirB,q,qx,qy,${KISA},vec2(.985,.174),kg*.56,e,s2);
 #if KALITE>0
 kir(kirA,q+3.1,qx,qy,${UZUN}*.63,yA,kg*.3,e,s2);kir(kirB,q,qx,qy,${KISA}*1.43,yB,kg*.5,e,s2);
 // Yakında, elin altındaki ince kılcal dalga
 {float y=smoothstep(34.,9.,d);if(y>0.)kir(kirB,q+1.7,qx,qy,${KISA}*.33,vec2(.2,-.98),kg*.44*y,e,s2);}
 #endif
 e+=eG*(izGuc*min(1.,.4/max(length(eG),.01)));
 s2+=.0005+kisa.y*es*es*(1.-fD*.5);
 if(damla>0.&&d<22.){for(int i=0;i<2;i++){float H=2.6+float(i)*.9;vec2 c=floor(p/H+float(i)*.5),r=h2(c+float(i)*17.);float P=3.2+4.*r.x,t=uZaman/P+r.y,a=fract(t)*P;if(a<2.9&&h2(c+floor(t)*3.7).y<damla){vec2 o=p-(c+.5-float(i)*.5+(h2(c+floor(t))-.5)*.28)*H;float l=length(o),R=.31*a,z=l-R;e+=o/max(l,.01)*(.55*exp(-z*z*90.)*exp(-a*1.15)*smoothstep(0.,.12,a)*cos(z*46.)*exp(-d*.05));}}}
 // Komşu pikseller arasında hızla değişen eğim de pürüze döner: yansıma benek benek titremez
 {vec2 ex=dFdx(e),ey=dFdy(e);s2+=min(.04*(dot(ex,ex)+dot(ey,ey)),.01);}
 if(kuru)discard;
 // ---- yansıtma: uzakta yalnız bakana dönük yüzler görünür, ortalama eğim bakana kayar
 float yat=max(length(V.xz),1e-3),te=V.y/yat,sp=sqrt(s2);vec2 vh=V.xz/yat;float kay=s2/sqrt(te*te+.64*s2);
 vec3 N=normalize(vec3(-e.x,1.,-e.y)),Nf=normalize(vec3(vh.x*kay-e.x,1.,vh.y*kay-e.y)),dik=vec3(vh.x,0.,vh.y);
 float cv=clamp(dot(N,V),.015,1.),F=clamp(ayna*(.02+.98*pow(1.-cv,5.*exp(-2.69*sp))/(1.+22.7*pow(s2,.75))),.02,1.);
 if(dot(Nf,V)<.02)Nf=normalize(Nf+V*(.02-dot(Nf,V)));
 vec3 R=reflect(-V,Nf);R.y=abs(R.y)+.01;R=normalize(R);
 // ---- gelen ışık: gök ve pişmiş ortam; kıyıda ufuk kapalıysa alçaktan gelen gök yansıması da onun kadar söner
 vec3 dG=gokOku(vec3(0.,1.,0.),5.)*2.8,dol=dG;vec2 oq=clamp((p-uOrtamAlan.xy)*uOrtamAlan.zw,.006,.994),od=min(oq,1.-oq);
 dol=mix(dG,texture2D(uOrtam,vec2(oq.x,oq.y*.5)).rgb*uOrtamGuc*uTitresim,kapali>.5?1.:smoothstep(.006,.08,min(od.x,od.y)));
 float acik=kapali>.5?1.:mix(clamp(dot(dol,PAR)/max(dot(dG,PAR),1e-4),.1,1.),1.,smoothstep(.15,.7,R.y));
 // Yakında bulutun kıyısı ince bir çizgiye sıkışıp köpük kabuğu gibi durmasın: gök orada daha bulanık okunur
 vec3 yan=gokYan(R,clamp(log2(max(1.,(sp+.012)*mix(1500.,480.,smoothstep(3.,26.,d)))),0.,6.))*acik;
 if(yansVar>.5){
  // Gerçek ayna: pürüz kadar dikine dağılır, yakındaki dalga büker
  float D=clamp(d*.55,2.5,26.);vec3 t=vec3(0.);float tw=0.;
  for(int i=0;i<${k > 1 ? 5 : k ? 3 : 1};i++){float o=${k ? `(float(i)-${k > 1 ? '2.' : '1.'})*${k > 1 ? '.62' : '.95'}` : '0.'},w=exp(-o*o*.8);vec3 r2=reflect(-V,normalize(Nf+dik*(sp*o)));r2.y=abs(r2.y)+.004;
   vec4 h=yansM*vec4(vYer.x+r2.x*D,suY+r2.y*D,vYer.z+r2.z*D,1.);vec2 uv=h.xy/h.w;vec2 kn=smoothstep(vec2(-.02),vec2(.03),uv)*smoothstep(vec2(1.02),vec2(.97),uv);
   t+=mix(kapali>.5?textureLod(yans,clamp(uv,.01,.99),3.).rgb:yan,textureLod(yans,clamp(uv,.002,.998),clamp(log2(1.+sp*D*${k > 1 ? '5.' : '8.'}),0.,4.)).rgb,kn.x*kn.y)*w;tw+=w;}
  yan=t/tw;}
 #if KALITE>0
 else if(ekranVar>.5){float kd=sD/sqrt(te*te+.64*sD);vec3 Rd=reflect(-V,normalize(vec3(vh.x*kd-eD.x,1.,vh.y*kd-eD.y)));Rd.y=abs(Rd.y)+.004;vec4 a=ekranYansi(normalize(Rd),V,Nf,dik,sp);yan=yan*(1.-a.a)+a.rgb;}
 #endif
 // ---- ışık: güneş, gölge
 float gl=1.;if(uGolgeVar>.5){vec3 g=(uGolgeM*vec4(vYer+vec3(0.,.05,0.),1.)).xyz;if(g.x>.002&&g.y>.002&&g.x<.998&&g.y<.998&&g.z<1.)gl=texture(uGolge,g);}gl*=bulutGolge(vYer,uZaman);
 vec3 gun=gunesRenk*gl;float ny=max(uGunesYon.y,0.);vec3 E=dol+gun*ny;
 ${
   k
     ? ''
     : `// Aynası olmayan kapalı su: yansıyan yerdeki kemerin ve sütunların ışığı (pişmiş ızgaradan; kırışık onu büker) ve dikine inen kandil izleri
 if(kapali>.5&&yansVar<.5){vec2 yo=R.xz/max(length(R.xz),1e-3);yan=cevre(p+R.xz*min(1.5/max(R.y,.1),6.))*.06;
  // Sütun ızgarası: yansıyan ışının yanından geçtiği en yakın sütunlar, önden arkaya
  if(sutunR>0.){float ka=1.;for(int i=0;i<5;i++){vec2 c=sutun.xy+round((p+yo*(length(sutun.zw)*.5*(float(i)+.35))-sutun.xy)/sutun.zw)*sutun.zw-p;float b=dot(c,yo),m=abs(c.x*yo.y-c.y*yo.x),y=.02+max(b,0.)*sp*.35;
   float o=smoothstep(sutunR+y,sutunR-y,m)*step(sutunR,b);yan=mix(yan,cevre(p+c-yo*sutunR*2.5)*.13,o*ka);ka*=1.-o;}}
  for(int i=0;i<${KANDIL};i++){if(i>=kandilN)break;vec3 l=kandil[i].xyz-vYer;float r2=dot(l,l);vec3 H=normalize(l*inversesqrt(r2)+V);vec2 he=-H.xz/max(H.y,.05)-e*1.6;float S2=.0022+s2+.02/r2;
  yan+=vec3(1.,.5,.17)*min(kandil[i].w*exp(-dot(he,he)/(2.*S2))/(S2*(1.+r2)*max(V.y+.25,.05)),1.1);}}`
 }
 // ---- suyun gövdesi
 // Gövdenin ışığı hacimden gelir; üstüne düşen gölge onu ancak yarı yarıya keser
 vec3 govde=derin*(dol+gunesRenk*(ny*mix(.6,1.,gl)))*.31831;
 // Tepeden süzülen ışık: güneşe karşı bakınca dalganın ince yeri parlar
 govde+=derin*vec3(.7,1.5,1.1)*gun*(pow(max(dot(-V.xz,uGunesYon.xz)/yat,0.),3.)*clamp(vK.y*2.2+dot(e,-vh)*.9,0.,.5)*(1.-yansVar*.7));
 // ---- köpük örtüsü
 float ko=0.,yas=0.;
 if(kopukVar>0.){
  float tz=smoothstep(esik+.015,esik-.13,J)*sg*step(.2,esik);
  ko=max(tz,vK.x*.78)*kopukVar*smoothstep(.15,.6,le+.25);yas=vK.x>tz?1.:.2;
  // Kıyı: karaya yürüyen ince köpük çizgileri; en öndeki sık, gerideki dantel. Suyun ucu düz kesilmez, köpük orada incelip dağılır
  if(su<1.6&&su>-.5){float n1=textureLod(kopT,p*.043,0.).a,n2=textureLod(kopT,p*.21,0.).r,en=length(vec2(derinlikOku(p+vec2(1.3,0.)),derinlikOku(p+vec2(0.,1.3)))-su)/1.3,u=max(su,0.)/clamp(en,.08,.9);
   float fz=u*.42+uZaman*.21+n1*1.9,z=fract(fz),son=exp(-u*.42);
   float c=smoothstep(.0,.07,z)*pow(1.-z,1.8)*son*smoothstep(1.3,.25,su)*(.45+.55*h2(vec2(floor(fz),3.)).x);
   c=max(c,smoothstep(.14,.02,kal)*(.66+.34*n1));ko=max(ko,c*kopukVar*(.5+.6*n1)*smoothstep(.0,.03,kal-.035*n2));yas=max(yas,.5);}
 }
 ko=max(ko,fT*min(1.,kopukVar*1.4));if(fE*kopukVar>ko){ko=fE*kopukVar;yas=1.;}
 float alf=1.,yatik=suYatik(V.y,d);vec3 alt=govde,dipte=govde+E*.31831*vec3(.13,.11,.08)*exp(-sonum*2.3*max(su,0.));
 #if KALITE>0
 if(ekranVar>.5){
  // ---- kırılma: yüzeyin arkasındaki gerçek görüntü, dalga kadar kayar; önde kalan cisim alınmaz
  vec2 uv=gl_FragCoord.xy*ekranPx;float zw=-(viewMatrix*vec4(vYer,1.)).z,zb=derinZ(uv),h=max(zb-zw,0.)/zw*d*V.y;
  vec2 of=(viewMatrix*vec4(-e.x,0.,-e.y,0.)).xy*(.26*min(h,1.8))*ekranP.xy*.5/max(zb,.1),u2=clamp(uv+of,ekranPx,1.-ekranPx);float z2=derinZ(u2);
  if(z2<zw+.015){u2=uv;z2=zb;}
  alt=textureLod(ekranD,u2,0.).r>=1.?govde:textureLod(ekran,u2,0.).rgb;
  // Çok örnekli yüzeyde siluet pikseli: derinlik öndeki cisminse su yine bütün örneklerini örter (yoksa kenarda dip kararır)
  if(zb<zw-.06){alf=1.;alt=dipte;}else{alf=smoothstep(0.,.045,h);alt=mix(alt,dipte,yatik);}
  // Ayağın, tomruğun, tekne karnının suya girdiği yer: dar, kopuk kopuk bir köpük
  if(kopukVar>0.&&d<46.){float n1=textureLod(kopT,p*.19+uZaman*.01,0.).a,w=.05+.09*n1+.025*sin(uZaman*1.5+p.x*2.+p.y*1.3);
   ko=max(ko,smoothstep(w,.0,temas(uv,zw))*(.2+.42*n1)*min(1.,kopukVar)*smoothstep(46.,25.,d)*min(1.,.1+kisa.x*3.2));}
 }else
 #endif
 {
  // Ekran görüntüsü yokken dip, saydamlıkla görünür (emilmesi yüzeylerin kendi gölgelendiricisinde)
  float o=su>50.?1.:1.-exp(-sonum.y*max(su,0.)*2.4)*smoothstep(14.,6.,su);alf=mix(F,1.,max(o,yatik));alt=mix(govde*o,dipte,yatik)*(1.-F);
 }
 // ---- köpüğün danteli
 float kop=0.;if(ko>.004){
  // Taze köpük sık ve kabarık; eskidikçe rüzgâr boyunca uzayan delikli bir dantele döner, sonra incelip söner
  vec2 b=mix(vec2(1.),vec2(.62,1.25),yas),kp=q*b,kx=qx*b,ky=qy*b;vec4 a=textureGrad(kopT,kp*.31,kx*.31,ky*.31);
  float r=a.r*.58+textureGrad(kopT,kp.yx*vec2(.113,-.113)+.3,kx.yx*.113,ky.yx*.113).r*.26+textureGrad(kopT,kp*.87+.6,kx*.87,ky*.87).r*.16,es2=1.-ko;
  kop=smoothstep(es2-.06,es2+mix(.3,.42,yas),r)*mix(1.,.38+.62*ko,yas);kop=mix(kop,ko*.62,smoothstep(40.,160.,d));kop*=mix(1.,.66+.34*a.g,smoothstep(14.,3.,d));
 }
 vec3 isk=(dol+gun*max(dot(normalize(vec3(-e.x*.6,1.,-e.y*.6)),uGunesYon),0.))*.31831;
 // Köpüğün altındaki kabarcıklı su süt yeşiline döner
 float kb=clamp(ko*.55+fE*.3,0.,.7)*step(.001,kopukVar);
 // ---- güneş yolu: eğim dağılımından (Cox-Munk), çözülemeyen dalga pürüze eklendiği için uzakta titremez
 vec3 H=normalize(uGunesYon+V);vec2 he=-H.xz/max(H.y,.05)-e;float S2=s2*.5+.00025,Ds=exp(-dot(he,he)/(2.*S2))/(6.2831853*S2);
 float fh=.02+.98*pow(1.-max(dot(H,V),0.),5.);vec3 par=min(gun*(Ds*fh/(4.*kar(H.y*H.y)*max(V.y+.35*sp,.03))),vec3(ekranVar>.5?60.:26.))*step(0.,uGunesYon.y)*(1.-kop);
 vec3 r;
 if(ekranVar>.5){alt=mix(alt,E*.31831*vec3(.16,.3,.29),kb*.5);r=mix(alt,yan,F)+par;r=mix(r,isk*.82,kop*.94);alf=max(alf,kop);}
 else{vec3 bb=E*.31831*vec3(.16,.3,.29);float a2=mix(alf,1.,kb*.5);r=alt+yan*F;r=mix(r,bb*(1.-F)+yan*F,kb*.5)+par;r=mix(r,isk*.82,kop*.94);alf=mix(a2,1.,kop*.94);
  // Parlak yansıma, saydamlık yüzünden ton eğrisinde kırpılmasın: ışığı kadar örtücüdür
  #ifdef TONE_MAPPING
  alf=max(alf,1.-exp(-1.6*toneMappingExposure*dot(r,vec3(.3,.55,.15))));
  #endif
  r/=max(alf,.001);alf*=smoothstep(-.01,.05,kal);}
 r=sisle(r,vYer);gl_FragColor=vec4(r,alf);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
