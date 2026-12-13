"""Caja del letrero (en coordenadas data-w) para cada <area> de los 14 mapas."""
import re,json
from PIL import Image,ImageDraw
W='/root/w/web/mitopia-web/'
PAGS=['mapa','isla','ciudad-aurora','ciudad-caldera','ciudad-cempasuchil','ciudad-coralina','ciudad-draco','ciudad-dulce','ciudad-heroes','ciudad-oasis','gelatina','omelette','pan','sopa']
ALDEA={'gelatina':[362,314,594,353],'omelette':[364,290,588,336],'pan':[368,267,592,307],'sopa':[364,360,618,406]}
def info(p):
    s=open(W+p+'.html').read()
    img=re.search(r'<img[^>]*usemap[^>]*>',s).group(0)
    src=re.search(r'src="([^"]+)"',img).group(1)
    dw=int(re.search(r'data-w="(\d+)"',img).group(1)); dh=int(re.search(r'height="(\d+)"',img).group(1))
    mp=re.search(r'<map[^>]*>(.*?)</map>',s,re.S).group(1); areas=[]
    for a in re.finditer(r'<area[^>]*>',mp):
        t=a.group(0); sh=re.search(r'shape="(\w+)"',t).group(1); co=list(map(float,re.search(r'coords="([^"]*)"',t).group(1).split(',')))
        if sh=='rect': bb=co
        elif sh=='circle': bb=[co[0]-co[2],co[1]-co[2],co[0]+co[2],co[1]+co[2]]
        else: xs=co[0::2]; ys=co[1::2]; bb=[min(xs),min(ys),max(xs),max(ys)]
        areas.append(dict(sh=sh,bb=bb,alt=re.search(r'alt="([^"]*)"',t).group(1),href=re.search(r'href="([^"]*)"',t).group(1)))
    return src,dw,dh,areas
res={}
isla=json.load(open('/root/w/isla22/cajas.json'))
for p in PAGS:
    src,dw,dh,areas=info(p); et={}
    if p in ALDEA:
        for a in areas: et[a['alt']]=ALDEA[p]
    elif p=='isla':
        import unicodedata
        def nz(t): return set(w for w in re.findall(r'\w+',unicodedata.normalize('NFKD',t.lower()).encode('ascii','ignore').decode()) if len(w)>1)
        sys_path='/root/w/isla22'; import sys; sys.path.insert(0,sys_path)
        src_r=open(sys_path+'/retoca.py').read(); lets=eval(src_r[src_r.index('LETREROS = [')+12-1:src_r.index(']\n# marcas')+1])
        s_=dw/isla['w']; cj=[[v*s_ for v in c] for c in isla['cajas']]
        for (box,lin),c in zip(lets,cj):
            t=nz(' '.join(lin)); best=max(areas,key=lambda a:len(t&nz(a['alt'].split(' · ')[0]))/len(t|nz(a['alt'].split(' · ')[0])))
            assert len(t&nz(best['alt'].split(' · ')[0]))>0,(lin,best['alt'])
            et[best['alt']]=c
    else:
        for a in areas:
            if a['alt'] not in et and a['sh']=='rect': et[a['alt']]=a['bb']
        if p=='mapa':
            pl=json.load(open('/root/w/etq/mapa-placas.json'))
            for k in list(et):
                if k.split(' · ')[0] in pl: et[k]=pl[k.split(' · ')[0]]
    res[p]=dict(src=src,dw=dw,dh=dh,etq={k:[round(v,1) for v in b] for k,b in et.items()},areas=areas)
    im=Image.open(W+src.replace('.webp','-2x.webp')).convert('RGB').resize((dw*2,dh*2)); d=ImageDraw.Draw(im)
    for a in areas:
        b=et.get(a['alt'])
        d.rectangle([v*2 for v in a['bb']],outline=(255,0,0),width=1)
        if b:
            d.rectangle([v*2 for v in b],outline=(255,230,0),width=4)
            d.line([(a['bb'][0]+a['bb'][2]),(a['bb'][1]+a['bb'][3]),(b[0]+b[2]),(b[1]+b[3])],fill=(0,255,255),width=2)
    im.save('/root/w/etq/ver-%s.jpg'%p,quality=78)
    sin=[a['alt'] for a in areas if a['alt'] not in et]
    print(p,len(areas),'áreas',len(et),'letreros','SIN:',sin)
json.dump(res,open('/root/w/etq/etq.json','w'),ensure_ascii=False)
