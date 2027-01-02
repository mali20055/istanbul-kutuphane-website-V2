"""Ayak çözücü: basan ayak yerde çözümsel olarak durur (kayma sıfır), havadaki ayak kaydın yolunu izler ama iki ucu basışa oturur.
Basış: topuk dönme noktası (burun yukarı) → düz → parmak kökü dönme noktası (topuk yukarı, parmak yerde düz).
Havada: taban noktaları en az `acik` metre yukarıda; burun yere sürtmez. Kalça, basan bacak doğrulacak yüksekliğe çıkar."""
from aktar import *
UZAN,DIK=.9993,.9985          # bacağın en çok / hedef uzaması (1 = dümdüz); dinlenme duruşu .9985
def parca(m):
    i=0; n=len(m); o=[]
    while i<n:
        if not m[i]: i+=1; continue
        j=i
        while j<n and m[j]: j+=1
        o.append((i,j)); i=j
    return o
def sicrama(s,esik=9.,tur=2):
    """Tek iki karelik sıçramaları komşularından onarır, sonra çok hafif yumuşatır (σ 0,7 kare)."""
    dg=s.get('dongu',True); T=s['T']; kat=3 if dg else 1; Q=surek(m2q(np.concatenate([s['D']]*kat))); N=len(Q); say=0
    for w in (1,2)[:tur]:
        a,b=Q[np.maximum(np.arange(N)-w,0)],Q[np.minimum(np.arange(N)+w,N-1)]; o=slerp(a,b,np.full(Q.shape[:2],.5)); f=np.degrees(2*np.arccos(np.clip(np.abs((o*Q).sum(-1)),0,1))); k=np.median(f,0)*6; m=(f>esik)&(f>k); m[:w]=m[N-w:]=False; say+=int(m.sum()//kat); Q=np.where(m[...,None],o,Q)
    Q=surek(Q); Q=nrm(duz(Q,.7)); D=q2m(Q); s=dict(s); s['D']=D[T:2*T] if dg else D
    K=np.concatenate([s['kal']]*kat); K=duz(K,.7); s['kal']=K[T:2*T] if dg else K; s['onarilan']=say; return s
def zeni(z_t,z_p,enaz):
    """topuk vuruşu: topuk kalçaya göre en önde; parmak ayrılışı: parmak en arkada"""
    def tepe(x):
        o=[]; n=len(x)
        for i in range(1,n-1):
            a,b=max(0,i-enaz),min(n,i+enaz+1)
            if x[i]==x[a:b].max() and x[i]>x[i-1] and np.ptp(x[a:b])>.06: o.append(i)
        return o
    return tepe(z_t),tepe(-z_p)
KOPUS=1.3   # m/sn: parmak kökü bundan hızlı gidiyorsa koşan ayak yerden kalkmıştır (yoksa kilit ayağı geride tutar, leğen çöker)
def coz(H,ix,s,tip='yer',acik=.034,dik=DIK,uzan=UZAN,yerlestir=None,kaldir=True,oluk=6.,cok=None):
    """tip: yuru | kos | yer (adım atabilir) | sabit (iki ayak hep yerde)"""
    p0=H['p0']; dg=s.get('dongu',True); T=s['T']; f=s['fps']; kat=5 if dg else 1; N=kat*T; o=2*T if dg else 0; t=(np.arange(N)-o)/f   # beş dönem: ortadakinin iki yanında da eksiksiz bir adım bulunur
    v=s['v']; yol=v*t[:,None]; dn=lambda x:np.concatenate([x]*kat); D=dn(s['D']).copy(); kal=dn(s['kal'])+yol; bil=dn(s['bil'])+yol[:,None]; TB=dn(s['tb']|s['tt']); hb=p0[ix['foot_l'],1]; cik={}; temas=np.zeros((N,2),bool); bilgi={}
    for q,S in enumerate('lr'):
        fi,ti=ix[f'foot_{S}'],ix[f'ball_{S}']; b=p0[ti]-p0[fi]; hp=np.array([0,-hb,-.045]); uc=np.array([b[0],-hb,b[2]+.065]); a=bil[:,q].copy(); R=D[:,fi]; on=R[:,:,2]; pit=np.degrees(np.arcsin(np.clip(on[:,1],-1,1))); ya=np.unwrap(np.arctan2(on[:,0],on[:,2])); g=1 if S=='l' else -1
        if tip in('yuru','kos'):
            tz=(a+np.einsum('nab,b->na',R,hp)-kal)[:,2]; pz=(a+np.einsum('nab,b->na',R,b)-kal)[:,2]; hs,to=zeni(duz(tz[:,None],1.)[:,0],duz(pz[:,None],1.)[:,0],int((.28 if tip=='yuru' else .18)*f)); seg=[]
            for i in hs:
                j=next((k for k in to if k>i+3),None)
                if j is not None and not any(i<h<j for h in hs): seg.append((i,j))
            # Zeni anları ayak ile kalçanın aynı hızda olduğu anlardır; gerçek basış, ayak yerde durunca başlar
            ht=np.linalg.norm(np.gradient(a+np.einsum('nab,b->na',R,hp),axis=0),axis=1)*f; hp_=np.linalg.norm(np.gradient(a+np.einsum('nab,b->na',R,b),axis=0),axis=1)*f; s2=[]; es=.35+.15*abs(v[2])
            for i,j in seg:
                if tip=='kos': s2.append((i,j)); continue
                i0,j0=i,j; en=max(2,int(.14*f))
                while i<i0+en and ht[i]>es: i+=1
                while j>j0-en and hp_[j-1]>es: j-=1
                if j-i>4: s2.append((i,j))
            seg=s2
            if tip=='kos':   # koşuda basış yüksekliğe göre: en alçak andan iki yana
                y=np.minimum((a+np.einsum('nab,b->na',R,hp))[:,1],(a+np.einsum('nab,b->na',R,b))[:,1]); s2=[]
                for i,j in seg:
                    m=i+int(y[i:j].argmin()); l=m
                    while l>i and m-l<.14*f and y[l-1]<y[m]+.035: l-=1
                    r=m
                    while r<min(j,N-1) and r-m<.16*f and y[r+1]<y[m]+.045 and hp_[r+1]<KOPUS: r+=1
                    s2.append((l,r+1) if r-l>=3 else (max(0,m-2),min(N,m+3)))
                seg=s2
            if not seg: raise ValueError('basış bulunamadı')
        elif tip=='sabit': seg=[(0,N)]
        else:
            m=TB[:,q].copy(); seg=parca(m) or [(0,N)]; seg=[(0 if i<3 else i,N if j>N-3 else j) for i,j in seg]
        A=np.full((N,3),np.nan); P=np.zeros(N); Y=np.zeros(N); don=pit.copy(); orta=[]
        for i,j in seg: k=(j-i)//4; orta+=list(pit[i+k:max(i+k+1,j-2*k)])
        kay=float(np.median(orta)); pit=pit-kay; Rm=np.einsum('nab,bc->nac',R,eks([1,0,0],np.radians(np.array(kay)))); RF=np.tile(np.eye(3),(N,1,1))
        for i,j in seg:
            temas[i:j,q]=True; k=(j-i)//4; w=slice(i+k,max(i+k+1,j-2*k)); ps=np.median(ya[w]) if yerlestir is None else g*yerlestir
            ps=g*float(np.clip(g*ps,np.radians(-4),np.radians(38 if tip!='yuru' else 20))); p=pit[i:j].copy()
            if tip in('yuru','kos'):   # topuk→düz→burun sırası; küçük eğimler sıfır
                n=j-i; x=np.arange(n)/max(1,n-1); on_=np.clip(p,0,24)*(1-yum((x-.06)/.22)); ar=np.clip(-p-oluk*.5,0,58)*yum((x-.42)/.22); ar=np.maximum.accumulate(ar); p=on_-ar
            elif tip=='sabit': p=np.zeros(j-i)
            else: p=-np.clip(-p-oluk*1.6,0,55)
            p=duz(p[:,None],.8)[:,0] if j-i>4 else p; Yw=roty(np.array(ps)); Rp=np.einsum('ab,nbc->nac',Yw,eks([1,0,0],np.radians(-p))); hW,bW=Yw@np.array([0,0,hp[2]]),Yw@np.array([b[0],0,b[2]]); of=np.where((p>0)[:,None],hW+[0,0,0]-np.einsum('nab,b->na',Rp,hp),bW+[0,p0[ti,1],0]-np.einsum('nab,b->na',Rp,b)); F=np.median((a[i:j]-of)[(j-i)//5:max((j-i)//5+1,(j-i)*3//4)],0)*[1,0,1]; A[i:j]=F+of; P[i:j]=p; Y[i:j]=ps; RF[i:j]=Rp
        # havada
        hava=parca(~temas[:,q]); Rb=np.zeros(N)   # Rb: parmak kemiğinin ayağa göre eğimi (derece, + yukarı)
        Rb[temas[:,q]]=-np.minimum(P[temas[:,q]],0)
        for i,j in hava:
            n=j-i
            if i==0 or j==N:   # dönemin dışı; ortadaki döneme girmez
                k=j if i==0 else i-1
                if 0<=k<N: A[i:j]=A[k]; Y[i:j]=Y[k]; Rb[i:j]=Rb[k]; RF[i:j]=RF[k]
                continue
            u=np.arange(1,n+1)/(n+1); yw=.55 if tip!='kos' else .35; ph=u*(1-yw)+yw*(3*u*u-2*u**3); kk=i-1+ph*(n+1); k0=np.clip(kk.astype(int),0,N-2); w=(kk-k0)[:,None]; am=a[k0]*(1-w)+a[k0+1]*w; qm=slerp(m2q(Rm[k0]),m2q(Rm[k0+1]),w[:,0]); e=yum(ph)[:,None]; c0,c1=A[i-1]-a[i-1],A[j]-a[j]; x=am+c0*(1-e)+c1*e; dy=(Y[j]-Y[i-1]+np.pi)%(2*np.pi)-np.pi; yy=Y[i-1]+dy*e[:,0]; q0,q1=m2q(RF[i-1]@Rm[i-1].T),m2q(RF[j]@Rm[j].T); Rp=q2m(slerp(np.broadcast_to(q0,(n,4)),np.broadcast_to(q1,(n,4)),e[:,0]))@q2m(qm)
            rb=Rb[i-1]*(1-yum(u/.45)); rb=np.maximum(rb,8*np.sin(np.pi*u)); Ru=np.einsum('nab,nbc->nac',Rp,eks([1,0,0],np.radians(-rb))); bj=x+np.einsum('nab,b->na',Rp,b); alt=np.min([(x+np.einsum('nab,b->na',Rp,hp))[:,1],bj[:,1]-p0[ti,1],(bj+np.einsum('nab,b->na',Ru,[0,-p0[ti,1],.065]))[:,1]],0)
            hz=acik*(1. if n>6 else .7); k1,k2=(.10,.12) if tip=="kos" else (.20,.16); c=hz*np.minimum(yum(u/k1),yum((1-u)/k2)); ek=np.maximum(0,c-alt); r=np.array([ek[max(0,q_-1):q_+2].max() for q_ in range(n)]); ek=np.maximum(ek,duz(np.concatenate([[0],r,[0]])[:,None],1.)[1:-1,0]); x[:,1]+=ek; A[i:j]=x; RF[i:j]=Rp; Y[i:j]=yy; Rb[i:j]=rb
        Rf=RF; D[:,fi]=Rf; D[:,ti]=np.einsum('nab,nbc->nac',Rf,eks([1,0,0],np.radians(-Rb))); cik[S]=(A,Rf,Y)
    l=[(np.linalg.norm(p0[ix[f'calf_{S}']]-p0[ix[f'thigh_{S}']]),np.linalg.norm(p0[ix[f'foot_{S}']]-p0[ix[f'calf_{S}']])) for S in'lr']; pv=ix['pelvis']
    def izin(oran,hep=False):
        o=np.full(N,9.)
        for q,S in enumerate('lr'):
            hp=np.einsum('nab,b->na',D[:,pv],p0[ix[f'thigh_{S}']]-p0[pv]); A=cik[S][0]; d=(kal+hp-A)[:,[0,2]]; y=A[:,1]-hp[:,1]+np.sqrt(np.maximum((sum(l[q])*oran)**2-(d**2).sum(1),1e-4)); m=temas[:,q]|hep; o[m]=np.minimum(o[m],y[m])
        return o
    if kaldir:
        iz=izin(dik); m=iz<8; fark=(iz-kal[:,1])[m]
        if tip=='sabit' and dik>=.997:   # duran kişi: yük binen bacak dik, öteki kendiliğinden bükülür
            h=duz(iz[:,None],f*.12)[:,0]; kal[:,1]=np.minimum(iz,h)
        elif m.any(): kal[:,1]+=np.clip(np.percentile(fark,40 if tip in('yuru','kos') else 12),-.08,.09)
    if cok is not None: kal[:,1]-=dn(cok)   # diz yaylanması
    iz=izin(uzan,True); ek=np.maximum(0,kal[:,1]-iz)
    if ek.max()>1e-5: r=np.array([ek[max(0,i-2):i+3].max() for i in range(N)]); kal[:,1]-=np.maximum(ek,duz(r[:,None],1.2)[:,0])
    for q,S in enumerate('lr'):
        th,ca=ix[f'thigh_{S}'],ix[f'calf_{S}']; A,Rf,Y=cik[S]; hp=kal+np.einsum('nab,b->na',D[:,pv],p0[th]-p0[pv]); l1,l2=l[q]; d1=np.einsum('nab,b->na',D[:,th],p0[ca]-p0[th]); d2_=np.einsum('nab,b->na',D[:,ca],p0[ix[f'foot_{S}']]-p0[ca]); u0=nrm(d1+d2_); kd=d1-(d1*u0).sum(1,keepdims=True)*u0; ile=np.stack([np.sin(Y),0*Y,np.cos(Y)],1); dd=A-hp; m=np.linalg.norm(dd,axis=1,keepdims=True); u=dd/m; m2=np.minimum(m,(l1+l2)*.9997); dkk=lambda x:x-(x*u).sum(1,keepdims=True)*u; kut=nrm(dkk(kd)+.07*nrm(dkk(ile)))
        kut=nrm(dkk(duz(kut,1.))); c=np.clip((l1*l1+m2**2-l2*l2)/(2*l1*m2),-1,1); kn=u*l1*c+kut*l1*np.sqrt(1-c**2); yan0=nrm(np.cross([0,0,1.],p0[ix[f'foot_{S}']]-p0[th])); yan=nrm(np.cross(kut,u))
        # menteşe: uyluk ve baldır aynı diz eksenini paylaşır
        def cer(x,y): x=nrm(x); z=nrm(np.cross(x,y)); return np.stack([x,np.cross(z,x),z],-1)
        u1,f1=p0[ca]-p0[th],p0[ix[f'foot_{S}']]-p0[ca]; k0=nrm(np.cross(u1,np.cross(f1,u1)*-1)); ek0=nrm(np.cross(u1,f1)); D[:,th]=cer(kn,np.broadcast_to(0,kn.shape)+yan)@cer(u1,-ek0 if (ek0@yan0)<0 else ek0).T; D[:,ca]=cer(u*m2-kn,yan)@cer(f1,-ek0 if (ek0@yan0)<0 else ek0).T
    m=slice(o,o+T); r=dict(s); r.update(D=D[m],kal=kal[m]-yol[m],tb=temas[m],tt=temas[m]); return r
def kayma(H,ix,D,kal,v,sn,dongu=True,esik=.025):
    """Hız süzgeci OLMADAN: topuk ya da parmak kökü iki ardışık karede de `esik`in altındaysa yatay hızı (cm/sn): ortalama, %95, en alçak nokta (cm)"""
    P=fk(H,D,kal); n=len(D); dt=sn/n if dongu else sn/(n-1); p0=H['p0']; L=[]; al=9.
    for S in 'lr':
        fi,ti=ix[f'foot_{S}'],ix[f'ball_{S}']; X=[P[:,fi]+np.einsum('nab,b->na',D[:,fi],[0,-p0[fi,1],-.045]),P[:,ti]+np.einsum('nab,b->na',D[:,ti],[0,-p0[ti,1],0])]
        for x in X:
            y=np.concatenate([x,x[:1]]) if dongu else x; d=(y[1:]-y[:-1])+np.asarray(v)*dt; m=(y[1:,1]<esik)&(y[:-1,1]<esik); L+=list(np.linalg.norm(d[m][:,[0,2]],axis=1)/dt*100); al=min(al,x[:,1].min())
    L=np.array(L) if L else np.zeros(1); return round(float(L.mean()),2),round(float(np.percentile(L,95)),1),round(al*100,1)
