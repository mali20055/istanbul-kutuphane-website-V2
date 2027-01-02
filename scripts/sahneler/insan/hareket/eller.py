"""Parametrik el pozları (MakeHuman parmakları) + el çerçevesi."""
from aktar import *
def el_cerceve(H,S):
    """duruşta: parmak yönü, avuç normali (avuçtan dışarı, tutulan şeye doğru)"""
    ix={a:i for i,a in enumerate(H['ad'])}; p=H['p0']; h=p[ix[f'hand_{S}']]; d=nrm(p[ix[f'middle_01_{S}']]-h); yan=nrm(p[ix[f'pinky_01_{S}']]-p[ix[f'index_01_{S}']]); n=nrm(np.cross(d,yan))*(-1 if S=='l' else 1)   # işaret→serçe × yön
    return d,n,nrm(np.cross(n,d))
def parmak_ekseni(H,S):
    """bükülme eksenleri (duruş uzayı): her parmak kendi düzleminde avuca kıvrılır"""
    ix={a:i for i,a in enumerate(H['ad'])}; p=H['p0']; d,n,_=el_cerceve(H,S); E={}
    for f in PAR[1:]: v=nrm(p[ix[f'{f}_03_{S}']]-p[ix[f'{f}_01_{S}']]); E[f]=nrm(np.cross(v,n))
    return E,n,d
POZ={ # parmak başına [mcp,pip,dip] derece; başparmak: [avuca kapanma 0-1, bükülme 0-1]
 'gevsek':dict(index=(22,30,16),middle=(28,38,20),ring=(34,42,22),pinky=(38,42,20),thumb=(.28,.22)),
 'duz':dict(index=(4,7,4),middle=(5,8,4),ring=(7,10,5),pinky=(8,11,5),thumb=(.12,.05)),
 'dua':dict(index=(-3,2,1),middle=(-3,2,1),ring=(-2,3,1),pinky=(-1,4,2),thumb=(.25,.05)),
 'kavra':dict(index=(58,62,30),middle=(62,66,32),ring=(64,66,32),pinky=(66,62,30),thumb=(.75,.55)),
 'yumruk':dict(index=(72,80,40),middle=(76,82,40),ring=(78,80,40),pinky=(78,76,38),thumb=(.8,.7)),
 'kap':dict(index=(34,38,18),middle=(40,42,18),ring=(46,44,20),pinky=(50,44,20),thumb=(.6,.2)),
 'kalem':dict(index=(38,42,16),middle=(48,52,24),ring=(62,62,30),pinky=(66,60,30),thumb=(.65,.35)),
 'isaret':dict(index=(4,6,2),middle=(62,70,34),ring=(70,72,34),pinky=(72,68,32),thumb=(.7,.5)),
 'acik':dict(index=(10,15,8),middle=(13,19,10),ring=(17,23,11),pinky=(20,25,12),thumb=(.10,.08)),
}
ESAD={"tut":"kavra"}
# Parmak arası: MakeHuman dinlenmesinde parmaklar ~35° açık durur. 0 öyle bırakır, 1 orta parmağa koşut kapatır.
BITISIK=dict(gevsek=.62,duz=.92,dua=.95,kavra=.6,yumruk=.85,kap=.6,kalem=.6,isaret=.7,acik=.42)
def yanas(H,S,k):
    ix={a:i for i,a in enumerate(H['ad'])}; p=H['p0']; _,n,_=el_cerceve(H,S); v={f:nrm((lambda w:w-(w@n)*n)(p[ix[f'{f}_03_{S}']]-p[ix[f'{f}_01_{S}']])) for f in PAR[1:]}; m=v['middle']
    return {f:eks(n,np.array(np.arctan2(np.cross(v[f],m)@n,v[f]@m)*k)) for f in v}
def el(s,H,ix,S,poz,k=1.,hafif=.0,tohum=0):
    """s['D'] içindeki parmakları el dönüşüne bağlı poza getirir"""
    D=s['D']; E,n,d=parmak_ekseni(H,S); h=D[:,ix[f'hand_{S}']]; P=POZ[ESAD.get(poz,poz)]; Y=yanas(H,S,BITISIK[ESAD.get(poz,poz)]); T=len(D); t=np.arange(T)/T*2*np.pi; p=H['p0']
    for q,f in enumerate(PAR[1:]):
        t_=0
        for i in(1,2,3):
            a=np.radians(P[f][i-1]*k)+hafif*np.sin(t*(1+q%2)+q+tohum)*np.radians(3); t_=t_+a; D[:,ix[f'{f}_0{i}_{S}']]=h@Y[f]@eks(E[f],np.broadcast_to(t_,(T,)))
    a,b=P['thumb']; t1,t2,t3=[p[ix[f'thumb_0{i}_{S}']] for i in(1,2,3)]; hedef=(p[ix[f'middle_01_{S}']]+p[ix[f'ring_01_{S}']])/2*.5+p[ix[f'middle_02_{S}']]*.5+n*.055
    R1=minrot(nrm(t3-t1),nrm(nrm(t3-t1)*(1-a)+nrm(hedef-t1)*a)); ax=nrm(np.cross(R1@nrm(t3-t1),nrm(p[ix[f'pinky_01_{S}']]-t1)+1e-6)); R2=eks(ax,np.array(b*.5))@R1; R3=eks(ax,np.array(b*1.1))@R1
    for i,R in((1,R1),(2,R2),(3,R3)): D[:,ix[f'thumb_0{i}_{S}']]=h@R
    return s
