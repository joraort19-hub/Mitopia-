from PIL import Image,ImageDraw;import json
cj=json.load(open('/root/w/arte246/out/caja.json'));keys=list(cj);W=200
for p in range(0,len(keys),25):
  M=Image.new('RGB',(W*5,W*5),(150,150,160));d=ImageDraw.Draw(M)
  for j,k in enumerate(keys[p:p+25]):
    o=Image.open('/root/w/arte246/out/%s-obj.png'%k);f=Image.open('/root/w/arte246/out/%s-fx.png'%k)
    x0,y0,ww,hh,w,h=cj[k]
    can=Image.new('RGBA',(int(w*2.6),int(h*2.6)),(0,0,0,0));ox,oy=int(w*.8),int(h*.8)
    fx=f.resize((max(1,int(ww/100*w)),max(1,int(hh/100*h))));can.alpha_composite(fx,(int(ox+x0/100*w),int(oy+y0/100*h)));can.alpha_composite(o,(ox,oy))
    can=can.crop(can.getbbox());can.thumbnail((W-6,W-14));M.paste(can,((j%5)*W+3,(j//5)*W+12),can);d.text(((j%5)*W+3,(j//5)*W),k,fill='black')
  M.save('/root/w/arte246/rev%d.jpg'%(p//25))
