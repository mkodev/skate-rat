# python3 sheet.py out.png cols width a.png b.png …
import sys
from PIL import Image
out,cols,w,*f=sys.argv[1:];cols=int(cols);w=int(w);im=[Image.open(x).convert('RGB') for x in f];im=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in im];h=max(i.height for i in im);rows=-(-len(im)//cols)
s=Image.new('RGB',(cols*w+(cols-1)*6,rows*h+(rows-1)*6),'white')
for k,i in enumerate(im):s.paste(i,((k%cols)*(w+6),(k//cols)*(h+6)))
s.save(out)
