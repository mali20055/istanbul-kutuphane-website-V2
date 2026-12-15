# Lorichs 1559 panoraması: dört levhada yavaş kaydırma + çapraz geçiş (1280×720, 30 fps)
import sys, glob, math
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(src + '/*.jpg'))
# (dosya sırası, başlangıç [cx, cy, genişlik oranı], bitiş [...])
plan = [
  (12, (0.36, 0.40, 0.72), (0.62, 0.38, 0.60)),
  (1,  (0.62, 0.36, 0.70), (0.40, 0.36, 0.58)),
  (11, (0.40, 0.42, 0.78), (0.55, 0.46, 0.60)),
  (2,  (0.30, 0.34, 0.66), (0.70, 0.34, 0.66)),
]
W, H, FPS, SEG, XF = 1280, 720, 30, 4.4, 0.8
ims = [Image.open(fs[i]).convert('RGB') for i, _, _ in plan]
def ease(t): return t * t * (3 - 2 * t)
def view(k, t):
  im = ims[k]; (cx0, cy0, w0), (cx1, cy1, w1) = plan[k][1], plan[k][2]
  e = ease(t); cx = cx0 + (cx1 - cx0) * e; cy = cy0 + (cy1 - cy0) * e; wr = w0 + (w1 - w0) * e
  iw, ih = im.size; cw = wr * iw; ch = cw * H / W
  x0 = cx * iw - cw / 2; y0 = min(max(cy * ih - ch / 2, 0), ih - ch)
  s = cw / W
  return im.transform((W, H), Image.AFFINE, (s, 0, x0, 0, s, y0), resample=Image.BICUBIC)
step = SEG - XF; total = int(round((SEG * len(plan) - XF * (len(plan) - 1)) * FPS))
for f in range(total):
  t = f / FPS; k = min(int(t // step), len(plan) - 1); lt = t - k * step
  fr = view(k, min(lt / SEG, 1))
  if k + 1 < len(plan) and lt > step:
    a = ease((lt - step) / XF); fr = Image.blend(fr, view(k + 1, (lt - step) / SEG), a)
  fr.save(f'{out}/f{f:04d}.png', compress_level=1)
print('kare', total)
