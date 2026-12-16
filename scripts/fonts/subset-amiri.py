#!/usr/bin/env python3
"""Amiri'yi sitedeki Osmanlıca/Arapça sözlerin harflerine indirir (H20).

Sitede Arap harfli yalnız birkaç söz var (altbilgideki تمّت, sayfa başlıklarındaki كاتب, كتبخانه…).
Tam Arap alt kümesi ~109 KB; bu sözlerin harfleriyle ~29 KB. Yeni bir Osmanlıca söz eklenince
bu betiği yeniden çalıştır:

    pip install fonttools brotli
    python3 scripts/fonts/subset-amiri.py

Kaynak: Google Fonts, Amiri 400 (SIL Open Font License 1.1). Çıktı: app/fonts/amiri-ota.woff2
"""
import os
import re
import subprocess
import sys
import tempfile
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = 'https://fonts.gstatic.com/s/amiri/v30/J7aRnpd8CGxBHpUrtLMA7w.woff2'  # Amiri 400, arabic alt kümesi
OUT = os.path.join(ROOT, 'app', 'fonts', 'amiri-ota.woff2')
ARABIC = re.compile(r'[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻾]+')


def collect() -> str:
    chars = set()
    for top in ('app', 'components', 'lib'):
        for d, _, files in os.walk(os.path.join(ROOT, top)):
            for f in files:
                if not f.endswith(('.ts', '.tsx', '.css')):
                    continue
                with open(os.path.join(d, f), encoding='utf8', errors='ignore') as fh:
                    for word in ARABIC.findall(fh.read()):
                        chars.update(word)
    return ''.join(sorted(chars))


def main() -> int:
    text = collect()
    print(f'{len(text)} harf: {text}')
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, 'amiri.woff2')
        urllib.request.urlretrieve(SRC, src)
        subprocess.run(
            [
                'pyftsubset', src, f'--text={text}', '--unicodes=U+0020,U+0640,U+200C-200D',
                "--layout-features=*", '--flavor=woff2', f'--output-file={OUT}',
            ],
            check=True,
        )
    print(f'{OUT}: {os.path.getsize(OUT) // 1024} KB')
    return 0


if __name__ == '__main__':
    sys.exit(main())
