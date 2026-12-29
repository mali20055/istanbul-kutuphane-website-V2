"""Belgesel anlarını canlı sahnelere bağlar (lib/tarih/film.ts).  python3 bagla.py <plan.json>
plan: { "stage": {an: sahne-id}, "metin": {an: yeni text}, "ekle": [{ "once"|"sonra": an, "id", "sahne", "text", "card"?, "cardSrc"?, "tag"? }] }"""
import json, re, sys
P = '../../lib/tarih/film.ts'
s = open(P).read(); plan = json.load(open(sys.argv[1]))
def blok(an):
    i = s.index(f"\n        id: '{an}',"); a = s.rindex('\n      {', 0, i) + 1; b = s.index('\n      },', i) + 9
    return a, b
def tirnak(t): assert "'" not in t, t; return "'" + t.replace('\n', '\\n') + "'"
for an, sid in plan.get('stage', {}).items():
    a, b = blok(an); q = s[a:b]
    q2 = re.sub(r"\n        stage: \{.*\},", f"\n        stage: {{ k: 'sahne', id: '{sid}', an: '{an}' }},", q, count=1)
    assert q2 != q or f"id: '{sid}', an" in q, an
    q2 = re.sub(r"\n        note: '.*',", '', q2); q2 = re.sub(r"\n        tag: 'şematik',", '', q2)
    s = s[:a] + q2 + s[b:]
for an, t in plan.get('metin', {}).items():
    a, b = blok(an); q = s[a:b]; q2 = re.sub(r"\n        text: '.*',", lambda m: f"\n        text: {tirnak(t)},", q, count=1); assert q2 != q, an; s = s[:a] + q2 + s[b:]
for e in plan.get('ekle', []):
    if f"\n        id: '{e['id']}'," in s: print('zaten var', e['id']); continue
    a, b = blok(e.get('once') or e['sonra'])
    q = f"      {{\n        id: '{e['id']}',\n        stage: {{ k: 'sahne', id: '{e['sahne']}', an: '{e['id']}' }},\n        text: {tirnak(e['text'])},\n"
    if e.get('tag'): q += f"        tag: '{e['tag']}',\n"
    if e.get('card'): q += f"        card: {{\n          t: {tirnak(e['card'])},\n          src: {tirnak(e['cardSrc'])},\n        }},\n"
    q += '      },'
    s = s[:a] + q + '\n' + s[a:] if e.get('once') else s[:b] + '\n' + q + s[b:]
open(P, 'w').write(s); print('tamam')
