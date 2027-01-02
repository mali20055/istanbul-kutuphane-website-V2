"""klip/*.npz → hareket.bin + hareket.json (PLAN §2.6). python3 paket.py [klasör]
Dönüş = DÜNYA farkı, soldan uygulanır (D = G·G0⁻¹; duruşta birim). En küçük üç bileşen int16×3; leğen int16×3 0,1 mm; parmak el kemiğine göre.
Kare hızı klip başına uyarlanır: gövde eklemlerinde %99 hata ≤ 8 mm, yere basan ayakta ≤ 2,5 mm olan en düşük hız."""
import sys,json,gzip
from yollar import *
from aktar import *; from govde import govde; from bilgi import BILGI; from eller import POZ, el
H=govde(KOK+'mh'); AD=H['ad']; ix={a:i for i,a in enumerate(AD)}
PRM=[j for j,a in enumerate(AD) if any(a.startswith(p) for p in PAR)]; ANA=[j for j,a in enumerate(AD) if j not in PRM and a!='Root']; EL={j:ix['hand_'+AD[j][-1]] for j in PRM}; AYAK=[ANA.index(ix[a]) for a in('foot_l','ball_l','foot_r','ball_r')]
def kucuk3(Q):
    Q=Q/np.linalg.norm(Q,axis=-1,keepdims=True); i=np.abs(Q).argmax(-1); s=np.sign(np.take_along_axis(Q,i[...,None],-1)); Q=Q*np.where(s==0,1,s); m=np.ones(Q.shape,bool); np.put_along_axis(m,i[...,None],False,-1); v=np.round(Q[m].reshape(*Q.shape[:-1],3)*np.sqrt(2)*32767/2).astype('i4')   # 15 bit
    v=np.clip(v,-16383,16383); v=v*2; v[...,0]|=i&1; v[...,1]|=(i>>1)&1; return v.astype('<i2')
def ac3(v):
    v=v.astype('i4'); i=(v[...,0]&1)|((v[...,1]&1)<<1); w=(v>>1)/16383.5/np.sqrt(2)*1.; r=np.zeros((*v.shape[:-1],4)); m=np.ones(r.shape,bool); np.put_along_axis(m,i[...,None],False,-1); r[m]=w.reshape(-1); np.put_along_axis(r,i[...,None],np.sqrt(np.maximum(0,1-(w**2).sum(-1,keepdims=True))),-1); return r
def seyrek(Q,kal,T,n,dongu):
    t=np.arange(n)*T/n if dongu else np.linspace(0,T-1,n); i=np.minimum(t.astype(int),T-1); j=(i+1)%T if dongu else np.minimum(i+1,T-1); w=t-i; return slerp(Q[i],Q[j],np.repeat(w[:,None],Q.shape[1],1)),kal[i]*(1-w[:,None])+kal[j]*w[:,None]
def geri(Q,kal,T,dongu):
    n=len(Q); t=np.arange(T)*n/T if dongu else np.linspace(0,n-1,T); i=np.minimum(t.astype(int),n-1); j=(i+1)%n if dongu else np.minimum(i+1,n-1); w=t-i; return slerp(Q[i],Q[j],np.repeat(w[:,None],Q.shape[1],1)),kal[i]*(1-w[:,None])+kal[j]*w[:,None]
def yumusat(L,s,dongu):
    """parmak yolu: kaynakta tek karede kapanan eller 1/5 saniyede kapansın"""
    n=int(4*s+1); i=np.arange(-n,len(L)+n); i=i%len(L) if dongu else np.clip(i,0,len(L)-1); y=duz(surek(L[i]),s)[n:n+len(L)]; return y/np.linalg.norm(y,axis=-1,keepdims=True)
def el_pozlari():
    """{poz: {l: 15 dördey, r: 15 dördey}} — el kemiğine göre, parmak sırası thumb_01..pinky_03"""
    o={}
    for p in POZ:
        D=np.tile(np.eye(3),(1,len(AD),1,1)); [el(dict(D=D),H,ix,S,p,hafif=0) for S in 'lr']; o[p]={S:np.round(m2q(D[0,[j for j in PRM if AD[j][-1]==S]]),5).tolist() for S in 'lr'}
    return o
if __name__=='__main__':
    C=(sys.argv[1] if len(sys.argv)>1 else YAYIN).rstrip('/')+'/'; os.makedirs(C,exist_ok=True); buf=bytearray(); J=dict(surum=2,kemik=AD,ust=[int(x) for x in H['ust']],p0=np.round(H['p0'],5).tolist(),ana=ANA,parmak=PRM,el=[EL[j] for j in PRM],elPoz=el_pozlari(),klip={}); OZ=json.load(open(CIK+'ozet.json')); hata=[]; ORT={}; top=0; kare=0; yok=[]
    for ad,bil in BILGI.items():
        if not os.path.exists(CIK+ad+'.npz'): yok.append(ad); continue
        z=np.load(CIK+ad+'.npz'); Q=z['Q'].astype(float); Q/=np.linalg.norm(Q,axis=-1,keepdims=True); T=len(Q); f=float(z['fps']); dg=bool(z['dongu']); sn=T/f if dg else (T-1)/f; kal=z['kal'].astype(float); top+=sn
        R=q2m(Q); loc=surek(m2q(np.swapaxes(R[:,[EL[j] for j in PRM]],2,3)@R[:,PRM])); loc=yumusat(loc,f/30*1.8,dg); ort=loc.mean(0); ort/=np.linalg.norm(ort,axis=-1,keepdims=True); sap=np.degrees(2*np.arccos(np.clip(np.abs((loc*ort).sum(-1)),0,1))); oyn=np.percentile(sap.max(1),95)>9; P1=fk(H,R,kal); ORT[ad]=P1[:,ANA].mean(0)-P1[:,0].mean(0)*[1,0,1]
        for FF in(8,10,12,15,20,24,30):
            n=max(4,round(sn*FF)+(0 if dg else 1)); q,k=seyrek(Q[:,ANA],kal,T,n,dg); a=kucuk3(q); b=np.round(k*10000).astype('<i2'); qa,ka=geri(surek(ac3(a)),b/10000.,T,dg); D2=R.copy(); D2[:,ANA]=q2m(qa); er=np.linalg.norm(P1-fk(H,D2,ka),axis=2)[:,ANA]*1000; yak=P1[:,ANA][:,AYAK,1]<[.10,.05,.10,.05]; ea=er[:,AYAK][yak]
            if np.percentile(er,99)<=8 and (not len(ea) or np.percentile(ea,98)<=2.5): break
        pf,_=seyrek(loc,kal,T,max(4,round(sn*8)),dg) if oyn else (ort[None],0); c=kucuk3(pf); J['klip'][ad]=dict(ofs=len(buf),n=n,pn=len(pf),sn=round(sn,4),v=[round(float(x),4) for x in z['v']],dongu=int(dg),yuru=int(z['yuru']),kaynak=OZ.get(ad,{}).get('kaynak') or '',**bil); buf+=a.tobytes()+b.tobytes()+c.tobytes(); hata.append((ad,np.percentile(er,99),np.percentile(ea,98) if len(ea) else 0)); kare+=n
    # geçiş: ayakları (≤ 9 cm) ve ortalama duruşu (≤ 16 cm) yakın olan, aynı biçimde duran ya da yürüyen en yakın 6 klip; karıştırınca ayak sürtmez
    for ad,k in J['klip'].items():
        u=[(float(np.linalg.norm(ORT[ad]-ORT[g],axis=1).mean()),g) for g in ORT if g!=ad and J['klip'][g]['yuru']==k['yuru'] and J['klip'][g]['dongu'] and not (J['klip'][g]['cinsiyet'] and k['cinsiyet'] and J['klip'][g]['cinsiyet']!=k['cinsiyet']) and np.linalg.norm((ORT[ad]-ORT[g])[AYAK],axis=1).max()<.09]
        k['gecis']=k['gecis'] or [g for m,g in sorted(u) if m<.16][:6]
    open(C+'hareket.bin.yeni','wb').write(buf); js=json.dumps(J,separators=(',',':'),ensure_ascii=False); open(C+'hareket.json.yeni','w').write(js); os.replace(C+'hareket.bin.yeni',C+'hareket.bin'); os.replace(C+'hareket.json.yeni',C+'hareket.json'); hata.sort(key=lambda x:-x[1])
    print(f"{len(J['klip'])} klip, {top:.0f} sn, {kare} kare, bin {len(buf)/1024:.0f} KB (gzip {len(gzip.compress(bytes(buf)))/1024:.0f} KB), json {len(js)/1024:.0f} KB (gzip {len(gzip.compress(js.encode()))/1024:.1f} KB)"); print('en kötü eklem p99 mm:',[(h[0],round(h[1],1)) for h in hata[:6]]); print('üretilmemiş:',yok,'tabloda yok:',[d[:-4] for d in sorted(os.listdir(CIK)) if d.endswith('.npz') and d[:-4] not in BILGI])
