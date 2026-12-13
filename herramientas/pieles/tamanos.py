from PIL import Image;import glob,os
W='/root/w/web/mitopia-web/img/pieles/'; os.makedirs(W,exist_ok=True)
info={}
for f in sorted(glob.glob('x2/*.png')):
    n=os.path.basename(f)[:-4]; im=Image.open(f)
    for w in (1320,2640):
        r=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); r.save(W+f'{n}-{w}.webp',quality=88,method=6)
    # celular: ventana centrada en el logo
    h=im.height; cw=min(im.width,round(h*2.6)); x0=(im.width-cw)//2
    m=im.crop((x0,0,x0+cw,h))
    for w in (800,1200):
        m.resize((w,round(h*w/cw)),Image.LANCZOS).save(W+f'{n}-m{w}.webp',quality=88,method=6)
    info[n]=(round(im.width/im.height,4),round(cw/h,4))
print(info)
