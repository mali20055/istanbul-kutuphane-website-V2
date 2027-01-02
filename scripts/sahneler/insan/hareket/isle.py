"""python3 isle.py [desen]  → hareketler/*.npz + ozet.json"""
from elle2 import *
from bilgi import BILGI
def bas_sinir(s,lim):
    """baş ve boyun göğse göre kayıttaki ortalamasından en çok ~lim derece ayrılır (yumuşak doyma): kimse gökyüzüne ya da karnına bakmaz"""
    C=s['D'][:,ix['spine_03']]; top=0
    for b,l in(('neck_01',lim*.7),('head',lim)):
        j=ix[b]; r=surek(m2q(np.swapaxes(C,1,2)@s['D'][:,j])); o=kol.qort(r); o=o*np.sign((r@o).mean()); d=surek(m2q(q2m(o[None]).transpose(0,2,1)@q2m(r))); d=d*np.sign(d[:,3:4]); a=2*np.arctan2(np.linalg.norm(d[:,:3],axis=1),d[:,3]); L=np.radians(l); b2=np.where(a<L*.6,a,L*.6+L*.4*np.tanh((a-L*.6)/(L*.4))); ek=d[:,:3]/np.maximum(np.linalg.norm(d[:,:3],axis=1,keepdims=True),1e-9); top=max(top,np.degrees(a.max())); s['D'][:,j]=C@q2m(o[None])@q2m(np.concatenate([ek*np.sin(b2/2)[:,None],np.cos(b2/2)[:,None]],1))
    return top
def bas_one(s,k):
    """başın ortalama yönü kişinin önüne çekilir (yana bakarak yürüyen kimse kalmaz); boyun yarısını alır"""
    d=s['D'][:,ix['head'],:,2].mean(0); y=np.degrees(np.arctan2(d[0],d[2]))
    if abs(y)>4:
        for b,q in(('head',k),('neck_01',k*.5)): s['D'][:,ix[b]]=Ry(np.array([-y*q]))[0]@s['D'][:,ix[b]]
    R=s['D'][:,ix['head']]; yat=np.degrees(np.arcsin(np.clip(R[:,0,1].mean(),-1,1)))   # sürekli yana yatık baş: çoğu kayıttaki işaretçi kaymasıdır, dikleştirilir
    if abs(yat)>3:
        for b,q in(('head',.8),('neck_01',.4)): s['D'][:,ix[b]]=Rz(np.array([yat*q]))[0]@s['D'][:,ix[b]]
    return y
BAS={'dur':24,'is':24,'bagdas':22,'sandalye':22,'tut':24,'yuru':20,'yer':24,'nisan':30,'alkis':30}
if __name__=='__main__':
    D=re.compile(sys.argv[1] if len(sys.argv)>1 else '.'); OZ=json.load(open(CIK+'ozet.json')) if os.path.exists(CIK+'ozet.json') else {}
    for ad,f in KATALOG.items():
        if not D.search(ad): continue
        t=time.time()
        try: s=f()
        except Exception as e: print('HATA',ad,repr(e)[:160]); traceback.print_exc(limit=2); continue
        g=BILGI.get(ad,{}).get('grup')
        if g in('dur','is','tut','yuru','kos','bagdas','sandalye'): bas_one(s,1. if g in('yuru','kos') else .8)
        if g in BAS: tb=bas_sinir(s,BAS[g])
        o={k:s.get(k) for k in('kaynak','T','fps','yuru','dongu','hata','sabit','ilk_sn','son_sn','olc_ham','olc')}; o['v']=round(float(s['v'][2]),3); o['sn']=round(s['T']/s['fps'],2); OZ[ad]=json.loads(json.dumps(o,default=lambda x:x.item() if hasattr(x,'item') else str(x)))
        np.savez_compressed(CIK+ad+'.npz',Q=m2q(s['D']).astype('f4'),kal=s['kal'].astype('f4'),tb=s['tb'],tt=s['tt'],v=s['v'],fps=s['fps'],yuru=s['yuru'],dongu=s.get('dongu',True))
        a,b=s.get('olc_ham') or {},s.get('olc') or {}; print(f"{ad:16s} {s['kaynak'] or '':34s} T{s['T']:4d} {s['T']/s['fps']:5.1f}s v{s['v'][2]:5.2f} hata {s.get('hata') or 0:.2f} kay {a.get('kayma_cmsn')}→{b.get('kayma_cmsn')} p95 {a.get('kayma_p95')}→{b.get('kayma_p95')} cm/bas {b.get('basis_cm')} dikiş {b.get('dikis_der')}/{b.get('komsu_der')} {time.time()-t:.1f}s",flush=True)
        json.dump(OZ,open(CIK+'ozet.json','w'),ensure_ascii=False,indent=0)
