// İnsan ve hayvan modellerine kemik ağırlığı (gezinti motorundaki city-crowd-rig.js'ten; three gerektirmez).
import fs from 'node:fs';
import { KOK } from './yollar.mjs';
export const EKLEM = JSON.parse(fs.readFileSync(KOK + '/iskelet.json', 'utf8'));
export const KEMIK = 13;
const { min, max, abs, hypot, PI, cos, sin } = Math;
const clamp = (x, a, b) => min(b, max(a, x)), smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
// ---- ağırlıklar -------------------------------------------------------------
function toLine(px,py,pz,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],t=clamp(((px-a[0])*dx+(py-a[1])*dy+(pz-a[2])*dz)/(dx*dx+dy*dy+dz*dz||1),0,1)
 return hypot(px-a[0]-dx*t,py-a[1]-dy*t,pz-a[2]-dz*t)
}
export function weigh(r,x,y,z,out){
 out.fill(0)
 const add=(b,w)=>{if(w>0)out[b]+=w}
 if(r.tur==='insan'){
  // Elde tutulan uzun eşya bükülmez: serbest kolda ele, yoksa göğse bağlıdır.
  for(const [x0,x1,z0,z1,y0,y1] of r.esya||[])if(x>x0&&x<x1&&z>z0&&z<z1&&y>=y0-.05&&y<y1){const k=x>r.kalca[0]?1:0;out[r.kol[k]?10+2*k:1]=1;return out}
  const head=r.yuk?0:smooth(y,r.bas[1]-.03,r.bas[1]+.035)*(1-smooth(hypot(x-r.bas[0],(z-r.bas[2])*.9),.12,.19))
  if(r.otur){const c=smooth(y,.40,.62)*(1-head);add(2,head);add(1,c);add(0,1-head-c);return out}
  // Serbest kol
  for(const k of [0,1]){
   const a=r.kol[k];if(!a)continue
   const s=k?1:-1,u=(x-r.kalca[0])*s,edge=a.ayrim[0]+a.ayrim[1]*min(y,a.ust),foot=a.el[1]-.09
   if(y<foot||y>.87)continue
   let w=y<a.ust?smooth(u,edge-.008,edge+.008):smooth(u,lerp(edge-.008,abs(a.omuz[0]-r.kalca[0])-.03,smooth(y,a.ust,.79)),lerp(edge+.02,abs(a.omuz[0]-r.kalca[0])+.022,smooth(y,a.ust,.79)))
   w*=smooth(y,foot,foot+.02)*(1-smooth(y,.80,.86))
   if(w<=.004)continue
   const low=1-smooth(y,a.dirsek[1]-.035,a.dirsek[1]+.03)
   add(9+2*k,w*(1-low));add(10+2*k,w*low)
  }
  const left=max(0,1-head-out[9]-out[10]-out[11]-out[12])
  add(2,head)
  if(y>.56){const c=smooth(y,.54,.68);add(1,left*c);add(0,left*(1-c));return out}
  // Asa, baston, kalkan: bacağa değil tutan ele bağlı, bükülmez.
  if(r.asa){
   const d=min(...[0,1].map(k=>min(toLine(x,y,z,[r.kalca[0]+(k?.05:-.05),.50,r.kalca[2]],r.diz[k]),toLine(x,y,z,r.diz[k],[r.ayak[k][0],.02,r.ayak[k][2]+.05])))),k=x>r.kalca[0]?1:0,a=r.kol[k]
   if(d>r.asa&&(y>.10||abs(x-r.ayak[k][0])>.055)){out.fill(0);out[a?10+2*k:1]=1;return out}
  }
  // Bacak: hangi kemiğe yakınsa. Kumaşta geçiş geniş, çıplak bacakta keskin.
  const legs=[0,1].map(k=>min(toLine(x,y,z,[r.kalca[0]+(k?.05:-.05),.50,r.kalca[2]],r.diz[k]),toLine(x,y,z,r.diz[k],r.ayak[k]),toLine(x,y,z,r.ayak[k],[r.ayak[k][0],.02,r.ayak[k][2]+.09])))
  const cloth=smooth(y,r.etek-.02,r.etek+.05),m=lerp(.010,r.etek<.2?.125:.075,cloth)
  const right=smooth(legs[0]-legs[1],-m,m),hip=smooth(y,lerp(.40,.33,cloth),.535)
  const shin=1-smooth(y,.24,.32),foot=(1-smooth(y,.045,.085))*(1-cloth*.6)*(r.etek>.2?1:1-smooth(min(...[0,1].map(k=>toLine(x,y,z,[r.ayak[k][0],.04,r.ayak[k][2]],[r.ayak[k][0],.02,r.ayak[k][2]+.09]))),.035,.055))
  // Etek dize kadar uyluğu izler, altı salınır: baldırı yarım izler.
  const below=lerp(shin,shin*.55,cloth)
  for(const [k,w] of [[0,1-right],[1,right]]){
   const t=left*(1-hip)*w,b=3+3*k
   add(b,t*(1-below));add(b+1,t*below*(1-foot));add(b+2,t*below*foot)
  }
  add(0,left*hip)
  return out
 }
 if(r.yat){const h=r.uyu?0:smooth(y,.52,.74)*(1-smooth(hypot(x-r.bas[0],z-r.bas[2]),.22,.40));add(2,h);add(1,1-h);return out}
 if(r.tur==='kus'){
  const h=r.otla?smooth(z,r.bas[2]-.08,r.bas[2]+.12):smooth(y,r.bas[1]-.08,r.bas[1]+.14)*smooth(z,r.bas[2]-.32,r.bas[2]-.05)
  const leg=(1-smooth(y,r.karin-.05,r.karin+.02))*(1-smooth(min(...r.ayak.map(f=>min(toLine(x,y,z,[f[0],r.karin,f[2]*.5],f),hypot(x-f[0],y-f[1],max(0,abs(z-f[2])-.10))))),.05,.085)),near=r.ayak.map(f=>toLine(x,y,z,[f[0],r.karin,f[2]*.5],f)),R=smooth(near[0]-near[1],-.012,.012)
  add(2,h*(1-leg));add(1,(1-h)*(1-leg));add(3,leg*(1-R));add(4,leg*R);return out
 }
 // Dört ayaklı: 3,5,7,9 üst; 4,6,8,10 alt bacak (arka sol, arka sağ, ön sol, ön sağ), 11 kuyruk.
 const fore=smooth(z,r.sirt-.16,r.sirt+.16)
 const h=r.otla?smooth(z,r.bas[2]-.03,r.bas[2]+.16):smooth((z-r.bas[2])*.75+(y-r.bas[1])*.65,-.10,.12)*smooth(y,r.karin+.02,r.karin+.14)*smooth(z,r.on-.10,r.on+.03)
 const t=smooth(-(z-r.kuyruk[2]),-.02,.09)*smooth(y,.10,.2)
 const top=r.karin+.10,leg=(1-smooth(y,r.karin-.07,top))*(1-h)
 let used=0
 if(leg>0){
  let best=[0,0,0,0].map((_,k)=>min(toLine(x,y,z,[r.ayak[k][0],top,r.ayak[k][2]],r.diz[k]),toLine(x,y,z,r.diz[k],r.ayak[k])))
  const pair=(z-r.sirt)>0?2:0,q=smooth(best[pair]-best[pair+1],-.018,.018),near=1-smooth(min(best[pair],best[pair+1]),.10,.17)
  const lower=1-smooth(y,r.diz[pair][1]-.035,r.diz[pair][1]+.035)
  for(const [k,w] of [[pair,1-q],[pair+1,q]]){const v=leg*near*w*(1-t*(1-near));add(3+2*k,v*(1-lower));add(4+2*k,v*lower);used+=v}
 }
 const rest=1-used,tail=t*rest*(1-h)
 add(11,tail);add(2,(rest-tail)*h);add(1,(rest-tail)*(1-h)*fore);add(0,(rest-tail)*(1-h)*(1-fore))
 return out
}
/** konum: Float32Array (metre). Köşe başına en çok 3 kemik: { kemik: Uint8Array×4, agirlik: Uint8Array×4 } */
export function agirlikla(konum, id) {
  const r = EKLEM[id]; if (!r) return null;
  const n = konum.length / 3, kemik = new Uint8Array(n * 4), agirlik = new Uint8Array(n * 4), w = new Float32Array(KEMIK), a = (-(r.yon || 0) * PI) / 180, c = cos(a), s = sin(a);
  for (let i = 0; i < n; i++) {
    const u = konum[3 * i] - r.o[0], v = konum[3 * i + 2] - r.o[2];
    weigh(r, (u * c + v * s) / r.H, (konum[3 * i + 1] - r.o[1]) / r.H, (v * c - u * s) / r.H, w);
    let sum = 0; const best = [];
    for (let k = 0; k < 3; k++) { let b = 0; for (let q = 1; q < KEMIK; q++) if (w[q] > w[b]) b = q; best.push([b, w[b]]); sum += w[b]; w[b] = -1; }
    for (let k = 0; k < 3; k++) { kemik[4 * i + k] = best[k][0]; agirlik[4 * i + k] = Math.round((255 * max(0, best[k][1])) / sum); }
    agirlik[4 * i] += 255 - agirlik[4 * i] - agirlik[4 * i + 1] - agirlik[4 * i + 2];
  }
  return { kemik, agirlik };
}
