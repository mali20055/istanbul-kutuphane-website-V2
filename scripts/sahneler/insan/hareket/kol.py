"""Kolun altı serbestliği: omuz dönüşü (gövdeye göre), dirsek bükümü, pronasyon, bilek bükümü (avuca +), bilek yana eğimi (serçeye +).
Dirsek menteşedir: önkol ile pazı aynı menteşe eksenini paylaşır, yana kırılma olmaz. El burulmasının yarısı önkola verilir.
Kaynak kayıtların bileği kayıt başına nötrlenir ve insan sınırına yumuşakça indirilir."""
from aktar import *
from eller import el_cerceve
BK=(-50.,48.); YN=(-18.,26.); PR=(-78.,82.); DB=(5.,146.)   # bilek bükümü, yana eğim, pronasyon, dirsek sınırı (derece)
d2=np.degrees; r2=np.radians
def cer(x,z): x=nrm(x); z=nrm(z-(z*x).sum(-1,keepdims=True)*x); return np.stack([x,np.cross(z,x),z],-1)
def dik(v,a): return nrm(v-(v*a).sum(-1,keepdims=True)*a)
def aci(a,b,ek): return np.arctan2((np.cross(a,b)*ek).sum(-1),(a*b).sum(-1))
def yumusak_sinir(x,lo,hi,pay=.7):
    """sınırın %70'ine kadar aynı, sonrası sınıra doğru sıkışır"""
    o=np.array(x,float)
    for s,l in((1,hi),(-1,-lo)):
        b=l*pay; k=l-b; y=s*o; m=y>b; o[m]=s*(b+k*np.tanh((y[m]-b)/k))
    return o
class Kol:
    def __init__(s,H,ix,S):
        p=H['p0']; s.S=S; s.g=1. if S=='l' else -1.; s.H=H; s.ix=ix; s.ua,s.la,s.ha=[ix[f'{b}_{S}'] for b in('upperarm','lowerarm','hand')]; s.gv=ix['spine_03']
        s.u0=nrm(p[s.la]-p[s.ua]); s.f0=nrm(p[s.ha]-p[s.la]); s.h0=nrm(np.cross(s.u0,s.f0)); s.d0,s.n0,_=el_cerceve(H,S); s.FU,s.FF,s.FH=cer(s.u0,s.h0),cer(s.f0,s.h0),cer(s.d0,s.n0)
        s.par=[j for j,a in enumerate(H['ad']) if any(a.startswith(q) for q in PAR) and a.endswith('_'+S)]; q=s._el(s.u0[None],s.f0[None],s.h0[None],s.d0[None],s.n0[None]); s.pr0=float(q['pr'][0]); s.d0_=q
    def _el(s,u,f,h,d,n):
        m=s.g*h; n_=dik(n,f); pr=s.g*aci(m,n_,f); y=s.g*np.cross(n_,f); return dict(db=d2(aci(u,f,h)),pr=d2(pr),bk=d2(np.arctan2((d*n_).sum(-1),(d*f).sum(-1))),yn=d2(np.arcsin(np.clip((d*y).sum(-1),-1,1))))
    def kaynaktan(s,u,f,h,d,n,C):
        """dünya yönleri → parametre (C: göğsün dönüşü)"""
        o=s._el(u,f,h,d,n); o['Q']=surek(m2q(np.swapaxes(C,-1,-2)@cer(u,h)@s.FU.T)); return o
    def coz(s,D):
        """hedef iskeletteki kolu parametreye çevirir; önkoldaki burulma ele geri verilir"""
        u=D[:,s.ua]@s.u0; f=D[:,s.la]@s.f0; h=D[:,s.ua]@s.h0; return s.kaynaktan(u,f,dik(h,f),D[:,s.ha]@s.d0,D[:,s.ha]@s.n0,D[:,s.gv])
    def kur(s,D,o,pay=.5):
        """parametreyi D'ye yazar; parmaklar el ile taşınır"""
        R=D[:,s.gv]@q2m(nrm(o['Q'])); u=R@s.u0; h=R@s.h0; b=r2(o['db'])[:,None]; f=u*np.cos(b)+np.cross(h,u)*np.sin(b); pr=r2(o['pr']); m=s.g*h; n_=m*np.cos(pr)[:,None]+np.cross(f,m)*(s.g*np.sin(pr))[:,None]; y=s.g*np.cross(n_,f)
        yn,bk=r2(o['yn'])[:,None],r2(o['bk'])[:,None]; d=(f*np.cos(bk)+n_*np.sin(bk))*np.cos(yn)+y*np.sin(yn); n=dik(n_*np.cos(bk)-f*np.sin(bk),d); E=cer(d,n)@s.FH.T; eski=D[:,s.ha].copy()
        D[:,s.ua]=R; D[:,s.la]=eks(f,s.g*pay*(pr-r2(s.pr0)))@(cer(f,h)@s.FF.T); D[:,s.ha]=E; F=E@np.swapaxes(eski,1,2)
        for j in s.par: D[:,j]=F@D[:,j]
        return D
    def sinirla(s,o,bk=BK,yn=YN):
        o=dict(o); o['db']=np.clip(o['db'],*DB); o['pr']=yumusak_sinir(o['pr'],*PR); o['bk']=yumusak_sinir(o['bk'],*bk); o['yn']=yumusak_sinir(o['yn'],*yn); return o
def qort(Q):
    """dördeylerin ortalaması"""
    return np.linalg.eigh(Q.T@Q)[1][:,-1]
# T duruşunda (kol yana) avuç yere, dirsek öne katlanır; ACCAD başvurusunda kol sarkar, avuç kalçaya bakar
def _onsel(tur,g):
    return dict(cmu=([-.12,-.86*g,.5*g],[0,-1.,0]),accad=([-1.,0,0],[-g,0,0])).get(tur,([0,-g,0],[0,-1.,0]))
def kaynak_kol(c,k,D):
    """Canon kurulurken: kaynağın kol yönlerini menteşe düzlemine oturtur, bileği nötrler ve sınırlar.
    Köprücük kemiği de nötrlenir: işaretçi yerleşimi yüzünden bütün kayıt boyunca kalkık duran omuz iner, hareketi kalır."""
    H,ix=c.H,c.ix; Cg=D[:,ix['spine_03']]
    if k.tur!='ual':
        for S in 'lr': j=ix[f'clavicle_{S}']; r=surek(m2q(np.swapaxes(Cg,1,2)@D[:,j])); o=qort(r); D[:,j]=Cg@q2m(r)@q2m(o).T@q2m(slerp(np.array([[0,0,0,1.]]),o[None],np.array([.2]))[0])
    C=D[:,ix['spine_03']]; sg=max(1.,k.fps/30*1.1)
    for S in 'lr':
        K=Kol(H,ix,S); I=k.i; X=k.X; u=nrm(X[:,I('lowerarm_'+S)]-X[:,I('upperarm_'+S)]); f=nrm(X[:,I('hand_'+S)]-X[:,I('lowerarm_'+S)]); ua=I('upperarm_'+S); R=k.G[:,ua]@k.G0[ua].T; bu=d2(np.arccos((u*f).sum(1).clip(-1,1))); hm=np.cross(u,f); a0,n0=[np.array(v,float) for v in _onsel(k.tur,K.g)]; w=bu>28
        if w.mean()>.3: a0=nrm(np.einsum('tba,tb->ta',R,nrm(hm))[w].mean(0))
        hp=dik(R@nrm(a0),u); w=yum((bu-15)/22)[:,None]*((nrm(hm)*hp).sum(1,keepdims=True)>.2); h=nrm(duz(nrm(hp*(1-w)+nrm(hm)*w),sg)); h=dik(h,u); f=dik(f,h)
        el=k.ad.index(('Left' if S=='l' else 'Right')+'FingerBase') if k.tur=='cmu' else I('hand_'+S); G0=k.G0[el]; Rh=k.G[:,el]@G0.T; i,p,m_=I(f'index_01_{S}'),I(f'pinky_01_{S}'),I(f'middle_01_{S}')
        if min(i,p,m_)>=0: d0=nrm(k.X0[m_]-k.X0[I('hand_'+S)]); n0=nrm(np.cross(d0,k.X0[p]-k.X0[i]))*-K.g
        else: d0=nrm(k.X0[I('hand_'+S)]-k.X0[I('lowerarm_'+S)])
        o=K.kaynaktan(u,f,h,Rh@d0,Rh@n0,C); o['pr']=d2(np.unwrap(r2(o['pr']))); o['pr']-=360*np.round(np.median(o['pr'])/360); o['bk']=d2(np.unwrap(r2(o['bk']))); o['bk']-=360*np.round(np.median(o['bk'])/360)
        if k.tur!='ual':
            for a,hdf,pay in(('bk',4.,.85),('yn',3.,.85)): m=np.median(o[a]); o[a]=o[a]-(m-hdf)*pay      # kayıt başına nötr
            m=np.median(o['pr']); o['pr']=o['pr']-(m-np.clip(m,-25,45))
        o=K.sinirla(o)
        for a in('pr','bk','yn'): o[a]=duz(o[a][:,None],sg*1.3)[:,0]
        K.kur(D,o)
    return D
def kol_isle(s,H,ix,fn=lambda S,K,o:o,**sn):
    """döngü sözlüğünde iki kolun parametrelerine işlem: fn(S, K, o) → o"""
    s['kirpma']={}
    for S in 'lr':
        K=Kol(H,ix,S); o=K.coz(s['D']); o['pr']=d2(np.unwrap(r2(o['pr']))); o['pr']-=360*np.round(np.median(o['pr'])/360); o['bk']=d2(np.unwrap(r2(o['bk']))); o['bk']-=360*np.round(np.median(o['bk'])/360); o=fn(S,K,o); k=K.sinirla(o,**sn); s['kirpma'][S]={a:[round(float(np.percentile(np.abs(o[a]-k[a]),95))),round(float(np.percentile(o[a],5))),round(float(np.percentile(o[a],95)))] for a in('pr','bk','yn') if np.percentile(np.abs(o[a]-k[a]),95)>12}; K.kur(s['D'],k)
    return s
def sonuk(m,ix,k):
    """gövde ve baş hareketini ortalamadan k katına indirir (oturan kişi yerinden oynamaz)"""
    if k>=1: return m
    for b in('spine_01','spine_02','spine_03','neck_01','head','clavicle_l','clavicle_r'):
        j=ix[b]; q=surek(m2q(m['D'][:,j])); o=qort(q); T=len(q); y=q2m(slerp(np.broadcast_to(o,(T,4)),q,np.full(T,k))); F=y@np.swapaxes(m['D'][:,j],1,2)
        if b=='spine_03':
            for S in 'lr':
                for c in('upperarm','lowerarm','hand'): i=ix[f'{c}_{S}']; m['D'][:,i]=F@m['D'][:,i]
        m['D'][:,j]=y
    return m
def sakinlestir(s,H,ix,k=.5,dinlen=.35,hedef=None,tavan=None):
    """Konuşmada kol genliğini k kadar kısar: omuz, dirsek ve el ortalamaya çekilir; ortalama da `dinlen` kadar sakin duruşa.
    hedef: {S:(omuz dördeyi, dirsek, pronasyon)}; yoksa dirsek bükük, el göbek önünde."""
    def fn(S,K,o):
        q=qort(o['Q']); hd=(hedef or {}).get(S) or sakin_kol(K); q2=slerp(q[None],hd[0][None],np.array([dinlen]))[0]; o=dict(o); T=len(o['db']); rel=slerp(np.broadcast_to(q,(T,4)),o['Q'],np.full(T,1-k)); M=q2m(rel)@q2m(q).T@q2m(q2); o['Q']=surek(m2q(M))
        if tavan:      # pazı sakin duruştan en çok `tavan` derece uzaklaşır: el omuz boyuna çıkmaz
            h0=q2m(hd[0][None]); d=surek(m2q(q2m(o['Q'])@h0.transpose(0,2,1))); d=d*np.sign(d[:,3:4]+1e-12); a=2*np.arctan2(np.linalg.norm(d[:,:3],axis=1),d[:,3]); L=np.radians(tavan); b=np.where(a<L*.5,a,L*.5+L*.5*np.tanh((a-L*.5)/(L*.5))); e=d[:,:3]/np.maximum(np.linalg.norm(d[:,:3],axis=1,keepdims=True),1e-9); o['Q']=surek(m2q(q2m(np.concatenate([e*np.sin(b/2)[:,None],np.cos(b/2)[:,None]],1))@h0))
        for a,h in(('db',hd[1]),('pr',hd[2]),('bk',4.),('yn',2.)): m=o[a].mean(); o[a]=(o[a]-m)*(1-k)+m*(1-dinlen)+h*dinlen
        return o
    return kol_isle(s,H,ix,fn)
def sakin_kol(K,ac=8.,on=14.,ic=18.,db=78.,pr=25.):
    """pazı gövdeye yakın: ac yana açılma, on öne, ic içe dönme (derece)"""
    g=K.g; u=nrm(np.array([g*np.sin(r2(ac)),-1.,np.tan(r2(on))])); h=dik(np.array([[-1.,0,0.]]),u[None])[0]; h=eks(u,g*r2(ic)*1.)@h; return m2q((cer(u,h)@K.FU.T)[None])[0],db,pr
