from ojos import *
from PIL import ImageFont
sps=list(N); per=6; S=330
def caja(sp):
    d=N[sp];I=d['i'];h=d['h'];im=Image.open(R+'img/especies/%s.webp'%sp).convert('RGBA');k=im.width/I[2]
    cx=(h[0]-I[0])*k;cy=(h[1]-I[1])*k;r=h[2]*k*0.62
    return im,(cx-r,cy-r,cx+r,cy+r)
if __name__=='__main__':
    f=ImageFont.load_default()
    for g in range(0,len(sps),per):
        sh=Image.new('RGB',(3*S,2*(S+16)),'white');dr=ImageDraw.Draw(sh)
        for j,sp in enumerate(sps[g:g+per]):
            im,b=caja(sp);c=Image.new('RGBA',im.size,(255,255,255,255));c.alpha_composite(im)
            t=c.crop(tuple(int(v) for v in b)).resize((S-10,S-10)).convert('RGB');x=(j%3)*S;y=(j//3)*(S+16)
            sh.paste(t,(x,y+14));d2=ImageDraw.Draw(sh)
            for q in range(0,101,10):
                p=int(q*(S-10)/100);col=(255,0,0) if q%50==0 else (120,170,255)
                d2.line([(x+p,y+14),(x+p,y+14+S-10)],fill=col,width=1);d2.line([(x,y+14+p),(x+S-10,y+14+p)],fill=col,width=1)
                if q%20==0: d2.text((x+p+1,y+14),str(q),fill=(200,0,0));d2.text((x+1,y+14+p),str(q),fill=(200,0,0))
            dr.text((x+4,y+1),sp,fill='black')
        sh.save('/tmp/grilla-%d.png'%(g//per))
    print((len(sps)+per-1)//per)
