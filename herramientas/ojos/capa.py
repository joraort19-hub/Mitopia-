"""Capa de ojos por especie (elipses medidas a mano en la grilla de la cabeza + ajuste al contorno)."""
from ojos import *
from grilla import caja
E={'aeris':[(38,55,10,13),(72,55,8,12)],'ardita':[(32,58,9,12),(68,58,7,11)],'aria':[(38,57,12,14),(81,57,9,13)],
'aullo':[(28,50,6,9),(53,52,8.5,12)],'brinco':[(31,60,10.5,13),(68,59,7,12)],'celeste':[(31,50,10.5,12.5)],
'chispita':[(32,57,8,10.5),(64,57,8,10.5)],'croac':[(27,41,9.5,11),(71,41,9,11)],'flamas':[(40,52,10,12),(79,49,5,8.5)],
'ignis':[(42,46,12,15),(76,45,6,11)],'jabato':[(32,51,10.5,13.5),(69,50,7.5,12.5)],'keta':[(63,58,11,14),(19,55,5,10)],
'kipo':[(32,55,10,12.5),(67,54,6.5,11)],'krok':[(36,32,10,14)],'lanitas':[(34,50,8,10.5),(65,49,5,9)],
'melenas':[(33,54,9,11),(68,54,8,11)],'mono':[(33,58,11,14),(71,57,9,13)],'nutro':[(34,50,8,10.5),(72,48,5.5,9.5)],
'peco':[(42,47,8,13),(87,46,5,10)],'pelusi':[(28.5,50,7.5,10),(62,50,8,10)],'pelusa':[(32,59,10,13),(79,56,5,10)],
'pintas':[(39,52,11,12),(87,51,5,11)],'pip':[(34,53,9.5,13),(75,52,5.5,10)],'pipin':[(36,50,6,9.5),(66,49,4.5,8.5)],
'plumas':[(34,47,8,11),(66,47,6,10.5)],'ruge':[(37,45,7,12)],'rulito':[(55,48,7,11),(81,48,5,10)],
'siseo':[(36,53,10,13),(73,51,5,9)],'trompo':[(32,60,10,14),(69,58,5,12)],'velo':[(32,53,6,9),(59,53,7,9)],
'zafir':[(36,50,8,12),(68,48,6,10)],'zarpon':[(34,54,8,10),(62,54,8,10)],'zen':[(32,44,10,6),(68,44,10,6)],
'zig':[(36,48,14,15)],'boti':[(28,64,7,9.5),(55,63,8,11)],'brotin':[(27,52,7,10),(62,51,8,10.5)],
'burbu':[(19,49,7,9),(58,50,8,10)],'draco':[(23,41,5,11),(56,41,9.5,13)],'nebulo':[(24,51,10,11),(62,51,10,11.5)],
'pogu':[(33,51,7,9.5),(65,50,7,9.5)],'pompon':[(27,49,7,9),(61,49,7,9)],'rino':[(61,42,9,12)],
'ruko':[(30,47,12,14.5),(80,46,10,13.5)],'tilo':[(33,49.5,7,8.5),(65,49.5,7,8.5)],'zumbis':[(24,45,11,15),(62,46,14,16)]}
INFO=[]
def mascara(sp):
    im,(bx0,by0,bx1,by1)=caja(sp); a=np.asarray(im).astype(float); H,W=a.shape[:2]
    s=(bx1-bx0)/100.0; yy,xx=np.mgrid[0:H,0:W]; M=np.zeros((H,W))
    for (u,v,rx,ry) in E[sp]:
        cx=bx0+u*s; cy=by0+v*s; RX=rx*s; RY=ry*s
        q=((xx-cx)/RX)**2+((yy-cy)/RY)**2
        # pelaje: color mediano del anillo de afuera
        anillo=(q>1.7)&(q<2.6)&(a[...,3]>200)
        fur=np.median(a[anillo][:,:3],axis=0) if anillo.sum()>20 else np.array([255,255,255.])
        dist=np.sqrt(((a[...,:3]-fur)**2).sum(-1))
        L=lum(a); mx=a[...,:3].max(-1); mn=a[...,:3].min(-1); sat=(mx-mn)/np.maximum(mx,1)
        Lf=float(lum(fur[None,:]*1.0)[0]) if False else None
        oscuro=L<0.42
        blanco=(L>0.86)&(sat<0.14)&(dist>60)
        iris=(L>=0.12)&(L<=0.86)&(dist>55)&(sat>0.18)
        cand=(((q<1.0)&(oscuro|blanco|iris))|((q<1.12)&oscuro))&(a[...,3]>100)&(dist>40)
        lab,n=nd.label(cand)
        if n:
            core=(q<0.35)
            ids=set(np.unique(lab[core&cand]))-{0}
            reg=np.isin(lab,list(ids)) if ids else np.zeros_like(cand)
            reg=nd.binary_fill_holes(nd.binary_closing(reg,iterations=2))
        else: reg=np.zeros_like(cand)
        area_e=np.pi*RX*RY
        rat=reg.sum()/area_e; INFO.append((sp,round(rat,2)))
        if rat<0.3: reg=q<=0.75   # el ajuste falló: elipse chica
        else: reg=nd.binary_fill_holes(reg&(q<1.15))
        m=nd.gaussian_filter(reg.astype(float),max(0.8,s*0.35))
        M=np.maximum(M,m)
    return im,np.clip(M*1.15,0,1)
if __name__=='__main__':
    import os
    sps=sys.argv[1].split(',') if len(sys.argv)>1 else list(E)
    cols=6;sz=300;sheet=Image.new('RGB',(cols*sz*2//2,((len(sps)+cols-1)//cols)*(sz//2*2+14)),'white');dr=ImageDraw.Draw(sheet)
    for j,sp in enumerate(sps):
        im,M=mascara(sp); a=np.asarray(im).copy()
        capa=a.copy(); capa[...,3]=(a[...,3]*M).astype('uint8')
        Image.fromarray(capa,'RGBA').save('/root/w/ojos/out/%s-ojos.webp'%sp,lossless=False,quality=90,method=6) if os.path.isdir('/root/w/ojos/out') else None
        # prueba: cuerpo recoloreado en rojo intenso + ojos encima
        g=lum(a.astype(float)); rec=np.zeros_like(a); rec[...,0]=np.clip(60+g*255,0,255); rec[...,1]=g*90; rec[...,2]=g*110; rec[...,3]=a[...,3]
        base=Image.fromarray(rec,'RGBA'); base.alpha_composite(Image.fromarray(capa,'RGBA'))
        _,(bx0,by0,bx1,by1)=caja(sp); t=base.crop((int(bx0),int(by0),int(bx1),int(by1))).resize((sz//2*2//2,sz//2))
        bg=Image.new('RGBA',t.size,'white'); bg.alpha_composite(t)
        x=(j%cols)*(sz//2*2//2); y=(j//cols)*(sz//2+14); sheet.paste(bg.convert('RGB'),(x,y)); dr.text((x+3,y+sz//2),sp,fill='black')
    sheet.save('/tmp/ojos-prueba.png'); print(INFO)
