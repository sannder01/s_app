"""Cut a sheet of figures into transparent square WebPs using rembg (AI background removal).
Figures are located with a simple brightness mask, then each crop goes through rembg.
Usage: python cut_sheet_ai.py <sheet> <out_dir> name1,name2,... [size] [cols] [--tight]
  cols: items per row (default 4). --tight keeps each item's own aspect (max side = size) instead of a square canvas"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
from rembg import new_session, remove

src, out, names = sys.argv[1], sys.argv[2], sys.argv[3].split(",")
size = int(sys.argv[4]) if len(sys.argv) > 4 else 640
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 4
tight = "--tight" in sys.argv
sheet = Image.open(src).convert("RGB")
im = np.asarray(sheet).astype(np.float32)
lum, sat = im.mean(axis=2), im.max(axis=2) - im.min(axis=2)
fg = ndimage.binary_closing(~((lum > 236) & (sat < 10)), iterations=8)
lab, n = ndimage.label(fg)
sizes = ndimage.sum(fg, lab, range(1, n + 1))
objs = ndimage.find_objects(lab)
boxes = [objs[k] for k in sorted(np.argsort(sizes)[::-1][: len(names)])]
H, W = lum.shape
rows = max(1, -(-len(names) // cols))
boxes.sort(key=lambda b: (int(((b[0].start + b[0].stop) / 2) // (H / rows)), b[1].start))

session = new_session("isnet-general-use")
for name, (ys, xs) in zip(names, boxes):
    pad = 40
    crop = sheet.crop((max(0, xs.start - pad), max(0, ys.start - pad), min(W, xs.stop + pad), min(H, ys.stop + pad)))
    cut = remove(crop, session=session, post_process_mask=True)
    # white details inside an object (pillows, paper) sometimes get punched out: fill enclosed holes
    # (names ending in "~" keep their holes, e.g. a neon outline). Colour comes from the original crop.
    alpha = np.asarray(cut.getchannel("A")).copy()
    if not name.endswith("~"):
        filled = ndimage.binary_fill_holes(alpha > 20)
        alpha[filled & (alpha <= 20)] = 255
    cut = crop.convert("RGBA")
    cut.putalpha(Image.fromarray(alpha))
    name = name.rstrip("~")
    a = np.asarray(cut.getchannel("A"))
    cut = cut.crop(Image.fromarray(((a > 20) * 255).astype(np.uint8)).getbbox())
    if tight:
        k = size / max(cut.size)
        cut.resize((max(1, round(cut.width * k)), max(1, round(cut.height * k))), Image.LANCZOS).save(f"{out}/{name}.webp", "WEBP", quality=88, method=6)
        print(name, "ok", cut.size)
        continue
    s = int(max(cut.size) * 1.04)
    canvas = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    canvas.paste(cut, ((s - cut.width) // 2, s - cut.height), cut)
    canvas.resize((size, size), Image.LANCZOS).save(f"{out}/{name}.webp", "WEBP", quality=90, method=6)
    print(name, "ok")
