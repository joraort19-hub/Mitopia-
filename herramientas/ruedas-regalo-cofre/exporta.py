from PIL import Image, ImageFilter
import json, os
W='/root/w/web/mitopia-web/img/'
os.makedirs(W+'ruedas',exist_ok=True); os.makedirs(W+'premios',exist_ok=True)
def guarda(im,ruta,q=88): im.save(ruta,'WEBP',quality=q,method=6); print(ruta,im.size)
for t in ['clasica','neon','fantasia','vip','dulce']:
    for capa in ['disco','marco']:
        a=Image.open(f'{capa}-{t}.png').convert('RGBA'); b=Image.open(f'x2/{capa}-{t}.png').convert('RGBA')
        guarda(a.resize((600,round(600*a.height/a.width)),Image.LANCZOS),W+f'ruedas/{capa}-{t}.webp')
        guarda(b.resize((1200,round(1200*b.height/b.width)),Image.LANCZOS),W+f'ruedas/{capa}-{t}-2x.webp')
for n in ['regalo-cerrado','regalo-abierto','cofre-cerrado','cofre-abierto']:
    a=Image.open(f'cut/{n}.png').convert('RGBA')
    for w,suf in [(400,''),(800,'-2x')]:
        guarda(a.resize((w,round(w*a.height/a.width)),Image.LANCZOS),W+f'premios/{n}{suf}.webp')
# baldosas de la portada (7:4) con arte de JROV
def recorte(im,cx,cy,w):  # centro relativo y ancho relativo
    W0,H0=im.size; cw=w*W0; ch=cw*4/7
    x0=max(0,min(W0-cw,cx*W0-cw/2)); y0=max(0,min(H0-ch,cy*H0-ch/2))
    return im.crop((round(x0),round(y0),round(x0+cw),round(y0+ch))).resize((840,480),Image.LANCZOS)
def rueda(t,alto):
    m=Image.open(f'x2/marco-{t}.png').convert('RGBA'); d=Image.open(f'x2/disco-{t}.png').convert('RGBA')
    I=json.load(open('ruedas.json'))[t]; k=m.width/I['w']
    c=Image.new('RGBA',m.size,(0,0,0,0)); c.paste(d,(round(I['cx']*k-d.width/2),round(I['cy']*k-d.height/2)),d); c.alpha_composite(m)
    return c.resize((round(alto*c.width/c.height),alto),Image.LANCZOS)
def sombra(base,obj,x,y):
    s=Image.new('RGBA',base.size,(0,0,0,0)); a=obj.getchannel('A').point(lambda v:int(v*.45))
    s.paste((40,20,50,255),(x+8,y+12),a); s=s.filter(ImageFilter.GaussianBlur(10)); base.alpha_composite(s); base.alpha_composite(obj,(x,y))
B=W+'web/'
b=recorte(Image.open(W+'interiores/arbol-1920.webp').convert('RGBA'),.5,.55,.75); g=Image.open('cut/regalo-cerrado.png').convert('RGBA'); g=g.resize((round(330*g.width/g.height),330),Image.LANCZOS); sombra(b,g,420-g.width//2,120); guarda(b.convert('RGB'),B+'baldosa-regalo.webp',86)
b=recorte(Image.open(W+'tenderos22/adviento-2400.webp').convert('RGBA'),.5,.6,.62); guarda(b.convert('RGB'),B+'baldosa-adviento.webp',86)
b=recorte(Image.open(W+'tenderos22/rueda-2400.webp').convert('RGBA'),.63,.6,.62); r=rueda('fantasia',360); sombra(b,r,840-r.width-24,104); guarda(b.convert('RGB'),B+'baldosa-rueda.webp',86)
b=recorte(Image.open(W+'interiores/bazar-1920.webp').convert('RGBA'),.5,.55,.8); guarda(b.convert('RGB'),B+'baldosa-tienda.webp',86)
b=recorte(Image.open(W+'tablero/gran-tablero.webp').convert('RGBA'),.5,.5,.62); guarda(b.convert('RGB'),B+'baldosa-juegos.webp',86)
b=recorte(Image.open(W+'interiores/plaza-1920.webp').convert('RGBA'),.5,.55,.8); guarda(b.convert('RGB'),B+'baldosa-diarias.webp',86)
