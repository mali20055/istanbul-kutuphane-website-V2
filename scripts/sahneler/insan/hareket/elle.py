"""Hazır verisi olmayan hareketler: elle yazılmış anahtar pozlar + IK, üstüne gerçek duruş kaydından nefes ve ağırlık aktarımı.
Eksenler: +Z ileri, +Y yukarı, +X kişinin SOLU. Ölçüler 1,72 m kanonik iskelete göre metre."""
from katalog import *
A_=np.array; hz=lambda a:np.radians(a)
_id={}
def sap(S,d,t):
    d,t=np.broadcast_arrays(np.asarray(d,float),np.asarray(t,float)); t=nrm(t); d=nrm(d-(d*t).sum(-1,keepdims=True)*t); return dict(el_d=d,el_n=np.cross(d,t) if S=='l' else np.cross(t,d))
def idle(k='sway',b=0,s=8):
    if k not in _id: _id[k]=mocap(AC+'Male1_A2_Sway','yer',sure=(5,8.5)) if k=='sway' else mocap(ST+k,'yer',sure=(6,11)) if k.endswith('_ID') else mocap(C+k,'yer',sure=(5,9))
    return _id[k]
class E(Poz):
    def v3(s,v): return np.stack([s.a(x) for x in v],1) if isinstance(v,tuple) else np.broadcast_to(np.asarray(v,float),(s.T,3))
    def gov(s,v,a='spine_03'):
        """duruştaki v noktası, a kemiğine bağlı dünya konumu"""
        s.fk(); j=s.ix[a]; v=s.v3(v); return s.P[:,j]+np.einsum('tab,tb->ta',s.D[:,j],v-s.y(a))
    def yon(s,v,a='spine_03'): return np.einsum('tab,tb->ta',s.D[:,s.ix[a]],s.v3(v))
    def k(s,*K): r=anahtar(s.t,K); return r[:,0] if r.shape[1]==1 else r
    def ayak_duz(s,l=(.10,0,0),r=(-.10,0,0),dis=(12,12)):
        """l, r: (x, z, topuk kaldırma derecesi)"""
        for S,g,d,k in(('l',l,dis[0],1),('r',r,dis[1],-1)):
            pit=s.a(g[2] if len(g)>2 else 0); Yw=Ry(np.full(s.T,d*k)); R=Yw@Rx(pit); b0=s.y(f'ball_{S}')-s.y(f'foot_{S}'); hb=s.y(f'foot_{S}')[1]; top=np.stack([s.a(g[0]),np.full(s.T,hb+b0[1]),s.a(g[1])],1)+np.einsum('tab,b->ta',Yw,A_([0,0,b0[2]])); an=top-np.einsum('tab,b->ta',R,b0)
            s.bacak(S,an,R,kut=np.einsum('tab,b->ta',Yw,A_([0,.0,1.]))+[0,.02,0]); s.D[:,s.ix[f'ball_{S}']]=Yw   # parmak ucu yerde düz kalır
        return s
    def bitir(s,ad='',esya=None,**k): 
        d=s.cik(); import kol; kol.kol_isle(d,H,ix,**(dict(bk=(-88.,62.),yn=(-30,34)) if ad=='namaz' else {})); d['kaynak']='elle+'+ad; d.update(k); d['olc_ham']=None; d['olc']=olcum(H,ix,d) if d['tb'].any() else None
        if esya: d['esya']=esya
        return d
def govde_ayakta(T,nf='sway',k=.8,kal=(0,.9315,.0),kalca=.35,**g):
    s=E(H,T); s.govde(kal=kal,**g); s.nefes(idle(nf),k,kalca=kalca); return s
HB=H['p0'][ix['foot_l'],1]; LC=np.linalg.norm(H['p0'][ix['foot_l']]-H['p0'][ix['calf_l']]); LT=np.linalg.norm(H['p0'][ix['calf_l']]-H['p0'][ix['thigh_l']])
def diz_ust(aci,diz_y=.065,parmak=60):
    """diz yerdeyken kalça konumu: aci=uyluğun dikeyden geriye yatması; ayak: parmak ucunda. Döner (kalça y, kalça z, bilek y, bilek z)"""
    b0=H['p0'][ix['ball_l']]-H['p0'][ix['foot_l']]; an=Rx(np.array(float(parmak)))@b0; ay=HB+b0[1]-an[1]; az=-an[2]   # parmak kökü z=0
    dz=az+np.sqrt(max(LC**2-(ay-diz_y)**2,0)); return diz_y+LT*np.cos(hz(aci)),dz-LT*np.sin(hz(aci)),ay,az
# ------------------------------------------------------------------ NAMAZ
def _el_bagla(s,w=1.):
    """kıyam: sağ el sol bileğin üstünde, göbek altı"""
    g=s.gov((.015,1.085,.20),'spine_01'); return g
SEC=[90,37,-5]
def namaz(T=840):
    """tam rekât ~28 sn: kıyam → rükû → doğrulma → secde → celse → secde → kıyam"""
    s=E(H,T); q0=0; y1,z1,_,_=diz_ust(4); ys,zs,_,_=diz_ust(-2); yo,zo,_,_=diz_ust(84)
    # kalça: (y,z)   anahtarlar
    k=[(0,(.932,-.115)),(.33,(.932,-.115)),(.37,(.915,-.205)),(.45,(.915,-.205)),(.485,(.932,-.115)),(.525,(.932,-.115)),
       (.548,(.62,-.10)),(.572,(y1,z1-.02)),(.598,(ys-.02,zs+.03)),(.665,(ys-.02,zs+.03)),(.69,(.29,.07)),(.755,(.29,.07)),(.782,(ys-.02,zs+.03)),(.85,(ys-.02,zs+.03)),(.878,(y1,z1-.02)),(.905,(.62,-.10)),(.94,(.932,-.115)),(.999,(.932,-.115))]
    yz=anahtar(s.t,k); ped=s.k((0,0),(.33,0),(.37,38),(.45,38),(.485,0),(.525,0),(.548,26),(.572,12),(.598,SEC[0]),(.665,SEC[0]),(.69,6),(.755,6),(.782,SEC[0]),(.85,SEC[0]),(.878,14),(.905,34),(.94,0),(.999,0)); bel=s.k((0,2),(.33,2),(.37,40),(.45,40),(.485,0),(.525,0),(.548,16),(.572,12),(.598,SEC[1]),(.665,SEC[1]),(.69,6),(.755,6),(.782,SEC[1]),(.85,SEC[1]),(.878,14),(.905,20),(.94,2),(.999,2))
    bas=s.k((0,20),(.33,20),(.37,4),(.45,4),(.485,8),(.525,8),(.572,8),(.598,SEC[2]),(.665,SEC[2]),(.69,24),(.755,24),(.782,SEC[2]),(.85,SEC[2]),(.905,0),(.94,20),(.999,20)); s.govde(kal=np.stack([np.zeros(T),yz[:,0],yz[:,1]],1),pel=(ped,0,0),bel=(bel,0,0),boyun=(bas*.4,0,0),bas=(bas*.6,0,0)); s.nefes(idle(),.5,kalca=.3)
    tk=s.k((0,0),(.525,0),(.548,35),(.572,60),(.90,60),(.915,35),(.94,0),(.999,0)); _a=[]
    b0=H['p0'][ix['ball_l']]-H['p0'][ix['foot_l']]
    for S,g in(('l',.10),('r',-.10)):
        R=Rx(tk); top=np.tile([g,HB+b0[1],b0[2]-b0[2]],(T,1)).astype(float); an=top-np.einsum('tab,b->ta',R,b0); s.bacak(S,an,R,kut=(0.08*np.sign(g),.25,1.)); s.D[:,ix[f'ball_{S}']]=np.eye(3)
    # eller: bağlı / dizde / yanda / yerde / uylukta
    def dizde(S,x):   # dizin hemen üstünde
        s.fk(); a,b=s.P[:,ix[f'calf_{S}']],s.P[:,ix[f'thigh_{S}']]; return a+(b-a)*.10+[x*.02,.05,.075]
    for S,g in(('l',1),('r',-1)):
        y_bag=s.gov((.05*g-.01,1.06+(.035 if S=='r' else 0),.255+(.032 if S=='r' else 0)),'spine_01'); yan=s.gov((.27*g,.86,.05),'spine_01'); dz=dizde(S,g); yer=np.broadcast_to([.20*g,.045,zs+.38],(T,3)); s.fk(); ca,th=s.P[:,ix[f'calf_{S}']],s.P[:,ix[f'thigh_{S}']]; uy=ca+(th-ca)*.42+[0,.085,0]
        kl=lambda *K:s.k(*K)[:,None]
        W=dict(bag=kl((0,1),(.325,1),(.35,0),(.932,0),(.965,1),(.999,1)),dz=kl((0,0),(.335,0),(.365,1),(.455,1),(.475,0),(.999,0)),yer=kl((0,0),(.572,0),(.59,1),(.668,1),(.683,0),(.765,0),(.776,1),(.855,1),(.872,0),(.999,0)),uy=kl((0,0),(.535,0),(.56,1),(.575,1),(.588,0),(.67,0),(.688,1),(.76,1),(.774,0),(.86,0),(.876,1),(.905,1),(.932,0),(.999,0)))
        W['yan']=np.clip(1-W['bag']-W['dz']-W['yer']-W['uy'],0,1); top=sum(W.values()); P={'bag':y_bag,'dz':dz,'yer':yer,'uy':uy,'yan':yan}; G=sum(W[a]*P[a] for a in P)/top
        yn={'bag':(s.yon((-g*.93,-.20,.22),'spine_01'),s.yon((-g*.25,0,-1),'spine_01')),'dz':(nrm(ca-th)*.9+[0,-.25,.0],A_([0,-.1,-1.])),'yer':(A_([0,0,1.]),A_([0,-1.,0])),'uy':(nrm(ca-th),A_([0,-1.,.05])),'yan':(A_([0,-1.,.12]),A_([-g,0,0.]))}
        ed=nrm(sum(W[a]*np.broadcast_to(yn[a][0],(T,3)) for a in W)); en=nrm(sum(W[a]*np.broadcast_to(yn[a][1],(T,3)) for a in W)); kut=A_([g*.75,-.45,-.5])*(1-W['yer']-W['bag'])+A_([g*.85,-.50,.05])*W['bag']+A_([g*.9,.35,-.25])*W['yer']; s.kol(S,G,kut=kut,el_d=ed,el_n=en); s.el(S,'duz',hafif=0)
    return s.bitir('namaz')
H_('namaz-rekat')(namaz)
def namaz_parca(a,b,T=180):
    def f():
        k=_id.setdefault('namaz',None) or namaz(840); _id['namaz']=k; m=round((a+b)/2*840); s=E(H,T); s.D=np.repeat(k['D'][m:m+1],T,0); s.kal=np.repeat(k['kal'][m:m+1],T,0); el0={S:s.fk()[:,ix[f'hand_{S}']].copy() for S in'lr'}; ay={S:s.P[:,ix[f'foot_{S}']].copy() for S in'lr'}; De=s.D.copy(); s.nefes(idle(),.8,kalca=.25)
        for S in'lr':
            s.bacak(S,ay[S],De[:,ix[f'foot_{S}']],kut=(.08*(1 if S=='l' else -1),.25,1.)); s.D[:,ix[f'ball_{S}']]=De[:,ix[f'ball_{S}']]; kt=nrm(De[:,ix[f'lowerarm_{S}']]@(H['p0'][ix[f'hand_{S}']]-H['p0'][ix[f'lowerarm_{S}']])*-1+0)
            e=s.P[:,ix[f'lowerarm_{S}']]; o=s.P[:,ix[f'upperarm_{S}']]; h=el0[S]; u=nrm(h-o); kt=(e-o)-((e-o)*u).sum(1,keepdims=True)*u; d0,n0,_=el_cerceve(H,S); Dh=De[:,ix[f'hand_{S}']]; par=[j for j in range(53) if _soy2(j,ix[f'hand_{S}'])]; sak=De[:,par].copy(); s.kol(S,h,kut=kt,el_d=Dh@d0,el_n=Dh@n0); s.D[:,par]=sak
        return s.bitir('namaz')
    return f
def _soy2(j,a):
    while j>=0:
        if j==a: return True
        j=H['ust'][j]
    return False
H_('namaz-kiyam')(namaz_parca(.1,.2)); H_('namaz-ruku')(namaz_parca(.40,.42)); H_('namaz-secde')(namaz_parca(.62,.64)); H_('namaz-oturus')(namaz_parca(.71,.73))
@H_('dua-el-ac')
def _():
    """ayakta iki avuç göğe açık"""
    T=210; s=govde_ayakta(T,boyun=(4,0,0),bas=(6,0,0)); s.ayak_duz((.10,0),(-.10,0))
    sal=np.sin(s.t*2*np.pi)*.006
    for S,g in(('l',1),('r',-1)): s.kol(S,s.gov((.115*g,1.20,.33))+np.stack([0*sal,sal,0*sal],1),kut=s.yon((g*.45,-.9,-.1)),el_d=s.yon((-.05*g,.72,.68)),el_n=s.yon((-.18*g,.62,-.75))); s.el(S,'duz',hafif=.5)
    return s.bitir('dua')
@H_('orans')
def _():
    """Bizans dua duruşu: kollar iki yana kalkık, avuçlar öne"""
    T=210; s=govde_ayakta(T,boyun=(-3,0,0),bas=(-4,0,0)); s.ayak_duz((.09,0),(-.09,0))
    for S,g in(('l',1),('r',-1)): s.kol(S,s.gov((.44*g,1.50,.20)),kut=s.yon((g*.6,-.85,-.1)),el_d=s.yon((g*.28,.93,.1)),el_n=s.yon((-.45*g,.05,.9))); s.el(S,'acik',hafif=.6)
    return s.bitir('dua')
def diz_cok(ust,T=210,aci=6,egik=4):
    y,z,ay,az=diz_ust(aci,parmak=60); s=E(H,T); s.govde(kal=(0,y,z),pel=(egik,0,0),bel=(6,0,0),boyun=(6,0,0),bas=(8,0,0)); s.nefes(idle(),.8,kalca=.15); b0=H['p0'][ix['ball_l']]-H['p0'][ix['foot_l']]; R=Rx(np.full(T,60.))
    for S,g in(('l',.11),('r',-.11)): top=np.tile([g,HB+b0[1],0.],(T,1)); s.bacak(S,top-np.einsum('tab,b->ta',R,b0),R,kut=(.1*np.sign(g),.25,1.)); s.D[:,ix[f'ball_{S}']]=np.eye(3)
    ust(s); return s.bitir('diz')
@H_('diz-dua')
def _():
    def u(s):
        for S,g in(('l',1),('r',-1)): s.kol(S,s.gov((.022*g,1.235,.27)),kut=s.yon((g*.75,-.65,-.1)),el_d=s.yon((0,.93,.36)),el_n=s.yon((-g,0,0))); s.el(S,'dua',hafif=0)
    return diz_cok(u)
@H_('diz-yalvar')
def _():
    def u(s):
        q=np.sin(s.t*4*np.pi)*.03
        for S,g in(('l',1),('r',-1)): s.kol(S,s.gov((.15*g,1.33,.43))+np.stack([0*q,q,q*.5],1),kut=s.yon((g*.5,-.8,-.1)),el_d=s.yon((-.15*g,.45,.88)),el_n=s.yon((-.2*g,.85,-.35))); s.el(S,'acik',hafif=1)
    return diz_cok(u,egik=8)
# ------------------------------------------------------------------ YERDE BAĞDAŞ
def bagdas(T=240,egik=5,nf='sway',k=.8,bas=4,**g):
    s=E(H,T); s.govde(kal=(0,.155,0),pel=(-14,0,0),bel=(20+egik,0,0),boyun=(3,0,0),bas=(bas,0,0),**g); s.nefes(idle(nf),k); s.kal[:,1]=.155; s.kal[:,[0,2]]*=.3
    for S,g_,hdf,yw in(('l',1,(-.115,.085,.265),-62),('r',-1,(.13,.062,.36),-62)):   # bilekler çapraz, ayak dış kenarı yerde
        R=Ry(np.full(T,g_*yw))@Rz(np.full(T,g_*-62.))@Rx(np.full(T,28.)); s.bacak(S,np.tile(hdf,(T,1)).astype(float),R,kut=(g_*1.,.16,.30))
    return s
def yaninda(s,S,y=.0):
    """el dizin üstünde"""
    s.fk(); g=1 if S=='l' else -1; k=s.P[:,ix[f'calf_{S}']]; h=s.P[:,ix[f'thigh_{S}']]; s.kol(S,k+(h-k)*.16+[0,.075,.0],kut=(g*.8,-.25,-.55),el_d=nrm(k-h)*.8+[-.35*g,-.25,.45],el_n=(0,-1.,.1)); s.el(S,'gevsek')
H_('bagdas')(lambda:(lambda s:(yaninda(s,'l'),yaninda(s,'r'),s.bitir('bagdas'))[-1])(bagdas()))
@H_('bagdas-yaz')
def _():
    """hattat: sol elde levha dizde, sağ elde kalem"""
    T=240; s=bagdas(T,egik=14,bas=20); s.fk(); kl=s.gov((.16,1.02,.30)); s.kol('l',kl,kut=(.8,-.4,-.5),el_d=s.yon((-.75,-.1,.6)),el_n=s.yon((-.1,.95,-.2))); s.el('l','kap',hafif=0)
    x=-.02-.055*((s.t*3)%1); hiz=np.minimum(((s.t*3)%1)/.12,1); x=np.where((s.t*3)%1>.88,-.075+.055*(((s.t*3)%1-.88)/.12),-.02-.055*((s.t*3)%1)/.88)   # sağdan sola satır
    tt=s.t*2*np.pi; G=s.gov((-.055,1.085,.36))+s.yon((1,0,0))*(x+.05)[:,None]*-1.+s.yon((0,1,0))*(.006*np.sin(tt*18))[:,None]+s.yon((0,0,1))*(.006*np.sin(tt*13+1))[:,None]; s.kol('r',G,kut=(-.8,-.45,-.4),el_d=s.yon((.55,-.35,.72)),el_n=s.yon((.35,-.8,-.25))); s.el('r','kalem',hafif=0); return s.bitir('yaz')
@H_('bagdas-saz')
def _():
    """uzun saplı bağlama: gövde sağ kucakta, sap sola yukarı"""
    T=96; s=bagdas(T,egik=5,bas=12); tt=s.t*2*np.pi; per=s.gov((.27+0*tt,1.27,.25))+s.yon((1,.42,.12))*(.05*np.sin(tt)+.03*np.sin(3*tt+1))[:,None]; s.kol('l',per,kut=(.55,-.85,-.1),el_d=s.yon((-.35,.75,.55)),el_n=s.yon((-.55,-.15,-.8))); s.el('l','tut',k=.75,hafif=1); v=.045*np.sin(tt*6); s.kol('r',s.gov((-.085,1.08,.24))+s.yon((.25,-1,0))*v[:,None],kut=(-.85,-.1,-.5),el_d=s.yon((.82,-.35,.30)),el_n=s.yon((-.05,-.25,-1))); s.el('r','kalem',hafif=0); return s.bitir('saz')
@H_('bagdas-davul')
def _():
    T=72; s=bagdas(T,egik=6,bas=8); tt=s.t*2*np.pi
    for S,g,f in(('l',1,np.pi),('r',-1,0.)): v=np.maximum(0,np.sin(tt*4+f))**1.3*.11; s.kol(S,s.gov((.10*g,1.06,.33))+np.stack([0*v,v,-.02*v],1),kut=(g*.85,-.4,-.3),el_d=nrm(s.yon((-.35*g,0,.9))+np.stack([0*v,v*3.5-.15,0*v],1)),el_n=s.yon((0,-1,0))); s.el(S,'acik',hafif=0)
    return s.bitir('davul')
# ------------------------------------------------------------------ SANDALYE
def sandalye(T=240,ot=.44,egik=4,bas=4,nf='sway',k=.8,acik=.13,one=.0):
    s=E(H,T); y=ot+.085; s.govde(kal=(0,y,0),pel=(-4+egik*.5,0,0),bel=(8+egik,0,0),boyun=(2,0,0),bas=(bas,0,0)); s.nefes(idle(nf),k); s.kal[:,1]=y; s.kal[:,[0,2]]*=.2
    for S,g,z in(('l',1,.40+one),('r',-1,.36)): R=Ry(np.full(T,g*14.)); s.bacak(S,np.tile([g*acik*1.15,HB,z],(T,1)),R,kut=(g*.18,.35,1.))
    return s
def dizde(s,S):
    s.fk(); g=1 if S=='l' else -1; k,h=s.P[:,ix[f'calf_{S}']],s.P[:,ix[f'thigh_{S}']]; s.kol(S,k+(h-k)*.34+[0,.085,0],kut=(g*.8,-.2,-.6),el_d=nrm(k-h)+[-.25*g,-.12,0],el_n=(0,-1.,.05)); s.el(S,'gevsek')
H_('otur-duz')(lambda:(lambda s:(dizde(s,'l'),dizde(s,'r'),s.bitir('otur'))[-1])(sandalye()))
def _():
    s=sandalye(270); w=s.k((0,0),(.36,0),(.44,1),(.49,1),(.57,0),(.999,0)); j=s.dal('head'); s.D[:,j]=Rx(-9*w)[:,None]@s.D[:,j]; ic_kol(s); dizde(s,'l'); return s.bitir('otur-ic')
@H_('otur-oku')
def _():
    T=240; s=sandalye(T,egik=10,bas=20); ce=s.k((0,0),(.80,0),(.87,1),(.93,0),(.999,0)); s.kol('l',s.gov((.13,1.12,.36)),kut=(.7,-.7,-.2),el_d=s.yon((-.45,.15,.88)),el_n=s.yon((-.35,.9,-.15))); s.el('l','kap',hafif=0); s.kol('r',s.gov((-.13,1.12,.36))+s.yon((1,.25,.05))*(.2*ce)[:,None]+s.yon((0,1,0))*(.09*np.sin(np.pi*ce))[:,None],kut=(-.7,-.7,-.2),el_d=s.yon((.45,.15,.88)),el_n=s.yon((.35,.9,-.15))); s.el('r','kap',hafif=0); return s.bitir('oku')
@H_('otur-yaz')
def _():
    """masada yazı (masa üstü ~0,74 m)"""
    T=240; s=sandalye(T,egik=17,bas=22); p=(s.t*3)%1; x=np.where(p>.86,1-(p-.86)/.14,p/.86); tt=s.t*2*np.pi; G=np.stack([-.13-.0*x+.10*(x-.5),.785+.012*np.maximum(0,np.sin(np.pi*np.clip((p-.86)/.14,0,1)))+.004*np.sin(tt*20),.40+.006*np.sin(tt*15)],1); s.kol('r',G,kut=(-.85,-.1,-.45),el_d=(.45,-.28,.85),el_n=(.35,-.9,.0)); s.el('r','kalem',hafif=0); s.kol('l',(.17,.775,.40),kut=(.85,-.1,-.45),el_d=(-.6,-.08,.8),el_n=(0,-1,0)); s.el('l','duz',hafif=.3); return s.bitir('yaz')
# ------------------------------------------------------------------ KÜREK, HALAT, DİZGİN
def dizgin(s,T,y=1.10,z=.42,ara=.10,cek=None):
    c=np.zeros(T) if cek is None else cek
    for S,g in(('l',1),('r',-1)): s.kol(S,s.gov((ara*g,y,z))+s.yon((0,.1,-1))*c[:,None],kut=s.yon((g*.5,-.85,-.25)),**sap(S,s.yon((-g*.25,.02,1)),s.yon((0,1,-.1))),bilek=False); s.el(S,'yumruk',hafif=0)
@H_('araba-sur')
def _():
    """dört atlı araba: dizler yaylı, gövde geride, dizginler gergin"""
    T=60; s=E(H,T); tt=s.t*2*np.pi; sar=.018*np.sin(tt*2)+.008*np.sin(tt*5+1); yan=.014*np.sin(tt+.6); s.govde(kal=np.stack([yan,.845+sar,-.10+.012*np.sin(tt*2+1)],1),pel=(2+2.5*np.sin(tt*2+2),-6,2*np.sin(tt+.6)),bel=(12-3*np.sin(tt*2+2),4,-2*np.sin(tt+.6)),boyun=(-4,0,0),bas=(-2+1.5*np.sin(tt*2),0,0)); s.ayak_duz((.15,.14),(-.16,-.20),(16,30)); dizgin(s,T,1.16,.44,.11,.05*np.maximum(0,np.sin(tt*2+1))+.02*np.sin(tt*5)); return s.bitir('araba')
def at_ustu(T,hiz,mizrak=False):
    """eyer üstü 0,0: kalça eyerde; motor atın sırt yüksekliğini ekler"""
    s=E(H,T); tt=s.t*2*np.pi; a=.012 if hiz=='yuru' else .05; n=2 if hiz=='yuru' else 1; on=6 if hiz=='yuru' else 24; zip_=a*np.sin(tt*n); s.govde(kal=np.stack([.008*np.sin(tt),.10+zip_+(0 if hiz=='yuru' else .05),.015*np.sin(tt*n+1)],1),pel=(on*.5+3*np.sin(tt*n+1.2),0,1.5*np.sin(tt)),bel=(on*.5+6-4*np.sin(tt*n+1.2),0,-1.5*np.sin(tt)),boyun=(-on*.3,0,0),bas=(-on*.25+2*np.sin(tt*n+2),0,0))
    for S,g in(('l',1),('r',-1)): s.bacak(S,np.stack([np.full(T,g*.33),-.60+zip_*.35,np.full(T,.06)],1),Ry(np.full(T,g*14.))@Rx(np.full(T,-8.)),kut=(g*.75,.35,.9))
    dizgin(s,T,1.06,.36,.06,.02*np.sin(tt*n+2)); return s.bitir('at',tb=np.zeros((T,2),bool),tt=np.zeros((T,2),bool))
H_('at-yuru')(lambda:at_ustu(48,'yuru')); H_('at-dortnal')(lambda:at_ustu(18,'dortnal'))
# ------------------------------------------------------------------ SİLAH, SANCAK, ALKIŞ
def mizrak_kol(s,S='r',x=.30,z=.16,y=1.22):
    """dikey sap: yere basar; el sapta"""
    g=1 if S=='l' else -1; s.kol(S,np.stack([np.full(s.T,x*g),np.full(s.T,y),np.full(s.T,z)],1),kut=(g*.75,-.65,-.3),**sap(S,(-g*.35,.12,.93),(0,1,0)),bilek=False); s.el(S,'tut',hafif=0)
@H_('mizrak-nobet')
def _():
    T=240; s=govde_ayakta(T,nf='sway',k=.9,kalca=.14,bas=(2,0,0)); s.ayak_duz((.13,.02),(-.13,-.02),(16,18)); mizrak_kol(s); s.kol('l',s.gov((.27,.88,.06),'spine_01'),kut=(.5,-.3,-.9),el_d=(-.05,-1,.18),el_n=(-1,0,.1)); s.el('l','gevsek'); return s.bitir('mizrak')
@H_('tufek-nisan')
def _():
    """omuzda uzun tüfek: nişan, ateş tepmesi"""
    T=150; s=E(H,T); g_=s.t; tep=np.where(g_>.55,np.exp(-(g_-.55)*26)*np.minimum((g_-.55)*120,1),0); s.govde(kal=np.stack([0*g_,.905+0*g_,.02-.03*tep],1),pel=(3-4*tep,-48,0),bel=(8-7*tep,-8,0),boyun=(8,26,-4),bas=(6-3*tep,26,-10)); s.nefes(idle(),.45); s.ayak_duz((.09,.20),(-.14,-.20),(2,60)); ek=nrm(A_([.02,.02,1.])); om=A_([-.10,1.40,.14])
    s.kol('r',om+np.outer(.14-.05*tep,ek)+[0,-.055,0],kut=(-.95,-.15,-.2),**sap('r',(.2,-.35,.75),(0,.72,.62)),bilek=False); s.el('r','isaret',k=.9,hafif=0); s.kol('l',om+np.outer(.50-.05*tep,ek)+[0,-.06,0],kut=(.35,-.95,.1),**sap('l',(-.62,.15,.55),(.55,0,.70)),bilek=False); s.el('l','kap',hafif=0); return s.bitir('tufek')
# ------------------------------------------------------------------ YÜRÜYÜŞ ÜSTÜNE KATMAN (bacaklar gerçek kayıt)
def katman(k,ust,sure=(1.9,2.9),egik=None,bas_=4,**o):
    m=mocap(k,'yuru',sure=sure,bas_=bas_,govde=egik,el=(None,None),**o); s=E(H,m['T'],m['fps']); s.D=m['D'].copy(); s.kal=m['kal'].copy(); ust(s); return {**m,'D':s.D,'kaynak':k+' + elle','olc':olcum(H,ix,{**m,'D':s.D})}
def _miz(s): s.kol('r',s.gov((-.21,1.30,.24)),kut=s.yon((-.45,-.9,-.1)),**sap('r',s.yon((.3,.1,.9)),s.yon((-.05,.93,-.36))),bilek=False); s.el('r','tut',hafif=0); s.el('l','gevsek')
H_('yuru-mizrak')(lambda:katman(ST+'Neutral_FW',_miz))
def _san(s): s.kol('r',s.gov((-.09,1.10,.30)),kut=s.yon((-.8,-.6,-.2)),**sap('r',s.yon((.55,-.05,.8)),s.yon((0,1,0))),bilek=False); s.el('r','tut',hafif=0); s.kol('l',s.gov((-.09,1.42,.31)),kut=s.yon((.7,-.7,-.1)),**sap('l',s.yon((-.75,.2,.62)),s.yon((0,1,0))),bilek=False); s.el('l','tut',hafif=0)
H_('yuru-sancakli')(lambda:katman(ST+'Proud_FW',_san,bas_=-2))
def _yuk(s):
    for S,g in(('l',1),('r',-1)): s.kol(S,s.gov((.13*g,1.36,.20)),kut=s.yon((g*.45,-.9,.1)),el_d=s.yon((-g*.25,.86,-.1)),el_n=s.yon((-g*.5,.1,-.85)),bilek=False); s.el(S,'tut',hafif=0)
H_('yuru-sirt-yuk')(lambda:katman(ST+'BentForward_FW',_yuk,egik=30,bas_=10))
def _omz(s): s.omuz('r',10,0); s.kol('r',s.gov((-.20,1.60,.13)),kut=s.yon((-.7,-.5,.5)),el_d=s.yon((.15,.9,-.35)),el_n=s.yon((.75,-.1,-.45)) if 0 else s.yon((.8,.1,-.5))); s.el('r','kap',hafif=0); s.el('l','gevsek')
H_('yuru-omuz-yuk')(lambda:katman(ST+'Neutral_FW',_omz))
def _sed(s):
    for S,g in(('l',1),('r',-1)): s.kol(S,s.gov((.29*g,.84,.10),'spine_01'),kut=s.yon((g*.3,-.2,-1)),el_d=s.yon((-g*.05,-1,.05)),el_n=s.yon((-g,0,0)),bilek=False); s.el(S,'tut',hafif=0)
H_('yuru-sedye')(lambda:katman(ST+'Neutral_FW',_sed,bas_=5))
def _at(s): s.kol('r',s.gov((-.34,1.18,.20)),kut=s.yon((-.4,-.9,-.3)),el_d=s.yon((-.55,.1,.8)),el_n=s.yon((.8,-.3,.5)),bilek=False); s.el('r','yumruk',hafif=0); s.el('l','gevsek')
H_('yuru-at-cek')(lambda:katman(AC+'Male1_B3_Walk',_at,sure=(.9,1.35)))
def _buh(s):   # buhurdan / mum: önde iki el
    s.kol('r',s.gov((-.02,1.20,.33)),kut=s.yon((-.8,-.6,-.1)),el_d=s.yon((.6,.1,.75)),el_n=s.yon((.75,0,-.6)),bilek=False); s.el('r','tut',hafif=0); s.kol('l',s.gov((-.02,1.10,.33)),kut=s.yon((.8,-.6,-.1)),el_d=s.yon((-.6,.1,.75)),el_n=s.yon((-.75,0,-.6)),bilek=False); s.el('l','tut',hafif=0)
H_('yuru-mum')(lambda:katman(ST+'Monk_FW',_buh,sure=(2.2,3.6),bas_=8,egik=4))

# ------------------------------------------------------------------ USTALAR, İŞARET
def _():
    """demirci: sağ elde çekiç omuzdan örse (0,80 m), sol elde kıskaç"""
    T=42; s=E(H,T); q=s.k((0,0),(.10,.12),(.52,1),(.60,1),(.80,0),(.86,.10),(.93,0),(.999,0)); s.govde(kal=np.stack([0*q,.895+.012*q,-.02-.02*q],1),pel=(12-5*q,-6-8*q,0),bel=(20-14*q,-6-16*q,0),boyun=(6+4*q,6+8*q,0),bas=(10+4*q,6+10*q,0)); s.nefes(idle(),.3,kalca=.1); s.ayak_duz((.13,.14),(-.14,-.14),(10,34)); s.omuz('r',8*q,0); a=q*hz(112); mer=A_([-.16,1.22,.14]); G=mer+np.stack([-.07*np.sin(a),-.26*np.cos(a)+.10*np.sin(a),.30*np.cos(a*.55)-.10*q],1)
    s.kol('r',G,kut=(-.75,-.5,-.35),**sap('r',np.stack([.08+0*q,-.80+1.55*q,.50-.10*q],1),np.stack([.10-.1*q,.45-.05*q,.85-1.55*q],1)),bilek=False); s.el('r','tut',hafif=0); s.kol('l',(.13,.93,.40),kut=(.75,-.55,-.35),**sap('l',(-.35,-.55,.6),(-.15,.1,1)),bilek=False); s.el('l','tut',hafif=0); return s.bitir('ors')
def _():
    """taşçı: bir diz yerde, sol elde keski, sağ elde tokmak"""
    T=30; y,z,_a,_b=diz_ust(8); s=E(H,T); q=s.k((0,0),(.48,1),(.60,1),(.84,0),(.999,0)); s.govde(kal=(0,y,z-.02),pel=(10,-4,0),bel=np.stack([24-4*q,-4-6*q,0*q]),boyun=(6,4,0),bas=(14,4,0)); s.nefes(idle(),.3,kalca=.05); b0=H['p0'][ix['ball_l']]-H['p0'][ix['foot_l']]; R=Rx(np.full(T,60.)); s.bacak('r',np.tile([-.12,HB+b0[1],0.],(T,1))-np.einsum('tab,b->ta',R,b0),R,kut=(-.15,.25,1.)); s.D[:,ix['ball_r']]=np.eye(3); s.bacak('l',np.tile([.15,HB,z+.36],(T,1)),Ry(np.full(T,14.)),kut=(.25,.9,.8))
    u=A_([-.02,.50,z+.52]); ek=nrm(A_([-.15,.80,-.55])); s.kol('l',u+ek*.13,kut=(.8,-.35,-.3),**sap('l',(-.75,-.05,.65),ek),bilek=False); s.el('l','tut',hafif=0); s.kol('r',u+ek*.27+np.outer(q,A_([-.14,.20,-.10])),kut=(-.85,-.3,-.35),**sap('r',np.stack([.1+0*q,-.45+.75*q,.75+0*q],1),np.stack([.35+0*q,.60+.25*q,.55-.65*q],1))); s.el('r','tut',hafif=0); return s.bitir('keski')
@H_('isaret-et')
def _():
    T=210; s=govde_ayakta(T,bas=(0,0,0)); w=s.k((0,0),(.10,0),(.26,1),(.62,1),(.80,0),(.999,0))[:,None]; s.ayak_duz((.11,.02),(-.11,-.02)); j=s.dal('head'); s.D[:,j]=Ry(-16*w[:,0])[:,None]@s.D[:,j]; sal=np.stack([.01*np.sin(s.t*9*np.pi),.012*np.sin(s.t*12*np.pi),0*s.t],1); G=s.gov((-.255,.90,.07),'spine_01')*(1-w)+(s.gov((-.47,1.44,.50))+sal)*w; G=G+np.sin(np.pi*w)*A_([0,0,.10]); s.kol('r',G,kut=s.yon((-.6,-.75,-.2)),el_d=nrm(A_([.05,-1,.15])*(1-w)+A_([-.52,.05,.85])*w),el_n=nrm(A_([1.,0,.1])*(1-w)+A_([.55,-.75,.25])*w)); s.el('r','isaret'); s.kol('l',s.gov((.265,.89,.05),'spine_01'),kut=(.5,-.3,-.9),el_d=(-.05,-1,.18),el_n=(-1,0,.1)); s.el('l','gevsek'); return s.bitir('isaret')
@H_('kol-kavustur')
def _():
    """divan duruşu: eller kuşakta bağlı (Osmanlı huzurda durma)"""
    T=240; s=govde_ayakta(T,bas=(8,0,0)); s.ayak_duz((.08,0),(-.08,0))
    for S,g in(('l',1),('r',-1)): s.kol(S,s.gov((.045*g,1.075+(.03 if S=='r' else 0),.262+(.032 if S=='r' else 0)),'spine_01'),kut=s.yon((g*.85,-.50,.05)),el_d=s.yon((-g*.95,-.18,.15),'spine_01'),el_n=s.yon((-g*.2,0,-1),'spine_01')); s.el(S,'duz')
    return s.bitir('divan')
