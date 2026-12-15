import os,sys,time
from rembg import new_session, remove
from PIL import Image
s=new_session('isnet-general-use')
fs=sorted(os.listdir('celdas'))
if len(sys.argv)>1: fs=[f for f in fs if f.startswith(sys.argv[1])]
t=time.time()
for f in fs:
  out='mask_is/'+f
  if os.path.exists(out): continue
  im=Image.open('celdas/'+f).convert('RGB')
  m=remove(im,session=s,only_mask=True); m.save(out); print(f,round(time.time()-t,1),flush=True)
