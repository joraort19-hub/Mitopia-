# Prueba de inyección de contenido (v25.1): parámetros de la dirección y textos de la partida con HTML dentro.
# A) todas las páginas con todos los parámetros que el portal lee, llenos con una carga HTML (con y sin sesión)
# B) una partida cuyos textos libres traen la carga (como la que llegaría en una copia .json de otra persona)
# Falla si la carga llega a ser un elemento de la página (aunque la política de contenido bloquee su script).
import asyncio,sys,json,re,glob,pathlib,importlib.util,urllib.parse
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');S=importlib.util.module_from_spec(sp);sp.loader.exec_module(S)
from playwright.async_api import async_playwright
R=pathlib.Path('/root/w/web/mitopia-web')
CARGA='"\'><img src=x id=inj777 onerror="window.__xss=1"><b id=inj778>x</b><script>window.__xss=2</script>'
def params():
    P=set()
    for f in ['portal.js','en-linea.js','jugadores.js','plaza.js','mando-nube.js','ruedas.js','pref.js']:
        s=(R/f).read_text(errors='ignore')
        P|=set(re.findall(r'\b[A-Za-z_$]{1,3}\.(?:get|has|getAll)\("([A-Za-z0-9_]{1,20})"\)',s))
    P-= {'accion'}
    return sorted(P)
def carga_estado():
    d=json.load(open('/root/w/mejoras/v249_estado.json')); n=[0]
    ID=re.compile(r'^(#[0-9a-fA-F]{3,8}|[a-z0-9_:.|-]{1,60}|\d{4}-\d{2}-\d{2}.*|[A-Za-z0-9+/=]{40,})$')
    def anda(o,clave=''):
        if isinstance(o,dict): return {k:anda(v,k) for k,v in o.items()}
        if isinstance(o,list): return [anda(v,clave) for v in o]
        if isinstance(o,str) and clave not in ('species','uid','salt','hash','_f','pattern','eyes','mouth','persona','paint') and (not ID.match(o) or clave in ('name','nick','nombre','txt','de','lema','titulo')):
            n[0]+=1; return o+CARGA
        return o
    for it in d['origins'][0]['localStorage']:
        if it['name'].startswith('mitopia_v1:') or it['name']=='mitopia_cuentas':
            v=json.loads(it['value']); v=anda(v)
            if it['name'].endswith(':pets'):
                for p in v['pets']: p['name']=p['name'] if 'inj777' in p['name'] else p['name']+CARGA
            if it['name']=='mitopia_v1:Lmxl46cnx1egqwq':
                v['tienda']={"nombre":"Tiendita"+CARGA,"stock":{},"ventas":[],"lema":"hola"+CARGA}
                v.setdefault('clasico',{})['diario']=[["2026-12-13",["Hoy"+CARGA]]]
                v['clasico']['m237']={"cartas":[{"d":"2026-12-10","de":"Rayo"+CARGA,"sp":"aullo","txt":"Te extrañé."+CARGA,"reg":"mp:2000","nueva":1,"dias":2}],"hist":["algo"+CARGA]}
            it['value']=json.dumps(v,ensure_ascii=False)
    d['origins'][0]['localStorage'].append({'name':'mitopia_visitas','value':json.dumps([{"t":1,"nick":"Visita"+CARGA,"txt":"hola"+CARGA,"av":"primera"}])})
    d['origins'][0]['localStorage'].append({'name':'mitopia_cfg_clasico','value':json.dumps({"aviso":"Aviso"+CARGA})})
    return d,n[0]
SONDA='({x:window.__xss||0,e:[...document.querySelectorAll("#inj777,#inj778")].map(function(n){var p=n.parentElement;return (p&&(p.id||p.className)||"?")+" < "+((p&&p.parentElement&&(p.parentElement.id||p.parentElement.className))||"")}).slice(0,3)})'
async def corre(b,nombre,estado,urls,espera=900):
    ctx=await b.new_context(viewport={'width':1280,'height':850},service_workers='block',**({'storage_state':estado} if estado else {}))
    await ctx.route(S.ORI+'/**',S.serve); malas=[]; err=[]
    pg=await ctx.new_page(); pg.on('dialog',lambda d:asyncio.ensure_future(d.dismiss()))
    for u in urls:
        try:
            await pg.goto(S.ORI+'/'+u,wait_until='load',timeout=20000); await pg.wait_for_timeout(espera)
            r=await pg.evaluate(SONDA)
        except Exception as e:
            err.append((u[:40],str(e)[:80])); continue
        if r['x'] or r['e']: malas.append((u.split('?')[0],r))
    await ctx.close()
    print('%s: %d páginas, %d con inyección, %d sin cargar'%(nombre,len(urls),len(malas),len(err)))
    for m in malas[:40]: print('   INYECCIÓN',m)
    for e in err[:5]: print('   sin cargar',e)
    return malas
async def main():
    pags=sorted(p.name for p in R.glob('*.html'))
    P=params(); q='&'.join('%s=%s'%(k,urllib.parse.quote(CARGA)) for k in P)
    print(len(pags),'páginas,',len(P),'parámetros')
    est=json.load(open('/root/w/mejoras/v249_estado.json')); estB,n=carga_estado(); print('textos con carga en la partida:',n)
    tot=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        tot+=await corre(b,'A sin sesión (parámetros)',None,[u+'?'+q for u in pags])
        tot+=await corre(b,'A con sesión (parámetros)',est,[u+'?'+q for u in pags])
        extra=['criatura.html?i=0','criatura.html?i=1','vestidor.html?i=0','tienda.html','tienda.html?u=Lmxl46cnx1egqwq','casa.html','casa.html?u=Lmxl46cnx1egqwq','visitas.html','diario.html','mando.html']
        tot+=await corre(b,'B partida con carga',estB,pags+extra,1300)
        await b.close()
    print('TOTAL con inyección:',len(tot)); sys.exit(1 if tot else 0)
asyncio.run(main())
