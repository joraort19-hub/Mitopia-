import json,os
from rembg import remove,new_session
from PIL import Image
s=new_session('isnet-anime'); C=json.load(open('corte.json'))
os.makedirs('cut',exist_ok=True)
for f,(y,_,H) in C.items():
    im=Image.open('/mnt/project-files/pinceles/'+f).convert('RGB'); im=im.crop((0,0,im.width,y-12))
    o=remove(im,session=s,alpha_matting=False)
    bb=o.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox(); o=o.crop(bb)
    o.save('cut/'+f.replace('.jpeg','.png')); print(f,o.size,flush=True)
