"""Canlandırma videosunun (K-89) karelerini makinede, ücretsiz netleştirir: 1280x720 → 2560x1440 PNG.
Model: Real-ESRGAN general x4v3 (BSD-3-Clause), ağırlık: huggingface.co/OzzyGT/RealESRGAN_general_x4v3 (model.safetensors).
Gerekenler: torch, safetensors, openvino, numpy, pillow, ffmpeg. 4 çekirdekte kare başına ~10 sn; kaldığı yerden sürer.
netlestir.py <model.safetensors> <kaynak.mp4> <çıkış klasörü> [ilk son]"""
import os, subprocess as sp, sys, time
import numpy as np, openvino as ov, torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image
from safetensors.torch import load_file
class M(nn.Module):
    def __init__(s,n=32,f=64,u=4):
        super().__init__(); b=[nn.Conv2d(3,f,3,1,1),nn.PReLU(f)]
        for _ in range(n): b+=[nn.Conv2d(f,f,3,1,1),nn.PReLU(f)]
        b+=[nn.Conv2d(f,3*u*u,3,1,1)]; s.body=nn.ModuleList(b); s.up=nn.PixelShuffle(u); s.u=u
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.up(o)+F.interpolate(x,scale_factor=s.u,mode='nearest')
d=load_file(sys.argv[1]); d={k.replace('params.','').replace('model.',''):v for k,v in d.items()}
m=M(); m.load_state_dict(d); m.eval().to(memory_format=torch.channels_last)
k, o = sys.argv[2:4]; a = sys.argv[2:]; os.makedirs(o, exist_ok=True)
from openvino import opset13 as O
K=lambda v,t=np.float32:O.constant(np.asarray(v,t))
x=O.parameter([1,3,720,1280],np.float32); h=x
for l in m.body:
    if isinstance(l,nn.PReLU): h=O.prelu(h,K(l.weight.detach().numpy()))
    else: h=O.add(O.convolution(h,K(l.weight.detach().numpy()),[1,1],[1,1],[1,1],[1,1]),K(l.bias.detach().numpy().reshape(1,-1,1,1)))
# piksel dağıtma ve 2 x 2 ortalama birlikte: 4x büyüt, 2x'e indir
h=O.reshape(h,K([1,3,4,4,720,1280],np.int64),False)
h=O.reduce_mean(O.reshape(h,K([1,3,2,2,2,2,720,1280],np.int64),False),K([3,5],np.int64),False)
h=O.reshape(O.transpose(h,K([0,1,4,2,5,3],np.int64)),K([1,3,1440,2560],np.int64),False)
y=O.interpolate(x,K([1440,2560],np.int64),'nearest','sizes',axes=K([2,3],np.int64))
c=ov.Core(); cm=c.compile_model(ov.Model([O.clamp(O.add(h,y),0.0,1.0)],[x]),'CPU',{'PERFORMANCE_HINT':'LATENCY','INFERENCE_NUM_THREADS':4})
raw=sp.run(['ffmpeg','-loglevel','error','-i',k,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
X=np.frombuffer(raw,np.uint8).reshape(-1,720,1280,3); print(len(X),'kare',flush=True)
I=range(len(X)) if len(a)<4 else range(int(a[2]),int(a[3])); t=time.time(); n=0
for i in I:
    f=f'{o}/{i:04d}.png'
    if os.path.exists(f): continue
    y=cm(X[i].transpose(2,0,1)[None].astype(np.float32)/255)[0][0]
    im=Image.fromarray((y.transpose(1,2,0)*255).round().astype(np.uint8)); im.save(f+'.t','PNG',compress_level=1); os.replace(f+'.t',f); n+=1
    if n%10==0 or len(a)>3: print(i,round((time.time()-t)/n,1),'sn/kare',flush=True)
