"""BVH okuyucu + ileri kinematik (numpy, hızlı)."""
import numpy as np
def rot(ax,a):
    c,s=np.cos(a),np.sin(a); m=np.zeros(a.shape+(3,3)); i,j,k={'X':(0,1,2),'Y':(1,2,0),'Z':(2,0,1)}[ax]
    m[...,i,i]=1; m[...,j,j]=c; m[...,k,k]=c; m[...,j,k]=-s; m[...,k,j]=s; return m
class BVH:
    def __init__(s,yol,kare=None):
        t=open(yol,errors='ignore').read().replace('\r',''); i=t.index('MOTION'); H=t[:i].split(); M=t[i:].split('\n',3)
        s.ad=[];s.ust=[];s.ofs=[];s.kan=[];s.uc=[]; yig=[]; k=0; son=None; end=False
        while k<len(H):
            w=H[k]
            if w in('ROOT','JOINT'): 
                s.ad.append(H[k+1]); s.ust.append(yig[-1] if yig else -1); s.ofs.append(None); s.kan.append([]); s.uc.append(None); son=len(s.ad)-1; end=False; k+=2
            elif w=='End': end=True; k+=2
            elif w=='{': yig.append(son if not end else -2); k+=1
            elif w=='}': yig.pop(); son=yig[-1] if yig else None; end=False; k+=1
            elif w=='OFFSET':
                v=np.array(list(map(float,H[k+1:k+4])))
                if end: s.uc[yig[-2]]=v
                else: s.ofs[son]=v
                k+=4
            elif w=='CHANNELS': n=int(H[k+1]); s.kan[son]=H[k+2:k+2+n]; k+=2+n
            else: k+=1
        s.ofs=np.array(s.ofs); s.n=int(M[1].split(':')[1]); s.dt=float(M[2].split(':')[1]) 
        g=M[3]
        D=np.array(g.split(),np.float64) if kare is None else np.array(' '.join(g.split('\n')[kare]).split(),np.float64)
        nk=sum(map(len,s.kan)); D=D[:len(D)//nk*nk].reshape(-1,nk); s.n=len(D); s.D=D
        s.fps=1/s.dt
    def coz(s,ad=None):
        """yerel dönüşler (F,J,3,3) ve yerel konumlar (F,J,3)"""
        F=s.n;J=len(s.ad); R=np.tile(np.eye(3),(F,J,1,1)); P=np.tile(s.ofs,(F,1,1)).astype(float); c=0
        for j in range(J):
            m=None
            for k in s.kan[j]:
                v=s.D[:,c]; c+=1; ax=k[0]
                if k.endswith('position'): P[:,j,'XYZ'.index(ax)]=v if s.ust[j]<0 or True else v
                else:
                    r=rot(ax,np.radians(v)); m=r if m is None else m@r
            if m is not None: R[:,j]=m
        return R,P
    def ik(s,R,P):
        G=np.empty_like(R);X=np.empty_like(P)
        for j,u in enumerate(s.ust):
            if u<0: G[:,j]=R[:,j];X[:,j]=P[:,j]
            else: G[:,j]=G[:,u]@R[:,j]; X[:,j]=X[:,u]+np.einsum('fab,fb->fa',G[:,u],P[:,j])
        return G,X
class NPZ(BVH):
    def __init__(s,yol):
        z=np.load(yol); s.ad=list(z['ad']); s.ust=list(z['ust']); s.ofs=z['ofs'].astype(float); s.kan=[k.split() for k in z['kan']]; s.D=z['D'].astype(float); s.n=len(s.D); s.fps=float(z['fps']); s.dt=1/s.fps; s.uc=z['uc']
