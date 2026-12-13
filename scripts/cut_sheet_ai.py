"""Cut a sheet of figures into transparent square WebPs using rembg (AI background removal).
Figures are located with a simple brightness mask, then each crop goes through rembg.
Usage: python cut_sheet_ai.py <sheet> <out_dir> name1,name2,... [size]"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
from rembg import new_session, remove

src, out, names = sys.argv[1], sys.argv[2], sys.argv[3].split(",")
size = int(sys.argv[4]) if len(sys.argv) > 4 else 640
sheet = Image.open(src).convert("RGB")
im = np.asarray(sheet).astype(np.float32)
lum, sat = im.mean(axis=2), im.max(axis=2) - im.min(axis=2)
fg = ndimage.binary_closing(~((lum > 236) & (sat < 10)), iterations=8)
lab, n = ndimage.label(fg)
sizes = ndimage.sum(fg, lab, range(1, n + 1))
objs = ndimage.find_objects(lab)
boxes = [objs[k] for k in sorted(np.argsort(sizes)[::-1][: len(names)])]
H, W = lum.shape
rows = 2 if len(names) > 4 else 1
boxes.sort(key=lambda b: (int(((b[0].start + b[0].stop) / 2) // (H / rows)), b[1].start))

session = new_session("isnet-general-use")
for name, (ys, xs) in zip(names, boxes):
    pad = 40
    crop = sheet.crop((max(0, xs.start - pad), max(0, ys.start - pad), min(W, xs.stop + pad), min(H, ys.stop + pad)))
    cut = remove(crop, session=session, post_process_mask=True)
    a = np.asarray(cut.getchannel("A"))
    cut = cut.crop(Image.fromarray(((a > 20) * 255).astype(np.uint8)).getbbox())
    s = int(max(cut.size) * 1.04)
    canvas = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    canvas.paste(cut, ((s - cut.width) // 2, s - cut.height), cut)
    canvas.resize((size, size), Image.LANCZOS).save(f"{out}/{name}.webp", "WEBP", quality=90, method=6)
    print(name, "ok")
