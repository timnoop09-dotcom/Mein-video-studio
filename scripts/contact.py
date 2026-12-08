"""Tile stills into contact sheets (3 x 3, 640x360 each) for visual review."""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sd = os.path.join(root, "stills", os.environ.get("VIDEO_PROJECT", ""))
files = sorted(glob.glob(os.path.join(sd, "*.png")))
pat = sys.argv[1] if len(sys.argv) > 1 else ""
files = [f for f in files if pat in os.path.basename(f)]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, "stills", "sheets")
os.makedirs(out, exist_ok=True)
f = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 18)
for s in range(0, len(files), 9):
    sheet = Image.new("RGB", (1920, 1080), (20, 20, 20))
    for k, p in enumerate(files[s:s + 9]):
        im = Image.open(p).convert("RGB").resize((636, 358), Image.LANCZOS)
        x, y = (k % 3) * 642, (k // 3) * 362
        sheet.paste(im, (x, y))
        ImageDraw.Draw(sheet).text((x + 8, y + 330), os.path.basename(p)[:-4], font=f, fill=(255, 255, 0))
    sheet.save(os.path.join(out, f"sheet_{s // 9:02d}.jpg"), quality=88)
    print(os.path.join(out, f"sheet_{s // 9:02d}.jpg"))
