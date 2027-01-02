"""Elle yazılan pozlar: gövde açıları + el/ayak hedefleri (IK), üstüne gerçek hareketten nefes ve ağırlık aktarımı."""
from aktar import *
from eller import *
Rx=lambda a:eks([1,0,0],np.radians(a)); Ry=lambda a:eks([0,1,0],np.radians(a)); Rz=lambda a:eks([0,0,1],np.radians(a))
def cerc(u,v): u=nrm(np.asarray(u,float)); z=nrm(np.cross(u,np.broadcast_to(v,u.shape))); return np.stack([u,np.cross(z,u),z],-1)
def anahtar(t,K):
    """K=[(an 0..1, değer)...] döngüsel, yumuşak geçişli"""
    K=sorted(K,key=lambda k:k[0]); a=np.array([k[0] for k in K]); v=np.array([np.atleast_1d(k[1]) for k in K],float); a=np.concatenate([a-1,a,a+1]); v=np.concatenate([v]*3); i=np.searchsorted(a,t,'right')-1; w=(t-a[i])/np.maximum(a[i+1]-a[i],1e-9); return v[i]+(v[i+1]-v[i])*yum(w)[:,None]
def iki(p,g,l1,l2,kut):
    """kök p, hedef g, kutup yönü → ara eklem, uç"""
    d=g-p; m=np.linalg.norm(d,axis=-1,keepdims=True); u=d/np.maximum(m,1e-9); m2=np.clip(m,abs(l1-l2)+.02,(l1+l2)*.9985); k=np.broadcast_to(kut,d.shape); k=nrm(k-(k*u).sum(-1,keepdims=True)*u); ca=np.clip((l1*l1+m2**2-l2*l2)/(2*l1*m2),-1,1); return p+u*l1*ca+k*l1*np.sqrt(1-ca**2),p+u*m2
class Poz:
    def __init__(s,H,T,fps=30.):
        s.H=H; s.ix={a:i for i,a in enumerate(H['ad'])}; s.T=T; s.fps=fps; s.t=np.arange(T)/T; s.D=np.tile(np.eye(3),(T,len(H['ad']),1,1)); s.kal=np.tile(H['p0'][s.ix['pelvis']],(T,1)).astype(float); s.P=None
    def y(s,a): return s.H['p0'][s.ix[a]]
    def a(s,x): x=np.asarray(x,float); return np.broadcast_to(x,(s.T,)) if x.ndim==0 else x
    def dal(s,a):
        """kemiğin bütün alt soyu"""
        o=[s.ix[a]]
        for j,u in enumerate(s.H['ust']):
            if u in o: o.append(j)
        return o
    def govde(s,kal=None,pel=(0,0,0),bel=(0,0,0),boyun=(0,0,0),bas=(0,0,0)):
        """açılar: (öne eğilme, sola dönme, sola yatma) derece; sayı ya da (T,)"""
        if kal is not None: s.kal=np.array(np.broadcast_to(kal,(s.T,3)),float)
        r=lambda v,k=1.:Ry(s.a(v[1])*k)@Rx(s.a(v[0])*k)@Rz(s.a(v[2])*-k); B=r(pel); s.D[:,s.dal('pelvis')]=B[:,None]
        for a,k in(('spine_01',.25),('spine_02',.6),('spine_03',1.)): s.D[:,s.dal(a)]=(B@r(bel,k))[:,None]
        C=s.D[:,s.ix['spine_03']]; s.D[:,s.dal('neck_01')]=(C@r(boyun))[:,None]; s.D[:,s.dal('head')]=(C@r(boyun)@r(bas))[:,None]; return s
    def nefes(s,idle,k=1.,kalca=.6):
        """gerçek duruş hareketinin ortalamadan farkı, gövdeye eklenir"""
        T0=idle['T']; n=max(1,round(T0/idle['fps']/(s.T/s.fps))); i=(np.arange(s.T)*T0/s.T*1.)%T0; a=i.astype(int); w=(i-a); Q=surek(m2q(idle['D'])); q=slerp(Q[a],Q[(a+1)%T0],np.repeat(w[:,None],Q.shape[1],1))
        for b in('spine_01','spine_02','spine_03','neck_01','head','clavicle_l','clavicle_r'):
            j=s.ix[b]; M=q2m(q[:,j]); U,_,V=np.linalg.svd(M.mean(0)); F=M@(U@V).T; F=q2m(slerp(np.broadcast_to([0,0,0,1.],(s.T,4)),m2q(F),np.full(s.T,k))); u=s.H['ust'][j]
            if b=='spine_01': on=np.broadcast_to(np.eye(3),F.shape)
            # alt soya yalnız bu kemiğin eklediği fark
            s._f=getattr(s,'_f',{}); s._f[b]=F
        for b in('spine_01','spine_02','spine_03'): j=s.ix[b]; s.D[:,j]=s._f[b]@s.D[:,j]
        for b in('neck_01','head','clavicle_l','clavicle_r'): j=s.ix[b]; s.D[:,j]=s._f[b]@s.D[:,j]
        m=idle['kal']-idle['kal'].mean(0); m=m[a]*(1-w[:,None])+m[(a+1)%T0]*w[:,None]; s.kal=s.kal+m*k*kalca; return s
    def fk(s): s.P=fk(s.H,s.D,s.kal); return s.P
    def bacak(s,S,g,ayak=None,kut=(0,0,1)):
        """g: bilek hedefi (dünya), ayak: dönüş matrisi (T,3,3) ya da None=düz"""
        ix=s.ix; y=s.y; s.fk(); g=np.broadcast_to(g,(s.T,3)); th,ca,fo=[f'{b}_{S}' for b in('thigh','calf','foot')]; p=s.P[:,ix[th]]; u0,f0=y(ca)-y(th),y(fo)-y(ca); d,u=iki(p,g,np.linalg.norm(u0),np.linalg.norm(f0),kut); on=np.array([1.,0,0]); yan=nrm(np.cross(np.broadcast_to(kut,(s.T,3)),g-p))   # diz menteşesi
        don=lambda v0,v1:cerc(v1,np.cross(yan,nrm(v1)))@cerc(v0,np.cross(on,nrm(v0))).T
        s.D[:,ix[th]]=don(u0,d-p); s.D[:,ix[ca]]=don(f0,u-d); A=np.broadcast_to(np.eye(3) if ayak is None else ayak,(s.T,3,3)); s.D[:,ix[fo]]=A; s.D[:,ix[f'ball_{S}']]=A; return s
    def omuz(s,S,yuk=0.,on=0.):
        j=s.dal(f'clavicle_{S}'); k=1 if S=='l' else -1; C=s.D[:,s.ix['spine_03']]; B=s.D[:,s.ix[f'clavicle_{S}']]; R=C@Rz(s.a(yuk)*k)@Ry(-s.a(on)*k)@np.swapaxes(C,1,2)@B; s.D[:,j]=R[:,None]; return s
    def kol(s,S,g,kut=None,el_d=None,el_n=None,bilek=True,yumusak=1.):
        """g: el hedefi; bilek=False ise avuç ortası hedeflenir"""
        H,ix,y=s.H,s.ix,s.y; s.fk(); up,lo,ha=[f'{b}_{S}' for b in('upperarm','lowerarm','hand')]; k=1 if S=='l' else -1; g=np.broadcast_to(g,(s.T,3)).astype(float); d0,n0,_=el_cerceve(H,S)
        if kut is None: kut=np.einsum('tab,b->ta',s.D[:,ix['spine_03']],nrm(np.array([.55*k,-.8,-.45])))
        Dh=None
        if el_d is not None: Dh=cerc(np.broadcast_to(el_d,(s.T,3)),np.broadcast_to(el_n,(s.T,3)))@cerc(d0,n0).T
        if not bilek and Dh is not None: avuc=(y(f'middle_01_{S}')-y(ha))*.82+n0*.035; g=g-np.einsum('tab,b->ta',Dh,avuc)
        p=s.P[:,ix[up]]; u0,f0=y(lo)-y(up),y(ha)-y(lo); d,u=iki(p,g,np.linalg.norm(u0),np.linalg.norm(f0),kut); h0=np.cross(u0,f0); h=np.cross(np.broadcast_to(kut,d.shape),u-p)
        don=lambda v0,v1:cerc(v1,np.cross(h,v1))@cerc(v0,np.cross(h0,v0)).T
        s.D[:,ix[up]]=don(u0,d-p); F=don(f0,u-d)
        if Dh is None: Dh=F
        else:
            ek=nrm(u-d); R=m2q(Dh@np.swapaxes(F,1,2)); R=R*np.sign(R[:,3:]+1e-12); tw=2*np.arctan2((R[:,:3]*ek).sum(1),R[:,3]); tw=(tw+np.pi)%(2*np.pi)-np.pi; F=eks(ek,tw*.6)@F
        s.D[:,ix[lo]]=F; s.D[:,ix[ha]]=Dh
        for f in PAR:
            for i in(1,2,3): s.D[:,ix[f'{f}_0{i}_{S}']]=Dh
        return s
    def el(s,S,poz,k=1.,hafif=.4): el(dict(D=s.D),s.H,s.ix,S,poz,k,hafif); return s
    def avuc(s,S):
        """avuç ortası ve tutma ekseni (işaret→serçe) dünya"""
        s.fk(); d0,n0,_=el_cerceve(s.H,S); h=s.ix[f'hand_{S}']; D=s.D[:,h]; return s.P[:,h]+np.einsum('tab,b->ta',D,(s.y(f'middle_01_{S}')-s.y(f'hand_{S}'))*.82+n0*.035)
    def ust(s,m,k_bel=.5,bel_ek=(0,0,0),bas_ek=0.):
        """üst gövdeyi gerçek hareketten al (m: döngü sözlüğü, aynı T)"""
        ix=s.ix; p=ix['pelvis']; Yd=roty(yaw(s.D[:,p]))@np.swapaxes(roty(np.broadcast_to(np.arctan2(np.sin(yaw(m['D'][:,p])).mean(),np.cos(yaw(m['D'][:,p])).mean()),(s.T,))),1,2); L=s.dal('spine_01'); E=Ry(s.a(bel_ek[1]))@Rx(s.a(bel_ek[0])); Y=roty(yaw(s.D[:,p]))
        N=(Y@E@np.swapaxes(Y,1,2)@Yd)[:,None]@m['D'][:,L]; i1=L.index(ix['spine_01']); N[:,i1]=q2m(slerp(m2q(s.D[:,p]),m2q(N[:,i1]),np.full(s.T,k_bel))); s.D[:,L]=N; return s
    def cik(s,ad='',**k): 
        ix=s.ix; d=dict(D=s.D,kal=s.kal,bil=s.fk()[:,[ix['foot_l'],ix['foot_r']]],tb=np.ones((s.T,2),bool),tt=np.ones((s.T,2),bool),v=np.zeros(3),T=s.T,fps=s.fps,yuru=False,dongu=True); d.update(k); return d
def bas_duz(s,ix,hedef=None,govde=None,H=None):
    """ortalama baş eğimini (derece, + aşağı) hedefe getirir; govde: gövdenin ortalama öne eğimi"""
    D=s['D']; Y=roty(yaw(D[:,ix['pelvis']])); dal=lambda a:[j for j in range(len(H['ad'])) if _soy(H,j,ix[a])]
    if govde is not None:
        v=np.einsum('tba,tb->ta',Y,np.einsum('tab,b->ta',D[:,ix['spine_03']],np.array([0,1.,0]))); e=govde-np.degrees(np.arctan2(v[:,2],v[:,1])).mean()
        for a,k in(('spine_01',.3),('spine_02',.35),('spine_03',.35)):
            j=dal(a); D[:,j]=(Y@Rx(np.full(len(D),e*k))@np.swapaxes(Y,1,2))[:,None]@D[:,j]
    if hedef is not None:
        v=np.einsum('tab,b->ta',D[:,ix['head']],np.array([0,0,1.])); e=hedef+np.degrees(np.arcsin(np.clip(v[:,1],-1,1))).mean(); R=lambda k:Y@Rx(np.full(len(D),e*k))@np.swapaxes(Y,1,2); D[:,ix['neck_01']]=R(.45)@D[:,ix['neck_01']]; D[:,ix['head']]=R(1.)@D[:,ix['head']]
    return s
def _soy(H,j,a):
    while j>=0:
        if j==a: return True
        j=H['ust'][j]
    return False
def kol_ac(s,ix,H,l=0.,r=0.,on=0.):
    """kolu gövdeden açar (kaftan, cüppe payı): derece"""
    D=s['D']; Y=roty(yaw(D[:,ix['spine_03']]))
    for S,a in(('l',l),('r',-r)):
        if a: j=[k for k in range(len(H['ad'])) if _soy(H,k,ix[f'upperarm_{S}'])]; D[:,j]=(Y@Rz(np.full(len(D),a))@np.swapaxes(Y,1,2))[:,None]@D[:,j]
    return s
