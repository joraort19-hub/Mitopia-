from PIL import Image;import glob,os
W='/root/w/web/mitopia-web/img/pieles/'; os.makedirs(W,exist_ok=True)
info={}
for f in sorted(glob.glob('x2/*.png')):
    n=os.path.basename(f)[:-4]; im=Image.open(f)
    # uno solo, el mismo en computadora y en celular: en la cabecera se ve a 460 px de ancho o menos
    im.resize((1320,round(im.height*1320/im.width)),Image.LANCZOS).save(W+f'{n}-1320.webp',quality=88,method=6)
    info[n]=round(im.width/im.height,4)
print(info)
