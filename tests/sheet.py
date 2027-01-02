import sys; from PIL import Image
out,cols,*f=sys.argv[1:]; cols=int(cols); I=[Image.open(x).convert('RGB') for x in f]; w,h=I[0].size; W=Image.new('RGB',(w*cols,h*((len(I)+cols-1)//cols)))
for i,x in enumerate(I): W.paste(x.resize((w,h)),(w*(i%cols),h*(i//cols)))
k=min(1,2000/W.width,2000/W.height); W.resize((int(W.width*k),int(W.height*k)),Image.LANCZOS).save(out)
