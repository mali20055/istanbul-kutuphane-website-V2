#!/usr/bin/env bash
# Birkaç sahnenin bütün anlarını çizer ve tek sayfada toplar:  ./kareler.sh <çıktı.jpg> <id> [id..]
cd "$(dirname "$0")"; cik=$1; shift
for id in "$@"; do timeout 170 node cek.mjs "$id" 2>&1 | grep -E "jpg|hata\]" | sed 's/.*kare\///' | cut -c1-150; done
python3 - "$cik" "$@" <<'P'
import sys, json, os
from PIL import Image, ImageDraw
L=[]
for i in sys.argv[2:]:
    for a in json.load(open(f'../../public/tarih/sahne/{i}/sahne.json'))['cekim']:
        p=f'.ara/kare/{i}-{a}.jpg'
        if os.path.exists(p): L.append((f'{i} / {a}',p))
W,H=760,428; n=(len(L)+1)//2; c=Image.new('RGB',(W*2,H*n)); d=ImageDraw.Draw(c)
for k,(t,p) in enumerate(L): x,y=(k%2)*W,(k//2)*H; c.paste(Image.open(p).convert('RGB').resize((W,H)),(x,y)); d.text((x+5,y+4),t,fill='yellow')
c.save(sys.argv[1],quality=86)
P
