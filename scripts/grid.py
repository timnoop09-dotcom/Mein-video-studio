"""Tile images into a grid: python3 scripts/grid.py out.jpg cols img1 img2 ..."""
import sys
from PIL import Image
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f) for f in files]
w, h = ims[0].size
rows = (len(ims) + cols - 1) // cols
g = Image.new('RGB', (cols * (w + 8), rows * (h + 8)), 'white')
for i, im in enumerate(ims):
    g.paste(im, ((i % cols) * (w + 8), (i // cols) * (h + 8)))
g.save(out, quality=82)
