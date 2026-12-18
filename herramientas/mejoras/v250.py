"""v25.0 · seis especies se retiran por completo: Boti, Ardita, Melenas, Pogu, Velo y Zafir (pedido de JROV, 18-dic).
Sus criaturas pasan a la especie más parecida (MDAT.n22m / N22MAP) y se avisa una vez (v250.js).
Quita datos, motor (N22, N22MAP, N24P, N25, N25NO), páginas, arte y lista sin conexión. Se puede correr varias veces (rebuild.sh)."""
import re,json,glob,os,pathlib
R=pathlib.Path('/root/w/web/mitopia-web')
FUERA={'boti':'nebulo','ardita':'kipo','melenas':'chispita','pogu':'pompon','velo':'aullo','zafir':'zarpon'}
NOM={'nebulo':'Nébulo','kipo':'Kipo','chispita':'Chispita','pompon':'Pompón','aullo':'Aullo','zarpon':'Zarpón'}
MAY={k:k.capitalize() for k in FUERA}
dec=json.JSONDecoder()
def tabla(t,marca,fn):
    """reescribe el objeto JSON que sigue a `marca` con fn(dict)->dict"""
    i=t.index(marca)+len(marca); o,j=dec.raw_decode(t[i:]); o=fn(o)
    return t[:i]+json.dumps(o,separators=(',',':'),ensure_ascii=False)+t[i+j:]
def sinclaves(o): return {k:v for k,v in o.items() if k.split('|')[0] not in FUERA}
def mapa(o):
    o={k:FUERA.get(v,v) for k,v in o.items() if k not in FUERA}
    o.update(FUERA); return o
def borra(p):
    p=pathlib.Path(p)
    for q in (p,pathlib.Path(str(p)+'.br')):
        if q.exists(): q.unlink()
# --- datos.*.js: especies, cumpleaños, criaturas de los temas, mapa de especies viejas
d=next(R.glob('datos.*.js')); s=d.read_text()
for sp,nv in FUERA.items():
    s=re.sub(r'"%s":\["[^\]]*\],?'%sp,'',s)
    s=re.sub(r'"%s":"\d+-\d+",?'%sp,'',s)
def cr(m):
    L=[FUERA.get(x,x) for x in json.loads(m.group(1))]; out=[]
    [out.append(x) for x in L if x not in out]; return '"cr":'+json.dumps(out,separators=(',',':'))
s=re.sub(r'"cr":(\[[^\]]*\])',cr,s)
s=s.replace(',}','}')
m=re.search(r'MDAT\.n22m=m;.*?\}\)\((\{.*?\})\)',s)
s=s[:m.start(1)]+json.dumps(mapa(json.loads(m.group(1))),separators=(',',':'),ensure_ascii=False)+s[m.end(1):]
s=re.sub(r'"ver":"[0-9.]+"','"ver":"25.0"',s,count=1)
for sp in FUERA: assert '"%s":['%sp not in s and ':"%s"'%sp not in s,sp
d.write_text(s); print('datos ok')
# --- motor (4 copias)
for f in ['motor/arte-w.js','motor/arte.html','motor/juegos.html','motor/motor.html']:
    p=R/f; t=p.read_text()
    t=tabla(t,'var N22=',sinclaves); t=tabla(t,'N22MAP=',mapa); t=tabla(t,'var N24P=',sinclaves)
    t=tabla(t,'var N25=',sinclaves); t=tabla(t,'N25NO=',sinclaves)
    for sp in FUERA: assert '"%s":{'%sp not in t and '"%s":['%sp not in t and '"%s|'%sp not in t,(f,sp)
    p.write_text(t)
print('motor ok')
# --- portal.js: logros, mochila vacía, viñetas, viajeros, mapas de especies viejas
p=R/'portal.js'; t=p.read_text()
def rep(a,b,n=1):
    global t
    if b in t and a not in t: return
    assert t.count(a)==n,(a,t.count(a)); t=t.replace(a,b)
rep('"Familia mítica (3 criaturas)","pogu"','"Familia mítica (3 criaturas)","pompon"')
rep('"Vendedor (10 ventas)","boti"','"Vendedor (10 ventas)","kipo"')
rep('"Afortunado (premio especial de la rueda)","melenas"','"Afortunado (premio especial de la rueda)","chispita"')
rep('Re("boti",1,"Tu mochila está vacía.")','Re("nebulo",1,"Tu mochila está vacía.")')
rep('["nebulo","pelusi","brotin","melenas","pelusa","pip"]','["nebulo","pelusi","brotin","chispita","pelusa","pip"]')
rep('["ardita","Ardita","la cartógrafa",','["kipo","Kipo","el cartógrafo",')
rep('["boti","Boti","el inventor de caminos",','["mono","Mono","el inventor de caminos",')
rep('["pogu","Pogu","el cuentacuentos",','["brotin","Brotín","el cuentacuentos",')
rep('ESP244={aria:"nebulo",lanitas:"pompon",tilo:"boti"}','ESP244={aria:"nebulo",lanitas:"pompon",tilo:"nebulo"}')
rep('sus criaturas pasan a Nébulo, Pompón y Boti (MDAT.n22m)','sus criaturas pasaron a Nébulo y Pompón (MDAT.n22m)')
if ',MAPA={' in t: t=tabla(t,',MAPA=',mapa)
for sp in FUERA:
    resto=[t[max(0,m.start()-40):m.end()+40] for m in re.finditer(r'"%s"(?!:")'%sp,t)]
    assert not resto,(sp,resto[:3])
p.write_text(t); print('portal ok')
# --- páginas
MESES='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
for f in R.glob('*.html'):
    t=f.read_text(); t0=t
    for sp,nv in FUERA.items():
        t=re.sub(r'<a class="tarjeta cuna" href="adoptar\.html\?especie=%s#adoptar-form" data-esp="%s">.*?</a>'%(sp,sp),'',t)
        t=re.sub(r'<a class="mp245" id="%s" .*?</a>'%sp,'',t,flags=re.S)
        t=re.sub(r'<tr id="%s">.*?</tr>'%sp,'',t,flags=re.S)
        t=re.sub(r'<option value="%s">[^<]*</option>'%sp,'',t)
        for pre in ('img/criaturas/m-','img/criaturas/b-','img/especies/','img/colorear/'):
            t=re.sub(re.escape(pre+sp)+r'(\.webp|\.svg|-ojos\.webp)',lambda m:pre+nv+m.group(1),t)
        t=t.replace('aria-label="%s"'%MAY[sp],'aria-label="%s"'%NOM[nv])
    if f.name=='especies.html':
        n=len(re.findall(r'<a class="mp245" id="',t)); t=re.sub(r'(<p class="mp245-cuenta" role="status">)\d+ Mitpets','\\g<1>%d Mitpets'%n,t)
    if f.name=='noticias.html':
        t=t.replace('ahora es Nébulo, Pompón o Boti: conserva','ahora es Nébulo o Pompón: conserva')
    if t!=t0: f.write_text(t)
print('páginas ok')
# --- arte que se va
fuera=[]
for sp in FUERA:
    fuera+=glob.glob(str(R/'img/especies'/(sp+'.*')))+glob.glob(str(R/'img/especies'/(sp+'-*')))+glob.glob(str(R/'img/especies/pintados'/(sp+'-*')))
    fuera+=glob.glob(str(R/'img/criaturas'/('?-'+sp+'.*')))+glob.glob(str(R/'img/colorear'/(sp+'.*')))
fuera=[x for x in fuera if not x.endswith('.br')]
for x in fuera: borra(x)
print('borrados',len(fuera))
# --- trabajador sin conexión: fuera lo que ya no existe
sw=R/'sw.js'; s=sw.read_text(); m=re.search(r'const MAN=(\{.*?\});',s,re.S); MAN=json.loads(m.group(1)); n0=len(MAN)
MAN={k:v for k,v in MAN.items() if (R/k).exists()}
s=s[:m.start(1)]+json.dumps(MAN,separators=(',',':'),ensure_ascii=False)+s[m.end(1):]; sw.write_text(s); print('sw ok',n0,'->',len(MAN))
print('v250 ok')
