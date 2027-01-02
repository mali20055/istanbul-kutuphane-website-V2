"""Kataloğu işler: her hareket → hareketler/<ad>.npz (D quat, kal, fps, v, temas, bilgi). python3 uret.py [desen]"""
import sys,os,re,json,time,traceback
from yollar import *
from poz import *; from govde import govde; import ayak,kol
K=KOK; H=govde(K+"mh"); ix={a:i for i,a in enumerate(H["ad"])}
import csv
KES={r['STYLE_NAME']:r for r in csv.DictReader(open(K+'kaynak-sayfa/Frame_Cuts.csv'))}
def yol(k):
    if k.startswith('cmu/') or k.startswith('100style/') or k.startswith('zanaat/'): return K+'npz/'+k+'.npz',None
    if k.startswith('accad/'): return K+'ham/accad/x/'+k[6:]+'.bvh',None
    g,a=k.split('/'); return K+f'ham/glb/{g}.glb',a
_on={}
def canon(k,pencere=None):
    if k not in _on:
        y,a=yol(k); ref=K+'ham/accad/x/'+('Female1_A01_Stand' if 'Female1' in k else 'Male2_A1_Stand' if 'Male2' in k else 'Male1_A1_Stand')+'.bvh'
        ky=Kaynak(y,a,ref)
        if ky.fps>45:   # ACCAD Male2 120 fps
            n=round(ky.fps/30); ky.G=ky.G[::n]; ky.X=ky.X[::n]; ky.fps/=n
        if k.startswith('100style/'):
            st,t=k[9:].rsplit('_',1); r=KES[st]; a_,b_=int(r[t+'_START'])//2,int(r[t+'_STOP'])//2; ky.G=ky.G[a_:b_]; ky.X=ky.X[a_:b_]
        _on[k]=Canon(ky,H)
    return _on[k]
def mocap(k,tip,bas=0,son=None,sure=(6,12),harman=None,sec=0,**o):
    c=canon(k); yuru=tip=='yuru'; harman=harman if harman is not None else (.2 if yuru else .6)
    if tip=='bir':
        f=c.fps; i,j=int(bas*f),min(c.F,int(son*f)) if son else c.F; c2=Canon.__new__(Canon); c2.__dict__.update(c.__dict__); s=kes(c2,i,j-i-1,False,0.); s['dongu']=False; hata=0
        r=slice(i,j-1); s['ilk_sn'],s['son_sn']=i/f,j/f
    else:
        e=dongu_bul(c,*sure,yuru,bas,son,harman,n=12,adim=1 if (c.F<2500 or yuru) else 2,vmin=o.get('vmin',.45)); 
        mn=o.get('mn',0)
        if mn:   # en az mn metre el yolu (genlik) isteyen hareketler
            PP=fk(H,c.D,c.kal) if hasattr(c,'D') else None; e=[q for q in dongu_bul(c,*sure,yuru,bas,son,harman,n=4000,adim=1 if c.F<2500 else 2) if max(np.ptp(PP[q[1]:q[1]+q[2],ix[h]]-PP[q[1]:q[1]+q[2],ix['spine_03']],axis=0).max() for h in('hand_l','hand_r'))>mn] or e
        hata,i,T=e[min(sec,len(e)-1)]; s=kes(c,i,T,yuru,harman); s['dongu']=True; s['ilk_sn'],s['son_sn']=i/c.fps,(i+T)/c.fps
    s['hata']=hata; s['kaynak']=k; ham=olcum(H,ix,s); sb=o.get('sabit')
    if sb is None: sb=tip in('yer','otur') and np.ptp(s['bil'],axis=0).max()<.07
    if o.get('oturak') is not None: s['kal'][:,1]+=o['oturak']+.085-s['kal'][:,1].mean()
    s['sabit']=sb; s=ayak.sicrama(s); tp=o.get('ayak') or ('kos' if yuru and s['v'][2]>1.9 else 'yuru' if yuru else 'sabit' if sb else 'yer')
    if tp!='yok': s=ayak.coz(H,ix,s,tp,dik=o.get('dik') or ayak.DIK,kaldir=o.get('kaldir',tip!='otur'),acik=o.get('acik',.036))
    s['olc_ham']=ham
    if o.get('gk'): kol.sonuk(s,ix,o['gk'])
    if o.get('sakin'): kol.sakinlestir(s,H,ix,*o['sakin'])
    bas_duz(s,ix,o.get('bas_'),o.get('govde'),H); kol_ac(s,ix,H,*o.get('kol',(0,0)))
    for S,p in zip('lr',o.get('el',('gevsek','gevsek'))):
        if p: el(s,H,ix,S,p,hafif=.5,tohum=ord(S))
    s['olc']=olcum(H,ix,s); return s
def orn(s,T):
    """döngüyü T kareye yeniden örnekle"""
    a=np.arange(T)*s['T']/T; i=a.astype(int); w=a-i; j=(i+1)%s['T']; Q=m2q(s['D']); r=dict(s); r['D']=q2m(slerp(Q[i],Q[j],np.repeat(w[:,None],Q.shape[1],1))); r['kal']=s['kal'][i]*(1-w[:,None])+s['kal'][j]*w[:,None]; r['T']=T; r['tb']=s['tb'][i]; r['tt']=s['tt'][i]; return r
KATALOG={}
def H_(ad): 
    def d(f): KATALOG[ad]=f; return f
    return d
def M(ad,*a,**k): KATALOG[ad]=lambda:mocap(*a,**k)
