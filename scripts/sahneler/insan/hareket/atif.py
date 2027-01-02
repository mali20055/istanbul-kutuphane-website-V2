"""Hareket kaynaklarının atıfları → insan/ATIF.json (lib/tarih/sahneler.ts SahneAtif biçimi + kol, ne, ek; yalnız `kol: hareket` girdileri yenilenir)."""
import json,os
from yollar import YAYIN
D='Yürüyüş, duruş, konuşma ve iş hareketleri; iskelete uyarlandı, düzeltildi ve kısaltıldı.'
A=[
 ('CMU Graphics Lab Motion Capture Database','Carnegie Mellon University','http://mocap.cs.cmu.edu/','Serbest kullanım','The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Retargeted and edited.'),
 ('100STYLE Dataset','Ian Mason, Sebastian Starke, Taku Komura','https://doi.org/10.1145/3522618','CC BY 4.0','Retargeted and edited.'),
 ('Open Motion Project','ACCAD, The Ohio State University','https://accad.osu.edu/research/motion-lab/mocap-system-and-data','CC BY 3.0','Retargeted and edited.'),
 ('Motion Capture Benchmark of Industrial Tasks for Ergonomic Assessment and European Historic Crafts','Brenda Elizabeth Olivas-Padilla, Sotiris Manitsaris, Alina Glushkova, Dimitrios Menychtas','https://doi.org/10.5281/zenodo.6472155','CC BY 4.0','Retargeted and edited.'),
 ('Universal Animation Library 1, 2','Quaternius','https://quaternius.com/','CC0','Atıf gerekmez, teşekkür için.'),
]
yol=YAYIN.rstrip('/')+'/ATIF.json'; L=json.load(open(yol)) if os.path.exists(yol) else []
if isinstance(L,dict): raise SystemExit('ATIF.json başka biçimde: elle birleştir')
L=[x for x in L if x.get('kol')!='hareket']+[dict(eser=e,kisi=k,kaynak=u,lisans=l,kol='hareket',ne=D,ek=n) for e,k,u,l,n in A]
open(yol+'.yeni','w').write(json.dumps(L,ensure_ascii=False,indent=1)); os.replace(yol+'.yeni',yol); print(len(L),'atıf →',yol)
