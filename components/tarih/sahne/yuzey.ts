// Yıpranmış yüzey: taş, mermer, tuğla, ahşap, sıva, maden ve bez eskir. Hiçbir modele yeni doku girmez; eskime dünya konumundan hesaplanır:
// yerden yükseklik (nem, yosun, sıçrayan çamur), duvarın tepesine uzaklık (yağmur akıntısı, ağarma), saçak altı (isli kabuk), yukarı bakan
// yüz (toz, liken), pişmiş ışığın az olduğu köşe (kir). Yakında taranmış kabartma eklenir: taş plastik gibi durmaz.
import * as T from 'three';
import type { EkGolge } from './isik';
import type { SahneVeri } from './tipler';
import type { Yukleyici } from './yukle';
import type { Seviye } from '@/components/tarih3d/kalite';

export type YuzeySinif = 'tas' | 'toprak' | 'mermer' | 'tugla' | 'ahsap' | 'siva' | 'maden' | 'bez' | 'cephe' | 'comlek' | 'genel' | 'haric';
type Dizi = readonly [number, number, number, number];
/**
 * Her sınıfın huyu (1 = dış cephede asırlık yapı).
 * a: kir, akıntı, nem, toz · b: liken ve yosun, ağarma, dökülen sıva, grileşme ya da pas · d: kabartma katmanı, gücü, karo boyu (m), su emme
 */
const HUY: Record<Exclude<YuzeySinif, 'haric'>, { no: number; a: Dizi; b: Dizi; d: Dizi }> = {
  tas: { no: 0, a: [0.85, 0.75, 1, 0.5], b: [0.75, 0.5, 0, 0], d: [0, 1, 0.62, 1] },
  toprak: { no: 10, a: [0.6, 0, 0.4, 0.3], b: [0, 0.2, 0, 0], d: [0, 1.7, 0.55, 1] },
  mermer: { no: 1, a: [0.5, 0.8, 0.6, 0.4], b: [0.35, 0.55, 0, 0], d: [0, 0.3, 0.8, 0.45] },
  tugla: { no: 2, a: [0.8, 0.45, 0.85, 0.45], b: [0.9, 0.35, 0, 0], d: [0, 0.85, 0.46, 1] },
  ahsap: { no: 3, a: [0.6, 0.5, 0.7, 0.35], b: [0.2, 0.2, 0, 0.8], d: [1, 0.35, 0.3, 0.9] },
  siva: { no: 4, a: [0.75, 0.9, 0.95, 0.3], b: [0.3, 0.4, 0.85, 0], d: [1, 0.9, 0.7, 1] },
  maden: { no: 5, a: [0.45, 0.7, 0.3, 0.3], b: [0, 0.1, 0, 0.75], d: [0, 0.22, 0.4, 0] },
  bez: { no: 6, a: [0.45, 0, 0.35, 0.35], b: [0, 0.25, 0, 0], d: [1, 0.2, 0.2, 0.9] },
  cephe: { no: 7, a: [0.7, 0.75, 0.8, 0.3], b: [0, 0.35, 0, 0], d: [0, 0, 1, 0.8] },
  comlek: { no: 9, a: [0.4, 0, 0.35, 0.35], b: [0, 0.15, 0, 0], d: [1, 0.3, 0.3, 0.8] },
  genel: { no: 8, a: [0.35, 0, 0.25, 0.2], b: [0, 0, 0, 0], d: [1, 0.25, 0.35, 0.5] },
};
/**
 * Malzemenin adı ne olduğunu söylüyorsa dokusuna bakılmaz: çorba, göz, davul derisi ve çömlek de “siva” ya da “stuko” dokusunu ortak pürüz
 * olarak kullanır. Renk ya da yer adı taşıyanlar (kirmizi, kir, zemin) burada eşleşmez; onlarda doku belirler.
 */
const AD: [RegExp, YuzeySinif][] = [
  [/altin|yaldiz|^cam\b|-cam\b|\bcam-|cini(?!\w)|^su\b|^kor\b|^mum\b|ates|isik|^yag\b|pamuk|seramik|lacivert|mucevher|\btac\b|^tackes|ipek|kadife|inci\b|sedef/, 'haric'],
  [/^et\b|corba|pilav|yahni|ekmek|havuc|sogan|yufka|yumurta|mantar|bugday|\bdane|peynir|balik|sebze|meyve|palamut\b|^un\b|tahil|sut\b|bal\b/, 'haric'],
  [/^goz\b|goz-|boynuz|tirnak|^kil\b|^tuy\b|yele\b|^ten\b|post\b|sakal/, 'haric'],
  [/kadran|derece|kagit|kalem|sayfa|murekkep|^cilt|kitap|yazi|revz|pano|resim|foto|fresk|aziz|mozaik|ikona|opal|sise|karanlik|^is$|^kurum$|mavi-sir/, 'haric'],
  [/yaprak|cali\b|^ot\b|^cim|^dal\b|cicek|^gul\b|erguvan|defne|sarmasik|^saz-/, 'haric'],
  [/hali\b|kilim|yorgan|ag-doku/, 'haric'],
  [/comlek|pismis|amfora|testi|^kup\b|^kup-|^a-(ganos|herakleia|korinth|sinope)|guvec|canak|kiremit-kap/, 'comlek'],
  [/^bez|-bez\b|^deri|-deri\b|^kece|^keten|^ip$|^ip-|halat|^cadir|^yun\b|yelken|^kumas|cuval|hasir|minder|sepet|^tente|^sancak/, 'bez'],
  [/^tunc|^bronz|^demir|^pirinc|^bakir|^kursun|^celik|^cinko|^teneke|^kalay|^gumus|^maden|zincir|^kazan/, 'maden'],
  [/^ahsap|^tahta|^kereste|^odun|^tomruk|^kutuk|^kalas|^borda|^guverte|^direk|^kiris|^komur/, 'ahsap'],
  [/^kum\b|^kul\b|^toprak|^cevher|^camur|^kerpic|^harc-yigin|^curuf/, 'toprak'],
  [/^kalkan/, 'genel'],
  [/^blok|^sivatas|^tas$|^tas-|^moloz|^gulle/, 'tas'],
];
const SIRA: [RegExp, YuzeySinif][] = [
  [/altin|yaldiz|\bcam|-cam|cam-|cini|\bsu\b|su-(yuv|33|53|kus|kub|muk)|isik|\bkor\b|\bmum\b|ates|pano|resim|foto|fresk|aziz|mozaik|ikona|pencereli|yaprak|cali|\bot\b|y-ot|cim|\bdal\b|\bet\b|corba|pilav|yahni|ekmek|havuc|sogan|yufka|yumurta|mantar|bugday|\bdane|mucevher|ipek|kadife|gul\b|\btac|tackes|kadran|derece|dunya|kagit|kitap|yazi|cilt|seyirci|taraftar|palet|tuy|opal|sise|revz|karanlik|murekkep|\bkil\b|post|kumas2|boya\b|bezek|bordur|cicek|desen|kafes|ajur|aijur|altigen|ucgen|tavan|kaset|hali|kilim|yorgan|ag-doku|izgara|p-uclu|p-ikili|p-cam|p-osmanli|p-bizans|pen-/, 'haric'],
  [/cephe|uzevak|\buz-/, 'cephe'],
  [/comlek|amfora|testi/, 'comlek'],
  [/gumus|bakir|pirinc|tunc|demir|celik|kursun|cinko|teneke|^dokum|s-dam|\bray\b|maden|kalay|boru|crm|jant|kazan|zincir/, 'maden'],
  [/kiremit|tugla|brick|almasik|karma/, 'tugla'],
  [/siva|stuko|badana|kirec|horasan|plaster|alci/, 'siva'],
  [/mermer|porfir|granit|bres|levha|hiyeroglif|dik-tas|friz|akantus|sutun|dosem|iasos|silme|kaplama|fildisi|helios|apollon/, 'mermer'],
  [/ahsap|kereste|tahta|odun|kutuk|tomruk|agac|kalas|borda|guverte|kabuk|ceviz|mese|teak|\bsal\b|fici|direk|kiris|v7-dik|kepenk|kapi|tekne|kurek|kazik|zift/, 'ahsap'],
  [/cadir|bez|kece|yelken|kumas|hasir|halat|\bip\b|deri|cuval|keten|tente|minder|catma|saz\b|sepet|perde|koltuk|kanvas|sancak/, 'bez'],
  [/tas|moloz|kesme|yonma|kufeki|kaya|sur|blok|orgu|orme|duvar|kaldirim|arnavut|rihtim|basalt|plaka|kaide|isodomik|krepis/, 'tas'],
  [/toprak|cakil|kerpic|camur|kum\b|zemin/, 'toprak'],
];
/** Malzemenin sınıfı: önce kesin adlar, sonra dokunun, en son malzemenin adındaki ipucu; hiçbiri söylemiyorsa genel (hafif kir). */
export function yuzeySinifi(m: T.MeshStandardMaterial): YuzeySinif {
  const ad = m.name.toLowerCase();
  if (m.transparent || m.alphaTest > 0 || m.emissive.r + m.emissive.g + m.emissive.b > 0.001 || (m.metalness > 0.8 && !/demir|kursun|tunc|bakir/.test(ad))) return 'haric';
  const doku = ((m.userData.dokular as string[] | undefined)?.[0] ?? '').replace(/-[0-9a-f]{10}(-[ran]\d+)?$/, '');
  for (const [d, s] of AD) if (d.test(ad)) return s;
  for (const q of [doku, ad]) for (const [d, s] of SIRA) if (q && d.test(q)) return s;
  return 'genel';
}

/** Yapıların o günkü yaşı: yeni biten yapı az, bin yıllık sur tam yıpranmıştır. Yazmayan dış sahne 0,65, iç mekân 0,3. */
const YAS: Record<string, number> = {
  'pers-koprusu': 0.6, 'yenikapi-koyu': 0.6, 'severus-kusatmasi': 0.75, 'forum-330': 0.28, 'dikilitas-390': 0.5, 'kara-surlari-447': 0.3, hipodrom: 0.6, nika: 0.7, 'ayasofya-537': 0.35, 'theodosius-limani': 0.8,
  'veba-542': 0.65, 'rum-atesi': 0.7, 'hacli-1204': 0.9, 'atlar-1204': 0.9, 'halic-zinciri': 0.9, 'karadan-gemiler': 0.85, 'son-saldiri': 1, 'rumeli-hisari': 0.35, 'deprem-1509': 0.85, 'suleymaniye-santiye': 0.3,
  'senlik-1582': 0.65, 'deprem-1766': 0.85, 'vaka-i-hayriye': 0.7, 'galata-koprusu': 0.7, 'orient-express': 0.35, 'ayasofya-ic': 0.15, magnaura: 0.15, 'aforoz-1054': 0.3, runler: 0.35, kubbealti: 0.15,
  'kariye-1320': 0.2, 'suleymaniye-ic': 0.12, bedesten: 0.4, yerebatan: 0.5, 'topkapi-mutfak': 0.5, 'lagim-savasi': 0.5, 'tunel-1875': 0.2, 'selimiye-hastanesi': 0.35, 'kahvehane-1555': 0.35, 'pantokrator-hastanesi': 0.3, rasathane: 0.25,
};
export const yipranma = (v: SahneVeri) => v.yipranma?.guc ?? YAS[v.id] ?? (v.gok.ic ? 0.3 : 0.65);

/** Kalite: 0 yalnız ton, kir ve nem (telefon) · 1 akıntı, liken, dökülme, yakın kabartma · 2 ayrıca ince kabartma ve ışık haritasından köşe kiri */
export const YUZEY_DUZEY: Record<Seviye, number> = { hafif: 0, dengeli: 1, yuksek: 2 };

const BAS = /* glsl */ `
uniform highp sampler3D uGur;uniform highp sampler2DArray uDetay;uniform sampler2D uYer,uTepe;uniform vec4 uYerAlan,uTepeAlan,yA,yB,yD;uniform vec3 uTozRenk;uniform vec2 uYerTaban;uniform float uDisari;uniform vec2 yC;
#ifdef ATES
uniform vec4 uAtes[ATES];
#endif
varying vec3 vYuz;float yzPuruz=0.,yzPas=0.;vec3 yzN=vec3(0.);
float yerden(vec3 p){vec2 q=(p.xz-uYerAlan.xy)*uYerAlan.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 9.;return p.y-uYerTaban.x-textureLod(uYer,q,0.).r;}
float tepeden(vec3 p,vec2 o){vec2 q=(p.xz+o-uTepeAlan.xy)*uTepeAlan.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return -99.;return textureLod(uTepe,q,0.).r+uYerTaban.y-p.y;}
#if YUZEY>0
vec4 yzRast(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract(vec4(p.x+p.y,p.x+p.z,p.y+p.z,p.x+p.y+p.z)*vec4(p.z,p.y,p.x,p.y)*17.);}
/* Akıntı: her sütunun suyu kendi yerinden sızar (derz, pencere altı, korkuluk arası), değişik uzunlukta iner, aşağıda yayılıp söner.
   x: koyu kir, y: kireç sızıntısı (ak). e: sütunun eni, B: düşey bölme */
vec2 akinti(vec2 p,float e,float B,float px,float coksu){
  vec2 o=vec2(0.);float i0=floor(p.x/e);
  for(int k=0;k<2;k++){float i=i0+float(k)*sign(fract(p.x/e)-.5);vec4 h=yzRast(vec3(i,e*91.,3.));float yb=p.y/B+h.x*7.,j=floor(yb);vec4 r=yzRast(vec3(i,j,e*37.));
   float var=step(r.x,.34+.5*coksu),boy=.3+(B*.92-.3)*r.y*r.y+coksu*B*.25,in2=(1.-fract(yb))*B-r.z*.12*B,x=p.x-(i+.3+.4*h.y)*e-.05*e*sin(p.y*(2.+3.*h.z)+h.w*6.);
   float ge=e*(.07+.16*r.w)*(1.+1.4*clamp(in2/boy,0.,1.)),g=exp(-x*x/(ge*ge+px*px*.3))*ge/sqrt(ge*ge+px*px*.3),d=smoothstep(0.,.05,in2)*exp(-2.2*in2/boy)*(1.-smoothstep(boy*.8,boy*1.3,in2));
   o+=var*g*d*(r.z<.24?vec2(.15,.9):vec2(1.,0.));}
  return o;}
vec3 kabart(vec3 P,vec3 a,vec3 b,vec3 N,float kat,out float h){
  vec3 w=abs(N);w*=w;w*=w;w/=w.x+w.y+w.z;vec3 d=vec3(0.);h=0.;vec4 s;
  if(w.x>.08){s=textureGrad(uDetay,vec3(P.zy,kat),a.zy,b.zy);d+=vec3(0.,s.y-.5,s.x-.5)*w.x;h+=(s.z-.55)*w.x;}
  if(w.y>.08){s=textureGrad(uDetay,vec3(P.xz,kat),a.xz,b.xz);d+=vec3(s.x-.5,0.,s.y-.5)*w.y;h+=(s.z-.55)*w.y;}
  if(w.z>.08){s=textureGrad(uDetay,vec3(P.xy,kat),a.xy,b.xy);d+=vec3(s.x-.5,s.y-.5,0.)*w.z;h+=(s.z-.55)*w.z;}
  return d;}
#endif
void eskit(inout vec3 c){
  float G=pow(yC.y,.72);vec3 P=vYuz,N=normalize(vDunyaN)*(gl_FrontFacing?1.:-1.);const vec3 PK=vec3(.3,.59,.11);
  float uz=distance(cameraPosition,vDunya),dik=1.-smoothstep(.35,.8,abs(N.y)),ust=smoothstep(.45,.9,N.y),ic=mix(.3,1.,uDisari);
  vec4 g0=texture(uGur,P*.031),g1=texture(uGur,P*.19+.31);
  float ince=0.;
  #ifdef YEREL
   float yk=9.,us=2.5,sac=0.,ack=1.,su=0.;
  #else
   float yk=yerden(vDunya);
   #if YUZEY>0
    // Duvarın içine ve önüne bakılır: biri tepesini, öteki üstündeki saçağı söyler. Yanındaki tepeler yüksekse su buradan iner (mazgal arası)
    float us=tepeden(vDunya,-N.xz*.24),on=tepeden(vDunya,N.xz*.34),su=0.;ince=step(us,-100.);
    if(dik>.5&&us>-90.&&us<9.){vec2 t=vec2(N.z,-N.x)*.9;su=smoothstep(.2,.6,max(tepeden(vDunya,-N.xz*.24+t),tepeden(vDunya,-N.xz*.24-t))-us)*exp(-max(us,0.)*.3);}
    us=us<-90.?2.5:max(us,0.);float sac=on<-90.?0.:smoothstep(.3,1.,on),ack=1.-sac;
   #else
    float us=2.5,sac=0.,ack=1.;
   #endif
  #endif
  // Yerdeki küçük parça (düşen taş, basamak) yapının yaşını taşımaz, baştan başa çamura da batmaz: yaşı ve leke kuşağı boyuyla azalır
  // (yüzeyin hemen içinde tepe yoksa cisim incedir)
  float cb=yk+mix(us,.2,ince),kb=mix(1.,clamp(cb/1.6,.22,1.),max(smoothstep(.08,.2,cb),1.-ust));G*=mix(.3,1.,kb);
  float l=dot(c,PK),sinif=yC.x,derz=0.;
  // Kir önce derze ve gözeneğe girer: dokunun çevresinden koyu noktaları derzdir. Taştan taşa ton farkı aynı dokunun kaba düzeyinden okunur
  #if YUZEY>0&&defined(USE_MAP)
   {float k4=dot(textureLod(map,vMapUv,4.5).rgb,PK),k7=max(.01,dot(textureLod(map,vMapUv,7.5).rgb,PK));derz=clamp(.9-l/max(.01,k4*dot(diffuse,PK)),0.,.6);
   if(sinif==0.||sinif==2.)c*=mix(1.,clamp(k4/k7,.62,1.45),(.25+.45*G)*mix(.5,1.,uDisari));}
  #endif
  // Geniş ton değişimi: aynı taş her yerde aynı renkte değildir
  float m=((g0.r-.5)*.9+(g1.g-.5)*.55)*ic;
  c*=1.+m*(.2+.55*G*yA.x);
  c*=mix(vec3(1.),vec3(1.06,1.,.9),clamp((g0.b-.35)*1.2,-.5,1.)*(.35+.65*G)*.8*ic);
  #if YUZEY>0
  float ppx=max(length(dFdx(P)),length(dFdy(P)));
  vec3 Pa=dFdx(P)/yD.z,Pb=dFdy(P)/yD.z;float h=0.,yak=(1.-smoothstep(4.,14.,uz))*yD.y*(sinif==4.?mix(.2,1.,G):mix(.5,1.,G))*smoothstep(.12,.62,g1.g*.6+g0.b*.5)*mix(.55,1.,uDisari);
  if(yak>.01){
    yzN=kabart(P/yD.z,Pa,Pb,N,yD.x,h)*yak*1.5;
    #if YUZEY>1
     float cok=1.-smoothstep(1.2,4.5,uz);if(cok>.01){float h2;yzN+=kabart(P/yD.z*3.7+.43,Pa*3.7,Pb*3.7,N,yD.x,h2)*yak*cok*.9;h+=h2*cok*.6;}
    #endif
    c*=1.+clamp(h*1.5*yak,-.5,.28)*mix(.5,1.,uDisari);
  }
  // Onarım yaması: bir iki metrelik yer sonradan örülmüş ya da sıvanmıştır, ötesinden açık ve temizdir; kenarı belli olur
  if(dik>.1&&(sinif==0.||sinif==2.||sinif==4.)){
    float v=texture(uGur,P*vec3(.083,.13,.083)+g1.rgb*.022+.17).r+(g1.a-.5)*.05,e=.69-.07*G,y=smoothstep(e,e+.018,v),kn=smoothstep(e-.03,e,v)*(1.-y);
    c=mix(c,mix(vec3(dot(c,PK)),c,.72)*vec3(1.22,1.17,1.08),y*.6*G*ic);c*=1.-.3*kn*G*ic;derz*=1.-.5*y;
  }
  if(sinif==3.){
    // Ahşap: güneş ve yağmur gören yüz gümüş griye döner, çatlaklar koyulaşır
    #ifdef USE_MAP
     vec2 ua=dFdx(vMapUv)*4.7,ub=dFdy(vMapUv)*4.7;if(uz<9.){float k=dot(textureGrad(map,vMapUv*4.7,ua,ub).rgb,vec3(.33))/max(.02,dot(textureLod(map,vMapUv,7.).rgb,vec3(.33)));c*=mix(1.,clamp(k,.45,1.35),.55*(1.-smoothstep(3.,9.,uz)));}
    #endif
    float gri=clamp(yB.w*G*uDisari*(.25+1.1*g1.r)*(.45+.55*ack)*(.7+.3*N.y),0.,.85);
    c=mix(c,vec3(l)*vec3(1.1,1.08,1.04)+.018,gri);
  }
  if(sinif==1.){
    // Mermer: ince damar, parlaklığı yer yer değişen cila
    float d1=texture(uGur,P*.11+g1.rgb*.16).r,d2=texture(uGur,P*.37+g1.brg*.22).g;
    float da=exp(-abs(d1-.5)*60.)+.5*exp(-abs(d2-.5)*46.);c*=1.-da*.17*(.5+g0.g);yzPuruz+=(g1.r-.5)*.3+.12*G;
  }
  // Derzdeki ve çatlaktaki kir
  c*=1.-min(.55,derz*1.1)*yA.x*(.3+.7*G)*mix(.5,1.,uDisari)*(1.-.6*ust);
  // Saçak altında yağmurun yıkamadığı isli kabuk; açıkta ağarma, tepe kenarında en çok
  float kabuk=uDisari*yA.x*G*sac*dik*exp(-us*.25)*smoothstep(.3,.75,g1.r*.6+g0.g*.5);
  c*=1.-.56*kabuk;
  float ag=uDisari*yB.y*G*ack*(exp(-us*2.6)*.75+.3*smoothstep(.45,.8,g0.g))*(.6+.6*g1.b);
  c=mix(c,mix(vec3(dot(c,PK)),c,.72)*1.24+.012,clamp(ag,0.,.75));
  // Yağmur akıntısı: geniş (derz, mazgal) ve ince (gözenek) izler; tepeye yakın ve suyun toplandığı yerde çok
  if(dik>.05&&uDisari>.5&&yA.y>0.){
    float yx=abs(N.x)>abs(N.z)?P.z:P.x,co=clamp(su+.55*exp(-us*.9),0.,1.);vec2 a=vec2(0.);
    if(ppx<.5)a=akinti(vec2(yx,P.y),.62,3.6,ppx,co)*1.15;if(ppx<.06)a+=akinti(vec2(yx+.31,P.y),.17,1.3,ppx,co*.6)*.6*(1.-smoothstep(.02,.06,ppx));
    a*=dik*(1.-.75*sac)*yA.y*G*(.55+.7*g1.g);a.x+=su*dik*yA.y*G*.35*smoothstep(.25,.6,g1.r);a=min(a,vec2(.95));
    if(sinif==5.){vec3 pr=yB.z>.5?vec3(.2,.42,.33):yB.z>.2?vec3(.62,.64,.64):vec3(.26,.1,.035);float p=clamp(yB.w*(.25+.75*G)*(a.x*.9+.9*smoothstep(.5,.74,g1.g*.55+g0.a*.28+g1.a*.22)),0.,.9);c=mix(c,pr*(.55+.9*g1.r),p*.8);yzPas=p;yzPuruz+=p*.45+(g1.a-.5)*.2;}
    else{c*=mix(vec3(1.),vec3(.4,.38,.35),a.x);c=mix(c,vec3(.5,.48,.43)*(.5+l),a.y*.55);}
  }
  if(sinif==5.&&uDisari<.5&&yB.z>.5){
    // Ocakta kullanılan bakır: altı ve yanı isli, ağzı ve omzu ovulmuş; kapalı yerde yeşil pas tutmaz
    float is=smoothstep(.45,-.35,N.y+(g1.r-.5)*1.1+(g1.a-.5)*.5)*(.45+.55*G);c*=mix(vec3(1.),vec3(.16,.135,.12),is*.85);yzPas=is*.75;yzPuruz+=is*.4-.1*(1.-is)+(g1.a-.5)*.14;
  }
  // Dökülen sıva: altından tuğla ve harç görünür, kenarı gölge verir
  if(yB.z>0.&&sinif==4.){
    float e=yB.z*G*(.16+.3*exp(-max(yk,0.)*.9)+.22*exp(-us*1.3))*mix(.45,1.,uDisari),k=g1.r*.62+g0.a*.14+texture(uGur,P*.83+.11).r*.3,d=k-(1.06-e*1.05);
    if(d>-.06){
      float mk=smoothstep(0.,.012,d);vec3 tg=normalize(vec3(N.z,1e-4,-N.x));float sr=floor(P.y/.072),x=dot(P,tg)/.27+mod(sr,2.)*.5;vec2 t=vec2(fract(x)*.27,fract(P.y/.072)*.072);
      float hc=smoothstep(.0,.007,min(min(t.x,.27-t.x),min(t.y,.072-t.y))-.006);vec3 rn=texture(uGur,vec3(floor(x)*.137,sr*.211,.37)).rgb;
      vec3 tu=mix(vec3(.42,.36,.28)*(.75+.5*g1.g),mix(vec3(.34,.15,.085),vec3(.42,.24,.15),rn.g)*(.65+.7*rn.r),hc);
      c=mix(c*(1.-.35*smoothstep(-.05,0.,d)*(1.-mk)),tu*(.62+.5*h+.3*smoothstep(0.,.07,d)),mk);yzPuruz+=mk*.1;
    }
  }
  // Liken ve kuru yosun: yukarı bakan, yağmur gören taşta benek benek
  float li=uDisari*yB.x*G*ack*smoothstep(.1,.7,N.y);if(li>.01){li*=smoothstep(.46,.62,g1.b*.42+texture(uGur,P*1.1).b*.36+g0.g*.3);
  c=mix(c,mix(vec3(.36,.37,.29),vec3(.44,.34,.12),smoothstep(.55,.7,g1.a))*(.6+.8*g1.g),li*.72);}
  if(uDisari<.5&&dik>.1&&sinif!=5.&&sinif!=6.){
    // İçeride kir yüksekliğe bağlıdır: elin, omuzun değdiği kuşak yağlanır ve cilalanır
    float el=exp(-pow((yk-1.05)/.42,2.))*dik*smoothstep(.25,.7,g0.r*.5+g1.r*.5)*(.25+.75*G);c*=mix(vec3(1.),vec3(.74,.68,.6),el*.8*yA.x);yzPuruz-=el*.22;
  }
  #endif
  #ifdef ATES
   // Ocağın, mangalın üstü islenir: duman yükseldikçe yayılır
   {float is=0.;for(int i=0;i<ATES;i++){vec3 d=vDunya-uAtes[i].xyz;float y=max(d.y,0.),r=uAtes[i].w+.3*y;is=max(is,exp(-dot(d.xz,d.xz)/(r*r))*smoothstep(-.15,.35,d.y)*exp(-y*.24));}
   is*=.72+.5*(g1.r-.5);c*=mix(vec3(1.),vec3(.2,.175,.155),clamp(is,0.,.9));yzPuruz+=is*.1;}
  #endif
  // Nem: yerden yükselen koyu, düzensiz kuşak; üst ucunda tuz çizgisi, gün görmeyen yüzünde yosun
  float hn=(.18+1.5*g1.r*g1.r+.35*g0.g)*(.5+.6*G)*kb*mix(.45,1.,uDisari),nm=(1.-smoothstep(hn*.3,hn,yk))*smoothstep(-.6,-.1,yk),ng=yA.z*(.3+.7*G)*ic;
  c=mix(c,c*mix(vec3(.6,.57,.52),vec3(.5,.54,.4),clamp(.75-dot(N,uGunesYon)*.8+(g1.g-.5),0.,1.)*uDisari),nm*ng);
  #if YUZEY>0
   float tz=(yk-hn*1.04)/.07;c=mix(c,vec3(.55,.54,.5),.34*uDisari*ng*(sinif==3.||sinif==6.||sinif==5.?0.:1.)*exp(-tz*tz)*smoothstep(.5,.7,g1.a*.5+g0.r*.55));
   float ys=uDisari*ng*G*min(1.,yB.x*1.5)*clamp(1.-yk/(.25+hn*.8),0.,1.)*clamp(.85-dot(N,uGunesYon),0.,1.);
   if(ys>.01)c=mix(c,vec3(.082,.096,.038)*(.6+1.1*g1.a),clamp(ys*(.5+1.2*derz)*smoothstep(.5,.72,g1.b*.5+g0.g*.4+texture(uGur,P*.71).a*.22),0.,.6));
  #endif
  // Sıçrayan çamur ve toz: dokunun kendi açık koyusu altından okunur
  float lt=clamp(.35+l*2.6,.5,1.25);
  c=mix(c,uTozRenk*(.75+.5*g1.g)*mix(1.,lt,.6),clamp(kb*exp(-max(yk,0.)*7./kb)*(.35+.65*g1.a)*(.25+.6*G)*yA.x*min(1.,yA.z*1.2)*step(-.6,yk)*ic,0.,.6));
  // Yukarı bakan her yüzde toz; basılan döşemede az (ayak siler)
  c=mix(c,uTozRenk*(.85+.4*g1.r)*lt,clamp(ust*yA.w*(.25+.6*G)*(.35+.9*g1.g)*mix(.25,1.,uDisari)*mix(.35,1.,smoothstep(.06,.4,abs(yk)))*mix(.5,1.,kb),0.,.7));
  #if YUZEY>1&&defined(USE_LIGHTMAP)
   // Işığın zor girdiği köşe kir tutar: pişmiş ışık, açıktaki ortam ışığına oranlanır
   if(uDisari>.5){float o=dot(texture2D(lightMap,vLightMapUv).rgb*lightMapIntensity,vec3(.33))/max(1e-3,dot(ortamIsik(vDunya,N),vec3(.33)));c*=1.-.5*yA.x*(.25+.75*G)*kb*(1.-smoothstep(.12,.66,o))*(.5+g1.r*.8);}
  #endif
  // Islaklık: emici yüzey koyulaşır, üstünde ince su parlar
  float is=uIslak*ack*(.55+.45*ust);
  if(is>0.){c*=mix(1.,.52,is*yD.w);yzPuruz-=is*(.3+.45*ust);yzN*=1.-.6*is*ust;}
}
`;

/** Kapalı yerde yanan ateşler (x, y, z, yarıçap): duvarda ve tonozda is bırakır. Yan yana odunlar tek ocaktır. */
const atesler = (v: SahneVeri) => {
  const L: T.Vector4[] = [];
  if (v.gok.ic)
    for (const o of v.hava)
      if (o.tur === 'ates')
        for (const p of o.yerler ?? (o.yer ? [o.yer] : [])) {
          const q = L.find((e) => Math.hypot(e.x - p[0], e.z - p[2]) < 1.3);
          if (q) q.w = Math.min(0.9, q.w + 0.08);
          else if (L.length < 12) L.push(new T.Vector4(p[0], p[1], p[2], 0.25 + 0.5 * (o.boy ?? 0.4)));
        }
  return L;
};
/** Kürekle atılmış toprağın yüzü düz değildir: köşeler dünya gürültüsüyle oynar (komşu parçalar aynı yerde aynı kadar oynadığından ayrılmaz). */
const SET = (v: string) =>
  ('uniform highp sampler3D uGur;\n' + v)
    .replace(
      'void main() {',
      `vec3 setOyna(vec3 w){vec4 a=textureLod(uGur,w*.29,0.),b=textureLod(uGur,w*.87+.2,0.);return (a.rga-.5)*vec3(.3,.26,.3)+(b.grg-.5)*vec3(.16,.14,.16);}
void main() {
  #ifndef USE_INSTANCING
  mat3 setM=mat3(modelMatrix);vec3 setB=1./vec3(dot(setM[0],setM[0]),dot(setM[1],setM[1]),dot(setM[2],setM[2])),setO;
  #endif`,
    )
    .replace(
      '#include <beginnormal_vertex>',
      `#include <beginnormal_vertex>
  #ifndef USE_INSTANCING
  {vec3 w=(modelMatrix*vec4(position,1.)).xyz,n=normalize(setM*(objectNormal*setB)),t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),q=cross(n,t);setO=setOyna(w);
   vec3 m=normalize(cross(t*.3+setOyna(w+t*.3)-setO,q*.3+setOyna(w+q*.3)-setO));objectNormal=normalize(m*setM);}
  #endif`,
    )
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
  #ifndef USE_INSTANCING
  transformed+=(setO*setM)*setB;
  #endif`,
    );
/**
 * Duran toprak setin ağı: uç uca konmuş parçaların dikişi kapanır (30 santimden yakın köşeler ortalanır), sonra kenarlar `boy` metreye inene dek
 * bölünür; SET'in kabartması bu köşelerde okunur. Bölme yalnız kenar uzunluğuna bakar: komşu üçgenler arasında çatlak kalmaz.
 */
export function setAgi(g: T.BufferGeometry, matris: T.Matrix4): T.BufferGeometry {
  const adlar = Object.keys(g.attributes);
  const P = g.getAttribute('position');
  const Mt = matris;
  const d: number[][] = [];
  const W: T.Vector3[] = [];
  for (let i = 0; i < P.count; i++) {
    d.push(adlar.flatMap((a) => Array.from({ length: g.getAttribute(a).itemSize }, (_, c) => g.getAttribute(a).getComponent(i, c))));
    W.push(new T.Vector3().fromBufferAttribute(P, i).applyMatrix4(Mt));
  }
  const R = 0.3;
  const kova = new Map<string, number[]>();
  const ad = (v: T.Vector3, a = 0, b = 0, c = 0) => `${Math.floor(v.x / R) + a},${Math.floor(v.y / R) + b},${Math.floor(v.z / R) + c}`;
  W.forEach((v, i) => kova.set(ad(v), [...(kova.get(ad(v)) ?? []), i]));
  const ters = Mt.clone().invert();
  const yeni = W.map((v) => {
    const t = new T.Vector3();
    let n = 0;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const j of kova.get(ad(v, a, b, c)) ?? []) if (W[j]!.distanceTo(v) < R) (t.add(W[j]!), n++);
    return t.divideScalar(n);
  });
  // Konum adlar listesinde nerede başlıyorsa oraya yazılır
  const yer = adlar.slice(0, adlar.indexOf('position')).reduce((n, a) => n + g.getAttribute(a).itemSize, 0);
  yeni.forEach((v, i) => d[i]!.splice(yer, 3, ...v.clone().applyMatrix4(ters).toArray()));
  const I = g.index ? Array.from(g.index.array) : Array.from({ length: P.count }, (_, i) => i);
  let alan = 0;
  for (let t = 0; t < I.length; t += 3) alan += new T.Triangle(yeni[I[t]!]!, yeni[I[t + 1]!]!, yeni[I[t + 2]!]!).getArea();
  const boy = Math.min(1.5, Math.max(0.3, Math.sqrt(alan / 2500)));
  let U: number[] = I;
  const orta = new Map<number, number>();
  const ortasi = (a: number, b: number) => {
    const k = Math.min(a, b) * 1e6 + Math.max(a, b);
    let m = orta.get(k);
    if (m === undefined) {
      m = d.length;
      d.push(d[a]!.map((q, i) => (q + d[b]![i]!) / 2));
      yeni.push(yeni[a]!.clone().add(yeni[b]!).multiplyScalar(0.5));
      orta.set(k, m);
    }
    return m;
  };
  for (let tur = 0; tur < 6; tur++) {
    const Y: number[] = [];
    let bolundu = false;
    for (let t = 0; t < U.length; t += 3) {
      const k = [U[t]!, U[t + 1]!, U[t + 2]!];
      const uz = k.map((a, i) => yeni[a]!.distanceTo(yeni[k[(i + 1) % 3]!]!) > boy);
      const say = uz.filter(Boolean).length;
      if (!say) {
        Y.push(...k);
        continue;
      }
      bolundu = true;
      const m = k.map((a, i) => (uz[i] ? ortasi(a, k[(i + 1) % 3]!) : -1));
      if (say === 3) Y.push(k[0]!, m[0]!, m[2]!, m[0]!, k[1]!, m[1]!, m[2]!, m[1]!, k[2]!, m[0]!, m[1]!, m[2]!);
      else {
        const s = say === 1 ? uz.indexOf(true) : (uz.indexOf(false) + 1) % 3;
        const [a, b, c] = [k[s]!, k[(s + 1) % 3]!, k[(s + 2) % 3]!];
        if (say === 1) Y.push(a, m[s]!, c, m[s]!, b, c);
        else Y.push(a, m[s]!, c, m[s]!, b, m[(s + 1) % 3]!, m[s]!, m[(s + 1) % 3]!, c);
      }
    }
    U = Y;
    if (!bolundu) break;
  }
  const o = new T.BufferGeometry();
  let bas = 0;
  for (const a of adlar) {
    const n = g.getAttribute(a).itemSize;
    const b = bas;
    o.setAttribute(a, new T.Float32BufferAttribute(d.flatMap((q) => q.slice(b, b + n)), n));
    bas += n;
  }
  o.setIndex(U);
  return o;
}

const bol = (s: string, a: string, b: string) => {
  if (!s.includes(a)) throw new Error(`yüzey: gölgelendiricide yok: ${a}`);
  return s.replace(a, b);
};
export interface YuzeySecim {
  /** Hareketli eşya: desen dünyaya değil, eşyaya yapışır */
  yerel?: boolean;
  /** Taşınan eşya (fıçı, sandık, taş parçası): yerinde durmadığından az nem çeker, yosun tutmaz, ahşabı az grileşir */
  esya?: boolean;
  /** Sahnenin yaşı yerine bu güç (doğal kaya her çağda yaşlıdır) */
  guc?: number;
  seviye: Seviye;
  v: SahneVeri;
}
/** Malzemeye yıpranma ekler; sınıfı dışarıda kalan (altın, cam, çini, ten, resim) değişmeden döner. Sonuç `bagla`ya ek olarak verilir. */
export function yuzeyEk(m: T.MeshStandardMaterial, o: YuzeySecim): Pick<EkGolge, 'yuzey' | 'tepe' | 'ad'> {
  const { v } = o;
  const ayar = v.yipranma?.ad?.[m.name];
  const sinif = (typeof ayar === 'object' ? ayar.sinif : undefined) ?? yuzeySinifi(m);
  if (sinif === 'haric') return {};
  const h = HUY[sinif];
  const ad = `${m.name} ${(m.userData.dokular as string[] | undefined)?.[0] ?? ''}`;
  // Yeni kırılmış taşın yüzü temizdir; yere serilen parça da eşya gibi az nem çeker
  const kirik = /kirik/.test(ad);
  const guc = (o.guc ?? yipranma(v)) * (typeof ayar === 'number' ? ayar : (ayar?.guc ?? (/^yeni/.test(m.name) ? 0.35 : kirik ? 0.45 : 1)));
  if (guc <= 0) return {};
  const d = YUZEY_DUZEY[o.seviye];
  const ates = o.yerel || !d ? [] : atesler(v);
  const esya = o.esya || kirik;
  // Madende dökülme yuvası pasın rengini seçer: tunç ve bakır yeşil, kurşun ve çinko soluk beyaz, demir kızıl
  // Taşınan eşyanın altında tuğla örgü yoktur: dökülmez
  const b: Dizi = sinif !== 'maden' && (esya || o.yerel) ? [0, h.b[1], 0, h.b[3] * 0.5] : sinif === 'maden' ? [h.b[0], h.b[1], /tunc|bakir/.test(ad) ? 1 : /kursun|cinko|gumus|s-dam/.test(ad) ? 0.4 : 0, h.b[3]] : h.b;
  return {
    ...(sinif === 'toprak' && !esya && !o.yerel ? { ad: 'set', tepe: SET } : {}),
    yuzey: {
      anahtar: `|y${d}${o.yerel ? 'y' : ''}${ates.length ? `a${ates.length}` : ''}`,
      birim: { yA: { value: new T.Vector4(h.a[0], h.a[1], h.a[2] * (esya ? 0.3 : 1), h.a[3]) }, yB: { value: new T.Vector4(...b) }, yC: { value: new T.Vector2(h.no, guc) }, yD: { value: new T.Vector4(...h.d) }, ...(ates.length ? { uAtes: { value: ates } } : {}) },
      yer: o.yerel ? 'position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz))' : 'vDunya',
      parca: (f) => {
        f = bol(f, 'void main() {', `#define YUZEY ${d}\n${o.yerel ? '#define YEREL\n' : ''}${ates.length ? `#define ATES ${ates.length}\n` : ''}${BAS}\nvoid main() {`);
        f = bol(f, '#include <color_fragment>', '#include <color_fragment>\n eskit(diffuseColor.rgb);');
        f = bol(f, '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+yzPuruz,.06,1.);');
        f = bol(f, '#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor*=1.-yzPas;');
        return bol(f, '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(normal+(viewMatrix*vec4(yzN,0.)).xyz);');
      },
    },
  };
}

let gurultu3: T.Data3DTexture | null = null;
/** Döşenebilir üç boyutlu gürültü, 64³: R ve G bulut, B hücre (benek), A ince tane. İlk sahnede bir kez, dilim dilim üretilir. */
export function* gurultu3Uret(): Generator<void, void> {
  if (gurultu3) return;
  const N = 64;
  const v = new Uint8Array(N * N * N * 4);
  const t = new Float32Array(N * N * N);
  let a = 20453;
  const r = () => ((a = (a * 16807) % 2147483647), a / 2147483647);
  for (const [c, oktav] of [[0, [4, 8, 16]], [1, [4, 8, 16]], [3, [16, 32]]] as const) {
    t.fill(0);
    let g = 1;
    let top = 0;
    for (const K of oktav) {
      const L = Float32Array.from({ length: K * K * K }, r);
      const ix = Array.from({ length: N }, (_, i) => {
        const x = (i / N) * K;
        const k = Math.floor(x);
        const f = x - k;
        return [k, (k + 1) % K, f * f * (3 - 2 * f)] as const;
      });
      let o = 0;
      for (let z = 0; z < N; z++) {
        const [z0, z1, fz] = ix[z]!;
        for (let y = 0; y < N; y++) {
          const [y0, y1, fy] = ix[y]!;
          const A = (z0 * K + y0) * K;
          const B = (z0 * K + y1) * K;
          const C = (z1 * K + y0) * K;
          const D = (z1 * K + y1) * K;
          for (let x = 0; x < N; x++) {
            const [x0, x1, fx] = ix[x]!;
            const p = (L[A + x0]! + (L[A + x1]! - L[A + x0]!) * fx) * (1 - fy) + (L[B + x0]! + (L[B + x1]! - L[B + x0]!) * fx) * fy;
            const q = (L[C + x0]! + (L[C + x1]! - L[C + x0]!) * fx) * (1 - fy) + (L[D + x0]! + (L[D + x1]! - L[D + x0]!) * fx) * fy;
            t[o++]! += g * (p + (q - p) * fz);
          }
        }
        if (z % 16 === 15) yield;
      }
      top += g;
      g *= 0.55;
    }
    // Değerler ortada yığılır; eşikler rahat çalışsın diye açılır
    for (let i = 0; i < t.length; i++) v[i * 4 + c] = 255 * Math.min(1, Math.max(0, 0.5 + (t[i]! / top - 0.5) * 1.75));
    yield;
  }
  const H = 8;
  const B = Float32Array.from({ length: H * H * H * 3 }, r);
  for (let z = 0; z < N; z++) {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const [px, py, pz] = [(x / N) * H, (y / N) * H, (z / N) * H];
        const [cx, cy, cz] = [Math.floor(px), Math.floor(py), Math.floor(pz)];
        let en = 9;
        for (let k = -1; k < 2; k++)
          for (let j = -1; j < 2; j++)
            for (let i = -1; i < 2; i++) {
              const q = ((((cz + k) & 7) * H + ((cy + j) & 7)) * H + ((cx + i) & 7)) * 3;
              const dx = cx + i + B[q]! - px;
              const dy = cy + j + B[q + 1]! - py;
              const dz = cz + k + B[q + 2]! - pz;
              const d = dx * dx + dy * dy + dz * dz;
              if (d < en) en = d;
            }
        v[((z * N + y) * N + x) * 4 + 2] = 255 * Math.max(0, 1 - Math.sqrt(en));
      }
    if (z % 8 === 7) yield;
  }
  const d = new T.Data3DTexture(v, N, N, N);
  d.wrapS = d.wrapT = d.wrapR = T.RepeatWrapping;
  d.minFilter = T.LinearMipmapLinearFilter;
  d.magFilter = T.LinearFilter;
  d.generateMipmaps = true;
  d.needsUpdate = true;
  gurultu3 = d;
}
export const gurultu3Doku = () => gurultu3;

const detaylar = new WeakMap<Yukleyici, Promise<T.DataArrayTexture>>();
/** Yakın kabartma: gri yükseklikten eğim (R, G), yükseklik (B). Motor başına bir kez. */
export function detayDoku(y: Yukleyici): Promise<T.DataArrayTexture> {
  let s = detaylar.get(y);
  if (!s) {
    s = y.gri('doku/detay.webp').then(async ({ veri, en, boy }) => {
      const N = en;
      const K = boy / en;
      const v = new Uint8Array(N * N * K * 4);
      await y.kuyruk.ekle(
        (function* () {
          for (let k = 0; k < K; k++)
            for (let j = 0; j < N; j++) {
              for (let i = 0; i < N; i++) {
                const h = (a: number, b: number) => veri[(k * N + ((b + N) % N)) * N + ((a + N) % N)]!;
                const o = ((k * N + j) * N + i) * 4;
                v[o] = 128 + Math.max(-127, Math.min(127, (h(i - 1, j) - h(i + 1, j)) * 2.6));
                v[o + 1] = 128 + Math.max(-127, Math.min(127, (h(i, j - 1) - h(i, j + 1)) * 2.6));
                v[o + 2] = h(i, j);
                v[o + 3] = 255;
              }
              if (j % 64 === 63) yield;
            }
        })(),
      );
      const t = new T.DataArrayTexture(v, N, N, K);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.magFilter = T.LinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = 4;
      t.needsUpdate = true;
      return t;
    });
    detaylar.set(y, s);
    // Yarım inen dosya hatayı kalıcı kılmasın: sonraki sahne yeniden dener
    s.catch(() => detaylar.delete(y));
  }
  return s;
}

interface Ustten {
  x: number;
  z: number;
  yari: number;
  boy: number;
}
/** Sahnenin seçilen parçalarını tam üstten bir dokuya çizer (sahne kurulurken bir kez). */
function usttenCiz(r: T.WebGLRenderer, sahne: T.Scene, o: Ustten, sec: (x: T.Object3D) => boolean, m: T.ShaderMaterial, bicim: T.PixelFormat, bos: T.Color, alfa: number) {
  const rt = new T.WebGLRenderTarget(o.boy, o.boy, { type: T.HalfFloatType, format: bicim, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true });
  const kam = new T.OrthographicCamera(o.yari, -o.yari, o.yari, -o.yari, 0, 4000);
  kam.position.set(o.x, 2000, o.z);
  kam.up.set(0, 0, 1);
  kam.lookAt(o.x, 0, o.z);
  kam.updateMatrixWorld();
  const KATMAN = 29;
  const L: T.Object3D[] = [];
  sahne.traverse((x) => {
    if (sec(x)) {
      x.layers.enable(KATMAN);
      L.push(x);
    }
  });
  kam.layers.set(KATMAN);
  const h = r.getRenderTarget();
  const oto = r.shadowMap.autoUpdate;
  const renk = r.getClearColor(new T.Color());
  const a = r.getClearAlpha();
  const [cevre, ust] = [sahne.environment, sahne.overrideMaterial];
  r.shadowMap.autoUpdate = false;
  sahne.overrideMaterial = m;
  sahne.environment = null;
  r.setClearColor(bos, alfa);
  r.setRenderTarget(rt);
  r.clear();
  r.render(sahne, kam);
  r.setRenderTarget(h);
  r.setClearColor(renk, a);
  sahne.overrideMaterial = ust;
  sahne.environment = cevre;
  r.shadowMap.autoUpdate = oto;
  L.forEach((x) => x.layers.disable(KATMAN));
  m.dispose();
  return rt;
}
/** Yapıların üstten yükseklik haritası: yağmur nereden iner, neresi saçak altı, ot nerede bitmez. */
export const tepeCiz = (r: T.WebGLRenderer, sahne: T.Scene, o: Ustten, taban: number) =>
  usttenCiz(
    r,
    sahne,
    o,
    (x) => !!x.userData.tepe,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { taban: { value: taban } },
      vertexShader: 'varying float vY;void main(){vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\n q=instanceMatrix*q;\n#endif\n q=modelMatrix*q;vY=q.y;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: 'varying float vY;uniform float taban;void main(){gl_FragColor=vec4(vY-taban,0.,0.,1.);}',
    }),
    T.RedFormat,
    new T.Color(-500, 0, 0),
    1,
  );
/** Yere düşen pişmiş ışığın üstten haritası: ot ve çakıl, dibindeki yerle aynı ışığı görür (ortam ızgarası açık yerde soğuk, duvar dibinde fazla parlaktır). */
export const yerIsikCiz = (r: T.WebGLRenderer, sahne: T.Scene, o: Ustten, isik: T.Texture, guc: number) =>
  usttenCiz(
    r,
    sahne,
    o,
    (x) => x.name === 'zemin',
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { isik: { value: isik }, guc: { value: guc } },
      vertexShader: 'attribute vec2 uv1;varying vec2 vU;void main(){vU=uv1;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vU;uniform sampler2D isik;uniform float guc;void main(){gl_FragColor=vec4(texture2D(isik,vU).rgb*guc,1.);}',
    }),
    T.RGBAFormat,
    new T.Color(0, 0, 0),
    0,
  );

/** Çatı haritasını işlemciye okur (N×N, metre): kaya yapının içine düşmesin. Kayan noktalı doku her cihazda okunamaz; yükseklik iki bayta bölünür. */
export async function tepeOku(r: T.WebGLRenderer, rt: T.WebGLRenderTarget, taban: number): Promise<Float32Array> {
  const N = Math.min(1024, rt.width);
  const k = rt.width / N;
  const m = new T.ShaderMaterial({
    uniforms: { t: { value: rt.texture } },
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D t;void main(){ivec2 p=ivec2(gl_FragCoord.xy)*${k};float h=-500.;for(int j=0;j<${k};j++)for(int i=0;i<${k};i++)h=max(h,texelFetch(t,p+ivec2(i,j),0).r);float v=floor(clamp((h+500.)/1000.,0.,1.)*65535.);gl_FragColor=vec4(floor(v/256.)/255.,mod(v,256.)/255.,0.,1.);}`,
    depthTest: false,
  });
  const hedef = new T.WebGLRenderTarget(N, N, { depthBuffer: false });
  const g = new T.PlaneGeometry(2, 2);
  const s = new T.Scene();
  s.add(Object.assign(new T.Mesh(g, m), { frustumCulled: false }));
  const once = r.getRenderTarget();
  r.setRenderTarget(hedef);
  r.render(s, new T.Camera());
  r.setRenderTarget(once);
  const b = new Uint8Array(N * N * 4);
  await r.readRenderTargetPixelsAsync(hedef, 0, 0, N, N, b);
  hedef.dispose();
  g.dispose();
  m.dispose();
  const q = new Float32Array(N * N);
  for (let i = 0; i < q.length; i++) q[i] = ((b[i * 4]! * 256 + b[i * 4 + 1]!) / 65535) * 1000 - 500 + taban;
  return q;
}
