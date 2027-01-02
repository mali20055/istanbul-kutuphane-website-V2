"""Küçük yazılım çizicisi (numpy): üçgenleri noktalayıp derinlik tamponuna basar. GPU yok, Blender yok; 50 beden birkaç saniye."""
import numpy as np
from PIL import Image,ImageDraw
from aktar import *
from deri import giydir,renkler
BAR={}
def bar(n):
    if n not in BAR: BAR[n]=np.array([[(i+1/3)/n,(j+1/3)/n] for i in range(n) for j in range(n-i)]+[[(i+2/3)/n,(j+2/3)/n] for i in range(n) for j in range(n-1-i)])
    return BAR[n]
ISIK=nrm(np.array([.55,.75,.62])); DOLGU=nrm(np.array([-.8,.25,.4]))
def beden(v,F,renk,G,Y,ol,aci=-.6,egim=.12,zem=(.80,.77,.71),esya=None):
    """v (nv,3) metre, ayak y=0, x,z ortalı → RGB (Y,G)"""
    ss=2; w,h=G*ss,Y*ss; o=ol*ss; R=roty(np.array(aci)); ce,se=np.cos(egim),np.sin(egim); K=np.array([[1,0,0],[0,ce,-se],[0,se,ce]])
    def iz(p): q=p@R.T@K.T; return q
    parc=[(v,F,renk)]+(esya or [])
    buf=np.full(w*h,-1e9); im=np.tile(np.array(zem),(w*h,1)); cx,cy=w/2,h-26*ss
    # zemin: gölge lekesi
    gy,gx=np.mgrid[0:h,0:w]; 
    for vv,FF,rr in parc[:1]:
        sh=vv-np.outer(vv[:,1]/ISIK_D[1],ISIK_D); sh[:,1]=0; q=iz(sh); X=(cx+q[:,0]*o).astype(int); Yp=(cy-q[:,1]*o).astype(int); ok=(X>=0)&(X<w)&(Yp>=0)&(Yp<h); m=np.zeros((h,w)); np.add.at(m,(Yp[ok],X[ok]),1.); 
        im2=Image.fromarray((np.clip(m,0,1)*255).astype('u1')).resize((w//4,h//4),Image.BOX).resize((w,h),Image.BILINEAR); g=np.clip(np.asarray(im2)/255*5,0,1)*.42; im*=1-g.reshape(-1,1)
    for vv,FF,rr in parc:
        q=iz(vv); a,b,c=q[FF[:,0]],q[FF[:,1]],q[FF[:,2]]; n=np.cross(b-a,c-a); on=n[:,2]>0 if vv is v else np.ones(len(n),bool)
        ek=cx+a[:,0]*o; ey=cy-a[:,1]*o; on&=(ek>-30)&(ek<w+30)&(ey>-30)&(ey<h+30)
        vn=np.zeros_like(q); 
        for k in range(3): np.add.at(vn,FF[:,k],n)
        vn=nrm(vn); al=np.linalg.norm(n,axis=1)/2*o*o
        for lo,hi,N in((0,1.5,2),(1.5,6,4),(6,25,8),(25,120,18),(120,1e9,60)):
            s=on&(al>=lo)&(al<hi)
            if not s.any(): continue
            B=bar(N); f=FF[s]; u,t=B[:,0][None,:,None],B[:,1][None,:,None]; A=lambda x:(x[f[:,0]][:,None]*(1-u-t)+x[f[:,1]][:,None]*u+x[f[:,2]][:,None]*t).reshape(-1,3)
            p=A(q); nn=nrm(A(vn)); cc=A(rr); X=(cx+p[:,0]*o).astype(int); Yp=(cy-p[:,1]*o).astype(int); ok=(X>=0)&(X<w)&(Yp>=0)&(Yp<h); i=Yp[ok]*w+X[ok]; z=p[ok,2]; nn=nn[ok]; cc=cc[ok]
            sr=np.argsort(z); i,z,nn,cc=i[sr],z[sr],nn[sr],cc[sr]; yen=z>buf[i]; i,z,nn,cc=i[yen],z[yen],nn[yen],cc[yen]; L=ISIK@R.T@K.T; M=DOLGU@R.T@K.T; 
            sh=.30+.16*nn[:,1:2]+1.0*np.clip(nn@ISIKV,0,1)[:,None]+.22*np.clip(nn@DOLGUV,0,1)[:,None]; im[i]=cc*sh*1.6; buf[i]=z
    im=np.clip(im,0,1).reshape(h,w,3); im=im.reshape(Y,ss,G,ss,3).mean((1,3)); return (np.clip(im,0,1)**(1/1.9)*255).astype('u1')
ISIK_D=nrm(np.array([.35,1.,.25])); ISIKV=nrm(np.array([.5,.62,.6])); DOLGUV=nrm(np.array([-.8,.1,.35]))
def levha(H,klipler,cik,sut=10,aci=-.6,G=150,Y=250,ol=118,renk=None,esya=None):
    """klipler: [(etiket, s, kare aralığı|None[, açı])]"""
    r=renkler(H) if renk is None else renk; im=Image.new('RGB',(G*sut,Y*len(klipler))); d=ImageDraw.Draw(im)
    for m,kl in enumerate(klipler):
        ad,s,ar=kl[:3]; ac=kl[3] if len(kl)>3 and kl[3] is not None else aci; T=s['T']; dg=s.get('dongu',True); k=(np.arange(sut)*T/sut if ar is None and dg else np.linspace(*(ar or (0,T-1)),sut)).round().astype(int)%T
        D=s['D'][k]; K=s['kal'][k]; P=fk(H,D,K); v=giydir(H,D,P); o=np.array([K[:,0].mean(),0,K[:,2].mean()])
        for i in range(sut):
            e=s['esya'](P[i],D[i]) if 'esya' in s else None; e=[(a-o,f,c) for a,f,c in e] if e else None
            im.paste(Image.fromarray(beden(v[i]-o,H['F'],r,G,Y,ol,aci=ac,esya=e)),(G*i,Y*m))
        d.text((6,Y*m+3),ad,fill=(20,15,10)); d.text((6,Y*m+Y-13),f"{T/s['fps']:.1f}s"+(f" {s['v'][2]:.2f} m/s" if s.get('yuru') else ''),fill=(60,50,40))
    im.save(cik,quality=90)
