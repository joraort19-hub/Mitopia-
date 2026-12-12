import sys,random,glob,os
sys.path.insert(0,'/root/w/pj'); from anclas import A
from PIL import Image
W='/root/w/web/mitopia-web/img/criaturas/'
SEL={'isla':'draco pelusa pogu chispita pip','banco':'jabato kipo trompo rulito ardita','bazar':'nebulo aria zafir aeris velo',
'boutique':'pelusi pompon celeste lanitas brinco','comunidad':'boti pogu croac mono pelusa','criaturas':'brotin zumbis nebulo tilo pip',
'invierno':'lanitas aullo pipin chispita celeste','juegos':'mono zig brinco ruko kipo','mando':'draco ignis flamas plumas zen',
'mercado':'jabato pintas rino brotin zumbis','noticias':'pip nutro boti keta pelusi','pinceles':'aria aeris celeste nebulo siseo'}
cache={}
def cut(k):
    if k not in cache: cache[k]=Image.open('/root/w/pj/cut/%s.png'%A[k][0]).convert('RGBA')
    return cache[k]
def cuadro(k):
    c=Image.new('RGBA',(240,240),(0,0,0,0)); t=cut(k); s=224/max(t.size)
    t=t.resize((max(1,round(t.size[0]*s)),max(1,round(t.size[1]*s))),Image.LANCZOS)
    c.alpha_composite(t,((240-t.size[0])//2,236-t.size[1])); return c
todas=sorted(A)
for f in sorted(glob.glob(W+'e-*.webp')):
    tema=os.path.basename(f)[2:-5]
    l=SEL.get(tema)
    l=l.split() if l else random.Random(tema).sample(todas,5)
    im=Image.new('RGBA',(1200,240),(0,0,0,0))
    for i,k in enumerate(l): im.alpha_composite(cuadro(k),(i*240,0))
    im.save(f,quality=84,method=6); print(tema,l)
