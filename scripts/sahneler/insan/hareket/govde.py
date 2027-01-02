"""MakeHuman (CC0) gövdesi + 'game_engine' iskeleti, yalnız numpy. Y yukarı, +Z ön, metre."""
import numpy as np, json, gzip, os
PARMAK=['thumb','index','middle','ring','pinky']
def govde(MH,tur='male-young',boy=1.72,ideal=.5,parca=('body',)):
    V=[];F=[];g=None
    for l in open(MH+'/base.obj'):
        if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[0]=='g': g=l.split()[1]
        elif l[:2]=='f ' and g in parca: F.append([int(x.split('/')[0])-1 for x in l.split()[1:]])
    V=np.array(V)
    for ad,w in [(f'caucasian-{tur}',1),(f'universal-{tur}-averagemuscle-averageweight',1),(f'{tur}-averagemuscle-averageweight-idealproportions',ideal)]:
        for l in gzip.open(f'{MH}/{ad}.target.gz','rt'):
            if l[0]=='#' or not l.strip(): continue
            a=l.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
    vg=json.load(open(MH+'/basemesh_vertex_groups.json')); ort=lambda ad: V[np.concatenate([np.arange(a,b+1) for a,b in vg[ad]])].mean(0)
    rig=json.load(open(MH+'/rig.game_engine.json'))
    def nokta(d):
        s=d.get('strategy')
        if s=='CUBE': return ort(d['cube_name'])
        if s=='MEAN': return V[d['vertex_indices']].mean(0)
        if s=='VERTEX': return V[d['vertex_index']]
        if 'vertex_indices' in d: return V[d['vertex_indices']].mean(0)
        raise Exception(str(d)[:200])
    # kök→yaprak sıra
    sira=['Root','pelvis','spine_01','spine_02','spine_03','neck_01','head']
    for s in 'lr': sira+=[f'{b}_{s}' for b in ('clavicle','upperarm','lowerarm','hand')]+[f'{p}_0{i}_{s}' for p in PARMAK for i in(1,2,3)]
    for s in 'lr': sira+=[f'{b}_{s}' for b in('thigh','calf','foot','ball')]
    bas=np.array([nokta(rig[a]['head']) for a in sira]); uc=np.array([nokta(rig[a]['tail']) for a in sira]); ust=[sira.index(rig[a]['parent']) if rig[a]['parent'] else -1 for a in sira]
    used=np.unique(np.concatenate([np.ravel(f) for f in F])); yeni=-np.ones(len(V),int); yeni[used]=np.arange(len(used))
    zem=V[used][:,1].min(); olc=boy/(V[used][:,1].max()-zem)
    T=lambda p:(p-[0,zem,0])*olc
    W=np.zeros((len(V),len(sira))); w=json.load(open(MH+'/weights.game_engine.json'))['weights']
    for a,L in w.items():
        if L and a in sira:
            L=np.array(L); W[L[:,0].astype(int),sira.index(a)]=L[:,1]
    W=W[used]; W/=np.maximum(W.sum(1,keepdims=True),1e-9)
    k=np.argsort(-W,1)[:,:4]; w4=np.take_along_axis(W,k,1); w4/=np.maximum(w4.sum(1,keepdims=True),1e-9)
    tri=[]
    for f in F:
        f=[yeni[x] for x in f]; tri+= [[f[0],f[i],f[i+1]] for i in range(1,len(f)-1)]
    return dict(ad=sira,ust=np.array(ust),p0=T(bas),uc=T(uc),V=T(V[used]),F=np.array(tri),J=k,W=w4,boy=boy)
if __name__=='__main__':
    import sys
    for t,b in[('male-young',1.72),('female-young',1.62),('male-old',1.68)]:
        G=govde(sys.argv[1],t,b); print(t,G['V'].shape,G['F'].shape); 
        for a in('pelvis','spine_01','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','middle_01_l','thigh_l','calf_l','foot_l','ball_l'): print(' ',a,G['p0'][G['ad'].index(a)].round(3),end='')
        print(); print('ağırlıksız',(G['W'].sum(1)<.5).sum(),'V sinir',G['V'].min(0).round(2),G['V'].max(0).round(2))
