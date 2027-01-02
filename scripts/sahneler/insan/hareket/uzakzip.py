#!/usr/bin/env python3
"""Uzaktaki dev zip'ten yalnız istenen dosyaları indirir (HTTP Range).
liste:  python3 -I uzakzip.py URL --liste liste.txt
al:     python3 -I uzakzip.py URL --al 'desen-regex' --cik KLASOR"""
import sys, io, re, os, zipfile, argparse, urllib.request, time
class Uzak(io.RawIOBase):
    def __init__(s, url, blok=1<<20):
        s.url=url; s.p=0; s.blok=blok; s.on={}; s.inen=0
        r=s._al(0,0); cr=r.headers.get('Content-Range')
        if not cr: raise SystemExit('Range desteklenmiyor: '+str(r.status))
        s.url=r.geturl(); s.n=int(cr.split('/')[1]); r.read()
    def _al(s,a,b):
        for k in range(6):
            try:
                return urllib.request.urlopen(urllib.request.Request(s.url,headers={'Range':f'bytes={a}-{b}','User-Agent':'curl/8'}),timeout=60)
            except Exception as e:
                h=e; time.sleep(3*(k+1))
        raise h
    def readable(s): return True
    def seekable(s): return True
    def seek(s,o,w=0): s.p={0:o,1:s.p+o,2:s.n+o}[w]; return s.p
    def tell(s): return s.p
    def _blk(s,i):
        if i not in s.on:
            if len(s.on)>40: s.on.pop(next(iter(s.on)))
            d=s._al(i*s.blok,min(s.n,(i+1)*s.blok)-1).read(); s.inen+=len(d); s.on[i]=d
        return s.on[i]
    def read(s,n=-1):
        if n<0: n=s.n-s.p
        n=min(n,s.n-s.p); out=b''
        while n>0:
            i,o=divmod(s.p,s.blok); d=s._blk(i)[o:o+n]; out+=d; s.p+=len(d); n-=len(d)
        return out
    def readinto(s,b): d=s.read(len(b)); b[:len(d)]=d; return len(d)
a=argparse.ArgumentParser(); a.add_argument('url'); a.add_argument('--liste'); a.add_argument('--al'); a.add_argument('--cik'); a.add_argument('--blok',type=int,default=1<<20); a=a.parse_args()
u=Uzak(a.url,a.blok); z=zipfile.ZipFile(u); L=z.infolist(); print('zip',u.n,'dosya',len(L),'inen',u.inen)
if a.liste: open(a.liste,'w').write('\n'.join(f'{i.file_size}\t{i.filename}' for i in L))
if a.al:
    R=re.compile(a.al)
    for i in sorted(L,key=lambda i:i.header_offset):
        if i.is_dir() or not R.search(i.filename): continue
        ad=re.sub(r'[^\w.\-]+','_',i.filename.split('/')[-1]); y=os.path.join(a.cik,ad)
        if os.path.exists(y): continue
        d=z.read(i); open(y,'wb').write(d); print(ad,len(d),flush=True)
    print('inen MB',u.inen/1e6)
