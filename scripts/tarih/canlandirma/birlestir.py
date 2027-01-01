"""Fatih'in şehri (K-89): altın dalga geçene kadar henüz dönüşmemiş bölgeler haritanın kendi 2560x1440 çiziminden gelir,
dönüşenler netleştirilmiş videodan. Videonun yalnız duran haritadan oluşan ilk 24 karesi 12 karelik girişe iner.
Harita karesi: katmanlar anının son hâli, CANLI.fatih.kadraj bakışı, 1280x720 görünümde 2 piksel oranıyla, yazısız, bütün evlerle.
Gerekenler: numpy, opencv-python-headless, ffmpeg.  birlestir.py <kaynak.mp4> <harita.png> <netleşmiş kareler> <çıkış>"""
import os, subprocess as sp, sys
import cv2, numpy as np
K, HARITA, NET, out = sys.argv[1:5]; os.makedirs(out,exist_ok=True)
X=np.frombuffer(sp.run(['ffmpeg','-loglevel','error','-t','4','-i',K,'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout,np.uint8).reshape(-1,720,1280,3)
harita=cv2.imread(HARITA); f0=X[0]
sift=cv2.SIFT_create(4000); k0,d0=sift.detectAndCompute(cv2.cvtColor(f0,cv2.COLOR_BGR2GRAY),None); P0=np.float32([k.pt for k in k0])
bf=cv2.BFMatcher(); S2=np.diag([2.,2.,1.]); S2i=np.diag([.5,.5,1.])
Hs=[]; M=np.zeros((720,1280),np.float32); Ms=[]; son=np.eye(3)
b=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
for t in range(len(X)):
    g=cv2.cvtColor(X[t],cv2.COLOR_BGR2GRAY); k,d=sift.detectAndCompute(g,(M<0.15).astype(np.uint8)*255)
    H=None
    if d is not None and len(k)>60:
        m=[a for a,c in bf.knnMatch(d,d0,k=2) if a.distance<.75*c.distance]
        if len(m)>40:
            H,i=cv2.findHomography(P0[[a.trainIdx for a in m]],np.float32([k[a.queryIdx].pt for a in m]),cv2.RANSAC,1.5); n=int(i.sum())
            if n<30: H=None
    if H is None: print(t,'hiza yok'); break
    Hs.append(H)
    w=cv2.warpPerspective(f0,H,(1280,720),borderMode=cv2.BORDER_REPLICATE)
    fark=np.abs(b(X[t].astype(np.float32),5)-b(w.astype(np.float32),5)).sum(2)
    m1=np.clip((fark-26)/26,0,1)
    if t: M=cv2.warpPerspective(M,H@np.linalg.inv(Hs[-2]),(1280,720),borderMode=cv2.BORDER_REPLICATE)
    M=np.maximum(M,m1) if t>12 else M*0; Ms.append(M.copy())
    if t%8==0: print(t,n,'zoom',round(float(H[0,0]),4),'maske',round(float(M.mean()),3),flush=True)
N=BIT=len(Hs)
# hizalama titremesin: zaman içinde yumuşat
A=np.array([h/h[2,2] for h in Hs]); ker=np.exp(-.5*(np.arange(-6,7)/2.5)**2); ker/=ker.sum()
Y=np.pad(A,((6,6),(0,0),(0,0)),mode='edge'); Y=np.array([(Y[i:i+13]*ker[:,None,None]).sum(0) for i in range(N)])
B0=24; C=12 # ilk 24 karenin yerine 12 karelik hızlanan giriş
def kare(H,M,V,sol):
    w=cv2.warpPerspective(harita,S2@H@S2i,(2560,1440),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    if V is None: return w
    a=cv2.resize(b(cv2.dilate(M,np.ones((9,9))),5),(2560,1440))[...,None]; a=np.clip(a*1.15+sol,0,1)
    return w*(1-a)+V*a
def yaz(n,im): cv2.imwrite(f'{out}/{n:04d}.png',np.clip(im,0,255).round().astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
for i in range(C):
    u=(i/C)**1.6; yaz(i,kare(np.eye(3)*(1-u)+Y[B0]*u,None,None,0))
for t in range(B0,len(os.listdir(NET))and max(int(f[:4]) for f in os.listdir(NET))+1):
    V=cv2.imread(f'{NET}/{t:04d}.png')
    yaz(t-B0+C, kare(Y[t],Ms[t],V.astype(np.float32),max(0,(t-(BIT-10))/9)) if t<BIT else V)
print('bitti',N)
