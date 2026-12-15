import sys,io,base64,math
from PIL import Image
sys.path.insert(0,'/home/user/mitop-a/herramientas/especies22')
im=Image.open('cut.png').convert('RGBA'); W,H=im.size
s=min(240/W,224/H); x0=100-W*s/2; y0=-28
Hd=(75,25,82)
u2px=1/s; cx=(Hd[0]-x0)*u2px; cy=(Hd[1]-y0)*u2px; r=Hd[2]*0.95*u2px
box=(int(cx-r),int(cy-r*1.05),int(cx+r),int(cy+r*0.95))
av=Image.new('RGBA',(box[2]-box[0],box[3]-box[1]),(0,0,0,0)); av.alpha_composite(im.crop((max(0,box[0]),max(0,box[1]),min(W,box[2]),min(H,box[3]))),(max(0,-box[0]),max(0,-box[1])))
av=av.resize((160,160),Image.LANCZOS); b=io.BytesIO(); av.save(b,'WEBP',quality=88); d=base64.b64encode(b.getvalue()).decode()
open('gordis.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 160 160" width="160" height="160"><image width="160" height="160" xlink:href="data:image/webp;base64,%s"/></svg>'%d)
def cuadro(sx=1.0,sy=1.0,rot=0):
  c=Image.new('RGBA',(480,480),(0,0,0,0)); t=im.copy(); s2=424/max(t.size)
  t=t.resize((max(1,round(t.size[0]*s2*sx)),max(1,round(t.size[1]*s2*sy))),Image.LANCZOS)
  if rot: t=t.rotate(rot,resample=Image.BICUBIC,expand=True)
  c.alpha_composite(t,((480-t.size[0])//2,max(0,464-t.size[1]))); return c
bb=Image.new('RGBA',(1440,480))
for i,(a,b_,rr) in enumerate([(1,1,0),(1.03,.95,0),(1,1,-4)]): bb.alpha_composite(cuadro(a,b_,rr),(i*480,0))
bb.save('b-gordis.webp',quality=84,method=6)
mm=Image.new('RGBA',(4800,480))
for i in range(10):
  ph=math.sin(i/10*2*math.pi); mm.alpha_composite(cuadro(1+0.02*ph,1-0.025*ph,0),(i*480,0))
mm.save('m-gordis.webp',quality=80,method=6)
from linea import linea
(w,h),dd=linea('cut.png')
open('col-gordis.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 %d %d"><image width="%d" height="%d" xlink:href="data:image/png;base64,%s"/></svg>'%(w,h,w,h,dd))
print('ok')
