import json,struct,sys,numpy as np
def oku(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]), b[20+n+8:]
CT={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,B,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; n=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); dt=np.dtype('<'+CT[a['componentType']]); st=v.get('byteStride',0) or dt.itemsize*n
    x=np.ndarray((a['count'],n),dt,B,o,(st,dt.itemsize)); return x.copy()
if __name__=='__main__':
    for p in sys.argv[1:]:
        j,B=oku(p); print('##',p.split('/')[-1],'klip',len(j['animations']),'mesh',[m['name'] for m in j['meshes']]); s=j['skins'][0]; print('kemik',len(s['joints']),[j['nodes'][k]['name'] for k in s['joints']])
        for a in j['animations']:
            t=[acc(j,B,x['input'])[-1,0] for x in a['samplers']]; print(f"  {a['name']:34s} {max(t):6.2f}s kanal {len(a['channels'])}")
