# Genera los datos del motor de atuendos (N25, N25I, N25NO, N25P) y las botas sueltas
import json,math,os,re,numpy as np
from PIL import Image,ImageDraw
from datos import *
from medidas import M,OJOS_EXTRA,YA_TRAE,MIRA
import piezas
from pinceles import PINCEL_NO,PINCEL_P,faltan
N=json.load(open('/tmp/accN.json')); A=json.load(open('/tmp/N24A.json'))
r1=lambda v:round(float(v),1)
def silueta(sp):
    d=N22[sp]; I=d['i']; im=Image.open(R+'img/especies/%s.webp'%sp).convert('RGBA').split()[3]
    c=Image.new('L',(260,250),0); c.paste(im.resize((round(I[2]),round(I[3]))),(round(I[0]+30),round(I[1]+40)))
    return np.asarray(c)>110
def tapado(S,cx,cy,W,H):
    x0=int(round(cx-W/2+30)); y0=int(round(cy-H/2+40)); tot=0; den=0
    for yy in range(y0,y0+int(H)):
        for xx in range(x0,x0+int(W)):
            den+=1
            if 0<=yy<250 and 0<=xx<260 and S[yy,xx]: tot+=1
    return tot/max(den,1)
def espalda(sp,m,d,f):
    """mochila k=[cx,cy,ancho,giro,(1=delante)] y capa v=[x del broche,y,ancho,giro]: se acomodan para que se vea cerca de la mitad"""
    S=silueta(sp); b=d['b']; n=m['n']; e=m['e']
    if m.get('k'): k=m['k']
    else:
        W=max(44,min(68,0.6*b[2]))
        if e: px,py,a0=e; angs=[a0,a0+20,a0-20,a0+40,a0-40]
        else: px,py=b[0],n[1]+0.25*b[2]; a0=140 if f>0 else 40; angs=[a0,180-a0,a0+25,a0-25,155-a0+25,90]
        best=None
        for ang in angs:
            ux,uy=math.cos(math.radians(ang)),-math.sin(math.radians(ang))
            for t in range(-int(W*0.6),int(W*1.7)):
                cx,cy=px+ux*t,py+uy*t; h=tapado(S,cx,cy,W,W)
                if h<=0.45:
                    if cy-W/2>-52 and -40<cx<240 and (best is None or t<best[0]-8): best=(t,cx,cy,ang)
                    break
        if not best: best=(0,px,py,a0); print('  mochila sin lugar:',sp)
        k=[r1(best[1]),r1(best[2]),r1(W),r1(max(-12,min(12,(90-best[3])*0.15)))]
    # capa
    if m.get('v'): return k,m['v']
    rear=-f if f else 0; lomo=bool(e) and abs(math.cos(math.radians(e[2])))<=0.35
    if e and not lomo: rear=1 if math.cos(math.radians(e[2]))>0 else -1
    if lomo:
        # manto: el broche en la cruz y la tela tendida sobre el lomo hacia la cola; se ve la mitad que cae de este lado
        vd=m.get('vd',[0,0,1]); Wc=min(110,0.95*b[2])*vd[2]; nx,ny=e[0]+f*0.36*b[2]-f*vd[0],e[1]+2+vd[1]; v=[r1(nx),r1(ny),r1(Wc),78*f,1]
        return k,v
    Wc=min(150,1.25*b[2]+25); nx,ny=n[0]+rear*n[2]*0.2,n[1]-n[2]*0.12
    def alto(W): return min(W*0.78,(198-ny)/0.94)
    bx=nx
    if rear:
        for t in range(0,int(Wc*0.4)):
            bx=nx+rear*t
            if tapado(S,bx,ny+alto(Wc)*0.44,Wc,alto(Wc))<=0.55: break
    else:
        while Wc<185 and tapado(S,bx,ny+alto(Wc)*0.44,Wc,alto(Wc))>0.62: Wc+=5
    return k,[r1(bx),r1(ny),r1(Wc),0]
def especies():
    out={}
    for sp in SPS:
        m=M[sp]; d=N22[sp]; O=sorted(OJOS_EXTRA.get(sp) or ojos(sp))
        f=MIRA[sp]
        mm=m.get('m') or d['m'][:2]
        k,v=espalda(sp,m,d,f)
        out[sp]={'k':k,'v':v,'c':m['c'],'o':[[r1(v) for v in e] for e in O],'n':m['n'],'e':m['e'],'m':mm,'p':sorted(m['p'],key=lambda p:p[1]),'f':f,'b':d['b'],'r':m.get('r',r1(d['b'][2]*0.11))}
        if m.get('q'): out[sp]['q']=m['q']
    return out
CAB={'mago':[1.2,.2,0],'flores':[1.0,.5,0],'o24_corona_de_dragon_ancestral':[.8,.16,0],'o24_corona_de_espinas_doradas':[.85,.3,0],
 'o24_diadema_de_estrellas':[.85,.32,0],'o24_corona_de_coral_abisal':[.8,.16,0],'o24_corona_real':[.62,.14,0],'o24_peineta_floral':[.5,.3,.22],
 'o24_sombrero_de_paja':[1.12,.26,0],'o24_corona_de_aurora_boreal':[.7,.14,0],'o24_sombrero_de_copa_jardin_secret':[.62,.1,0]}
CARA={'o24_gafas_del_visionario_astral':['g',1.55,.57,.33,.2,-8],'o24_gafas_de_aviador':['g',1.55,.54,.34,.19,-10],'o24_mascara_festiva':['f',1.45,.71,.47,.25],'o24_monoculo_de_cuarzo_rosa':['m',.37,.3,.72]}
CUE={'o24_amuleto_de_ojo_celestial':['p',.42],'o24_talisman_del_sol_y_luna':['p',.42],'o24_amuleto_del_corazon_sagrado':['p',.5],'o24_amuleto_de_concha':['p',.42],
 'o24_silbato_de_madera':['p',.42],'o24_medallon_solar':['p',.4],'o24_bufanda_de_nube_con_arcoiris':['s',.95,.16],'o24_collar_constelacion_de_la_espe':['s',.8,.1]}
# mano: empuñaduras corregidas a ojo (fracción de la imagen)
MANO={'Espejo de almas':[.14,.86,1.25],'Daga de cristal':[.7,.24,1.25],'Guantelete':[.5,.86,.8],'Faro del navegante':[.5,.9,1.1],'Espejo de mano':[.12,.88,1.25],
 'Tintero y pluma':[.4,.88,.8],'Campanilla':[.68,.16,.8],'Escoba':[.62,.3,1.35],'Sello de cera':[.68,.25,.85],'Pergamino':[.5,.8,.8],'Pala de jard':[.7,.22,1.25],
 'Tijeras':[.5,.2,1.1],'Lupa':[.15,.85,1.2],'Caña de pescar':[.12,.8,1.4],'Cometa':[.3,.95,1.3],'Llave cósmica':[.68,.25,1.2],'Llave antigua':[.7,.22,1.2]}
BOTA={'o24_botas_de_viajero':[(238,48),(262,26),(310,20),(372,28),(388,52),(388,104),(372,124),(372,190),(382,250),(382,292),(336,308),(300,338),(222,348),(150,338),(134,304),(140,270),(168,250),(205,238),(236,218),(248,180),(244,130),(236,110)],
 'o24_botas_de_charco_saltarin':[(256,110),(275,84),(330,70),(400,66),(430,70),(434,40),(450,30),(472,36),(480,64),(470,100),(472,132),(464,180),(460,340),(472,352),(470,402),(432,428),(404,414),(330,458),(240,468),(152,442),(138,400),(150,368),(186,340),(232,324),(260,300),(266,180),(256,134)]}
def botas(dest):
    out={}
    for k,pol in BOTA.items():
        im=Image.open(R+'img/objetos/arte/%s.webp'%k).convert('RGBA'); m=Image.new('L',im.size,0); ImageDraw.Draw(m).polygon(pol,fill=255)
        a=np.asarray(im).copy(); a[...,3]=np.minimum(a[...,3],np.asarray(m)); im2=Image.fromarray(a,'RGBA'); bb=im2.getbbox(); im2=im2.crop(bb)
        os.makedirs(dest,exist_ok=True); im2.save(dest+'/%s-1.webp'%k,quality=92,method=6)
        out[k]=[round(im2.height/im2.width,3),1.0,0]
    return out
def items(dest):
    I={}
    I.update(CAB); I.update(CARA); I.update(CUE); I.update(botas(dest))
    for k,(sl,n) in N.items():
        if sl=='mano':
            p,el,lg=piezas.mano(k)
            for nom,v in MANO.items():
                if n.startswith(nom): p=v
            I[k]=p
        elif sl=='espalda':
            w=n.split()[0]
            if w=='Capa':
                a=piezas.alfa(k); top=a[:max(4,int(a.shape[0]*0.14))]; xs=np.nonzero(top)[1]; I[k]=['c',round(float(xs.mean())/a.shape[1],2)]
            elif w in('Mochila','Caparazón','Concha','Peluche','Jetpack'): I[k]='k'
    return I
def todo(dest='/root/w/atu/site/img/objetos/arte'):
    NO={k:','.join(v) for k,v in YA_TRAE.items()}; NO.update({k:','.join(v) for k,v in PINCEL_NO.items() if v})
    return especies(),items(dest),NO,PINCEL_P
def portal(E_,NO):
    """datos para el aviso del Vestidor (mejoras/v249.js)"""
    return {'no':NO,'faltan':{k:v for k,v in faltan(SPS).items() if v},'sinpatas':[k for k,v in E_.items() if not v['p']]}
if __name__=='__main__':
    E_,I_,NO,P=todo(); print(len(E_),len(I_),len(NO),len(P)); print(json.dumps(E_['pelusi']))
