# Prueba de v25.1 (blindaje): puerta de acciones, avisos falsos, incrustado en otros sitios, motores, Vestidor,
# nombres reservados, contraseña que no queda escrita, política de contenido en todas las páginas.
import asyncio,sys,json,re,hashlib,pathlib,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');S=importlib.util.module_from_spec(sp);sp.loader.exec_module(S)
from playwright.async_api import async_playwright
S.PASE=False                       # aquí se prueba la puerta de verdad: nada de pases de prueba
R=pathlib.Path('/root/w/web/mitopia-web'); bien=mal=0
def chk(n,c,x=''):
    global bien,mal
    if c: bien+=1; print('  ✓',n)
    else: mal+=1; print('  ✗',n,str(x)[:300])
EST=json.load(open('/root/w/mejoras/v249_estado.json')); UID='Lmxl46cnx1egqwq'
CARGA='"\'><img src=x id=inj777 onerror="window.__xss=1"><b id=inj778>x</b>'
LEE='(function(){var c=JSON.parse(localStorage.getItem("mitopia_v1:%s"));return {coins:c.coins,boveda:(c.banco||{}).boveda||0,sesion:localStorage.getItem("mitopia_sesion")}})()'%UID
AVISO='(function(){var a=document.getElementById("aviso");return a&&!a.hidden?a.textContent:""})()'

def estatico():
    print('1) Archivos')
    pags=sorted(R.glob('*.html')); malas=[]
    for p in pags:
        s=p.read_text(encoding='utf8'); m=re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">',s); c=m.group(1) if m else ''
        if not ("connect-src 'self' https://*.supabase.co wss://*.supabase.co" in c and "form-action 'self'" in c and "script-src 'self'" in c and "object-src 'none'" in c and "base-uri 'none'" in c
                and 'https: ' not in c and "'unsafe-eval'" not in c and "script-src 'self' 'unsafe-inline'" not in c and '<meta name="referrer" content="same-origin">' in s
                and s.index('Content-Security-Policy')<s.index('<script')):
            malas.append(p.name)
    chk('las %d páginas: conexiones solo a Mitopía y Supabase, formularios solo a Mitopía, sin scripts en línea'%len(pags),not malas,malas[:6])
    en=sorted(p.name for p in pags if re.search(r'<script(?![^>]*\bsrc=)(?![^>]*type="(?:speculationrules|application/(?:ld\+)?json)")[^>]*>',p.read_text(encoding='utf8')))
    chk('ninguna página trae scripts escritos dentro del HTML',not en,en[:6])
    chk('pref.js empieza con la guarda contra incrustado',(R/'pref.js').read_text(encoding='utf8').startswith('/* v25.1 · Mitopía no se deja incrustar'))
    for f in ['arte.html','juegos.html','motor.html']:
        s=(R/'motor'/f).read_text(encoding='utf8')
        chk('motor/%s: política propia, guarda y mensajes solo del portal'%f,s.startswith('<!DOCTYPE html>') and 'Content-Security-Policy' in s[:400] and "connect-src 'self' data: blob:" in s[:700]
            and 'motor incrustado fuera del portal' in s and 'if(e.source!==window.parent||e.origin!==location.origin)return;' in s and s.count('addEventListener("message"')==1)
    j3=''.join(p.read_text(encoding='utf8',errors='ignore') for p in (R/'juegos3d').glob('*.js'))
    chk('juegos 3D: solo atienden mensajes del portal',len(re.findall(r'\.source===window\.parent&&\w+\.origin===location\.origin',j3))>=2,len(re.findall(r'origin===location\.origin',j3)))
    s=(R/'en-linea.js').read_text(encoding='utf8')
    chk('nube: la contraseña ya no se guarda tal cual',"c: String(f.clave.value" not in s and 'd: sha256s("mitopia-nube|"' in s)
    chk('nube: la presencia no difunde los parámetros de la página','+ location.search, 60)' not in s and 'conocidos251' in s)
    chk('nube: «volver» no acepta acciones','/[?&](accion|aviso|mal|volver)=/i.test(v)' in s)
    s=(R/'portal.js').read_text(encoding='utf8')
    chk('Centro de mando: sin el servidor de copias antiguo','Servidor de copias (dominio propio)' not in s and 'copia:String(h.copia||"")' in s)
    s=(R/'sw.js').read_text(encoding='utf8')
    chk('trabajador sin conexión: solo atiende lo de Mitopía',"origin!==location.origin)return" in s)
    fuera=[]
    for p in list(R.glob('*.html'))+list(R.glob('*.js'))+list(R.glob('*.css')):
        if p.name.startswith('supabase-'): continue
        for u in re.findall(r'(?:src|href|action)=["\'](https?://[^"\']+)',p.read_text(encoding='utf8',errors='ignore')):
            if not re.match(r'https?://(www\.w3\.org|joraort19-hub\.github\.io)/',u): fuera.append((p.name,u[:60]))
    chk('ninguna página carga scripts, estilos, imágenes ni formularios de otros sitios',not fuera,fuera[:5])
    sec=[]
    for p in R.rglob('*'):
        if p.is_file() and p.suffix in ('.js','.html','.json','.css','.txt','.md') and p.stat().st_size<4e6:
            t=p.read_text(encoding='utf8',errors='ignore')
            if re.search(r'service_role|sb_secret_[A-Za-z0-9]|eyJhbGciOi[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY',t) and 'NUNCA pegues' not in t[:900]: sec.append(str(p.relative_to(R)))
    chk('el sitio no trae llaves secretas ni contraseñas',not sec,sec[:5])

async def puerta(b):
    print('2) Puerta de acciones')
    ctx=await b.new_context(viewport={'width':1280,'height':850},service_workers='block',storage_state=EST); await ctx.route(S.ORI+'/**',S.serve)
    err=[]; csp=[]; pg=await ctx.new_page(); pg.on('pageerror',lambda e:err.append(str(e)[:160])); pg.on('console',lambda m:('Content Security Policy' in m.text or 'Refused to' in m.text) and csp.append(m.text[:160]))
    async def ir(u,t=1500,**k): await pg.goto(S.ORI+'/'+u,wait_until='load',**k); await pg.wait_for_timeout(t)
    await ir('banco.html'); a0=await pg.evaluate(LEE)
    await ir('banco.html?accion=depositar&n=100'); a1=await pg.evaluate(LEE); av=await pg.evaluate(AVISO)
    chk('enlace directo (sin venir de Mitopía) con ?accion=depositar: no deposita',a1==a0,(a0,a1))
    chk('…y avisa con calma que no se hizo nada','Por seguridad' in av,av)
    chk('…y la dirección queda limpia','accion' not in pg.url and 'n=100' not in pg.url,pg.url)
    await ir('ajustes.html?accion=salir',referer='https://otro-sitio.example/pagina'); a2=await pg.evaluate(LEE)
    chk('enlace desde otro sitio con ?accion=salir: la sesión sigue abierta',a2['sesion']==UID and 'entrar.html' not in pg.url,(a2,pg.url))
    await ir('vestidor.html?accion=quitar_todo&i=0',referer='https://joraort19-hub.github.io/otro-proyecto/x.html')
    chk('enlace desde otra carpeta del mismo dominio: tampoco cuenta','Por seguridad' in await pg.evaluate(AVISO))
    await ir('index.html?aviso='+'Tu%20cuenta%20fue%20suspendida.%20Escribe%20tu%20clave'); av=await pg.evaluate(AVISO)
    chk('aviso falso en un enlace de fuera: no se muestra','suspendida' not in av and 'suspendida' not in await pg.evaluate('document.body.innerText'),av)
    chk('…y se quita de la dirección','aviso' not in pg.url,pg.url)
    # dentro del portal todo sigue igual
    await ir('banco.html'); await pg.fill('input[name="n"][aria-label="Mitopuntos para guardar"]','100'); await pg.evaluate('document.querySelector(\'input[name="accion"][value="depositar"]\').form.requestSubmit()'); await pg.wait_for_timeout(1800)
    a3=await pg.evaluate(LEE); av=await pg.evaluate(AVISO)
    chk('formulario dentro de Mitopía: deposita 100',a3['boveda']==a0['boveda']+100 and a3['coins']==a0['coins']-100,(a0,a3)); chk('…y muestra su aviso',bool(av) and 'Por seguridad' not in av,av)
    await pg.reload(wait_until='load'); await pg.wait_for_timeout(1200); a4=await pg.evaluate(LEE)
    chk('recargar después no repite la acción',a4==a3,(a3,a4))
    await ir('banco.html?accion=retirar&n=40',referer=S.ORI+'/banco.html'); a5=await pg.evaluate(LEE)
    chk('enlace que viene de una página de Mitopía: funciona',a5['boveda']==a3['boveda']-40,(a3,a5))
    # navegadores que no dicen de dónde vienes: vale el pase del botón tocado
    await ir('banco.html')
    await pg.evaluate('(function(){var a=document.createElement("a");a.href="banco.html?accion=retirar&n=10";a.rel="noreferrer";a.id="sinref";a.textContent="x";document.querySelector("main,#contenido").appendChild(a)})()')
    await pg.click('#sinref'); await pg.wait_for_timeout(1800); a6=await pg.evaluate(LEE); ref=await pg.evaluate('document.referrer')
    chk('botón tocado en Mitopía con navegador que no envía procedencia: funciona',ref=='' and a6['boveda']==a5['boveda']-10,(ref,a5,a6))
    await pg.evaluate('sessionStorage.setItem("mitopia_paso251",JSON.stringify({p:"/banco.html",a:"retirar",t:Date.now()-120000}))')
    await ir('banco.html?accion=retirar&n=10'); a7=await pg.evaluate(LEE); chk('un pase viejo (2 minutos) ya no vale',a7==a6,(a6,a7))
    await pg.evaluate('sessionStorage.setItem("mitopia_paso251",JSON.stringify({p:"/banco.html",a:"depositar",t:Date.now()}))')
    await ir('banco.html?accion=retirar&n=10'); a8=await pg.evaluate(LEE); chk('un pase de otra acción no vale',a8==a6,(a6,a8))
    await ir('noticias.html'); n0=await pg.evaluate('+document.querySelector(\'.meg[data-post="n25-1"] span\').textContent'); await pg.click('.meg[data-post="n25-1"]'); await pg.wait_for_timeout(1800)
    n1=await pg.evaluate('+document.querySelector(\'.meg[data-post="n25-1"] span\').textContent'); chk('«me gusta» de una noticia sigue funcionando',n1==n0+1,(n0,n1))
    print('3) Vestidor y página de entrada')
    await ir('vestidor.html?i=0&r='+__import__('urllib.parse').parse.quote(CARGA)); r=await pg.evaluate('({x:window.__xss||0,n:document.querySelectorAll("#inj777,#inj778").length,t:document.querySelectorAll("#vestidor-dyn a").length})')
    chk('Vestidor: un parámetro con HTML ya no se cuela en la página',r['x']==0 and r['n']==0 and r['t']>3,r)
    await ir('vestidor.html?i=0&r=cabeza'); chk('Vestidor: el filtro por ranura sigue funcionando',await pg.evaluate('!!document.querySelector(\'.ir-a a[aria-current="page"][href*="r=cabeza"]\')'))
    chk('sin errores de JavaScript ni bloqueos de la política de contenido',not err and not csp,(err[:3],csp[:3]))
    await ctx.close()
    ctx=await b.new_context(viewport={'width':390,'height':800},service_workers='block'); await ctx.route(S.ORI+'/**',S.serve)
    async def cfg(r): await r.fulfill(status=200,content_type='text/javascript',body='window.MITOPIA_SOCIAL={url:"https://prueba.supabase.co",clave:"sb_publishable_prueba",dominio:"jugadores.mitopia.app"};')
    async def lib(r): await r.fulfill(status=200,content_type='text/javascript',body='window.supabase={createClient:function(){var n=function(){return new Promise(function(){})};return{auth:{getSession:n,signInWithPassword:n,signUp:n,signOut:n},from:function(){return{select:function(){return{eq:function(){return{maybeSingle:n}}}}}},channel:function(){return{on:function(){return this},subscribe:function(){return this}}},rpc:n}}};')
    await ctx.route(S.ORI+'/social-config.js',cfg); await ctx.route(S.ORI+'/lib/supabase-2.120.0.js',lib)
    pg=await ctx.new_page(); await pg.goto(S.ORI+'/entrar.html',wait_until='load'); await pg.wait_for_timeout(1500)
    for nick in ('Admin','M0derador7','JR0V','Soporte Mitopia','Mitopía'):
        await pg.fill('#form-crear [name=nick]',nick); await pg.fill('#form-crear [name=clave]','clave-larga-1'); await pg.fill('#form-crear [name=clave2]','clave-larga-1')
        await pg.evaluate('document.getElementById("form-crear").requestSubmit()'); await pg.wait_for_timeout(250)
        t=await pg.evaluate('(document.getElementById("msg-crear")||{}).textContent||""'); chk('crear cuenta «%s»: nombre reservado'%nick,'reservad' in t and 'entrar.html' in pg.url,t)
    await pg.evaluate('localStorage.setItem("mitopia_cuentas",JSON.stringify({Lx1:{uid:"Lx1",nick:"Luna",salt:"s",hash:"00",creado:1}}))'); await pg.reload(wait_until='load'); await pg.wait_for_timeout(1200)
    await pg.fill('#form-entrar [name=nick]','Luna'); await pg.fill('#form-entrar [name=clave]','Secreta-123')
    alm=await pg.evaluate('(function(){document.getElementById("form-entrar").requestSubmit();var o={};for(var i=0;i<sessionStorage.length;i++){var k=sessionStorage.key(i);o["s:"+k]=sessionStorage.getItem(k)}for(i=0;i<localStorage.length;i++){k=localStorage.key(i);o["l:"+k]=localStorage.getItem(k)}return o})()')
    pend=json.loads(alm.get('s:mitopia_nube_pend') or '{}'); esp=hashlib.sha256('mitopia-nube|luna|Secreta-123'.encode()).hexdigest()
    chk('al entrar, lo que espera a la nube es la contraseña ya derivada (igual que la de siempre)',pend.get('d')==esp and pend.get('n')=='Luna' and 'c' not in pend,pend)
    chk('la contraseña escrita no queda en ningún almacén del navegador','Secreta-123' not in json.dumps(alm),[k for k,v in alm.items() if 'Secreta-123' in v])
    await pg.fill('#form-entrar [name=nick]','Ñandú Élfico'); await pg.fill('#form-entrar [name=clave]','ñ¿Clave 🎀 larga?')
    await pg.evaluate('localStorage.setItem("mitopia_cuentas",JSON.stringify({Lx2:{uid:"Lx2",nick:"Ñandú Élfico",salt:"s",hash:"00",creado:1}}))')
    p2=json.loads(await pg.evaluate('(function(){document.getElementById("form-entrar").requestSubmit();return sessionStorage.getItem("mitopia_nube_pend")})()') or '{}')
    chk('la derivación coincide también con acentos y emojis',p2.get('d')==hashlib.sha256('mitopia-nube|ñandú élfico|ñ¿Clave 🎀 larga?'.encode()).hexdigest(),p2)
    await ctx.close()

async def incrustado(b):
    print('4) Incrustado en otro sitio')
    ctx=await b.new_context(viewport={'width':1000,'height':800},service_workers='block',storage_state=EST); await ctx.route(S.ORI+'/**',S.serve)
    async def ataca(r): await r.fulfill(status=200,content_type='text/html',body='<!doctype html><title>otro sitio</title><iframe id=f sandbox="allow-scripts allow-same-origin allow-forms" style="width:900px;height:600px"></iframe><script>window.rec=[];addEventListener("message",e=>rec.push(e.data&&e.data.tipo))</script>')
    await ctx.route('http://atacante.test/**',ataca)
    PET={'species':'pelusi','name':'Lu','c1':'#fff','c2':'#eee','c3':'#333','eye':'#333','pattern':'liso','eyes':'redondos','mouth':'sonrisa','persona':'juguetona','acc':{},'needs':{'h':80,'e':80,'f':80,'l':80},'born':0,'size':1,'build':1}
    pg=await ctx.new_page(); await pg.goto('http://atacante.test/x'); await pg.evaluate('u=>{document.getElementById("f").src=u}',S.ORI+'/banco.html'); await pg.wait_for_timeout(3000)
    fr=[f for f in pg.frames if f.url.startswith(S.ORI)]
    vis=await fr[0].evaluate('getComputedStyle(document.documentElement).display') if fr else 'sin marco'
    chk('una página de Mitopía dentro de otro sitio queda oculta (no se le puede dar clic a ciegas)',vis=='none',vis)
    for url,msgs in [('motor/arte.html?modo=arte',[{'tipo':'criatura','id':1,'pet':PET,'o':{}},{'tipo':'objeto','id':2,'t':'com','k':'manzana'}]),('motor/juegos.html?modo=juego&j=trineo',[{'tipo':'jugar','juego':'trineo','pet':PET}]),('motor/motor.html',[{'tipo':'criatura','id':1,'pet':PET}]),('juegos3d/juego.html?j=tablero',[{'tipo':'jugar','juego':'tablero','pet':PET}])]:
        await pg.goto('http://atacante.test/x'); await pg.evaluate('u=>{document.getElementById("f").src=u}',S.ORI+'/'+url); await pg.wait_for_timeout(4500)
        for m in msgs: await pg.evaluate('m=>document.getElementById("f").contentWindow.postMessage(m,"*")',m)
        await pg.wait_for_timeout(3000); rec=await pg.evaluate('rec'); fr=[f.url for f in pg.frames if f!=pg.main_frame]
        if url.startswith('motor/'): chk('%s dentro de otro sitio: no arranca ni responde'%url.split('?')[0],not rec and all(u.startswith('about:blank') for u in fr),(rec,fr))
        else:
            ini=await [f for f in pg.frames if f!=pg.main_frame][0].evaluate('(function(){var c=document.querySelector("#cargando");return [!!c,c?getComputedStyle(c).display:"",document.body.innerText.slice(0,80)]})()')
            chk('%s dentro de otro sitio: no obedece la orden de jugar'%url.split('?')[0],ini[0] and ini[1]!='none' and [x for x in rec if x!='listo']==[],(ini,rec))
    await ctx.close()

async def sigue(b):
    print('5) Lo de siempre sigue funcionando con el blindaje')
    for w in (1280,390):
        ctx=await b.new_context(viewport={'width':w,'height':850},service_workers='block',storage_state=EST); await ctx.route(S.ORI+'/**',S.serve)
        err=[]; csp=[]; pg=await ctx.new_page(); pg.on('pageerror',lambda e:err.append(str(e)[:160])); pg.on('console',lambda m:('Content Security Policy' in m.text or 'Refused to' in m.text) and csp.append(m.text[:200]))
        await pg.goto(S.ORI+'/criatura.html?i=0',wait_until='load'); await pg.wait_for_timeout(5000)
        src=await pg.evaluate('(function(){var i=document.querySelector("#criatura-dyn img[data-criatura], #criatura-dyn img");return i?[i.currentSrc.slice(0,30),i.naturalWidth]:null})()')
        chk('%d: el motor de dibujo pinta a la criatura'%w,bool(src) and src[1]>0,src)
        await pg.goto(S.ORI+'/juego-trineo.html',wait_until='load'); await pg.wait_for_timeout(2500); await pg.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(function(e){e.remove()})'); await pg.click('#jugar',timeout=5000); await pg.wait_for_timeout(9000)
        j=await pg.evaluate('(function(){var f=document.querySelector("iframe");return f?{v:f.style.visibility,c:f.dataset.carga||"",s:(f.getAttribute("src")||"").slice(0,40)}:null})()')
        chk('%d: un juego del motor arranca dentro del portal'%w,bool(j) and j['c']!='',j)
        await pg.goto(S.ORI+'/juego-tablero.html',wait_until='load'); await pg.wait_for_timeout(2500); await pg.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(function(e){e.remove()})'); await pg.click('#jugar',timeout=5000); await pg.wait_for_timeout(9000)
        j=await pg.evaluate('(function(){var f=document.querySelector("iframe");return f?{v:f.style.visibility,c:f.dataset.carga||"",s:(f.getAttribute("src")||"").slice(0,40)}:null})()')
        chk('%d: el Gran Tablero 3D arranca dentro del portal'%w,bool(j) and j['c']!='',j)
        await pg.goto(S.ORI+'/index.html',wait_until='load'); await pg.wait_for_timeout(1500)
        v=await pg.evaluate('document.body.innerText.match(/v2\\d\\.\\d/g)'); chk('%d: el pie dice v25.1 o posterior'%w,bool(v) and any(x>='v25.1' for x in v),v)
        chk('%d: la noticia de seguridad sigue en Noticias (desde v25.4 la portada ya solo guarda las 3 más nuevas)'%w,'id="n25-1"' in (R/'noticias.html').read_text(encoding='utf8'))
        await pg.goto(S.ORI+'/mando.html',wait_until='load'); await pg.wait_for_timeout(1200); chk('%d: el Centro de mando sigue cerrado para quien no es JROV'%w,'mando.html' not in pg.url,pg.url)
        chk('%d: sin errores de JavaScript ni bloqueos de la política de contenido'%w,not err and not csp,(err[:3],csp[:3]))
        await ctx.close()

async def main():
    estatico()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        await puerta(b); await incrustado(b); await sigue(b)
        await b.close()
    print('\n%d bien, %d mal'%(bien,mal)); sys.exit(1 if mal else 0)
asyncio.run(main())
