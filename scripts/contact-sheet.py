"""Contact sheet of the stills of one episode: python3 scripts/contact-sheet.py <episode> [shot,shot]"""
import json, sys
from PIL import Image
ep = sys.argv[1]
ids = sys.argv[2].split(',') if len(sys.argv) > 2 else [s['id'] for s in json.load(open(f'src/episodes/{ep}/timing.json'))['shots']]
first = Image.open(f'out/stills/{ep}/{ids[0]}-a.jpg')
W, H = first.size
for part in range(0, len(ids), 5):
    sub = ids[part:part + 5]
    im = Image.new('RGB', (W * 3 + 20, (H + 10) * len(sub)), 'white')
    for r, i in enumerate(sub):
        for c, t in enumerate('abc'):
            im.paste(Image.open(f'out/stills/{ep}/{i}-{t}.jpg'), (c * (W + 10), r * (H + 10)))
    im.save(f'out/sheet_{ep}_{part // 5}.jpg', quality=80)
    print(f'out/sheet_{ep}_{part // 5}.jpg')
