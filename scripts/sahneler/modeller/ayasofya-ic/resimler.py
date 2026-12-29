"""hac.png ve meryem.png: apsis mozaiklerinin yalın çizimi (alfa = desen). Meryem, bugün apsiste duran 867 tarihli mozaiğin duruşunu yineler; ayrıntı temsilîdir."""
from PIL import Image, ImageDraw
from pathlib import Path
import math
K = Path(__file__).parent; S = 1024
def yeni(): im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def kiv(P, n=14):                                    # Catmull-Rom kapalı eğri
    o = []; m = len(P)
    for i in range(m):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]
        for k in range(n): t = k / n; o.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return o
im, d = yeni(); c = S // 2                           # mavi gök diskinde mücevherli haç
d.ellipse((90, 90, 934, 934), fill='#8E3A2C'); d.ellipse((112, 112, 912, 912), fill='#E6DDC8'); d.ellipse((128, 128, 896, 896), fill='#22395A')
for i in range(60):
    a = i * 2.39996; r = 40 + 330 * math.sqrt(i / 60); x, y = c + r * math.cos(a), c + r * math.sin(a); d.regular_polygon((x, y, 11), 4, fill='#E3CF9A', rotation=20 * i)
for ang, L in ((0, 300), (90, 235), (180, 340), (270, 235)):
    t = math.radians(ang); R = lambda u, v: (c + u * math.cos(t) + v * math.sin(t), c - 20 - (-u * math.sin(t) + v * math.cos(t)))
    d.polygon([R(-50, 0), R(-92, L + 16), R(92, L + 16), R(50, 0)], fill='#5E2A22'); d.polygon([R(-36, 0), R(-74, L), R(74, L), R(36, 0)], fill='#E9D08A')
    for k in range(1, 5): q = R(0, L * k / 4.6); d.ellipse((q[0] - 17, q[1] - 17, q[0] + 17, q[1] + 17), fill='#2E5E48' if k % 2 else '#8E2E2A', outline='#F2EAD8', width=5)
d.ellipse((c - 46, c - 66, c + 46, c + 26), fill='#8E2E2A', outline='#F2EAD8', width=8); im.save(K / 'hac.png')
im, d = yeni()                                       # tahtta oturan Meryem, kucağında çocuk
LAC, KOY, ISIK = '#23344F', '#131F33', '#40587C'
d.polygon([(300, 560), (724, 560), (742, 905), (282, 905)], fill='#B98A3A', outline='#5E3A1E', width=8)                         # taht
for x in (300, 700): d.rectangle((x - 16, 470, x + 40, 905), fill='#C79A48', outline='#5E3A1E', width=6); d.ellipse((x - 12, 440, x + 36, 488), fill='#D9B060', outline='#5E3A1E', width=6)
for y, f, w in ((596, '#8E3A2C', 262), (650, '#3F6B4A', 276)): d.rounded_rectangle((512 - w, y, 512 + w, y + 52), 26, fill=f, outline='#E6DDC8', width=6)
d.polygon([(330, 905), (694, 905), (724, 972), (300, 972)], fill='#C79A48', outline='#5E3A1E', width=8)                       # ayak taşı
d.ellipse((388, 70, 636, 318), fill='#E2C176', outline='#8E3A2C', width=12)                                                 # hale
d.polygon(kiv([(512, 104), (586, 132), (612, 210), (626, 300), (712, 380), (742, 520), (706, 620), (664, 720), (672, 930), (512, 946), (352, 930), (360, 720), (318, 620), (282, 520), (312, 380), (398, 300), (412, 210), (438, 132)]), fill=LAC)
for P in ([(420, 330), (372, 470), (384, 610)], [(604, 330), (652, 470), (640, 610)], [(432, 660), (418, 800), (410, 925)], [(500, 680), (496, 800), (486, 936)], [(580, 670), (592, 800), (606, 928)], [(470, 640), (452, 780), (446, 930)], [(548, 676), (548, 800), (552, 936)]): d.line(P, fill=KOY, width=11, joint='curve'); d.line([(x + 11, y) for x, y in P], fill=ISIK, width=6, joint='curve')
d.polygon(kiv([(512, 146), (556, 168), (566, 220), (548, 268), (512, 292), (476, 268), (458, 220), (468, 168)]), fill='#D8AE86'); d.polygon(kiv([(512, 118), (576, 150), (584, 214), (562, 168), (512, 150), (462, 168), (440, 214), (448, 150)]), fill='#33486A')
d.line([(512, 200), (506, 236), (518, 238)], fill='#8E5E44', width=5); d.line([(494, 258), (530, 258)], fill='#A8483A', width=6)
for x in (490, 534): d.ellipse((x - 11, 200, x + 11, 214), fill='#2A1E18'); d.arc((x - 18, 184, x + 18, 208), 190, 350, fill='#5E3E2C', width=5)
d.regular_polygon((512, 134, 12), 4, fill='#E9D08A')
for x in (384, 640): d.regular_polygon((x, 372, 14), 4, fill='#E9D08A')
d.ellipse((446, 366, 578, 498), fill='#E9D08A', outline='#8E3A2C', width=8); d.line([(512, 370), (512, 494)], fill='#8E3A2C', width=10); d.line([(450, 432), (574, 432)], fill='#8E3A2C', width=10)       # çocuk
d.polygon(kiv([(512, 480), (566, 512), (588, 590), (578, 680), (562, 756), (512, 770), (462, 756), (446, 680), (436, 590), (458, 512)]), fill='#C99448')
for P in ([(486, 530), (474, 640), (480, 750)], [(530, 520), (546, 640), (536, 756)], [(508, 600), (512, 700), (510, 764)]): d.line(P, fill='#7E4E22', width=8); d.line([(x + 9, y) for x, y in P], fill='#EBCB86', width=5)
d.ellipse((478, 396, 546, 484), fill='#D8AE86'); d.pieslice((474, 388, 550, 470), 180, 360, fill='#6E4628')
for x in (498, 526): d.ellipse((x - 6, 436, x + 6, 445), fill='#2A1E18')
d.ellipse((556, 556, 604, 600), fill='#D8AE86'); d.ellipse((422, 640, 476, 690), fill='#D8AE86'); d.ellipse((556, 640, 604, 688), fill='#D8AE86'); d.line([(470, 600), (430, 560)], fill='#EFE6D2', width=20)
for x in (452, 572): d.ellipse((x - 34, 916, x + 34, 952), fill='#7E2A24')
im.save(K / 'meryem.png')
