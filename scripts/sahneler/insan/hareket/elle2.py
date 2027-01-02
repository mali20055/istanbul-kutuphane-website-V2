"""İkinci el: duruş zincirleri, dinleme, sakin konuşma, alkış ve sevinç türleri, oturanların üst gövdesi, yeniden kurulan bozuk klipler.
Gövde ve baş hareketi elden geldiğince gerçek kayıttan gelir; elle yazılan yalnız ağırlık aktarımı, el hedefi ve vurgudur."""
from elle import *
import kol, ayak
Z3=A_([0,0,1.]); Y3=A_([0,1.,0]); X3=A_([1.,0,0])
def sar(m,T=None):
    """döngü sözlüğünü poz nesnesine sarar"""
    if T and T!=m['T']: m=orn(m,T)
    s=E(H,m['T'],m['fps']); s.D=m['D'].copy(); s.kal=m['kal'].copy(); s.m=m; return s
def tekrar(m,n): 
    r=dict(m)
    for k in('D','kal','bil','tb','tt'): r[k]=np.concatenate([m[k]]*n)
    r['T']=m['T']*n; return r
def cevir(s,a,R):
    """kemiği alt soyuyla birlikte dünyada döndürür"""
    j=s.dal(a); s.D[:,j]=R[:,None]@s.D[:,j]
def tek(s,a,R): j=s.ix[a]; s.D[:,j]=R@s.D[:,j]
def bit(s,ad,el=('gevsek','gevsek'),sn=None,**k):
    """bilek sınırı, parmaklar, çıktı"""
    d=s.bitir(ad,**k)
    if sn is not False: kol.kol_isle(d,H,ix,**(sn or {}))
    for S,p in zip('lr',el):
        if p: globals()['el_'](d,S,p)
    return d
def el_(d,S,p): 
    import eller; eller.el(d,H,ix,S,p,hafif=.5,tohum=ord(S))
def kavra(s,S,g,ek,kut,bas=(0,0,1.),egik=24.,ters=False):
    """Sapı kavrar: g sapın avuçtaki noktası, ek sapın yönü (başparmak tarafı). El, önkolun sap çevresindeki doğal dönüşüne oturur;
    kalan eğrilik için sap avuçta en çok `egik` derece çapraz durur, bilek kırılmaz."""
    g=np.broadcast_to(g,(s.T,3)).astype(float); ek=nrm(np.broadcast_to(ek,(s.T,3)).astype(float)); ek=-ek if ters else ek; j=s.ix[f'lowerarm_{S}']; h=s.ix[f'hand_{S}']; f=nrm(np.broadcast_to(bas,(s.T,3)).astype(float))
    for _ in range(7):
        d=f-(f*ek).sum(1,keepdims=True)*ek; d=nrm(d); c=np.degrees(np.arccos((d*f).sum(1).clip(-1,1))); e=np.radians(np.minimum(c,egik)); t=nrm(np.cross(d,np.cross(f,d))); d2=nrm(d*np.cos(e)[:,None]+t*np.sin(e)[:,None]); ek2=nrm(ek-(ek*d2).sum(1,keepdims=True)*d2)
        n=np.cross(d2,ek2) if S=='l' else np.cross(ek2,d2); s.kol(S,g,kut=kut,el_d=d2,el_n=n,bilek=False); s.fk(); f=nrm(duz(f*.4+.6*nrm(s.P[:,h]-s.P[:,j]),.8))
    return s
def dokun(s,S,tip,pr,bk,yn,kut,L=.155):
    """Parmak ucunu hedefe götürür; el, eklem açısıyla verilir (pronasyon, bilek bükümü, yana eğim), bu yüzden hiç ters dönmez."""
    K=kol.Kol(H,ix,S); tip=np.broadcast_to(tip,(s.T,3)).astype(float); W=tip-nrm(np.einsum('tab,b->ta',s.D[:,ix['spine_03']],A_([0,.2,-.6])))*L; A=lambda x:np.broadcast_to(np.asarray(x,float),(s.T,)).copy()
    for _ in range(14): s.kol(S,W,kut=kut); o=K.coz(s.D); o.update(pr=A(pr),bk=A(bk),yn=A(yn)); K.kur(s.D,o); s.fk(); d=s.D[:,ix[f'hand_{S}']]@K.d0; W=.45*W+.55*(tip-L*d)
    return s
def nabiz(t,an,gen): return np.exp(-.5*((((t-an+.5)%1)-.5)/gen)**2)
def basamak(t,K):
    """döngüsel basamaklar. K: [(an, değer, yarım geçiş)]; değer tutulur, geçiş (an-g, an+g) arasında yumuşaktır"""
    K=sorted(K); o=np.full(len(t),float(K[-1][1]))
    for d in(-1,0,1):
        for i,(a,v,g) in enumerate(K): o+=(v-K[i-1][1])*(yum((t-a-d)/(2*g)+.5)-(1. if d<0 else 0))
    return o
# ------------------------------------------------------------------ DURUŞ ZİNCİRLERİ
def zincir(kaynak,K,T=None,ayaklar=((.115,.05,14),(-.105,-.03,20)),on=0.,kat=1,ek=None,sure=(6,11),bas_=4,el=('gevsek','gevsek'),bak=None,g=1.,cok=None,ek2=None,**o):
    """K: [(an 0..1, ağırlık -1 sağ..+1 sol, geçiş süresi sn)]. Yük binen bacak dik, öteki gevşer; kalça eğilir, göğüs ve omuz ters yöne döner."""
    m=mocap(kaynak,'yer',sure=sure,bas_=bas_,el=(None,None),ayak='yok',**o); m=tekrar(m,kat) if kat>1 else m
    if T: m=orn(m,T)
    s=sar(m); T=s.T; sn=T/s.fps; KK=[(a,v,q/sn/2) for a,v,q in K]; w=basamak(s.t,KK); wg=duz(np.concatenate([w]*3)[:,None],s.fps*.16)[T:2*T,0]; w2=np.roll(wg,int(.16*s.fps)); w3=np.roll(wg,int(.30*s.fps))
    s.kal=(s.kal-s.kal.mean(0))*[.6,1,.8]+s.kal.mean(0)*[0,1,0]; s.kal[:,0]+=.062*g*wg; s.kal[:,2]+=-.012*np.abs(wg)+on
    Rp=Ry(-5.*g*wg)@Rz(4.6*g*wg); Rs=Ry(3.*g*w2)@Rz(-2.2*g*w2); cevir(s,'pelvis',Rp@np.swapaxes(Rs,1,2)@Rs); C=Rs@np.swapaxes(Rp,1,2)
    cevir(s,'spine_02',q2m(slerp(np.broadcast_to([0,0,0,1.],(T,4)),m2q(C),np.full(T,.5)))); cevir(s,'spine_03',q2m(slerp(np.broadcast_to([0,0,0,1.],(T,4)),m2q(C),np.full(T,.5))))
    b=3*g*w3 if bak is None else basamak(s.t,[(a,v,q/sn/2) for a,v,q in bak]); b=duz(np.concatenate([b]*3)[:,None],s.fps*.1)[T:2*T,0]; bb=np.roll(b,int(.10*s.fps)); cevir(s,'neck_01',Ry(.35*bb)@Rz(1.2*g*w2)); cevir(s,'head',Ry(.65*b))
    if ek: ek(s)
    hb=s.y('foot_l')[1]; bil=np.zeros((T,2,3))
    for q,(x,z,a) in enumerate(ayaklar): bil[:,q]=[x,hb,z]; f=s.ix['foot_'+'lr'[q]]; s.D[:,f]=Ry(np.full(T,float(a if q==0 else -a))); s.D[:,f+1]=s.D[:,f]
    d=s.cik(); d['bil']=bil; d=ayak.coz(H,ix,d,'sabit',cok=cok(T) if cok else None); d['kaynak']=kaynak+' + elle ağırlık aktarımı'; d['olc_ham']=None; kol.kol_isle(d,H,ix)
    for S,p in zip('lr',el):
        if p: el_(d,S,p)
    d['olc']=olcum(H,ix,d); return d
def eller_onde(s,y=1.05,z=.245,x=.0):
    """eller kuşak üstünde üst üste, parmaklar gevşek"""
    for S,g in(('r',-1),('l',1)): s.kol(S,s.gov((x+.052*g,y+(.022 if S=='l' else 0),z+(.030 if S=='l' else 0)),'spine_01'),kut=s.yon((g*.72,-.62,-.22)),el_d=s.yon((-g*.86,-.30,.16),'spine_01'),el_n=s.yon((-g*.18,.12,-1),'spine_01'))
def el_belde(s,S='r',y=1.005):
    """bir el kuşakta, başparmak önde"""
    g=1 if S=='l' else -1; s.kol(S,s.gov((.185*g,y,.085),'spine_01'),kut=s.yon((g*.95,-.15,-.35)),el_d=s.yon((-g*.52,-.62,.35),'spine_01'),el_n=s.yon((-g*.75,-.05,-.62),'spine_01'))
def el_yakada(s,S='l'):
    g=1 if S=='l' else -1; s.kol(S,s.gov((.06*g,1.27,.225)),kut=s.yon((g*.55,-.85,-.1)),el_d=s.yon((-g*.55,.72,-.1)),el_n=s.yon((-g*.25,-.1,-1)))
def kavusuk(s,z=0.,y=0.):
    """kollar göğüste kavuşuk: sağ el sol dirseğin üstünde, sol el sağ pazının üstünde. Ön kollar gövdeden ~7 cm önde durur: kaftanın kalınlığı aradadır"""
    s.omuz('r',0,8); s.omuz('l',0,8)
    s.kol('r',s.gov((.125,1.135+y,.262+z)),kut=s.yon((-.80,-.55,.22)),el_d=s.yon((.95,.16,-.20)),el_n=s.yon((-.18,.12,-.97))); s.kol('l',s.gov((-.125,1.195+y,.318+z)),kut=s.yon((.80,-.55,.22)),el_d=s.yon((-.90,.20,-.36)),el_n=s.yon((-.36,-.08,-.93)))
N_=ST+'Neutral_ID'
H_('dur-agirlik')(lambda:zincir(ST+'Stiff_ID',[(.05,-1,1.2),(.36,.5,1.),(.66,-.3,1.1)],ayaklar=((.13,.06,10),(-.11,-.05,24)),bak=[(.1,-10,.7),(.45,12,.7),(.8,-3,.8)],sure=(7,11)))
H_('dur-zincir-a')(lambda:zincir(N_,[(.06,1,1.3),(.40,-1,1.1),(.72,.35,1.2)],bak=[(.04,14,.6),(.30,-4,.7),(.62,-20,.6),(.80,3,.8)],sure=(9,12)))
H_('dur-zincir-b')(lambda:zincir(AC+'Male1_A2_Sway',[(.10,-1,1.4),(.52,1,1.2)],kat=2,ayaklar=((.12,-.04,22),(-.10,.07,10)),ek=lambda s:el_belde(s,'r'),el=('gevsek','kap'),bak=[(.08,-12,.6),(.36,6,.9),(.66,18,.6),(.90,0,.8)],sure=(5,8)))
H_('dur-zincir-c')(lambda:zincir(ST+'ArmsFolded_ID',[(.05,1,1.2),(.45,-.9,1.3)],ayaklar=((.13,.02,18),(-.13,.0,18)),ek=kavusuk,el=('kap','gevsek'),bak=[(.1,10,.6),(.5,-16,.7),(.8,0,.8)],sure=(8,12)))
H_('dur-kol-kavusuk')(lambda:zincir(ST+'Stiff_ID',[(.08,-.9,1.3),(.50,.7,1.2)],ayaklar=((.14,.04,16),(-.13,-.02,20)),ek=lambda s:kavusuk(s,y=-.02),el=('kap','gevsek'),bak=[(.1,-8,.7),(.5,12,.7),(.85,0,.8)],sure=(7,11),bas_=3))
H_('dur-zincir-d')(lambda:zincir(ST+'ArmsBehindBack_ID',[(.08,-.9,1.2),(.42,.9,1.3),(.78,-.2,1.2)],ayaklar=((.12,.05,16),(-.11,-.03,20)),bak=[(.05,-18,.7),(.38,12,.7),(.70,0,.9)],sure=(8,12),bas_=5))
H_('dur-zincir-kadin-a')(lambda:zincir(ST+'FairySteps_ID',[(.06,1,1.3),(.50,-1,1.3)],ayaklar=((.085,.03,14),(-.08,-.02,16)),ek=eller_onde,el=('kap','kap'),bak=[(.1,10,.7),(.46,-14,.7),(.8,2,.9)],g=1.1,sure=(8,11),bas_=6))
H_('dur-zincir-kadin-b')(lambda:zincir(N_,[(.10,-1,1.3),(.56,1,1.4)],ayaklar=((.08,-.02,15),(-.085,.04,12)),ek=lambda s:el_yakada(s,'l'),el=('kap','gevsek'),bak=[(.15,-16,.7),(.60,10,.8),(.9,0,.8)],g=1.1,sure=(8,11),bas_=6))
H_('dur-zincir-kadin-c')(lambda:zincir(ST+'ArmsBySide_ID',[(.05,-.9,1.3),(.38,.7,1.2),(.70,-.2,1.2)],ayaklar=((.085,-.03,16),(-.08,.04,12)),bak=[(.08,12,.7),(.36,-8,.7),(.68,-16,.7),(.9,2,.8)],g=1.1,sure=(8,11),bas_=5))
H_('dur-zincir-yasli')(lambda:zincir(ST+'Old_ID',[(.06,.8,1.6),(.52,-.8,1.7)],ayaklar=((.12,.03,20),(-.12,-.02,22)),g=.8,sure=(9,13),bas_=12,govde=16))
# ------------------------------------------------------------------ DİNLEME
def onay(s,K,eg=0.):
    """baş sallama: K=[(an 0..1, derece, kaç kez)]; eg: başın yana yatışı"""
    sn=s.T/s.fps; a=np.zeros(s.T)
    for an,d,n in K:
        for i in range(n): a+=d*(.75**i)*nabiz(s.t,an+i*.46/sn,.11/sn)
    cevir(s,'neck_01',Rx(.35*a)@Rz(.4*eg*np.ones(s.T))); cevir(s,'head',Rx(.65*a)@Rz(.6*eg*np.ones(s.T)))
H_('dinle-a')(lambda:zincir(N_,[(.05,.9,1.3),(.55,-.8,1.3)],ek=lambda s:(eller_onde(s),onay(s,[(.18,6,2),(.47,5,1),(.74,7,3)],3)),el=('kap','kap'),bak=[(.2,6,.8),(.7,-5,.9)],sure=(8,11),bas_=6))
H_('dinle-b')(lambda:zincir(AC+'Male1_A2_Sway',[(.08,-.9,1.3),(.50,.8,1.2)],kat=2,ayaklar=((.11,.07,12),(-.12,-.04,22)),ek=lambda s:onay(s,[(.12,5,1),(.33,7,2),(.80,6,2)],-4),bak=[(.15,-7,.8),(.6,6,.9)],sure=(5,8),bas_=5))
H_('dinle-c')(lambda:zincir(ST+'ArmsFolded_ID',[(.10,1,1.3),(.58,-.7,1.2)],ayaklar=((.13,.0,18),(-.12,.05,14)),ek=lambda s:(kavusuk(s),onay(s,[(.25,6,2),(.66,5,1),(.88,6,2)],4)),el=('kap','gevsek'),bak=[(.3,7,.8),(.8,-4,.9)],sure=(8,11),bas_=7))
H_('dinle-kadin')(lambda:zincir(ST+'ArmsBySide_ID',[(.08,1,1.3),(.55,-.9,1.3)],ayaklar=((.08,.03,14),(-.08,-.02,15)),ek=lambda s:(eller_onde(s),onay(s,[(.2,6,2),(.55,5,1),(.78,6,2)],5)),el=('kap','kap'),bak=[(.25,7,.8),(.7,-6,.9)],sure=(8,11),bas_=6))

# ------------------------------------------------------------------ SAKİN KONUŞMA (gerçek kayıt, kol genliği yarıya yakın kısılmış)
M('konus-d',AC+'Female1_D3_ConversationGestures','yer',sure=(7,13),bas_=4,el=('acik','acik'),sakin=(.40,.10))
M('sohbet-a',C+'19_08','yer',sure=(6,12),bas_=4,el=('acik','acik'),gk=.45,sakin=(.50,.80,None,36))
M('sohbet-b',C+'80_14','yer',sure=(5,12),bas_=4,sec=3,sabit=True,el=('gevsek','acik'),gk=.5,sakin=(.35,.85,None,34))
M('sohbet-c',C+'28_04','yer',sure=(5,9),bas_=3,mn=.18,el=('acik','acik'),gk=.5,sakin=(.50,.80,None,36))
M('sohbet-d',C+'18_08','yer',bas=2.2,sure=(7,13),bas_=3,mn=.2,el=('gevsek','acik'),gk=.7,sakin=(.45,.25,None,36))
M('sohbet-kadin',AC+'Female1_D3_ConversationGestures','yer',bas=18,sure=(7,13),bas_=5,el=('acik','acik'),gk=.55,sakin=(.45,.55,None,34))
# ------------------------------------------------------------------ ALKIŞ
def el_cirp(s,hz_,y=1.30,z=.34,ac=.11,sol=.3,x=.0,alt=False,zarf=None,seed=3):
    """avuçlar gerçekten değer; kapanış hızlı, açılış yavaş; her vuruşun boyu ayrı. zarf: 1 çırpar, 0 eller göğüste birleşik durur"""
    sn=s.T/s.fps; n=max(2,round(hz_*sn)); r=np.random.default_rng(seed); ge=.78+.44*r.random(n); oy=.012*(r.random(n)-.5); tt=s.t*n+.10*np.sin(2*np.pi*s.t*2); p=tt%1; i=(tt.astype(int))%n; ge=ge[i]; d=np.sin(np.pi*p**.82)*ac*ge; z_=np.ones(s.T) if zarf is None else zarf; d=d*z_; yy=duz((oy[i])[:,None],1.5)[:,0]
    for S,g in(('l',1),('r',-1)):
        pay=sol*2 if S=='l' else (1-sol)*2; c=s.gov((x,y,z))+s.yon((1,0,0))*(g*d*pay*(.5 if alt else 1.))[:,None]+s.yon((0,1,0))*(yy+(d*pay*.9*(-.25 if S=='l' else 1.) if alt else 0))[:,None]
        if alt: ed,en=((-.42,.18,.88),(-.12,.94,-.25)) if S=='l' else ((.62,-.02,.78),(.20,-.95,.15))
        else: ed,en=((-.30,.52,.80),(-.92,.05,-.35)) if S=='l' else ((.42,.74,.52),(.86,-.10,-.45))
        s.kol(S,c,kut=s.yon((g*.72,-.68,-.1)),el_d=s.yon(ed),el_n=s.yon(en),bilek=False)
def yaylan(n,a): return lambda T:a*(.5-.5*np.cos(np.arange(T)/T*2*np.pi*n))
def alkis(kaynak,K,hz_,kat=1,cok=None,**o):
    a={k:o.pop(k) for k in('y','z','ac','sol','x','alt','zarf','seed') if k in o}
    def ek(s):
        q=dict(a); q['zarf']=basamak(s.t,[(x,v,g_/(s.T/s.fps)/2) for x,v,g_ in a['zarf']]) if a.get('zarf') else None; el_cirp(s,hz_,**q)
    return zincir(kaynak,K,kat=kat,ek=ek,cok=cok,**o)
H_('alkis-1')(lambda:alkis(N_,[(.05,.8,1.1),(.5,-.8,1.1)],2.5,T=192,bas_=0,el=('acik','duz'),bak=[(.1,7,.6),(.55,-8,.6)]))
H_('alkis-2')(lambda:alkis(AC+'Male1_A2_Sway',[(.1,-.7,.9),(.55,.7,.9)],3.4,T=174,y=1.42,z=.35,ac=.13,sol=.45,bas_=-5,el=('acik','duz'),bak=[(.15,-9,.5),(.6,8,.5)],cok=yaylan(6,.022),ayaklar=((.14,.03,16),(-.13,-.03,18)),seed=5))
H_('alkis-3')(lambda:alkis(ST+'Old_ID',[(.08,.7,1.3),(.55,-.7,1.3)],1.75,T=216,y=1.10,z=.34,ac=.15,sol=.15,alt=True,bas_=8,govde=8,el=('kap','duz'),seed=7))
H_('alkis-4')(lambda:alkis(N_,[(.1,.8,1.1),(.6,-.8,1.1)],3.0,kat=1,T=222,y=1.33,z=.30,ac=.085,sol=.4,bas_=1,el=('duz','duz'),zarf=[(.48,0,.5),(.82,1,.5)],ek2=None,bak=[(.5,-10,.6),(.85,6,.6)],ayaklar=((.085,.03,14),(-.085,-.02,15)),seed=9))
# ------------------------------------------------------------------ SEVİNÇ
def iki_el_salla(s):
    """iki açık el yukarıda, birlikte iki yana salınır; sonra göğse iner"""
    w=basamak(s.t,[(.07,1,.10),(.72,0,.14)]); w2=np.roll(w,3); tt=s.t*2*np.pi; sal=np.sin(tt*7)*np.clip(w*1.2-.2,0,1); cevir(s,'spine_02',Rz(-3.2*np.roll(sal,2))); cevir(s,'head',Rz(2.2*np.roll(sal,2)))
    for S,g,v in(('l',1,w2),('r',-1,w)):
        s.omuz(S,15*v,0); G=s.gov((.10*g,1.17,.27))*(1-v)[:,None]+s.gov((.34*g,1.80+.03*g,.17))*v[:,None]+s.yon((g*.9,0,.7))*(.10*np.sin(np.pi*v))[:,None]+s.yon((1,-.12*g,0))*(.085*sal)[:,None]; s.kol(S,G,kut=s.yon((g*.6,-.78,-.2))*(1-v)[:,None]+s.yon((g*.92,-.35,.0))*v[:,None],el_d=nrm(s.yon((-.62*g,.72,.25))*(1-v)[:,None]+s.yon((.12*g,1,.06))*v[:,None]+s.yon((1,0,0))*(.25*sal)[:,None]),el_n=nrm(s.yon((-.35*g,.05,-.9))*(1-v)[:,None]+s.yon((-.15*g,-.05,1))*v[:,None]+s.yon((-g*.9,0,0))*(np.sin(np.pi*v))[:,None]))
H_('sevin-1')(lambda:zincir(N_,[(.06,.7,1.),(.40,-.7,1.),(.72,.3,1.1)],T=192,ek=iki_el_salla,bas_=-7,el=('acik','acik'),ayaklar=((.14,.05,16),(-.14,-.04,18)),bak=[(.1,8,.6),(.5,-8,.6),(.8,0,.8)]))
def siper_bagir(s):
    """sağ el ağza siper, iki kez seslenir; sonra kolunu kaldırıp selam verir. Sol el kuşakta"""
    a=basamak(s.t,[(.07,1,.085),(.42,0,.08)]); b=basamak(s.t,[(.47,1,.09),(.80,0,.11)]); c=np.clip(1-a-b,0,1); ses=basamak(s.t,[(.12,1,.03),(.20,0,.04),(.27,1,.03),(.36,0,.04)]); cevir(s,'spine_02',Rx(-4*ses)); cevir(s,'head',Rx(-5*ses)); tt=s.t*2*np.pi; sal=np.sin(tt*10)*np.clip(b*1.3-.3,0,1); W=lambda x:x[:,None]; s.omuz('r',15*b+4*a,0)
    G=s.gov((-.255,.95,.08),'spine_01')*W(c)+s.gov((-.125,1.395,.195),'head')*W(a)+s.gov((-.32,1.80,.15))*W(b)+s.yon((-.35,0,1))*W(.15*np.sin(np.pi*np.clip(c,0,1)))+s.yon((1,0,0))*W(.07*sal)
    s.kol('r',G,kut=s.yon((-.4,-.3,-.9))*W(c)+s.yon((-.72,-.68,.0))*W(a)+s.yon((-.95,-.3,-.05))*W(b),el_d=nrm(A_([.05,-1,.2])*W(c)+s.yon((.20,.92,.12),'head')*W(a)+s.yon((0,1,.08))*W(b)+s.yon((0,0,1))*W(.8*np.sin(np.pi*c))+s.yon((1,0,0))*W(.28*sal)),el_n=nrm(s.yon((1,0,.1))*W(c)+s.yon((.93,-.05,-.30),'head')*W(a)+s.yon((.25,-.05,1))*W(b))); el_belde(s,'l')
H_('sevin-2')(lambda:zincir(ST+'Stiff_ID',[(.06,-.8,1.),(.48,.8,1.1)],T=198,ek=siper_bagir,bas_=-5,el=('kap','acik'),ayaklar=((.13,-.04,18),(-.13,.09,10)),bak=[(.06,-10,.6),(.45,8,.7),(.85,0,.8)]))
def iki_kol_hava(s):
    """iki yumruk havada, aşağı çek, yine kaldır; eşit olmayan dört vuruş"""
    q=basamak(s.t,[(.06,1,.10),(.20,.35,.07),(.31,1.05,.07),(.44,.45,.06),(.54,.95,.06),(.72,.0,.16)]); q2=np.roll(q,2); tt=s.t*2*np.pi; tit=.018*np.sin(tt*13)*np.clip(q-.6,0,1)*2
    for S,g,w in(('l',1,q2),('r',-1,q)):
        s.omuz(S,16*np.clip(w,0,1),0); G=s.gov((.235*g,1.17,.27))*(1-w)[:,None]+s.gov((.30*g,1.90,.12))*w[:,None]+s.yon((g*1.,0,.6))*(.10*np.sin(np.pi*np.clip(w,0,1)))[:,None]+s.yon((1,0,0))*tit[:,None]; s.kol(S,G,kut=s.yon((g*.5,-.85,-.25))*(1-w)[:,None]+s.yon((g*.80,-.55,.20))*w[:,None],el_d=nrm(s.yon((-.25*g,.55,.72))*(1-w)[:,None]+s.yon((-.05*g,1,.02))*w[:,None]),el_n=nrm(s.yon((-.9*g,.1,-.4))*(1-w)[:,None]+s.yon((-.25*g,-.02,.95))*w[:,None]))
H_('sevin-3')(lambda:zincir(N_,[(.05,.8,.8),(.35,-.8,.8),(.68,.5,1.)],T=186,ek=iki_kol_hava,bas_=-9,el=('yumruk','yumruk'),cok=lambda T:.030*np.clip(1-basamak(np.arange(T)/T,[(.06,1,.10),(.20,.35,.07),(.31,1.05,.07),(.44,.45,.06),(.54,.95,.06),(.72,.5,.16)]),0,1),ayaklar=((.16,.03,18),(-.15,-.03,20)),bak=[(.1,8,.6),(.5,-10,.6)]))
def el_salla(s):
    """sağ kol yukarıda selam, sol el kuşakta"""
    w=basamak(s.t,[(.07,1,.09),(.74,0,.12)]); tt=s.t*2*np.pi; sal=np.sin(tt*11)*w; s.omuz('r',14*w,0); G=s.gov((-.265,.93,.06),'spine_01')*(1-w)[:,None]+s.gov((-.33,1.80,.14))*w[:,None]+s.yon((1,-.25,0))*(.075*sal)[:,None]+s.yon((-.6,0,1))*(.16*np.sin(np.pi*w))[:,None]; s.kol('r',G,kut=s.yon((-.35,-.3,-.9))*(1-w)[:,None]+s.yon((-.95,-.3,-.05))*w[:,None],el_d=nrm(A_([.05,-1,.15])*(1-w)[:,None]+s.yon((0,0,1.1))*np.sin(np.pi*w)[:,None]+s.yon((0,1,.1))*w[:,None]+s.yon((1,0,0))*(.30*sal)[:,None]),el_n=nrm(s.yon((1.,0,.1))*(1-w)[:,None]+s.yon((.15,-.1,1))*w[:,None])); el_belde(s,'l')
H_('sevin-4')(lambda:zincir(AC+'Male1_A2_Sway',[(.06,-.9,.9),(.70,.8,1.1)],T=210,ek=el_salla,bas_=-5,el=('kap','acik'),bak=[(.08,-14,.5),(.45,-6,.6),(.75,8,.8)]))
def yumruk_hava(s):
    """tezahürat: sağ yumruk, dört vuruş, boyları ayrı; sol kol bükük, gövde katılır"""
    K=[(.05,1,.055),(.135,.52,.05),(.22,.92,.05),(.31,.45,.05),(.40,1.06,.055),(.50,.55,.05),(.58,.88,.05),(.74,0,.13)]; w=basamak(s.t,K); w3=np.roll(w,3); cevir(s,'spine_02',Ry(7*w3)@Rz(3.5*w3)); s.omuz('r',17*np.clip(w,0,1),0); s.kol('r',s.gov((-.255,1.16,.26))*(1-w)[:,None]+s.gov((-.29,1.88,.15))*w[:,None]+s.yon((-1,0,.7))*(.09*np.sin(np.pi*np.clip(w,0,1)))[:,None],kut=s.yon((-.5,-.85,-.25))*(1-w)[:,None]+s.yon((-.80,-.55,.2))*w[:,None],el_d=nrm(s.yon((.25,.50,.80))*(1-w)[:,None]+s.yon((.06,1,.05))*w[:,None]),el_n=nrm(s.yon((.9,.1,-.35))*(1-w)[:,None]+s.yon((.35,-.05,.93))*w[:,None])); s.kol('l',s.gov((.255,1.08,.24))+s.yon((0,1,.3))*(.05*w3)[:,None],kut=s.yon((.75,-.5,-.5)),el_d=s.yon((-.30,.25,.92)),el_n=s.yon((-.93,0,-.3)))
H_('tezahurat')(lambda:zincir(N_,[(.05,.8,.8),(.40,-.6,.8),(.72,.4,1.)],T=198,ek=yumruk_hava,bas_=-8,el=('yumruk','yumruk'),cok=lambda T:.022*(1-np.clip(basamak(np.arange(T)/T,[(.05,1,.055),(.135,.52,.05),(.22,.92,.05),(.31,.45,.05),(.40,1.06,.055),(.50,.55,.05),(.58,.88,.05),(.74,.6,.13)]),0,1)),ayaklar=((.15,.06,14),(-.15,-.06,22)),bak=[(.1,6,.5),(.45,-9,.6)]))

# ------------------------------------------------------------------ OTURANLARIN ÜST GÖVDESİ
sonuk=lambda m,k:kol.sonuk(m,ix,k)
def otur_ust(taban,kaynak,ek,ad,el=('gevsek','gevsek'),k_bel=.5,bel_ek=(4,0),T=None,o_gov=.55,**o):
    """taban(T) oturuşu + gerçek kaydın üst gövdesi (kısılmış) + ek(s): eller"""
    m=mocap(kaynak,'yer',el=(None,None),ayak='yok',**o); m=orn(m,T) if T else m; m=sonuk(m,o_gov); s=taban(m['T']); s.ust(m,k_bel=k_bel,bel_ek=bel_ek); ek(s); return bit(s,ad+' + '+kaynak,el=el)
OT=dict(bagdas=(lambda T:bagdas(T,k=.0),lambda s,S:yaninda(s,S)),otur=(lambda T:sandalye(T,k=.0),lambda s,S:dizde(s,S)))
def el_soz(s,S,K,ge=1.,yuk=1.13):
    """konuşurken tek el: kucaktan göğüs önüne küçük, avuç içe/yukarı; K: [(an, 0..1, geçiş sn)]"""
    g=1 if S=='l' else -1; sn=s.T/s.fps; w=basamak(s.t,[(a,v,q/sn/2) for a,v,q in K]); tt=s.t*2*np.pi; k=max(3,round(sn*.9)); tit=np.stack([.018*np.sin(tt*k+1)*g,.016*np.sin(tt*(k+2)),.020*np.sin(tt*(k+1)+2)],1)*w[:,None]*ge; s.fk(); P0=s.P[:,s.ix[f'hand_{S}']].copy(); D0=s.D[:,s.ix[f'hand_{S}']].copy(); d0,n0,_=el_cerceve(H,S); G=s.gov((.165*g,yuk,.36)); G=P0*(1-w)[:,None]+(G+tit)*w[:,None]; q=slerp(m2q(D0),m2q(cerc(s.yon((-.22*g,.30,.92)),s.yon((-.80*g,.45,-.35)))@cerc(d0,n0).T),w); Dh=q2m(q); s.kol(S,G,kut=s.yon((g*.7,-.65,-.3)),el_d=Dh@d0,el_n=Dh@n0)
def otur_klip(ad,tur,el=('gevsek','gevsek'),**k):
    tb,dz=OT[tur]
    def ek(s):
        for S in 'lr': dz(s,S)
        for S,K in k.get('soz',{}).items(): el_soz(s,S,K)
        if 'nod' in k: onay(s,k['nod'],k.get('eg',0))
    H_(ad)(lambda:otur_ust(tb,k['kaynak'],ek,ad,el=el,**k.get('m',{})))
otur_klip('bagdas-sohbet-a','bagdas',kaynak=AC+'Female1_D3_ConversationGestures',m=dict(sure=(7,11),bas_=4,sakin=(.5,.2)),soz=dict(r=[(.08,1,.7),(.38,.0,.9),(.58,.9,.7),(.86,0,.9)]),nod=[(.2,4,2),(.62,5,1)],el=('gevsek','acik'))
otur_klip('bagdas-sohbet-b','bagdas',kaynak=C+'19_08',m=dict(sure=(7,11),bas_=3,sakin=(.6,.2)),soz=dict(l=[(.05,1,.7),(.30,.55,.6),(.52,0,.9)],r=[(.45,.9,.7),(.90,0,.9)]),nod=[(.15,4,1),(.7,5,2)],el=('acik','acik'))
otur_klip('bagdas-dinle','bagdas',kaynak=ST+'Stiff_ID',m=dict(sure=(7,11),bas_=6,o_gov=1.),nod=[(.15,7,2),(.48,5,1),(.76,7,3)],eg=4)
otur_klip('otur-sohbet-a','otur',kaynak=AC+'Female1_D3_ConversationGestures',m=dict(sure=(7,11),bas_=4,sakin=(.5,.2),bas=8),soz=dict(r=[(.06,1,.7),(.34,0,.9),(.62,.85,.7),(.84,0,.9)]),nod=[(.25,4,1),(.7,5,2)],el=('gevsek','acik'))
otur_klip('otur-sohbet-b','otur',kaynak=C+'19_08',m=dict(sure=(7,11),bas_=3,sakin=(.6,.2)),soz=dict(l=[(.08,.9,.7),(.44,0,.9)],r=[(.20,.7,.6),(.52,1,.5),(.80,0,.9)]),nod=[(.3,5,2)],el=('acik','acik'))
otur_klip('otur-dinle','otur',kaynak=N_,m=dict(o_gov=1.,sure=(7,10),bas_=6),nod=[(.12,6,2),(.44,5,1),(.70,7,3)],eg=-4)
def tespih(s,S='r'):
    """sağ el diz üstünde avuç yukarı, başparmak taneyi çeker"""
    g=1 if S=='l' else -1; s.fk(); k,h=s.P[:,ix[f'calf_{S}']],s.P[:,ix[f'thigh_{S}']]; n=max(4,round(s.T/s.fps/1.15)); p=(s.t*n)%1; w=yum(p/.45)*(1-yum((p-.45)/.5)); s.tes=w; s.kol(S,k+(h-k)*.30+[-.03*g,.125,.03]+np.outer(w,[0,.004,0]),kut=(g*.8,-.35,-.5),el_d=nrm(k-h)*.75+[-.38*g,.16,.3],el_n=nrm(np.broadcast_to(A_([-.55*g,.78,-.15]),(s.T,3)))); s.el(S,'kap',hafif=0)
    d0,n0,_=el_cerceve(H,S); Dh=s.D[:,s.ix[f'hand_{S}']]; E_,nn,dd=parmak_ekseni(H,S)
    for b,a in(('thumb_02',-16),('thumb_03',-26),('index_01',7),('index_02',14),('index_03',10)): j=s.ix[f'{b}_{S}']; ax=E_['index'] if 'index' in b else nrm(np.cross(nrm(H['p0'][ix[f'thumb_03_{S}']]-H['p0'][ix[f'thumb_01_{S}']]),nn)); s.D[:,j]=Dh@eks(ax,np.radians(a)*w)@np.swapaxes(Dh,1,2)@s.D[:,j]
def _tes(taban,dz,ad):
    def f():
        m=mocap(AC+'Male1_A2_Sway','yer',sure=(5,8),bas_=10,el=(None,None),ayak='yok'); s=taban(m['T']); s.ust(m,k_bel=.5,bel_ek=(5,0)); dz(s,'l'); tespih(s); onay(s,[(.3,3,1),(.8,3,1)],-2); return bit(s,ad,el=('gevsek',None))
    return f
H_('bagdas-tespih')(_tes(*OT['bagdas'],'bagdas-tespih')); H_('otur-tespih')(_tes(*OT['otur'],'otur-tespih'))
def kahve(taban,dz,ad,kay):
    def f():
        """fincan kucakta bekler, ağza gider, iki kısa yudum, geri; sol el dizde"""
        m=mocap(kay,'yer',sure=(7,10),bas_=5,el=(None,None),ayak='yok'); s=taban(m['T']); s.ust(m,k_bel=.5,bel_ek=(4,0)); sn=s.T/s.fps; w=basamak(s.t,[(.42,1,.55/sn),(.64,0,.65/sn)]); eg=nabiz(s.t,.48,.30/sn)+.8*nabiz(s.t,.575,.24/sn); cevir(s,'head',Rx(-7*eg+3*w)); dz(s,'l'); kuc=s.gov((-.10,1.075,.30)); ag=s.gov((-.045,1.475,.215),'head'); G=kuc*(1-w)[:,None]+ag*w[:,None]+s.yon((-.3,0,1))*(.05*np.sin(np.pi*w))[:,None]
        d=nrm(s.yon((.62,.22,.75))*(1-w)[:,None]+s.yon((.72,.55,.05),'head')*w[:,None]+s.yon((0,.10,0))*eg[:,None]); up=nrm(s.yon((0,1,0))+s.yon((0,0,-1))*(.35*eg)[:,None]); n=np.cross(nrm(up-(up*d).sum(1,keepdims=True)*d),d); s.kol('r',G,kut=s.yon((-.72,-.66,-.2)),el_d=d,el_n=n,bilek=False); return bit(s,ad,el=('gevsek','kap'))
    return f
H_('bagdas-kahve')(kahve(*OT['bagdas'],'bagdas-kahve',ST+'Heavyset_ID')); H_('otur-ic')(kahve(*OT['otur'],'otur-ic',N_))
# ------------------------------------------------------------------ YENİDEN KURULANLAR
@H_('istavroz')
def _():
    """Ortodoks istavroz: alın, göbek, sağ omuz, sol omuz; sonra hafif eğilme. Hedef parmak ucu; bilek oradan hesaplanır."""
    T=255; s=govde_ayakta(T,bas=(4,0,0),kalca=.2); e=basamak(s.t,[(.56,1,.08),(.74,0,.10)]); cevir(s,'pelvis',Rx(13*e)); cevir(s,'spine_02',Rx(9*e)); cevir(s,'neck_01',Rx(5*e)); cevir(s,'head',Rx(7*e+4*basamak(s.t,[(.05,1,.05),(.50,0,.08)]))); s.kal[:,2]-=.055*e; s.kal[:,1]-=.006*e; s.ayak_duz((.09,.01),(-.09,-.01))
    K=[('head',(0,1.625,.122),-58,42,0),('spine_02',(.0,1.10,.235),-4,40,4),('spine_03',(-.075,1.33,.240),-46,34,8),('spine_03',(.155,1.36,.205),-26,34,-4),('spine_01',(.03,1.085,.285),6,18,2)]; W=[np.clip(basamak(s.t,[(a-.055,1,.030),(a+.055,0,.030)]),0,1) for a in(.09,.20,.31,.42)]; W.append(np.clip(1-sum(W),0,1)); W=[x/np.maximum(sum(W),1e-6) for x in W]
    tip=sum(w[:,None]*s.gov(k[1],k[0]) for w,k in zip(W,K)); hiz=np.linalg.norm(np.gradient(tip,axis=0),axis=1)*s.fps; tip=tip+s.yon((0,0,1))*(.05*np.clip(duz(hiz[:,None],2)[:,0]/1.2,0,1))[:,None]; dokun(s,'r',tip,*[sum(w*k[i] for w,k in zip(W,K)) for i in(2,3,4)],kut=s.yon((-.62,-.78,-.05)))
    s.kol('l',s.gov((.045,1.05,.25),'spine_01'),kut=s.yon((.75,-.6,-.15)),el_d=s.yon((-.88,-.25,.18),'spine_01'),el_n=s.yon((-.15,.1,-1),'spine_01')); return bit(s,'istavroz',el=('kap','kalem'))
def _kurek(T=90,yan=0.):
    """oturak 0,40 m. Uzan, suya bas, bacak ve sırtla çek, küreği sudan çıkar, kollar önce gövde sonra öne döner (3 sn)"""
    s=E(H,T); q=basamak(s.t,[(.30,1,.21),(.78,0,.20)]); qk=basamak(s.t,[(.40,1,.13),(.66,0,.12)]); qg=np.roll(q,-1); eg=31-50*qg; s.govde(kal=(0,.485,0),pel=(eg*.50-5,0,0),bel=(eg*.50+5,0,0),boyun=(-eg*.32,0,0),bas=(-eg*.22+3,0,0)); s.nefes(idle(),.3); s.kal[:,0]=0; s.kal[:,1]=.485; s.kal[:,2]=-.05*q
    for S,g in(('l',1),('r',-1)): s.bacak(S,np.tile([g*.13,HB+.07,.57],(T,1)),Ry(np.full(T,g*8.))@Rx(np.full(T,-24.)),kut=(g*.15,1.,.25)); s.omuz(S,0,10*(1-q)-8*qk)
    dal=basamak(s.t,[(.055,1,.045),(.52,0,.05)]); yk=.79+.11*dal+.045*np.sin(np.pi*np.clip(q,0,1))*dal; z=.70-.30*q-.17*qk
    for S,g in(('l',1),('r',-1)): kavra(s,S,np.stack([np.full(T,.135*g+yan),yk,z],1),(-g,0,.0),kut=(g*.62,-.62,-.48),bas=(-.1*g,-.1,1.),egik=20)
    return bit(s,'kurek',el=('kavra','kavra'))
H_('kurek')(_kurek)
@H_('mizrak-sapla')
def _():
    """sol ayak önde: geri toplan, kalçadan dönerek sapla, geri çekil, kısa bekle (2,6 sn)"""
    T=78; s=E(H,T); q=basamak(s.t,[(.16,-.40,.13),(.36,1,.075),(.60,.1,.12),(.85,0,.10)]); qe=np.roll(q,2); qb=np.roll(q,-2); s.govde(kal=np.stack([.02-.02*qb,.84-.055*np.maximum(qb,0),-.02+.17*qb],1),pel=(7+9*qb,-40+22*qb,0),bel=(8+9*q,-8+22*q,0),boyun=(-4-3*q,18-18*q,0),bas=(-4-5*q,26-20*q,0)); s.nefes(idle(),.35,kalca=.1); s.bacak('l',np.tile([.09,HB,.38],(T,1)),Ry(np.full(T,6.)),kut=(.08,.1,1)); s.bacak('r',np.tile([-.13,HB,-.36],(T,1)),Ry(np.full(T,-58.)),kut=(-.5,.1,.9)); ek=nrm(np.stack([.03+0*q,.17-.19*np.maximum(qe,0),np.ones(T)],1)); ana=np.stack([-.175+.06*np.maximum(qe,0),.985+.17*np.maximum(qe,0),0*q],1)
    for S,g,b in(('l',1,.47),('r',-1,-.04)): kavra(s,S,ana+(b+np.where(qe>0,.44,.34)*qe)[:,None]*ek,ek,kut=(g*.62,-.72,-.42),bas=(-.5,0,.8) if S=='l' else (.25,-.5,.85))
    return bit(s,'mizrak',el=('kavra','kavra'))
def vurus(t,sn,an,ge,cik=.55,bek=.08,in_=.19):
    """çekiç/tokmak: yavaş kalkış, kısa asılı kalış, hızla iniş, küçük sekme. 0 değme, 1 en yukarı"""
    y=np.zeros(len(t))
    for a,b in zip(an,ge): u=(((t-a+.5)%1)-.5)*sn; y=np.maximum(y,b*np.where((u<=0)&(u>-cik),np.where(u<-(bek+in_),yum((u+cik)/(cik-bek-in_)),np.where(u<-in_,1,1-((u+in_)/in_)**2)),0)); y=np.maximum(y,np.where((u>0)&(u<.16),.10*b*np.sin(np.pi*u/.16),0))
    return y
@H_('keski-diz')
def _():
    """taşçı: sağ diz yerde; sol elde keski, sağ elde tokmak. Dört vuruş, sonra keskiyi yeniden yerleştirir (4 sn)"""
    T=120; y,z,_a,_b=diz_ust(8); s=E(H,T); q=vurus(s.t,4.,[.16,.34,.52,.71],[.9,1.05,.8,1.1],cik=.62); qo=np.roll(q,-1); ara=basamak(s.t,[(.80,1,.05),(.95,0,.06)]); s.govde(kal=(0,y,z-.02),pel=(9,-4,0),bel=np.stack([24-5*qo+3*ara,-4-7*qo,0*q]),boyun=(7,4,0),bas=(13-2*q+5*ara,4,4*ara)); s.nefes(idle(),.35,kalca=.05); b0=H['p0'][ix['ball_l']]-H['p0'][ix['foot_l']]; R=Rx(np.full(T,60.)); s.bacak('r',np.tile([-.12,HB+b0[1],0.],(T,1))-np.einsum('tab,b->ta',R,b0),R,kut=(-.15,.25,1.)); s.D[:,ix['ball_r']]=np.eye(3); s.bacak('l',np.tile([.15,HB,z+.36],(T,1)),Ry(np.full(T,14.)),kut=(.25,.9,.8))
    u=A_([-.02,.52,z+.50]); ek=nrm(A_([-.12,.86,-.45])); yer=u+np.outer(.03*ara,[1.,.3,.4])+np.outer(.004*np.sin(s.t*40*np.pi)*ara,[1,0,1]); kavra(s,'l',yer+ek*.12,ek,kut=(.72,-.5,-.45),bas=(-.5,-.4,.7)); mer=yer+ek*.27; a=q*1.1; G=mer+np.stack([-.19*np.sin(a),.24*np.sin(a*.9),-.07*(1-np.cos(a))-.02*q],1)+A_([-.05,.0,-.03]); sp=nrm(np.stack([.25+0*q,.25+.75*np.sin(a*.9),.85-.75*q],1)); kavra(s,'r',G,sp,kut=(-.75,-.5,-.45),bas=(.3,-.2,.9)); return bit(s,'keski',el=('kavra','kavra'))
def ors(T=108,an=(.20,.44,.68),ge=(1.,.62,1.06),cv=(.80,.93),yon=34):
    """demirci: üç vuruş (ağır, hafif, ağır), arada demiri çevirir (3,6 sn). Örs üstü 0,80 m"""
    s=E(H,T); q=vurus(s.t,T/30,list(an),list(ge),cik=.66); qo=np.roll(q,-2); cev=basamak(s.t,[(cv[0],1,.05),(cv[1],0,.05)]); s.govde(kal=np.stack([0*q,.895+.012*qo,-.02-.025*qo],1),pel=(12-6*qo,-6-8*qo,0),bel=(20-15*qo,-6-17*qo,0),boyun=(6+4*q,6+8*q,0),bas=(10+5*q,6+10*q,3*cev)); s.nefes(idle(),.3,kalca=.1); s.ayak_duz((.13,.14),(-.14,-.14),(10,yon)); s.omuz('r',9*q,0); a=q*np.radians(118); G=A_([-.15,1.20,.16])+np.stack([-.15*np.sin(a),-.27*np.cos(a)+.10*np.sin(a),.28*np.cos(a*.55)-.10*q],1); sp=nrm(np.stack([.12-.1*q,.30+.45*np.sin(a*.9),.90-1.35*q],1)); kavra(s,'r',G,sp,kut=(-.75,-.5,-.38),bas=(.2,-.4,.8))
    kavra(s,'l',A_([.13,.93,.40])+np.outer(.02*cev,[0,1,-.5]),nrm(np.stack([-.30+0*q,-.05+.15*cev,np.ones(T)],1)),kut=(.75,-.6,-.4),bas=(-.3,-.5,.8)); return bit(s,'ors',el=('kavra','kavra'))
H_('ors-dov')(lambda:ors())
H_('vur-a')(lambda:ors(138,(.14,.33,.52,.70),(.9,1.,.55,1.),(.84,.95),26))
def halat(T=102,K=((.34,1,.20),(.80,0,.17)),der=1.,yan=1):
    """takım halinde halat asılma: öne uzan, bütün ağırlıkla geri yaslan, soluklan (3,4 sn)"""
    s=E(H,T); q=der*basamak(s.t,list(K)); ti=.010*np.sin(s.t*2*np.pi*11)*q; qe=np.roll(q,2); s.govde(kal=np.stack([0*q,(.82-.07*q),.0-.21*q+ti],1),pel=(20-44*q,-22,0),bel=(18-17*q,-8,0),boyun=(-6+16*q,11,0),bas=(-4+6*q,14,0)); s.nefes(idle(),.4,kalca=.1); s.bacak('l',np.tile([.10,HB,.27],(T,1)),Ry(np.full(T,10.)),kut=(.1,.1,1)); s.bacak('r',np.tile([-.12,HB,-.36],(T,1)),Ry(np.full(T,-55.)),kut=(-.45,.1,1)); z=.66-.48*qe+ti
    for S,g,dz in(('l',1,.15),('r',-1,-.12)): kavra(s,S,np.stack([np.full(T,-.03),1.03-.05*q,z+dz],1),(0,.02,1.),kut=(g*.72,-.62,-.3),bas=(-g*.5,0,.8),egik=26)
    return bit(s,'halat',el=('kavra','kavra'))
H_('halat-cek')(lambda:halat())
H_('halat-cek-b')(lambda:halat(132,((.22,.62,.14),(.44,1,.13),(.84,0,.15)),1.05))
# ------------------------------------------------------------------ TAŞIYAN KOLLAR (yürüyüşün ve duruşun üstüne)
def bilekli(s,S,W,pr,bk,yn,kut):
    """bilek noktası W'de, el eklem açısıyla: pr pronasyon (0: başparmak yukarı), bk büküm, yn yana eğim"""
    K=kol.Kol(H,ix,S); s.kol(S,W,kut=kut); o=K.coz(s.D); A=lambda x:np.broadcast_to(np.asarray(x,float),(s.T,)).copy(); o.update(pr=A(pr),bk=A(bk),yn=A(yn)); K.kur(s.D,o); s.fk(); return s
def kalkan_kol(s):
    """kalkan sol ön kolda: dirsek bükük, yumruk göbek önünde; omuz düşük"""
    bilekli(s,'l',s.gov((.11,1.12,.31)),8,0,4,kut=s.yon((.78,-.55,-.3))); s.el('l','yumruk',hafif=0); s.el('r','gevsek')
def sancak_kol(s):
    """sırık gövdenin önünde dik: sağ el kuşak önünde altta, sol el göğüs altında üstte; iki dirsek de aşağıda"""
    kavra(s,'r',s.gov((-.045,1.03,.275)),s.yon((.02,1,.06)),kut=s.yon((-.72,-.62,-.3)),bas=s.yon((.45,0,.9))); kavra(s,'l',s.gov((-.035,1.30,.290)),s.yon((.02,1,.06)),kut=s.yon((.42,-.90,-.1)),bas=s.yon((-.45,.35,.82)))
    for S in 'lr': s.el(S,'tut',hafif=0)
def katman2(*a,**o): d=katman(*a,**o); kol.kol_isle(d,H,ix); return d
H_('yuru-sancakli')(lambda:katman2(ST+'Proud_FW',sancak_kol,bas_=-2))
H_('yuru-kalkan')(lambda:katman2(ST+'Neutral_FW',kalkan_kol,bas_=3))
H_('dur-kalkan')(lambda:zincir(N_,[(.06,.8,1.3),(.52,-.8,1.3)],ayaklar=((.13,.10,12),(-.13,-.08,30)),ek=kalkan_kol,el=('yumruk','gevsek'),bak=[(.1,10,.7),(.5,-14,.7),(.8,0,.8)],g=.7,sure=(8,11),bas_=2))
H_('sancak-tut')(lambda:zincir(ST+'Stiff_ID',[(.06,.8,1.3),(.52,-.8,1.3)],ayaklar=((.14,.05,16),(-.14,-.05,22)),ek=sancak_kol,el=('tut','tut'),bak=[(.1,-8,.7),(.5,10,.7),(.8,0,.8)],g=.6,sure=(7,10),bas_=0))
