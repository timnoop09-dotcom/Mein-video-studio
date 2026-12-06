# Builds a contact sheet from a stills folder for quick visual review.
# Usage: python3 scripts/contact.py <out.png> [stills_dir]
import glob, sys
from PIL import Image
fs = sorted(glob.glob((sys.argv[2] if len(sys.argv) > 2 else 'out/stills') + '/still_*.png'))
cols = 6; w, h = 270, 480
rows = (len(fs) + cols - 1) // cols
c = Image.new('RGB', (w * cols, h * rows))
for i, f in enumerate(fs):
    c.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h))
c.save(sys.argv[1])
