// İskelet pozları (gezinti motorundan taşındı, sahneler için yeni hareketlerle genişletildi).
// Bir poz: rig ölçüsü r (boy 1'e indirilmiş), hareket adı, çevrimin t anı (0..1) → 13 kemik matrisi.
/* eslint-disable */
import * as T from 'three';
export const BONES = 13;
const { sin, cos, PI, min, max, abs, hypot, atan2, acos, sqrt } = Math;
const smooth = T.MathUtils.smoothstep, clamp = T.MathUtils.clamp, lerp = (a, b, t) => a + (b - a) * t;
export const cycleOf = (r) => (r.tur === 'insan' ? (r.yuk ? 0.66 : r.etek < 0.16 ? 0.66 : r.etek < 0.26 ? 0.72 : 0.77) : r.tur === 'kus' ? 0.62 : clamp(1.55 * r.karin, 0.45, 0.95));
/** Yürüyüş: hız m/sn, bir çevrimde alınan yol m. */
export function gait(r, kos) {
  const H = r.H, still = !!(r.otur || r.yat || r.dur);
  if (r.tur === 'insan') { const robe = r.etek < 0.16, pace = r.yuk ? 0.92 : robe ? 1.02 : 1.24; return kos ? { walks: !still, speed: 3.1 * sqrt(H / 1.72), cycle: 1.45 * H } : { walks: !still, speed: pace * sqrt(H / 1.72), cycle: cycleOf(r) * H }; }
  if (r.tur === 'kus') return { walks: !still && !r.otla, speed: clamp(H, 0.16, 0.55), cycle: 0.62 * H };
  return { walks: !still, speed: kos ? 7 * sqrt(H / 1.6) : 0.95, cycle: cycleOf(r) * H * (kos ? 2.6 : 1) };
}
// ---- hareketler ---------------------------------------------------------------
const M=()=>new T.Matrix4(),E=new T.Euler(),V=new T.Vector3(),tmp=M()
// rest noktasını hedefe taşıyan, orada dönen kemik matrisi
function joint(out,parent,rest,rx,ry,rz,shift){
 tmp.makeRotationFromEuler(E.set(rx,ry,rz,'YXZ'))
 out.makeTranslation(rest[0]+(shift?.[0]||0),rest[1]+(shift?.[1]||0),rest[2]+(shift?.[2]||0)).multiply(tmp).multiply(tmp.makeTranslation(-rest[0],-rest[1],-rest[2]))
 return parent?out.premultiply(parent):out
}
const at=(m,p)=>V.set(...p).applyMatrix4(m).toArray()
// a→b doğrultusunu A→B doğrultusuna çeviren, a'yı A'ya koyan matris
const qa=new T.Quaternion(),va=new T.Vector3(),vb=new T.Vector3()
function aim(out,a,b,A,B,spin=0){
 va.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();vb.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize()
 qa.setFromUnitVectors(va,vb)
 out.makeRotationFromQuaternion(qa)
 if(spin)out.premultiply(tmp.makeRotationY(spin))
 return out.multiply(tmp.makeTranslation(-a[0],-a[1],-a[2])).premultiply(tmp.makeTranslation(...A))
}
// İki parçalı bacak: kalça ve bilek verilir, diz öne (ya da geriye) kırılır.
function reach(hip,ankle,l1,l2,bend=1){
 const dx=ankle[0]-hip[0],dy=ankle[1]-hip[1],dz=ankle[2]-hip[2],d=min(hypot(dx,dy,dz),(l1+l2)*.9995),k=acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1))
 const L=hypot(dx,dy,dz),u=[dx/L,dy/L,dz/L],n=[0,-u[2],u[1]],nl=hypot(n[1],n[2])||1
 return [0,1,2].map(i=>hip[i]+u[i]*l1*cos(k)-n[i]/nl*l1*sin(k)*bend)
}
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
// Ayak: topukla basar, düz basar, parmak ucundan kalkar, sallanır. z ayağın kalçaya göre yeri.
export function footPath(u,C,duty=.62,lift=.045){
 u-=Math.floor(u)
 const mid=.5*C*duty,stance=u=>{                                        // u: 0 basış … duty kalkış
  const flat=mid-C*u,s=u/duty,p=s<.16?-.30*(1-s/.16):s>.56?.95*((s-.56)/.44)**1.6:0
  // Bilek yerden 5,5; topuk 3,5 geride, parmak kökü 8,5 önde (boyun yüzdesi).
  if(p<0)return [flat-.035+.055*sin(p)+.035*cos(p),.055*cos(p)-.035*sin(p),p]
  if(p>0)return [flat+.085+.055*sin(p)-.085*cos(p),.055*cos(p)+.085*sin(p),p]
  return [flat,.055,0]
 }
 if(u<duty)return stance(u)
 const s=(u-duty)/(1-duty),a=stance(duty*.9999),b=stance(0),k=s*s*(3-2*s)
 // Beden ilerlerken sallanan ayak sarkaç gibi öne geçer.
 return [lerp(a[0],b[0],k),lerp(a[1],b[1],smooth(s,0,.75))+lift*sin(PI*min(1,s*1.12))*(1-s*.35),lerp(a[2],b[2],smooth(s,.05,.8))]
}
function personPose(r,clip,t,B){
 const walk=clip==='walk',task=clip==='task',turn=2*PI
 const Hp=r.kalca,ot=!!r.otur,load=!!r.yuk,robe=!ot&&r.etek<.16
 const breath=sin(turn*(walk?2*t:4*t)),slow=sin(turn*t),slow2=sin(turn*2*t+1.3)
 if(ot){
  // Oturan: nefes, bakış; çalışan: çekiç gibi iniş ya da ellerine eğiliş.
  const beat=t*9,hit=r.vur?((q)=>q<.55?smooth(q,0,.5):1-smooth(q,.55,.68))(beat*1.25%1)*(smooth(t,.02,.08)-smooth(t,.62,.70)):0
  const lean=task?(r.vur?-.10*hit+.02:.05*sin(turn*3*t)):.02*slow
  joint(B[0],null,r.bel,0,0,.008*slow)
  joint(B[1],B[0],r.bel,lean+.012*breath,.05*slow2+(task?.03*sin(turn*4*t):0),.015*slow)
  joint(B[2],B[1],r.bas,task?.05+.05*sin(turn*5*t):.10*slow2,(task?.10:.34)*sin(turn*t+.6)+(task?0:.18*sin(turn*3*t)),.03*slow)
  for(let k=3;k<BONES;k++)B[k].copy(B[1]);return
 }
 const C=cycleOf(r),duty=.60
 // Kalça: yürürken iki kez iner kalkar, basan ayağın üstüne kayar.
 const sway=walk?.013*sin(turn*t+.35)*-1:.020*sin(turn*t)+.005*sin(turn*3*t),yaw=walk?.075*cos(turn*t)*(robe?.7:1):.03*sin(turn*t+.4)
 const feet=[0,1].map(k=>{
  if(!walk)return [r.ayak[k][0],.055,r.ayak[k][2],0]
  const [z,y,p]=footPath(t+(k?.5:0),C,duty,robe?.03:.045)
  // Yürürken ayaklar omuz genişliğinde değil, birbirine yakın basar.
  return [Hp[0]+(k?1:-1)*min(.05,abs(r.ayak[k][0]-Hp[0])),y,Hp[2]-.012+z,p]
 })
 const hips=[0,1].map(k=>[Hp[0]+(k?1:-1)*.05,.50,Hp[2]]),knee=r.diz,l1=[0,1].map(k=>dist(hips[k],knee[k])),l2=[0,1].map(k=>dist(knee[k],r.ayak[k]))
 // İki bacağın da yetişeceği kadar alçal.
 const full=k=>(l1[k]+l2[k])*(walk?.990:.9985),lack=(k,f)=>.50-f[1]-sqrt(max(.01,full(k)**2-(f[0]-hips[k][0]-sway)**2-(f[2]-hips[k][2])**2))
 let drop=walk?0:max(.003,lack(0,feet[0]),lack(1,feet[1]))
 // Yürürken yalnız basan ayak belirler; iniş çıkış yumuşatılır.
 if(walk)for(let i=-3;i<=3;i++){let most=.004;for(const k of [0,1]){const u=((t+(k?.5:0)+i/48)%1+1)%1;if(u<duty-.03){const [z,y]=footPath(u,C,duty);most=max(most,lack(k,[feet[k][0],y,Hp[2]-.012+z]))}}drop+=most/7}
 joint(B[0],null,Hp,walk?.02:0,yaw,walk?.03*sin(turn*t+.35):-.034*sin(turn*t),[sway,-drop,0])
 const talk=task&&!load?smooth(t,.05,.12)-smooth(t,.80,.9):0
 joint(B[1],B[0],[Hp[0],.60,Hp[2]],(walk?(load?.03:.035):.008*slow)+.010*breath+.03*talk*sin(turn*3*t),-yaw*(walk?1.9:.6)+.05*talk*sin(turn*2*t),walk?-.035*sin(turn*t+.35):.040*sin(turn*t))
 const glance=walk?.05*sin(turn*t):(task?.16*sin(turn*2*t):.42*(smooth(t,.12,.17)-smooth(t,.30,.36))-.36*(smooth(t,.55,.60)-smooth(t,.74,.80)))
 joint(B[2],B[1],r.bas,walk?-.03+.015*cos(turn*2*t):.05*slow2+.07*talk*max(0,sin(turn*5*t)),(walk?yaw*1.1:0)+glance*(load?0:1),walk?0:.03*slow)
 for(const k of [0,1]){
  const hip=at(B[0],hips[k]),f=feet[k],ank=f.slice(0,3),far=dist(hip,ank),limit=(l1[k]+l2[k])*.998
  if(far>limit)for(const i of [0,1,2])ank[i]=hip[i]+(ank[i]-hip[i])*limit/far
  const kn=reach(hip,ank,l1[k],l2[k]),b=3+3*k
  aim(B[b],hips[k],knee[k],hip,kn);aim(B[b+1],knee[k],r.ayak[k],kn,ank)
  joint(B[b+2],null,r.ayak[k],f[3],0,0,[ank[0]-r.ayak[k][0],ank[1]-.055,ank[2]-r.ayak[k][2]])
 }
 // Kollar: A duruşundan aşağı iner, karşı bacakla sallanır.
 for(const k of [0,1]){
  const a=r.kol[k],b=9+2*k,s=k?1:-1
  if(!a){B[b].copy(B[1]);B[b+1].copy(B[1]);continue}
  const heavy=r.agir?.25:1,out=abs(a.el[0]-a.omuz[0]),down=a.omuz[1]-a.el[1],now=atan2(out,down)
  const need=atan2(max(.02,(robe?a.govde+.035:a.govde+.028)-abs(a.omuz[0]-Hp[0])),down)
  const tuck=(now-clamp(need,.03,now))*(r.agir?.3:.85)
  const phase=turn*(t+(k?.5:0)),swing=walk?.40*heavy*(robe?.72:1)*-cos(phase-.15):.03*slow
  const lift=k===1?talk*(.35+.35*sin(turn*4*t)*.5+.35*.5):talk*.18*(1+sin(turn*3*t+2))
  joint(B[b],B[1],a.omuz,-swing-.75*lift,0,-s*tuck+s*.10*lift)
  joint(B[b+1],B[b],a.dirsek,-(walk?.22*heavy+.24*heavy*max(0,-cos(phase-.35)):.12)-1.25*lift*heavy,0,s*-.10*lift)
 }
}
function birdPose(r,clip,t,B){
 const turn=2*PI,walk=clip==='walk',task=clip==='task',mid=[r.bas[0],r.karin+.06,0]
 const peck=task?max(0,sin(turn*3*t))**2*(smooth(t,.05,.1)-smooth(t,.85,.95)):0,look=.5*(smooth(t,.1,.12)-smooth(t,.35,.37))-.5*(smooth(t,.5,.52)-smooth(t,.8,.82))
 const bob=walk?.03*sin(turn*2*t):0
 joint(B[0],null,mid,0,0,0,[0,-.012+.012*cos(turn*2*t)*(walk?1:.15),0])
 joint(B[1],B[0],mid,.42*peck*(r.otla?.15:1),walk?.05*sin(turn*t):0,walk?.05*sin(turn*t):.004*sin(turn*4*t))
 joint(B[2],B[1],r.bas,(r.otla?-.25:1.05)*peck,walk?0:look*(r.otla?.3:1),0,[0,0,walk?.07*sin(turn*2*t+.6)+bob:0])
 for(const k of [0,1]){
  const top=[r.ayak[k][0],r.karin,(r.ayak[k][2])*.5],u=(t+(k?.5:0))%1,C=.62,z=u<.6?.5*C*.6-C*u:lerp(-.5*C*.6,.5*C*.6,smooth(u,.6,1)),y=u<.6?0:.07*sin(PI*(u-.6)/.4)
  if(walk)aim(B[3+k],top,r.ayak[k],top,[r.ayak[k][0],r.ayak[k][1]+y,r.ayak[k][2]*.4+z*.8]);else B[3+k].identity()
 }
 for(let k=5;k<BONES;k++)B[k].copy(B[1])
}
function beastPose(r,clip,t,B){
 const turn=2*PI,walk=clip==='walk',task=clip==='task',breath=sin(turn*4*t)
 const spine=[r.bas[0],r.karin+.18,r.sirt??0]
 if(r.yat){
  tmp.makeScale(1+.012*breath,1+.022*breath,1);B[1].copy(tmp);B[0].copy(B[1])
  joint(B[2],B[1],r.bas,.06*sin(turn*t),.30*(smooth(t,.2,.26)-smooth(t,.5,.58)),0)
  for(let k=3;k<BONES;k++)B[k].copy(B[1]);return
 }
 const C=cycleOf(r),duty=.64,graze=task?(smooth(t,.04,.16)-smooth(t,.80,.94)):0
 const top=r.karin+.10,ends=r.ayak.map((f,k)=>{
  if(!walk)return f
  const u=(t+[0,.5,.25,.75][k])%1,z=u<duty?.5*C*duty-C*u:lerp(-.5*C*duty,.5*C*duty,smooth(u,duty,1)),y=u<duty?0:.07*sin(PI*(u-duty)/(1-duty))
  return [f[0],f[1]+y,(k<2?min(f[2],r.kuyruk[2]+.12):f[2])*1+z]
 })
 // Basan ayakların ortalaması yerde kalsın diye çevrim ortasına göre kaydır.
 const bob=walk?.010*cos(turn*2*t):0,roll=walk?.022*sin(turn*t):.008*sin(turn*t)
 joint(B[0],null,spine,walk?.012*sin(turn*2*t):0,walk?.03*sin(turn*t):0,roll,[0,-.012+bob+.002*breath,0])
 joint(B[1],B[0],spine,walk?-.014*sin(turn*2*t+.6):.004*breath,walk?-.045*sin(turn*t):.01*sin(turn*t),-roll*.6)
 joint(B[2],B[1],r.bas,(r.otla?-.18*graze+.03*sin(turn*6*t)*(task?1:.4):.85*graze+.05*sin(turn*7*t)*graze)+(walk?.05*sin(turn*2*t+1):.03*sin(turn*2*t)),walk?.02*sin(turn*t):(1-graze)*(.30*(smooth(t,.15,.20)-smooth(t,.38,.44))-.26*(smooth(t,.55,.6)-smooth(t,.72,.78))),0)
 for(const k of [0,1,2,3]){
  const rest=[r.ayak[k][0],top,lerp(r.ayak[k][2],r.diz[k][2],.55)],hip=at(k<2?B[0]:B[1],rest),l1=dist(rest,r.diz[k]),l2=dist(r.diz[k],r.ayak[k])
  // Arka diz geriye, ön diz öne kırılır; duruştaki kırılmanın yönü esas.
  const line=lerp(rest[2],r.ayak[k][2],.5),side=k<2?-1:(r.diz[k][2]>line?1:1)
  const end=ends[k],kn=reach(hip,end,l1,l2,side),b=3+2*k
  aim(B[b],rest,r.diz[k],hip,kn);aim(B[b+1],r.diz[k],r.ayak[k],kn,end)
 }
 joint(B[11],B[0],r.kuyruk,.05*sin(turn*2*t),.22*sin(turn*(walk?2:5)*t)*(walk?1:.6+.4*sin(turn*t)),0)
 B[12].copy(B[1])
}

// ---- sahnelere özgü hareketler ---------------------------------------------------
const tepe = (t, a, b, c, d) => smooth(t, a, b) - smooth(t, c, d);
/** Ayakta insan: bacaklar yerinde, gövde ve kollar harekete göre. */
function eylem(r, yap, t, B) {
  const turn = 2 * PI, Hp = r.kalca, robe = r.etek < 0.16;
  // hareket ölçüleri: kalça (öne kayma, alçalma), gövde (rx, ry, rz), baş rx, kollar [omuz rx, omuz rz dışa, dirsek rx]
  let kz = 0, al = 0.006, g = [0, 0, 0], bas = [0, 0], kol = [[0, 0, -0.15], [0, 0, -0.15]], adim = [0, 0], govdeDon = 0;
  const s1 = sin(turn * t);
  if (yap === 'alkis') { const q = 0.5 + 0.5 * sin(turn * 3 * t), w = 0.5 + 0.5 * sin(turn * 3 * t + 1.1); al = 0.012 * (1 - q); g = [-0.05, 0.05 * s1, 0.03 * s1]; bas = [-0.12, 0.1 * s1]; kol = [[-2.2 - 0.45 * q, 0.35, -0.5 - 0.3 * w], [-2.1 - 0.5 * w, 0.35, -0.5 - 0.3 * q]]; }
  else if (yap === 'cek') { const q = 0.5 - 0.5 * cos(turn * t), p = q * q * (3 - 2 * q); kz = -0.07 * p + 0.03; al = 0.035 + 0.02 * p; g = [0.26 - 0.62 * p, 0.12, 0]; bas = [-0.1 + 0.25 * p, 0]; kol = [[-1.35 + 0.35 * p, -0.16, -0.15 - 0.95 * p], [-1.45 + 0.35 * p, -0.16, -0.1 - 0.85 * p]]; adim = [0.13, -0.10]; }
  else if (yap === 'vur') { const q = t < 0.55 ? smooth(t, 0, 0.5) : 1 - smooth(t, 0.55, 0.68); al = 0.02 + 0.015 * (1 - q); g = [0.38 - 0.42 * q, -0.12 + 0.2 * q, 0]; bas = [0.1 + 0.1 * q, 0]; kol = [[-0.85 - 1.75 * q, 0.05, -0.35 - 0.8 * q], [-0.75 - 0.2 * q, -0.1, -0.7]]; adim = [-0.05, 0.08]; }
  else if (yap === 'kurek') { const q = 0.5 - 0.5 * cos(turn * t); kz = 0.03 - 0.07 * q; al = 0.03; g = [0.42 - 0.58 * q, 0, 0]; bas = [-0.2 + 0.25 * q, 0]; kol = [[-1.35 + 0.35 * q, -0.05, -0.1 - 1.2 * q], [-1.35 + 0.35 * q, -0.05, -0.1 - 1.2 * q]]; adim = [0.09, -0.07]; }
  else if (yap === 'nisan') { const q = tepe(t, 0.12, 0.42, 0.62, 0.66); al = 0.014; govdeDon = -0.95; g = [-0.04, 0, 0.02]; bas = [-0.04, 0.95 * 0.85]; kol = [[-1.5, 0.15 - 0.75 * q, -0.4 - 1.95 * q], [-1.62, 0.95, -0.03]]; adim = [-0.05, 0.05]; }
  else if (yap === 'dua') { const q = tepe(t, 0.2, 0.35, 0.6, 0.78); al = 0.004; g = [0.04 + 0.34 * q, 0, 0]; bas = [0.16 + 0.2 * q, 0]; kol = [[-0.62, -0.2, -1.55], [-0.62, -0.2, -1.55]]; }
  else if (yap === 'dovus') { const q = tepe(t, 0.05, 0.3, 0.36, 0.5), v = tepe(t, 0.55, 0.72, 0.8, 0.95); kz = 0.03 * sin(turn * 2 * t); al = 0.045 + 0.01 * s1; g = [0.12 - 0.2 * q + 0.1 * v, 0.35 * q - 0.45 * v, 0.05 * s1]; bas = [0, -0.25 * q + 0.3 * v]; kol = [[-0.9 - 1.6 * q + 0.2 * v, 0.35 * q, -0.9 + 0.5 * q], [-1.15 - 0.25 * v, 0.05 + 0.25 * v, -1.05 + 0.3 * v]]; adim = [-0.09, 0.12]; }
  else if (yap === 'egil') { const q = tepe(t, 0.08, 0.32, 0.62, 0.86); kz = -0.05 * q; al = 0.01 + 0.08 * q; g = [0.95 * q, 0.1 * s1 * q, 0]; bas = [0.25 * q, 0]; kol = [[-0.35 - 0.55 * q, 0, -0.35], [-0.3 - 0.6 * q, 0, -0.3]]; adim = [0.05, -0.05]; }
  else if (yap === 'tut') { g = [-0.03 + 0.01 * s1, 0.03 * s1, 0]; bas = [0.08, 0.12 * s1]; kol = [[-0.42, -0.1, -1.18], [-0.42, -0.1, -1.18]]; }
  else if (yap === 'dus') {
    // Bir kez: sendeler, arkaya düşer, yerde kalır
    const q = smooth(t, 0.12, 0.75), a = -1.5 * q * q, y = 0.055 * q; const kok = new T.Matrix4(); joint(kok, null, [Hp[0], 0.02, Hp[2] - 0.05], a, 0.25 * q, 0, [0, y, -0.05 * q]);
    joint(B[0], kok, Hp, 0.12 * sin(PI * q), 0, 0); joint(B[1], B[0], [Hp[0], 0.6, Hp[2]], -0.25 * sin(PI * q) + 0.05 * q, 0.1 * q, 0.06 * q); joint(B[2], B[1], r.bas, 0.35 * sin(PI * q) - 0.12 * q, 0.5 * q, 0);
    for (const k of [0, 1]) { const b = 3 + 3 * k, h = [Hp[0] + (k ? 1 : -1) * 0.05, 0.5, Hp[2]], kn = (k ? 0.25 : 0.75) * sin(PI * min(1, q * 1.1)) + (k ? 0.1 : 0.5) * q; joint(B[b], kok, h, -kn * 0.8, 0, (k ? 1 : -1) * 0.08 * q); joint(B[b + 1], B[b], r.diz[k], kn, 0, 0); joint(B[b + 2], B[b + 1], r.ayak[k], 0.3 * q, 0, 0); const A = r.kol[k], c = 9 + 2 * k; if (!A) { B[c].copy(B[1]); B[c + 1].copy(B[1]); } else { joint(B[c], B[1], A.omuz, -0.9 * sin(PI * q), 0, (k ? 1 : -1) * 0.75 * q); joint(B[c + 1], B[c], A.dirsek, -0.5 * q, 0, 0); } }
    return;
  }
  const feet = [0, 1].map((k) => [r.ayak[k][0], 0.055, r.ayak[k][2] + adim[k]]), hips = [0, 1].map((k) => [Hp[0] + (k ? 1 : -1) * 0.05, 0.5, Hp[2]]), knee = r.diz, l1 = [0, 1].map((k) => dist(hips[k], knee[k])), l2 = [0, 1].map((k) => dist(knee[k], r.ayak[k]));
  joint(B[0], null, Hp, g[0] * 0.25, govdeDon * 0.45, 0, [0, -al, kz]);
  joint(B[1], B[0], [Hp[0], 0.58, Hp[2]], g[0] * 0.75, g[1] + govdeDon * 0.55, g[2]);
  joint(B[2], B[1], r.bas, bas[0] - g[0] * 0.45, bas[1], 0);
  for (const k of [0, 1]) {
    const hip = at(B[0], hips[k]), ank = feet[k].slice(), far = dist(hip, ank), limit = (l1[k] + l2[k]) * 0.998; if (far > limit) for (const i of [0, 1, 2]) ank[i] = hip[i] + ((ank[i] - hip[i]) * limit) / far;
    const kn = reach(hip, ank, l1[k], l2[k]), b = 3 + 3 * k; aim(B[b], hips[k], knee[k], hip, kn); aim(B[b + 1], knee[k], r.ayak[k], kn, ank); joint(B[b + 2], null, r.ayak[k], 0, 0, 0, [ank[0] - r.ayak[k][0], ank[1] - 0.055, ank[2] - r.ayak[k][2]]);
    const a = r.kol[k], c = 9 + 2 * k, s = k ? 1 : -1; if (!a) { B[c].copy(B[1]); B[c + 1].copy(B[1]); continue; }
    // A duruşundaki açıyı önce kapat, sonra kolu götür
    const now = atan2(abs(a.el[0] - a.omuz[0]), a.omuz[1] - a.el[1]), don = -s * (now - 0.06) * 0.9;
    const m1 = new T.Matrix4().makeRotationZ(don), m2 = new T.Matrix4().makeRotationFromEuler(new T.Euler(kol[k][0], 0, s * kol[k][1], 'ZXY'));
    B[c].makeTranslation(...a.omuz).multiply(m2).multiply(m1).multiply(new T.Matrix4().makeTranslation(-a.omuz[0], -a.omuz[1], -a.omuz[2])).premultiply(B[1]);
    joint(B[c + 1], B[c], a.dirsek, kol[k][2], 0, 0);
  }
}
/** Koşu: uzun adım, öne eğik gövde, bükülü kollar. */
function kosu(r, t, B) {
  const turn = 2 * PI, Hp = r.kalca, C = 1.45, duty = 0.34, robe = r.etek < 0.16, yat = 0.2;
  const zip = 0.035 * abs(sin(turn * t + 0.5)), hips = [0, 1].map((k) => [Hp[0] + (k ? 1 : -1) * 0.05, 0.5, Hp[2]]), knee = r.diz, l1 = [0, 1].map((k) => dist(hips[k], knee[k])), l2 = [0, 1].map((k) => dist(knee[k], r.ayak[k]));
  joint(B[0], null, Hp, yat * 0.4, 0.12 * cos(turn * t), 0, [0, -0.045 + zip, 0]); joint(B[1], B[0], [Hp[0], 0.6, Hp[2]], yat * 0.8, -0.24 * cos(turn * t), 0); joint(B[2], B[1], r.bas, -yat * 0.8, 0.1 * cos(turn * t), 0);
  for (const k of [0, 1]) {
    const u = (t + (k ? 0.5 : 0)) % 1, st = u < duty, q = st ? u / duty : (u - duty) / (1 - duty), S = robe ? 0.7 : 1, z = (st ? lerp(0.5, -0.5, q) : lerp(-0.5, 0.5, smooth(q, 0, 1))) * C * duty * S, y = 0.055 + (st ? 0.05 * smooth(q, 0.6, 1) : 0.05 * (1 - q) + (robe ? 0.12 : 0.24) * sin(PI * min(1, q * 1.15)) * (1 - 0.45 * q)), p = st ? 0.9 * smooth(q, 0.55, 1) : 0.9 * (1 - smooth(q, 0.3, 0.9));
    const hip = at(B[0], hips[k]), ank = [Hp[0] + (k ? 1 : -1) * 0.035, y, Hp[2] + z], far = dist(hip, ank), limit = (l1[k] + l2[k]) * 0.998; if (far > limit) for (const i of [0, 1, 2]) ank[i] = hip[i] + ((ank[i] - hip[i]) * limit) / far;
    const kn = reach(hip, ank, l1[k], l2[k]), b = 3 + 3 * k; aim(B[b], hips[k], knee[k], hip, kn); aim(B[b + 1], knee[k], r.ayak[k], kn, ank); joint(B[b + 2], null, r.ayak[k], p, 0, 0, [ank[0] - r.ayak[k][0], ank[1] - 0.055, ank[2] - r.ayak[k][2]]);
    const a = r.kol[k], c = 9 + 2 * k, s = k ? 1 : -1; if (!a) { B[c].copy(B[1]); B[c + 1].copy(B[1]); continue; }
    const now = atan2(abs(a.el[0] - a.omuz[0]), a.omuz[1] - a.el[1]); joint(B[c], B[1], a.omuz, 0.75 * cos(turn * (t + (k ? 0.5 : 0)) - 0.15), 0, -s * (now - 0.12) * 0.85); joint(B[c + 1], B[c], a.dirsek, r.agir ? -0.5 : -1.35, 0, 0);
  }
}
/** Oturan ya da yatan figürün hareketleri: yalnız gövde ve baş. */
function oturan(r, yap, t, B) {
  const turn = 2 * PI, q = 0.5 - 0.5 * cos(turn * t); let g = [0, 0, 0], b = [0, 0];
  if (yap === 'kurek' || yap === 'cek') { g = [0.34 - 0.62 * q, 0, 0]; b = [-0.2 + 0.3 * q, 0]; }
  else if (yap === 'alkis') { g = [0.03 * sin(turn * 3 * t), 0.1 * sin(turn * t), 0.04 * sin(turn * 2 * t)]; b = [-0.15, 0.2 * sin(turn * t)]; }
  else if (yap === 'dua') { const p = tepe(t, 0.2, 0.35, 0.6, 0.78); g = [0.08 + 0.5 * p, 0, 0]; b = [0.2, 0]; }
  else { const h = t < 0.55 ? smooth(t, 0, 0.5) : 1 - smooth(t, 0.55, 0.68); g = [0.16 - 0.2 * h, 0.05 * sin(turn * t), 0]; b = [0.1, 0]; }
  joint(B[0], null, r.bel, g[0] * 0.15, 0, 0); joint(B[1], B[0], r.bel, g[0], g[1], g[2]); joint(B[2], B[1], r.bas, b[0] - g[0] * 0.4, b[1], 0);
  for (let k = 3; k < BONES; k++) B[k].copy(B[1]);
}
const ESKI = { dur: 'idle', is: 'task', yuru: 'walk' };
/** saniye: bir çevrimin süresi; satır: örnek sayısı; bir: bir kez oynar, sonda kalır. */
export const HAREKET = { dur: { sn: 14, n: 64 }, is: { sn: 9, n: 96 }, yuru: { sn: 1, n: 32 }, kos: { sn: 0.62, n: 24 }, alkis: { sn: 2.4, n: 48 }, cek: { sn: 2.6, n: 32 }, vur: { sn: 1.25, n: 32 }, kurek: { sn: 2.5, n: 32 }, nisan: { sn: 4.2, n: 48 }, dua: { sn: 7, n: 48 }, dovus: { sn: 1.7, n: 40 }, egil: { sn: 4.6, n: 40 }, tut: { sn: 6, n: 32 }, dus: { sn: 1.7, n: 28, bir: true } };
export function poz(r, yap, t, B) {
  if (r.yat) return beastPose(r, ESKI[yap] ?? 'task', t, B);
  if (r.tur === 'kus') return birdPose(r, ESKI[yap] ?? 'task', t, B);
  if (r.tur === 'dort') { if (yap === 'kos') return beastPose(r, 'walk', t, B); return beastPose(r, ESKI[yap] ?? 'task', t, B); }
  if (ESKI[yap] && !(r.otur && yap === 'yuru')) return personPose(r, ESKI[yap], t, B);
  if (r.otur) return oturan(r, yap === 'yuru' ? 'dur' : yap, t, B);
  if (yap === 'kos') return kosu(r, t, B);
  return eylem(r, yap, t, B);
}
/** Bir hareketin satırlarını (yarım duyarlı, üç doku noktası = bir kemik) yazar. */
export function* pisir(r, yap, veri, satir) {
  const { n, bir } = HAREKET[yap], bones = Array.from({ length: BONES }, M), half = T.DataUtils.toHalfFloat;
  const yaw = ((r.yon || 0) * PI) / 180, back = new T.Matrix4().makeRotationY(yaw).premultiply(new T.Matrix4().makeScale(r.H, r.H, r.H)).premultiply(new T.Matrix4().makeTranslation(...r.o)), fore = back.clone().invert(), m = M();
  for (let i = 0; i <= n; i++) {
    poz(r, yap, bir ? i / n : (i % n) / n, bones);
    for (let b = 0; b < BONES; b++) { const e = m.copy(back).multiply(bones[b]).multiply(fore).elements, o = ((satir + i) * BONES + b) * 12; for (let k = 0; k < 3; k++) for (let c = 0; c < 4; c++) veri[o + k * 4 + c] = half(e[c * 4 + k]); }
    if (i % 12 === 11) yield;
  }
}
/** Rig'in boy 1'e indirilmiş noktası → model uzayı (metre). */
export function yerinde(r, p) { const a = ((r.yon || 0) * PI) / 180, c = cos(a), s = sin(a), x = p[0] * r.H, z = p[2] * r.H; return new T.Vector3(r.o[0] + x * c + z * s, r.o[1] + p[1] * r.H, r.o[2] + z * c - x * s); }
