from rembg import remove,new_session
from PIL import Image
import os
s=new_session('isnet-anime'); U='/mnt/project-files/mitopia-v23/ruedas-regalo-cofre/'
for f,o in [('REGALO CERRADO','regalo-cerrado'),('REGALO ABIERTO','regalo-abierto'),('COFRE DEL TESORO CERRADO','cofre-cerrado'),('COFRE DEL TESORO ABIERTO','cofre-abierto')]:
    im=Image.open(U+f+'.jpeg').convert('RGB')
    r=remove(im,session=s)
    bb=r.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox(); r=r.crop(bb)
    r.save('cut/'+o+'.png'); print(o,r.size,flush=True)
