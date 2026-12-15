# Elevation mosaic from Terrarium tiles + hillshade. usage: python3 -I mosaic.py z x0 x1 y0 y1 out_prefix
import sys, numpy as np
from PIL import Image
import os; D=os.environ.get('DEM_DIR', 'dem/')
z,x0,x1,y0,y1=map(int,sys.argv[1:6]); out=sys.argv[6]
W=(x1-x0+1)*256; H=(y1-y0+1)*256
E=np.zeros((H,W),np.float32)
for x in range(x0,x1+1):
    for y in range(y0,y1+1):
        a=np.asarray(Image.open(f'{D}{z}_{x}_{y}.png').convert('RGB')).astype(np.float32)
        E[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
np.save(out+'_elev.npy',E)
# metres per pixel at mid latitude
import math
n=2**z; ymid=(y0+y1+1)/2; lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*ymid/n))))
mpp=40075016.686*math.cos(math.radians(lat))/(n*256)
print('size',W,H,'mpp',round(mpp,2),'min',E.min(),'max',E.max())
gy,gx=np.gradient(E,mpp)
slope=np.arctan(np.hypot(gx,gy)*1.0)
aspect=np.arctan2(-gx,gy)
az=np.radians(315); alt=np.radians(45)
hs=np.sin(alt)*np.cos(slope)+np.cos(alt)*np.sin(slope)*np.cos(az-aspect)
hs=np.clip(hs,0,1)
np.save(out+'_hs.npy',hs.astype(np.float32))
Image.fromarray((hs*255).astype(np.uint8)).save(out+'_hs.png')
