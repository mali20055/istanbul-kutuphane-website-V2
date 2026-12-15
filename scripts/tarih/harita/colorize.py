# Colorize DEM mosaic as a dark engraved map (supersampled, smooth coast).
# usage: python3 -I colorize.py prefix mpp scale out.png
# mpp: metres per DEM sample. Coast and near-coast shading are smoothed in metres (COAST_M).
# Ortam değişkenleri:
#   COAST_M     kıyı ve kıyıya yakın gölge yumuşatması, metre. Verilmezse eski Terrarium ayarı (~32 m, en az 2,6
#               örnek): Terrarium Boğaz boyunca kaba kaynaktan büyütülmüş, yakında ~100 m'lik basamaklar gösteriyordu.
#               Copernicus GLO-30 (K-40) için 20.
#   WATERLINES=0  denizdeki altın eş-uzaklık çizgilerini çizme   COAST=0  altın kıyı çizgisini çizme
#               (video dokusu: eğik bakışta bu ince çizgiler titrer; videoda kıyı vektörle çizilir, K-40)
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
pre, mpp, sc, out = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
E=np.load(pre+'_elev.npy').astype(np.float32)
E=ndi.zoom(E,sc,order=3); mpp=mpp/sc
Es=ndi.gaussian_filter(E,1.2*sc)
COAST_M=float(os.environ['COAST_M']) if os.environ.get('COAST_M') else None
sig_c=COAST_M/(mpp*sc) if COAST_M else max(2.6, 32.0/(mpp*sc))  # samples
Em=ndi.gaussian_filter(np.clip(E,-2,6),sig_c*sc)
# soft land mask (antialiased): smoothstep around 0.6 m
t=np.clip((Em-0.35)/0.7,0,1); soft=t*t*(3-2*t)
land=soft>0.5
# hillshade (two lights, exaggerated)
# hillshade source: ~11 m smoothing inland, COAST_M (~32 m) within ~90 m of the coast; in samples
E0=np.maximum(E,0)
m0=mpp*sc
wc=np.clip(ndi.distance_transform_edt(land)/sc/(90.0/m0),0,1); wc=wc*wc*(3-2*wc)
sh=max(0.9, 10.8/m0)
Eh=ndi.gaussian_filter(E0,sh*sc)*wc+ndi.gaussian_filter(E0,max(sh,(COAST_M or 32.0)/m0)*sc)*(1-wc)
gy,gx=np.gradient(Eh,mpp)
def hs(az,alt,ex):
    slope=np.arctan(np.hypot(gx,gy)*ex); aspect=np.arctan2(-gx,gy)
    return np.sin(alt)*np.cos(slope)+np.cos(alt)*np.sin(slope)*np.cos(az-aspect)
H=0.65*hs(np.radians(315),np.radians(40),2.2)+0.35*hs(np.radians(250),np.radians(55),2.2)
flat=np.sin(np.radians(40))*0.65+np.sin(np.radians(55))*0.35
shade=np.clip(H/flat,0.35,1.5)
def ramp(e):
    stops=[(0,(58,41,25)),(25,(72,52,32)),(70,(92,68,41)),(140,(112,85,52)),(260,(132,103,66)),(450,(150,121,80))]
    e=np.clip(e,0,450); r=np.zeros(e.shape+(3,),np.float32)
    for (a,ca),(b,cb) in zip(stops,stops[1:]):
        m=(e>=a)&(e<=b); tt=((e-a)/(b-a))[m][:,None]
        r[m]=np.array(ca)*(1-tt)+np.array(cb)*tt
    return r
col=ramp(Es)*shade[...,None]
sea=np.array([12,19,23],np.float32)
img=col*soft[...,None]+sea*(1-soft[...,None])
dist=ndi.distance_transform_edt(~land)*mpp
gold=np.array([217,174,72],np.float32)
for d,a in ([(55,0.26),(140,0.17),(255,0.11),(400,0.07)] if os.environ.get('WATERLINES','1')!='0' else []):
    w=0.9*mpp*sc
    k=np.clip(1-np.abs(dist-d)/w,0,1)*a*(~land)
    img=img*(1-k[...,None])+gold*k[...,None]
# coastline: thin antialiased gold
cl=np.clip(1-np.abs(soft-0.5)/0.5,0,1)**2*(0.8 if os.environ.get('COAST','1')!='0' else 0.0)
img=img*(1-cl[...,None])+gold*cl[...,None]
Image.fromarray(np.clip(img,0,255).astype(np.uint8)).save(out)
print('ok',out,img.shape)
