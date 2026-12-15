import json,os,sys
from rembg import new_session, remove
from PIL import Image
L=json.load(open('lista.json'))
s=new_session(sys.argv[1] if len(sys.argv)>1 else 'birefnet-general-lite')
import itertools
n=0
for x in L:
  out='mask/%s-%s.png'%(x['e'],x['p'])
  if os.path.exists(out): continue
  im=Image.open(x['f']).convert('RGB')
  m=remove(im,session=s,only_mask=True)
  m.save(out); print(out,flush=True); n+=1
  if n>=12: break
