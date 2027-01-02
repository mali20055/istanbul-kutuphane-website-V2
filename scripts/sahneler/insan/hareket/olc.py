"""Denetim ölçüsü: her klip için ayak kayması (hız süzgeci YOK, 2,5 ve 1,5 cm eşik), diz, bilek, kol yolu, kareler arası dönüş ve sıçrama.
python3 olc.py [desen] [--json yol]"""
import sys,json,re
from yollar import *
from uret import *
import kol,ayak
from bilgi import BILGI
def olc(ad,kok=CIK):
    z=np.load(kok+ad+'.npz'); Q=surek(z['Q'].astype(float)); D=q2m(nrm(Q)); k=z['kal'].astype(float); dg=bool(z['dongu']); T=len(Q); f=float(z['fps']); sn=T/f if dg else (T-1)/f; P=fk(H,D,k); o=dict(sn=round(sn,1),v=round(float(z['v'][2]),2)); o['kayma25']=ayak.kayma(H,ix,D,k,z['v'],sn,dg); o['kayma15']=ayak.kayma(H,ix,D,k,z['v'],sn,dg,.015)[:2]
    R=np.concatenate([Q,Q[:1]]) if dg else Q; w=np.degrees(2*np.arccos(np.clip(np.abs((R[1:]*R[:-1]).sum(-1)),0,1)))*f/30; o['hizli']=(round(float(w.max())),H['ad'][int(w.max(0).argmax())]); iv=np.abs(np.diff(w,axis=0)); o['ivme']=(round(float(iv.max())),H['ad'][int(iv.max(0).argmax())]) if len(iv) else 0
    for S in 'lr':
        q=kol.Kol(H,ix,S).coz(D); bil=np.degrees(np.arccos(np.clip(np.cos(np.radians(q['bk']))*np.cos(np.radians(q['yn'])),-1,1))); o['bilek_'+S]=round(float(bil.max())); o['pron_'+S]=(round(float(q['pr'].min())),round(float(q['pr'].max()))); u=nrm(P[:,ix['calf_'+S]]-P[:,ix['thigh_'+S]]); g=nrm(P[:,ix['foot_'+S]]-P[:,ix['calf_'+S]]); o['diz_'+S]=np.percentile(np.degrees(np.arccos((u*g).sum(1).clip(-1,1))),[5,50]).round().astype(int).tolist()
    return o
if __name__=='__main__':
    d=re.compile(next((a for a in sys.argv[1:] if not a.startswith('--') and not a.endswith('.json')),'.')); R={}
    for ad in BILGI:
        if d.search(ad) and os.path.exists(CIK+ad+'.npz'): o=R[ad]=olc(ad); print(f"{ad:20s} {o['sn']:5.1f}s v{o['v']:5.2f} kayma {o['kayma25'][0]:6.2f} (p95 {o['kayma25'][1]:5.1f}) / {o['kayma15'][0]:5.2f} en alçak {float(o['kayma25'][2]):5.1f} cm  diz {o['diz_l']}{o['diz_r']} bilek {o['bilek_l']:3d}/{o['bilek_r']:3d} pron {o['pron_l']}{o['pron_r']} hızlı {o['hizli']} ivme {o['ivme']}")
    if '--json' in sys.argv: json.dump(R,open(sys.argv[-1],'w'),default=float)
