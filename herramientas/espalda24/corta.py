import json,numpy as np,sys,re,unicodedata
from PIL import Image
from scipy import ndimage
from rembg import new_session,remove
D='/mnt/user-data/uploads/GRÁFICOS MITOPIA/OBJETOS/OBJETOS RAROS Y UNICOS, VARIOS POR CAPAS MEJOR RESOLUCION/'
O=json.load(open('/root/w/graf/ocr.json')); C=json.load(open('/root/w/graf/casado.json'))
XS=[83,447,812,1177,1542,1907,2271,2636];YS=[208,529,850,1171,1498]
ses=new_session('isnet-general-use')
def limpia_num(a,x0,y0,w,h):
  # a: RGBA array of cell; drop components fully inside top-left number box
  al=a[...,3]>40; lb,n=ndimage.label(al)
  for i,sl in enumerate(ndimage.find_objects(lb)):
    if sl and sl[0].stop<0.2*h and sl[1].stop<0.3*w and sl[0].start<0.12*h: a[...,3][lb==i+1]=0
  return a
out=[]
for k in ['h%d'%i for i in range(1,13)]:
  hn=int(k[1:])
  if hn>=9:
    sheet=Image.open(k+'.png').convert('RGBA')
    cells=[(XS[i],YS[j],XS[i+1],YS[j+1]) for j in range(4) for i in range(7)]
  else:
    sheet=Image.open(O[k]['f'] if O[k]['f'].startswith('/') else D+O[k]['f']).convert('RGB')
    cells=[tuple(c) for c in O[k]['cells'] if c[3]-c[1]>200]
  names={tuple(c):(t,m) for c,t,m in C[k]}
  for idx,c in enumerate(cells):
    x0,y0,x1,y1=c; w,h=x1-x0,y1-y0
    t,m=names.get(tuple(c),(None,None))
    if hn>=9:
      a=np.asarray(sheet.crop((x0+3,y0+3,x1-3,y1-3))).copy(); a=limpia_num(a,x0,y0,w,h)
    else:
      cr=sheet.crop((x0+4,y0+4,x1-4,y0+int(h*0.68))).copy()
      ar=np.asarray(cr).copy(); bg=np.median(np.concatenate([ar[-3:].reshape(-1,3),ar[:,-3:].reshape(-1,3)]),0)
      ar[:int(0.2*h),:int(0.22*w)]=bg  # tapa el número
      cr=Image.fromarray(ar.astype(np.uint8))
      a=np.asarray(remove(cr,session=ses)).copy()
    im=Image.fromarray(a); bb=im.getbbox()
    if not bb: continue
    im=im.crop(bb)
    num=(hn-1)*28+idx+1
    fn='cel/%03d.png'%num; im.save(fn)
    out.append(dict(num=num,hoja=k,celda=c,ocr=t,match=m,f=fn,size=im.size))
  print(k,len(cells),file=sys.stderr)
json.dump(out,open('celdas.json','w'),ensure_ascii=False,indent=0)
