"""Giyimli bedenle denetim levhası (yalnız numpy, ekran kartı yok). Klip başına tek satır, 12 kare.
python3 giyimli.py çıktı.jpg [--beden dervis] [--sut 12] [--aci -0.5] [--G 200 --Y 380 --ol 190 --cy 0] klip[@açı][:beden] ...
Beden: melez denemesinin npz'i (J, B, parçalar P/T/U/W/im) ya da 'ciplak' (MakeHuman gövdesi)."""
import sys,argparse
from yollar import *
from aktar import *; from govde import govde; from deri import giydir,renkler; from ciz import bar,ISIKV,DOLGUV,ISIK_D,roty
from PIL import Image,ImageDraw
PD=os.environ.get('MELEZ_KOK','/tmp/claude-0/s/969133187272/scratchpad/insan/plan-dene/')
H=govde(KOK+'mh'); HX={a:i for i,a in enumerate(H['ad'])}; _B={}
bacak=lambda J,ix:np.linalg.norm(J[ix['calf_l']]-J[ix['thigh_l']])+np.linalg.norm(J[ix['foot_l']]-J[ix['calf_l']])
def yukle(ad):
    if ad in _B: return _B[ad]
    if ad=='ciplak': b=dict(J=H['p0'],ad=H['ad'],ust=H['ust'],par=[dict(P=H['V'],T=H['F'],ji=H['J'],w=H['W'],renk=renkler(H))])
    else:
        z=np.load(PD+ad+'-melez.npz',allow_pickle=True); par=[]
        for k in range(int(z['n'])):
            T=z[f'T{k}']; 
            if not len(T): continue
            u=np.unique(T); m=np.zeros(len(z[f'P{k}']),int); m[u]=np.arange(len(u)); W=z[f'W{k}'][u]; ji=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,ji,1); w=w/w.sum(1,keepdims=True); im=np.asarray(Image.open(str(z[f'im{k}'])).convert('RGBA').resize((1024,1024),Image.BOX)).astype('f4')/255; par.append(dict(P=z[f'P{k}'][u].astype(float),T=m[T],ji=ji,w=w,uv=z[f'U{k}'].astype('f4'),im=np.concatenate([im[...,:3]**2.2,im[...,3:]],-1),alfa=bool(z[f'alfa{k}'])))
        b=dict(J=z['J'].astype(float),ad=[str(x) for x in z['B']],ust=[int(x) for x in z['ust']],par=par)
    b['ix']={a:i for i,a in enumerate(b['ad'])}; _B[ad]=b; return b
def _uv(ix): return ix
def pozla(b,D,kal):
    """D (F,53,3,3) kanonik; → parça başına köşeler (F,V,3)"""
    F=len(D); ad=b['ad']; E=np.tile(np.eye(3),(F,len(ad),1,1)); ix=b['ix']
    for j,a in enumerate(ad): E[:,j]=D[:,HX[a]] if a in HX else D[:,HX['head']]
    o=bacak(b['J'],ix)/bacak(H['p0'],HX); P=np.zeros((F,len(ad),3))
    for j,u in enumerate(b['ust']):
        if u<0: P[:,j]=b['J'][j]
        elif ad[j]=='pelvis': P[:,j]=kal*o
        else: P[:,j]=P[:,u]+np.einsum('fab,b->fa',E[:,u],b['J'][j]-b['J'][u])
    V=[]
    for q in b['par']:
        v=np.zeros((F,len(q['P']),3))
        for k in range(4): j=q['ji'][:,k]; v+=q['w'][:,k:k+1]*(np.einsum('fvab,vb->fva',E[:,j],q['P']-b['J'][j])+P[:,j])
        V.append(v)
    y=min(v[...,1].min() for v in V) if 0 else 0
    return V
def ciz(b,V,G,Y,ol,aci=-.5,egim=.10,cy=0.,zem=(.80,.77,.71),esya=None):
    ss=2; w,h=G*ss,Y*ss; o=ol*ss; R=roty(np.array(aci)); ce,se=np.cos(egim),np.sin(egim); K=np.array([[1,0,0],[0,ce,-se],[0,se,ce]]); iz=lambda p:(p-[0,cy,0])@R.T@K.T; buf=np.full(w*h,-1e9); im=np.tile(np.array(zem),(w*h,1)); cx,c_y=w/2,h-26*ss
    A=np.concatenate(V); sh=A-np.outer(A[:,1]/ISIK_D[1],ISIK_D); sh[:,1]=0; q=iz(sh); X=(cx+q[:,0]*o).astype(int); Yp=(c_y-q[:,1]*o).astype(int); ok=(X>=0)&(X<w)&(Yp>=0)&(Yp<h); m=np.zeros((h,w)); np.add.at(m,(Yp[ok],X[ok]),1.); g=np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('u1')).resize((w//5,h//5),Image.BOX).resize((w,h),Image.BILINEAR))/255; im*=1-(np.clip(g*6,0,1)*.42).reshape(-1,1)
    par=list(zip(b['par'],V))+[(dict(T=f,renk=c,esya=1),v) for v,f,c in (esya or [])]
    for p,vv in par:
        FF=p['T']; q=iz(vv); a,b_,c=q[FF[:,0]],q[FF[:,1]],q[FF[:,2]]; n=np.cross(b_-a,c-a); ek=cx+a[:,0]*o; ey=c_y-a[:,1]*o; on=(ek>-30)&(ek<w+30)&(ey>-30)&(ey<h+30); vn=np.zeros_like(q)
        for k in range(3): np.add.at(vn,FF[:,k],n)
        # aynı yerdeki köşelerin normali ortak (doku dikişi görünmesin)
        if 'kay' not in p: _,p['kay']=np.unique((p.get('P',vv)*4000).round().astype(int),axis=0,return_inverse=True); p['kay']=p['kay'].ravel()
        t=np.zeros((p['kay'].max()+1,3)); np.add.at(t,p['kay'],vn); vn=nrm(t[p['kay']]); al=np.linalg.norm(n,axis=1)/2*o*o
        for lo,hi,N in((0,.6,1),(.6,1.5,2),(1.5,6,4),(6,25,8),(25,120,18),(120,1e9,60)):
            s=on&(al>=lo)&(al<hi)
            if not s.any(): continue
            B=bar(N); f=FF[s]; u,t=B[:,0][None,:,None],B[:,1][None,:,None]; Al=lambda x:(x[f[:,0]][:,None]*(1-u-t)+x[f[:,1]][:,None]*u+x[f[:,2]][:,None]*t).reshape(-1,3); pp=Al(q); X=(cx+pp[:,0]*o).astype(int); Yp=(c_y-pp[:,1]*o).astype(int); ok=(X>=0)&(X<w)&(Yp>=0)&(Yp<h)
            if 'im' in p:
                U=p['uv'][s]; uu=(U[:,0][:,None]*(1-u-t)+U[:,1][:,None]*u+U[:,2][:,None]*t).reshape(-1,2); cc=p['im'][np.clip(((1-uu[:,1])*1024).astype(int),0,1023),np.clip((uu[:,0]*1024).astype(int),0,1023)]
                if p['alfa']: ok&=cc[:,3]>.4
                cc=cc[:,:3]*1.15
            else: cc=Al(p['renk'])
            i=Yp[ok]*w+X[ok]; z=pp[ok,2]; nn=nrm(Al(vn))[ok]; nn=nn*np.where(nn[:,2:3]<0,-1,1); cc=cc[ok]; sr=np.argsort(z); i,z,nn,cc=i[sr],z[sr],nn[sr],cc[sr]; yen=z>buf[i]; i,z,nn,cc=i[yen],z[yen],nn[yen],cc[yen]; sg=.30+.16*nn[:,1:2]+1.0*np.clip(nn@ISIKV,0,1)[:,None]+.22*np.clip(nn@DOLGUV,0,1)[:,None]; im[i]=cc*sg*1.6; buf[i]=z
    im=np.clip(im,0,1).reshape(Y,ss,G,ss,3).mean((1,3)); return (im**(1/2.1)*255).astype('u1')
def oku(ad,kok=CIK): z=np.load(kok+ad+'.npz'); return dict(D=q2m(z['Q'].astype(float)),kal=z['kal'].astype(float),T=len(z['Q']),fps=float(z['fps']),dongu=bool(z['dongu']),v=z['v'],yuru=bool(z['yuru']))
def satir(s,beden,sut,G,Y,ol,aci,cy=0.,gez=False,esya=None):
    T=s['T']; dg=s.get('dongu',True); k=(np.arange(sut)*T/sut if dg else np.linspace(0,T-1,sut)).round().astype(int)%T; D=s['D'][k]; K=s['kal'][k]; b=yukle(beden); V=pozla(b,D,K); o=np.array([K[:,0].mean(),0,K[:,2].mean()]); R=[]
    for i in range(sut): R.append(ciz(b,[v[i]-o for v in V],G,Y,ol,aci,cy=cy))
    return np.concatenate(R,1)
def _is(k,a): k,_,bd=k.partition(':'); k,_,w=k.partition('@'); s=oku(k,a.kok); return k,s,satir(s,bd or a.beden,a.sut,a.G,a.Y,a.ol,float(w) if w else a.aci,a.cy)
if __name__=='__main__':
    a=argparse.ArgumentParser(); a.add_argument('cik'); a.add_argument('klip',nargs='+'); a.add_argument('--beden',default='dervis'); a.add_argument('--sut',type=int,default=12); a.add_argument('--aci',type=float,default=-.5); a.add_argument('--G',type=int,default=150); a.add_argument('--Y',type=int,default=300); a.add_argument('--ol',type=float,default=140); a.add_argument('--cy',type=float,default=0); a.add_argument('--kok',default=CIK); a=a.parse_args(); S=[]
    from multiprocessing import Pool
    with Pool(int(os.environ.get('IS','3'))) as H_: S=H_.starmap(_is,[(k,a) for k in a.klip],1)
    im=Image.fromarray(np.concatenate([x[2] for x in S])); d=ImageDraw.Draw(im)
    for m,(k,s,_) in enumerate(S): d.text((6,a.Y*m+4),f"{k}  {s['T']/s['fps']:.1f} sn"+(f"  {s['v'][2]:.2f} m/sn" if s['yuru'] else ''),fill=(20,15,10))
    im.save(a.cik,quality=88)
