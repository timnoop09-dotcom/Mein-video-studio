import glob, os, sys
from PIL import Image
d = sys.argv[1] if len(sys.argv) > 1 else "stills"
groups = {}
for f in sorted(glob.glob(f"{d}/*.png")):
    b = os.path.basename(f); 
    if b.startswith("sheet"): continue
    groups.setdefault(b[:2], []).append(f)
for k, fs in groups.items():
    fs.sort(key=lambda x: int(x.rsplit("-", 1)[1][:-4]))
    ims = [Image.open(f) for f in fs]
    w, h = ims[0].size
    sheet = Image.new("RGB", (w * len(ims) + 10 * (len(ims) - 1), h), (255, 0, 255))
    for i, im in enumerate(ims): sheet.paste(im, (i * (w + 10), 0))
    sheet.save(f"{d}/sheet-{k}.png")
print("ok")
