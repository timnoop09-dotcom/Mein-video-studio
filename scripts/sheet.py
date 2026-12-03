import sys
from PIL import Image
out=sys.argv[1]; names=sys.argv[2:]
import os
pre=os.environ.get('PREFIX','f')
ims=[Image.open(f'stills/{pre}{n}.png') for n in names]
w,h=ims[0].size
s=Image.new('RGB',(w*len(ims),h))
for i,im in enumerate(ims): s.paste(im,(i*w,0))
s.save(out)
