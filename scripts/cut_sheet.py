"""Cut a sheet of figures on a white background into transparent square PNG/WebP.
Figures are found automatically (connected components), ordered row by row.
Usage: python cut_sheet.py <sheet> <out_dir> name1,name2,... [size]"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

src, out, names = sys.argv[1], sys.argv[2], sys.argv[3].split(",")
LUM = float(sys.argv[5]) if len(sys.argv) > 5 else 200
SAT = float(sys.argv[6]) if len(sys.argv) > 6 else 22
size = int(sys.argv[4]) if len(sys.argv) > 4 else 640
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
lum = im.mean(axis=2)
sat = im.max(axis=2) - im.min(axis=2)
cand = (lum > LUM) & (sat < SAT)              # bright neutral = background or soft shadow
H, W = lum.shape
# open the candidate mask so the flood cannot squeeze into light patches of a figure
# through thin bright edges, then grow back to the original edge
opened = ndimage.binary_opening(cand, iterations=7)
lab, _ = ndimage.label(opened)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border))
bg = ndimage.binary_dilation(bg, iterations=7) & cand
alpha = np.where(bg, np.clip((248 - lum) / 48, 0, 1) * 0.5, 1.0)
solid = ~bg
solid = ndimage.binary_closing(solid, iterations=6)
flab, n = ndimage.label(solid)
objs = ndimage.find_objects(flab)
sizes = ndimage.sum(solid, flab, range(1, n + 1))
keep = sorted(np.argsort(sizes)[::-1][: len(names)])
boxes = [objs[k] for k in keep]
rowh = H / max(1, round(len(names) / 4)) if len(names) > 4 else H
boxes.sort(key=lambda b: (int(((b[0].start + b[0].stop) / 2) // (H / 2)) if len(names) > 4 else 0, b[1].start))
# baked contact shadow: neutral bright pixels in the bottom band of each figure
for ys, xs in boxes:
    hgt = ys.stop - ys.start
    y0 = ys.stop - int(hgt * 0.16)
    y1 = min(H, ys.stop + 30)
    x0, x1 = max(0, xs.start - 30), min(W, xs.stop + 30)
    sub = (slice(y0, y1), slice(x0, x1))
    sh = ((sat[sub] < 14) & (lum[sub] > 165))
    bg[sub] |= sh
bg = ndimage.binary_opening(~bg, iterations=2) == False
alpha = np.where(bg, 0.0, 1.0)
rgb = im.copy(); rgb[bg] = [90, 75, 65]
A = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
full = Image.fromarray(rgb.astype(np.uint8)).convert("RGBA"); full.putalpha(A)
for name, (ys, xs) in zip(names, boxes):
    pad = 28  # include soft shadow around the figure
    y0, y1 = max(0, ys.start - pad), min(H, ys.stop + pad)
    x0, x1 = max(0, xs.start - pad), min(W, xs.stop + pad)
    img = full.crop((x0, y0, x1, y1))
    s = int(max(img.size) * 1.04)
    canvas = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    canvas.paste(img, ((s - img.width) // 2, s - img.height), img)
    canvas = canvas.resize((size, size), Image.LANCZOS)
    canvas.save(f"{out}/{name}.webp", "WEBP", quality=90, method=6)
    print(name, (x0, y0, x1, y1))
