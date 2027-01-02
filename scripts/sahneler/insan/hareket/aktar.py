"""Hareket aktarımı: BVH/GLB kaynağı → 'game_engine' (53 kemik) iskelet.
Gösterim: her kemik için DÜNYA DÖNÜŞ FARKI D = G·G0^T (duruşta birim). Böylece aynı duruşa sahip her gövdeye uyar.
Adımlar: kaynak → canon (D, kalça, bilek hedefi, temas) → döngü kes/harmanla → ayak kilidi → bacak IK → kare dizisi."""
import numpy as np, sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bvh import BVH,NPZ
import glbklip
# ---- küçük cebir
def nrm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def q2m(q):
    x,y,z,w=np.moveaxis(q,-1,0); return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1).reshape(q.shape[:-1]+(3,3))
def m2q(m):
    t=np.stack([1+m[...,0,0]-m[...,1,1]-m[...,2,2],1-m[...,0,0]+m[...,1,1]-m[...,2,2],1-m[...,0,0]-m[...,1,1]+m[...,2,2],1+m[...,0,0]+m[...,1,1]+m[...,2,2]],-1); k=t.argmax(-1)
    a,b,c=m[...,2,1]-m[...,1,2],m[...,0,2]-m[...,2,0],m[...,1,0]-m[...,0,1]; d,e,f=m[...,0,1]+m[...,1,0],m[...,0,2]+m[...,2,0],m[...,1,2]+m[...,2,1]
    Q=np.stack([np.stack([t[...,0],d,e,a],-1),np.stack([d,t[...,1],f,b],-1),np.stack([e,f,t[...,2],c],-1),np.stack([a,b,c,t[...,3]],-1)],-2)
    return nrm(np.take_along_axis(Q,k[...,None,None].repeat(4,-1),-2)[...,0,:])
def surek(q):  # zaman boyunca işaret sürekliliği
    q=q.copy(); s=np.sign((q[1:]*q[:-1]).sum(-1)); s[s==0]=1; q[1:]*=np.cumprod(s,0)[...,None]; return q
def slerp(a,b,w):
    w=np.asarray(w)[...,None]; d=(a*b).sum(-1,keepdims=True); b=np.where(d<0,-b,b); d=np.abs(d).clip(0,1); th=np.arccos(d); s=np.sin(th)
    return nrm(np.where(s<1e-4,a*(1-w)+b*w,(np.sin((1-w)*th)*a+np.sin(w*th)*b)/np.maximum(s,1e-9)))
def minrot(a,b):  # a yönünü b yönüne çeviren en küçük dönüş
    a,b=nrm(a),nrm(b); v=np.cross(a,b); c=(a*b).sum(-1); K=np.zeros(v.shape[:-1]+(3,3)); K[...,0,1],K[...,0,2],K[...,1,2]=-v[...,2],v[...,1],-v[...,0]; K[...,1,0],K[...,2,0],K[...,2,1]=v[...,2],-v[...,1],v[...,0]
    return np.eye(3)+K+K@K/np.maximum(1+c,1e-6)[...,None,None]
def roty(a): a=np.asarray(a,float); c,s=np.cos(a),np.sin(a); m=np.zeros(a.shape+(3,3)); m[...,0,0]=c;m[...,0,2]=s;m[...,2,0]=-s;m[...,2,2]=c;m[...,1,1]=1; return m
def eks(ax,a):  # eksen-açı
    ax=nrm(np.asarray(ax,float)); a=np.asarray(a,float); return q2m(np.concatenate([ax*np.sin(a/2)[...,None],np.cos(a/2)[...,None]],-1))
def yaw(m): return np.arctan2(m[...,0,2],m[...,2,2])   # +Z'nin yatay yönü
def duz(x,s):  # gauss, zaman ekseni 0, uçlar yansır
    if s<=0: return x
    r=int(3*s+.5); k=np.exp(-.5*(np.arange(-r,r+1)/s)**2); k/=k.sum(); y=np.concatenate([x[1:r+1][::-1],x,x[-r-1:-1][::-1]]) if len(x)>r+1 else np.concatenate([x[:1].repeat(r,0),x,x[-1:].repeat(r,0)])
    return np.stack([np.tensordot(k,y[i:i+2*r+1],(0,0)) for i in range(len(x))])
def yum(t): t=np.clip(t,0,1); return t*t*(3-2*t)
PAR=['thumb','index','middle','ring','pinky']
# ---- kaynak iskelet adları
CMU={'pelvis':'Hips','spine_01':'LowerBack','spine_02':'Spine','spine_03':'Spine1','neck_01':'Neck1','head':'Head'}
ACC={'pelvis':'Hips','spine_01':'ToSpine','spine_02':'Spine','spine_03':'Spine1','neck_01':'Neck','head':'Head'}
STL={'pelvis':'Hips','spine_01':'Chest','spine_02':'Chest2','spine_03':'Chest4','neck_01':'Neck','head':'Head'}
ZAN={'pelvis':'Hips','spine_01':'Spine1','spine_02':'Spine2','spine_03':'Spine3','neck_01':'Neck','head':'Head'}
for s,S in(('l','Left'),('r','Right')):
    for D in(CMU,ACC,ZAN):
        D.update({f'clavicle_{s}':S+'Shoulder',f'upperarm_{s}':S+'Arm',f'lowerarm_{s}':S+'ForeArm',f'hand_{s}':S+'Hand',f'thigh_{s}':S+'UpLeg',f'calf_{s}':S+'Leg',f'foot_{s}':S+'Foot',f'ball_{s}':S+'ToeBase'})
    STL.update({f'clavicle_{s}':S+'Collar',f'upperarm_{s}':S+'Shoulder',f'lowerarm_{s}':S+'Elbow',f'hand_{s}':S+'Wrist',f'thigh_{s}':S+'Hip',f'calf_{s}':S+'Knee',f'foot_{s}':S+'Ankle',f'ball_{s}':S+'Toe'})
    ZAN[f'clavicle_{s}']=S+'Shoulder2'
    for p in PAR:
        for i in(1,2,3): ZAN[f'{p}_0{i}_{s}']=f'{S}Hand{p.capitalize()}{i}'
    for D in(ACC,): pass
UAL2={k:k for k in['pelvis','spine_01','spine_02','spine_03','neck_01']}|{'head':'Head'}
for s in'lr': UAL2|={k:k for k in[f'{b}_{s}' for b in('clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball')]+[f'{p}_0{i}_{s}' for p in PAR for i in(1,2,3)]}
UAL1={'pelvis':'DEF-hips','spine_01':'DEF-spine.001','spine_02':'DEF-spine.002','spine_03':'DEF-spine.003','neck_01':'DEF-neck','head':'DEF-head'}
for s in'lr':
    S=s.upper(); UAL1|={f'clavicle_{s}':f'DEF-shoulder.{S}',f'upperarm_{s}':f'DEF-upper_arm.{S}',f'lowerarm_{s}':f'DEF-forearm.{S}',f'hand_{s}':f'DEF-hand.{S}',f'thigh_{s}':f'DEF-thigh.{S}',f'calf_{s}':f'DEF-shin.{S}',f'foot_{s}':f'DEF-foot.{S}',f'ball_{s}':f'DEF-toe.{S}'}|{f'{p}_0{i}_{s}':f"DEF-{'' if p=='thumb' else 'f_'}{p}.0{i}.{S}" for p in PAR for i in(1,2,3)}
class Kaynak:
    """G (F,J,3,3) dünya dönüşü, X (F,J,3) metre; G0,X0 başvuru duruşu (+Z'ye bakan)."""
    def __init__(s,yol,klip=None,ref=None):
        if yol.endswith('.glb'): s._glb(yol,klip); return
        b=NPZ(yol) if yol.endswith('.npz') else BVH(yol); R,P=b.coz(); G,X=b.ik(R,P); s.fps=b.fps; s.ad=list(map(str,b.ad)); ust=b.ust
        if 'LHipJoint' in s.ad: s.tur='cmu'; s.es=CMU; ol=.056444; s.G0,s.X0=G[0],X[0]*ol; s.G,s.X=G[1:],X[1:]*ol
        elif 'ToSpine' in s.ad:
            s.tur='accad'; s.es=ACC; ol=.01; s.G,s.X=G,X*ol
            r=Kaynak._accref(ref or yol); s.G0,s.X0=r
        elif 'Chest4' in s.ad: s.tur='100style'; s.es=STL; ol=.01; s.G,s.X=G,X*ol; s.G0,s.X0=Kaynak._sifir(b,ol)
        else: s.tur='zanaat'; s.es=ZAN; ol=.01; s.G,s.X=G,X*ol; s.G0,s.X0=Kaynak._sifir(b,ol)
        s.yol=yol
    @staticmethod
    def _sifir(b,ol):
        J=len(b.ad); G,X=b.ik(np.tile(np.eye(3),(1,J,1,1)),np.concatenate([np.zeros((1,1,3)),b.ofs[None,1:]],1)); return G[0],X[0]*ol
    @staticmethod
    def _accref(yol):  # ayakta duran ilk kareyi +Z'ye çevir
        b=BVH(yol) if yol.endswith('bvh') else NPZ(yol); R,P=b.coz(); G,X=b.ik(R,P); ad=list(map(str,b.ad)); k=0
        h=X[k,ad.index('LeftUpLeg')]-X[k,ad.index('RightUpLeg')]; Y=roty(np.arctan2(h[2],h[0])); return Y@G[k],(X[k]@Y.T)*.01
    def _glb(s,yol,klip):
        j,B=glbklip.oku(yol); N=j['nodes']; par=[-1]*len(N)
        for i,n in enumerate(N):
            for c in n.get('children',[]): par[c]=i
        sk=j['skins'][0]['joints']; s.ad=[N[i]['name'] for i in sk]; a=next(a for a in j['animations'] if a['name']==klip); s.fps=30.; son=0; kan={}
        for c in a['channels']:
            sm=a['samplers'][c['sampler']]; t=glbklip.acc(j,B,sm['input'])[:,0]; v=glbklip.acc(j,B,sm['output']).astype(float); kan[c['target']['node'],c['target']['path']]=(t,v,sm.get('interpolation')); son=max(son,t[-1])
        F=int(round(son*30))+1; T=np.arange(F)/30
        def orn(n,p,d):
            if (n,p) not in kan: return np.tile(np.array(N[n].get(p,d),float),(F,1))
            t,v,_=kan[n,p]; 
            if p=='rotation': v=surek(nrm(v))
            o=np.stack([np.interp(T,t,v[:,k]) for k in range(v.shape[1])],1); return nrm(o) if p=='rotation' else o
        memo={}
        def dunya(n,an):
            if n<0: return np.eye(3)[None],np.zeros((1,3))
            if (n,an) in memo: return memo[n,an]
            Gp,Xp=dunya(par[n],an)
            if an: r,p=q2m(orn(n,'rotation',[0,0,0,1])),orn(n,'translation',[0,0,0])
            else: r,p=q2m(np.array(N[n].get('rotation',[0,0,0,1]),float))[None],np.array(N[n].get('translation',[0,0,0]),float)[None]
            memo[n,an]=(Gp@r,Xp+np.einsum('fab,fb->fa',np.broadcast_to(Gp,(len(p),3,3)),p)); return memo[n,an]
        s.G=np.stack([np.broadcast_to(dunya(i,True)[0],(F,3,3)) for i in sk],1); s.X=np.stack([np.broadcast_to(dunya(i,True)[1],(F,3)) for i in sk],1)
        # duruş: skin ters bağlama matrisinden
        ib=glbklip.acc(j,B,j['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); bm=np.linalg.inv(ib); s.G0=bm[:,:3,:3]/np.linalg.norm(bm[:,:3,:3],axis=1,keepdims=True); s.X0=bm[:,:3,3]
        s.tur='ual'; s.es=UAL1 if s.ad[1].startswith('DEF') else UAL2; s.yol=yol+'#'+klip
    def i(s,a): return s.ad.index(s.es[a]) if a in s.es and s.es[a] in s.ad else -1
class Canon:
    """Hedef iskelet uzayında ham hareket (henüz kilitlenmemiş)."""
    def __init__(s,k,H,duzelt_bas=True):
        ad=H['ad'];p0=H['p0'];J=len(ad); ix={a:i for i,a in enumerate(ad)}; s.H=H; s.ix=ix; F=len(k.X); s.fps=k.fps; s.k=k
        I=k.i; X,G,X0,G0=k.X,k.G,k.X0,k.G0
        # 1) başvuru duruşlarını hizala
        A=np.tile(np.eye(3),(J,1,1)); cocuk={'clavicle':'upperarm','upperarm':'lowerarm','lowerarm':'hand','thigh':'calf','calf':'foot'}
        for S in'lr':
            on=np.eye(3)
            for b in('clavicle','upperarm','lowerarm'):
                a,c=f'{b}_{S}',f'{cocuk[b]}_{S}'; ds=X0[I(c)]-X0[I(a)]
                if b=='clavicle': ds=ds*[1,0,0]+[0,np.linalg.norm(ds)*(p0[ix[c]]-p0[ix[a]])[1]/abs((p0[ix[c]]-p0[ix[a]])[0]),0] if k.tur!='ual' else p0[ix[c]]-p0[ix[a]]   # köprücük: yalnız dönüş farkı
                A[ix[a]]=minrot(on@(p0[ix[c]]-p0[ix[a]]),ds)@on; on=A[ix[a]] if b!='clavicle' else np.eye(3)
            el=I(f'middle_01_{S}'); dt=p0[ix[f'middle_01_{S}']]-p0[ix[f'hand_{S}']]
            if el>=0: A[ix[f'hand_{S}']]=minrot(on@dt,X0[el]-X0[I(f'hand_{S}')])@on
            else: A[ix[f'hand_{S}']]=minrot(on@dt,X0[I(f'hand_{S}')]-X0[I(f'lowerarm_{S}')])@on   # parmaksız kaynak: el kolun devamı
            for p in PAR:
                o2=A[ix[f'hand_{S}']]
                for i in(1,2,3):
                    a=ix[f'{p}_0{i}_{S}']; A[a]=o2
                    if I(f'{p}_0{i}_{S}')>=0 and i<3:
                        c=ix[f'{p}_0{i+1}_{S}']; A[a]=o2=minrot(o2@(p0[c]-p0[a]),X0[I(ad[c])]-X0[I(ad[a])])@o2
            on=np.eye(3)
            for b in('thigh','calf'):
                a,c=f'{b}_{S}',f'{cocuk[b]}_{S}'; A[ix[a]]=minrot(on@(p0[ix[c]]-p0[ix[a]]),X0[I(c)]-X0[I(a)])@on; on=A[ix[a]]
            d=(X0[I(f'ball_{S}')]-X0[I(f'foot_{S}')])*[1,0,1]; e=(p0[ix[f'ball_{S}']]-p0[ix[f'foot_{S}']])*[1,0,1]; A[ix[f'foot_{S}']]=A[ix[f'ball_{S}']]=minrot(e,d)
        D=np.tile(np.eye(3),(F,J,1,1)); var=np.zeros(J,bool)
        for a in ad:
            i=I(a)
            if i>=0: D[:,ix[a]]=G[:,i]@G0[i].T@A[ix[a]]; var[ix[a]]=True
        # boyun: iki kemik varsa ortala
        for j in range(J):
            u=H['ust'][j]
            if not var[j] and u>=0: D[:,j]=D[:,u]
        D[:,0]=np.eye(3)
        import kol; kol.kaynak_kol(s,k,D)   # dirsek menteşesi, bilek nötrü ve sınırı
        # 2) ölçek, zemin, ayak
        bc=lambda X,f:np.linalg.norm(X[f('calf_l')]-X[f('thigh_l')],axis=-1)+np.linalg.norm(X[f('foot_l')]-X[f('calf_l')],axis=-1)
        s.ol=ol=bc(p0,lambda a:ix[a])/bc(X0,I); Y=X*ol
        s.hb=hb=p0[ix['foot_l'],1]; bil=np.stack([Y[:,I('foot_l')],Y[:,I('foot_r')]],1); par=np.stack([Y[:,I('ball_l')],Y[:,I('ball_r')]],1)
        hz=lambda q:np.linalg.norm(np.gradient(q,axis=0),axis=-1)*k.fps
        vb,vp=hz(bil),hz(par); yer=vb<.25
        taban=np.percentile(bil[...,1][yer],20) if yer.sum()>5 else bil[...,1].min(); tp=np.percentile(par[...,1][vp<.3],20) if (vp<.3).sum()>5 else par[...,1].min()
        s.zem=taban-hb
        s.bil=bil-[0,s.zem,0]
        # düz basarken ayak eğimi: kaynağın sabit sapmasını sıfırla
        fi=[ix['foot_l'],ix['foot_r']]; s.temasB=np.zeros((F,2),bool); s.temasT=np.zeros((F,2),bool)
        for q in(0,1):
            f=fi[q]; duzb=(vb[:,q]<.2)&(vp[:,q]<.2)&(bil[:,q,1]<taban+.025)&(par[:,q,1]<tp+.02)
            if duzb.sum()>4:
                E=D[duzb,f]; E=np.swapaxes(roty(yaw(E)),-1,-2)@E; U,_,Vt=np.linalg.svd(E.mean(0)); C=U@Vt; D[:,f]=D[:,f]@C.T; D[:,f+1]=D[:,f+1]@C.T
            s.temasB[:,q]=(vb[:,q]<.45)&(bil[:,q,1]<taban+.035); s.temasT[:,q]=(vp[:,q]<.45)&(par[:,q,1]<tp+.03)
        for t in(s.temasB,s.temasT):
            for q in(0,1): t[:,q]=Canon._temizle(t[:,q],max(2,int(.1*k.fps)))
        hc=(Y[:,I('thigh_l')]+Y[:,I('thigh_r')])/2-[0,s.zem,0]; h0=(p0[ix['thigh_l']]+p0[ix['thigh_r']])/2
        s.kal=hc-np.einsum('fab,b->fa',D[:,ix['pelvis']],h0-p0[ix['pelvis']]); s.D=D; s.var=var; s.F=F
    @staticmethod
    def _temizle(t,n):
        t=t.copy()
        for v in(False,True):   # önce kısa boşluk kapat, sonra kısa teması sil
            i=0
            while i<len(t):
                j=i
                while j<len(t) and t[j]==t[i]: j+=1
                if t[i]==v and j-i<(n if v else n) and i>0 and j<len(t): t[i:j]=not v
                i=j
        return t
def fk(H,D,kal):
    """D (F,J,3,3), kalça (F,3) → eklem yerleri"""
    p0=H['p0']; P=np.zeros(D.shape[:2]+(3,)); 
    for j,u in enumerate(H['ust']):
        if u<0: P[:,j]=p0[j]
        elif H['ad'][j]=='pelvis': P[:,j]=kal
        else: P[:,j]=P[:,u]+np.einsum('fab,b->fa',D[:,u],p0[j]-p0[u])
    return P
# ---- döngü
def ozn(c,dunya=False):
    """duruş özniteliği: eklem yerleri (kalçaya göre, yönden arınmış) + hız"""
    ix=c.ix; P=fk(c.H,c.D,c.kal); Y=yaw(c.D[:,ix['pelvis']]); Yr=np.swapaxes(roty(Y),-1,-2)
    L=[ix[a] for a in('head','spine_03','lowerarm_l','lowerarm_r','hand_l','hand_r','calf_l','calf_r','foot_l','foot_r','ball_l','ball_r')]
    Q=P[:,L] if dunya else np.einsum('fab,fjb->fja',Yr,P[:,L]-P[:,:1]-np.stack([c.kal[:,0],0*c.kal[:,0],c.kal[:,2]],1)[:,None])
    w=np.array([1,1,.8,.8,.7,.7,1,1,1.6,1.6,1.2,1.2])[:,None]; V=np.gradient(Q,axis=0)*c.fps
    return np.concatenate([(Q*w).reshape(len(Q),-1),(V*w*.12).reshape(len(Q),-1)],1),P,Y
def dongu_bul(c,tmin,tmax,yuru,bas=0,son=None,harman=.2,n=1,adim=1,vmin=.45):
    f=c.fps; S,P,Y=ozn(c,dunya=not yuru); b=int(harman*f)+1; i0=max(b,int(bas*f)); i1=min(len(S)-1,int(son*f) if son else 10**9); Yu=np.unwrap(Y); en=[]
    for T in range(int(tmin*f),int(tmax*f)+1):
        I=np.arange(i0,i1-T,adim)
        if len(I)==0: continue
        d=((S[I+T]-S[I])**2).sum(1)+.5*((S[np.maximum(I-2,0)+T]-S[np.maximum(I-2,0)])**2).sum(1)
        if yuru:
            dy=np.abs(Yu[I+T]-Yu[I]); kat=c.kal[I+T]-c.kal[I]; yon=np.arctan2(kat[:,0],kat[:,2]); hz=np.linalg.norm(kat[:,[0,2]],axis=1)/(T/f); yy=np.stack([np.cos(yon),-np.sin(yon)],1); ara=sum(np.abs(((c.kal[I+T*k//8]-c.kal[I])[:,[0,2]]*yy).sum(1)) for k in range(1,8))/7; d+=2*dy**2+.6*(1-np.cos(yon-Y[I]))+8*np.maximum(ara-.03,0)**2+np.where(hz<vmin,9,0)
        else: d+=2.*((c.bil[I+T]-c.bil[I])**2).sum((1,2))
        k=np.argsort(d)[:4]; en+=[(float(np.sqrt(d[q])/(1 if yuru else 1)),int(I[q]),T) for q in k]
    en.sort(); return en[:max(n,1)]
def kes(c,i,T,yuru,harman=.2):
    """[i,i+T) → dönemsel dizi. Dönüş: D,kal,bil,temas (T kare), v (m/sn, +Z)"""
    f=c.fps; B=int(harman*f); ix=c.ix; J=slice(i,i+T); on=np.arange(i-B,i)   # sondaki B kare, baştan önceki B kareyle harmanlanır
    D=c.D; kal=c.kal; bil=c.bil; kt=kal[i+T]-kal[i]
    if yuru: a=np.arctan2(kt[0],kt[2])
    else: a=float(np.arctan2(np.sin(yaw(D[J,ix['pelvis']])).mean(),np.cos(yaw(D[J,ix['pelvis']])).mean())); 
    R=roty(-a); v=(R@kt)*[0,0,1]/(T/f) if yuru else np.zeros(3); t=np.arange(-B,T)/f
    o=np.array([kal[J,0].mean(),0,kal[J,2].mean()]) if not yuru else np.array([kal[i,0],0,kal[i,2]])
    dt=lambda x:np.einsum('ab,...b->...a',R,x-o); w=slice(i-B,i+T)
    K=dt(kal[w])-v*t[:,None]; L=dt(bil[w])-(v*t[:,None])[:,None]; Q=surek(m2q(R@D[w])); tb,tt=c.temasB[J],c.temasT[J]
    # doğrusal sapma (yan kayma/yön) giderme
    son_=np.linspace(0,1,T)[:,None]; w_=yum(np.arange(1,B+1)/(B+1)) if B else np.zeros(0)
    Kq,Lq,Qq=K[B:].copy(),L[B:].copy(),Q[B:].copy()
    if B:
        # K[:B] = başlangıçtan önceki kareler: t=-B..-1 ↔ hedef T-B..T-1
        Kq[T-B:]=Kq[T-B:]*(1-w_[:,None])+K[:B]*w_[:,None]; Lq[T-B:]=Lq[T-B:]*(1-w_[:,None,None])+L[:B]*w_[:,None,None]; Qq[T-B:]=slerp(Qq[T-B:],Q[:B],np.repeat(w_[:,None],Q.shape[1],1))
    if yuru:  # ortalama yanal yeri sıfırla, öndeki ortalamayı ortala
        m=Kq.mean(0)*[1,0,1]; Kq-=m; Lq-=m
    return dict(D=q2m(nrm(Qq)),kal=Kq,bil=Lq,tb=tb.copy(),tt=tt.copy(),v=v,T=T,fps=f,yuru=yuru)
def donem(x,n=3,dongu=True): return np.concatenate([x]*n,0) if dongu else np.concatenate([x[:1].repeat(len(x),0),x,x[-1:].repeat(len(x),0)],0)
def kilitle(H,ix,s,sabit=False,uzan=.995,dik=0):
    """Ayak teması: basan ayağı dünyada kilitler, bacağı IK ile yetiştirir. 3 dönemlik zaman çizgisinde çalışır, ortadakini döndürür."""
    p0=H['p0']; T=s['T']; f=s['fps']; v=s['v']; t=(np.arange(3*T)-T)/f; yol=(v*t[:,None]); dg=s.get('dongu',True); dn=lambda x:donem(x,3,dg); D=dn(s['D']).copy(); kal=dn(s['kal'])+yol; bil=dn(s['bil'])+yol[:,None]; B=dn(s['tb']).copy(); TT=dn(s['tt']).copy(); hb=p0[ix['foot_l'],1]; N=3*T
    olc={}
    for q,S in enumerate('lr'):
        fi,ti=ix[f'foot_{S}'],ix[f'ball_{S}']; ob=p0[ti]-p0[fi]; ob=np.array([ob[0],-hb,ob[2]]); oh=np.array([0,-hb,-.045]); a=bil[:,q].copy(); R=D[:,fi].copy()
        if sabit: B[:,q]=True; TT[:,q]=True
        # taban yönü: düz temasta yalnız dönme kalsın
        duzt=(B[:,q]&TT[:,q]).astype(float); w=np.clip(duz(duzt,1.3)*1.25-.12,0,1) if not sabit else np.ones(N)
        Yw=roty(yaw(R)); 
        if sabit: Yw[:]=roty(np.arctan2(np.sin(yaw(R)).mean(),np.cos(yaw(R)).mean()))
        R=q2m(slerp(m2q(R),m2q(Yw),w)); 
        # ayak ucu teması varken uç yerde: kilit noktası = uç; yalnız topuk varsa topuk
        uc=a+np.einsum('nab,b->na',R,ob); tk=a+np.einsum('nab,b->na',R,oh); C=np.full((N,3),np.nan)
        def bol(m):
            i=0
            while i<N:
                if not m[i]: i+=1; continue
                j=i
                while j<N and m[j]: j+=1
                yield i,j
                i=j
        for i,j in bol(TT[:,q]):
            g=uc[i:j].copy(); ic=g[max(0,(j-i)//4):max(1,(j-i)-(j-i)//4)] if j-i>3 else g; h=np.median(ic,0); h[1]=0; C[i:j]=h-g
        for i,j in bol(B[:,q]&~TT[:,q]):   # topuk vuruşu: ucun kilidine bağlan
            k=j if j<N and TT[j,q] else None
            if k is not None:
                # topuk, düz basıştaki topuk yerinde
                hd=(a+np.einsum('nab,b->na',R,oh)+np.nan_to_num(C))[min(k+1,N-1)]*[1,0,1]; C[i:j]=hd-tk[i:j]
            else: h=np.median(tk[i:j],0)*[1,0,1]; C[i:j]=h-tk[i:j]
        ok=~np.isnan(C[:,0])
        if ok.any():
            n=np.arange(N)
            # havada: düzeltmeyi yumuşak geçir
            for e in range(3): C[~ok,e]=np.interp(n[~ok],n[ok],C[ok,e])
            C2=C.copy()
            for i,j in bol(~ok):
                if i>0 and j<N: u=yum((n[i:j]-i+1)/(j-i+1))[:,None]; C2[i:j]=C[i-1]*(1-u)+C[j]*u
            C=C2
        else: C=np.zeros((N,3))
        a=a+C
        # yere girme yok
        for o in(ob,oh): d=(a+np.einsum('nab,b->na',R,o))[:,1]; a[:,1]+=np.maximum(0,-d)
        olc[S]=(a,R); D[:,fi]=R
        tw=roty(yaw(R)); wb=np.clip(duz(TT[:,q].astype(float),1.),0,1); D[:,ti]=q2m(slerp(m2q(R),m2q(tw),wb))
    # kalça: iki bacak da yetişsin
    l=[(np.linalg.norm(p0[ix[f'calf_{S}']]-p0[ix[f'thigh_{S}']]),np.linalg.norm(p0[ix[f'foot_{S}']]-p0[ix[f'calf_{S}']])) for S in'lr']
    if dik:
        en=[]
        for q,S in enumerate('lr'):
            hp=kal+np.einsum('nab,b->na',D[:,ix['pelvis']],p0[ix[f'thigh_{S}']]-p0[ix['pelvis']]); m=B[:,q]|TT[:,q]; g=olc[S][0]; yat=((hp-g)[:,[0,2]]**2).sum(1); en.append((np.sqrt(np.maximum((sum(l[q])*dik)**2-yat,1e-4))-(hp-g)[:,1])[m])
        en=np.concatenate(en); 
        if len(en): kal=kal+[0,float(np.clip(np.percentile(en,15),-.05,.06)),0]
    for tur in range(3):
        ek=np.zeros(N)
        for q,S in enumerate('lr'):
            hp=kal+np.einsum('nab,b->na',D[:,ix['pelvis']],p0[ix[f'thigh_{S}']]-p0[ix['pelvis']]); g=olc[S][0]; L=(sum(l[q]))*uzan; yat=((hp-g)[:,[0,2]]**2).sum(1); iz=np.sqrt(np.maximum(L*L-yat,1e-4)); ek=np.maximum(ek,(hp-g)[:,1]-iz)
        if ek.max()<1e-4: break
        r=3; en=np.array([ek[max(0,i-r):i+r+1].max() for i in range(N)]); kal=kal-np.stack([0*en,np.maximum(duz(en,1.6),0),0*en],1)
    for q,S in enumerate('lr'):
        th,ca=ix[f'thigh_{S}'],ix[f'calf_{S}']; hp=kal+np.einsum('nab,b->na',D[:,ix['pelvis']],p0[th]-p0[ix['pelvis']]); g,R=olc[S]; l1,l2=l[q]
        d1=np.einsum('nab,b->na',D[:,th],p0[ca]-p0[th]); d2=np.einsum('nab,b->na',D[:,ca],p0[ix[f'foot_{S}']]-p0[ca]); diz0=d1; u0=nrm(d1+d2); dik=diz0-(diz0*u0).sum(1,keepdims=True)*u0
        on=np.einsum('nab,b->na',R,np.array([0,0,1.])); on=on-(on*u0).sum(1,keepdims=True)*u0; kut=nrm(dik+.03*on)
        dd=g-hp; m=np.linalg.norm(dd,axis=1,keepdims=True); u=dd/np.maximum(m,1e-9); m2=np.minimum(m,(l1+l2)*.9995); ca_=np.clip((l1*l1+m2**2-l2*l2)/(2*l1*m2),-1,1); kut=nrm(kut-(kut*u).sum(1,keepdims=True)*u)
        kn=u*l1*ca_+kut*l1*np.sqrt(1-ca_**2); D[:,th]=minrot(d1,kn)@D[:,th]; e2=np.einsum('nab,b->na',D[:,ca],p0[ix[f'foot_{S}']]-p0[ca]); D[:,ca]=minrot(e2,u*m2-kn)@D[:,ca]
    m=slice(T,2*T); s2=dict(s); s2.update(D=D[m],kal=kal[m]-yol[m],tb=B[m],tt=TT[m]); return s2
# ---- ölçüler
def olcum(H,ix,s,temas=None):
    """ayak kayması: temas karelerinde taban noktasının yerdeki hızı (cm/sn) ve basış başına kayma (cm); dikiş."""
    P=fk(H,s['D'],s['kal']); T=s['T']; f=s['fps']; yol=(s['v']*(np.arange(T+1)/f)[:,None]); hb=H['p0'][ix['foot_l'],1]; tb,tt=(s['tb'],s['tt']) if temas is None else temas; L=[];B=[];yk=[]
    for q,S in enumerate('lr'):
        fi=ix[f'foot_{S}']; ob=H['p0'][ix[f'ball_{S}']]-H['p0'][fi]; 
        for o,t in((np.array([ob[0],-hb,ob[2]]),tt[:,q]),(np.array([0,-hb,-.045]),tb[:,q]&~tt[:,q]|(tb[:,q]&tt[:,q]))):
            x=P[:,fi]+np.einsum('nab,b->na',s['D'][:,fi],o); x=np.concatenate([x,x[:1]])+yol; d=np.linalg.norm(np.diff(x[:,[0,2]],axis=0),axis=1); k=t&np.roll(t,-1); L+=list(d[k]*f*100); yk+=list(x[:-1][t][:,1]*100)
            if t.any(): B.append(d[k].sum()*100/max(1,(t&~np.roll(t,1)).sum()))
    A=np.concatenate([s['D'],s['D'][:1]]); ac=np.degrees(np.arccos(np.clip((np.einsum('njab,njab->nj',A[1:],A[:-1])-1)/2,-1,1))); ic=ac[:-1]; dk=ac[-1]
    return dict(kayma_cmsn=round(float(np.mean(L)) if L else 0,2),kayma_p95=round(float(np.percentile(L,95)) if L else 0,2),basis_cm=round(float(np.mean(B)) if B else 0,2),yer_cm=(round(float(np.min(yk)),2),round(float(np.max(yk)),2)) if yk else None,dikis_der=round(float(dk.max()),2),komsu_der=round(float(np.percentile(ic.max(1),95)),2))
