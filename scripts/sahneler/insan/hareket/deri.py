"""Deri (LBS) + levha hazırlığı"""
import numpy as np, subprocess, os, sys
from aktar import *
def giydir(H,D,P):
    """LBS: V' = Σ w (D (v-p0)+P)"""
    V=H['V'];p0=H['p0']; o=np.zeros((len(D),)+V.shape)
    for k in range(4):
        j=H['J'][:,k]; w=H['W'][:,k:k+1]; o+=w*(np.einsum('fvab,vb->fva',D[:,j],V-p0[j])+P[:,j])
    return o
def renkler(H,tunik=(.33,.16,.10),pant=(.16,.15,.17),ten=(.62,.36,.24),sac=(.05,.035,.03),pabuc=(.10,.06,.04)):
    j=H['J'][:,0]; ad=np.array(H['ad']); a=ad[j]; r=np.tile(np.array(ten),(len(j),1)).astype(float)
    for i,x in enumerate(a):
        if x.startswith(('spine','pelvis','clavicle','upperarm')): r[i]=tunik
        elif x.startswith('lowerarm'): r[i]=tunik
        elif x.startswith(('thigh','calf')): r[i]=pant
        elif x.startswith(('foot','ball')): r[i]=pabuc
    V=H['V']; bas=(ad[j]=='head')&((V[:,1]>H['boy']-.075)|((V[:,2]<H['p0'][H['ad'].index('head')][2]+.02)&(V[:,1]>H['boy']-.19))); r[bas]=sac
    r[(ad[j]=='spine_03')&(V[:,1]>H['p0'][H['ad'].index('neck_01')][1]-.0)]=ten
    return r
def levha(H,klipler,cik,sut=10,don=-.6,dx=1.15,dy=2.0,orn=8,gen=1900,renk=None):
    """klipler: [(ad, s, (bas kare, son kare) ya da None)]"""
    from PIL import Image,ImageDraw
    N=[];r=renkler(H) if renk is None else renk; R=roty(don)
    for ad,s,ar in klipler:
        T=s['T']; k=np.linspace(*(ar or (0,T*(sut-1)/sut if s.get('dongu',True) else T-1)),sut).round().astype(int)%T; D=s['D'][k]; K=s['kal'][k]; P=fk(H,D,K); v=giydir(H,D,P); o=np.array([K[:,0].mean(),0,K[:,2].mean()]); N.append((v-o)@R.T)
    V=np.concatenate(N); t=cik+'.npz'; np.savez(t,V=V.astype('f4'),F=H['F'],renk=r.astype('f4'),dx=dx,dy=dy)
    K='/tmp/claude-0/s/969133187272/scratchpad/bvenv'; e=dict(os.environ,LD_LIBRARY_PATH=K+'/lib'); b=os.path.join(os.path.dirname(os.path.abspath(__file__)),'levha.py')
    q=subprocess.run([K+'/bin/python',b,t,cik,str(sut),str(len(klipler)),str(orn),str(gen)],env=e,capture_output=True,text=True); 
    if q.returncode or not os.path.exists(cik): print(q.stdout[-1500:],q.stderr[-1500:])
    os.remove(t); im=Image.open(cik).convert('RGB'); d=ImageDraw.Draw(im); h=im.height/len(klipler)
    for i,(ad,s,_) in enumerate(klipler): d.text((6,int(h*i)+4),ad,fill=(20,15,10))
    im.save(cik[:-4]+'.jpg',quality=88); os.remove(cik)
