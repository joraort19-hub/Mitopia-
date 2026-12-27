# Prueba de v25.4 (paquetes 1, 2 y 3 de ilustraciones): lugares «?en=», postal del río, misterio, medallas, atuendos y criaturas pintadas.
# Sigue sirviendo en versiones posteriores: lo que cambia con cada paquete nuevo (cuántos lugares hay, el número de versión)
# se comprueba como «al menos lo de v25.4». Las pruebas de los paquetes siguientes están en herramientas/paquetes/pruebas/.
# Uso: python3 v254_prueba.py     (SITIO=<raíz> para probar otra copia; CHROME=<ejecutable> si Chrome no está en /usr/bin/google-chrome)
import asyncio, hashlib, json, os, re, sys, pathlib, importlib.util
AQ = pathlib.Path(__file__).resolve().parent
sp = importlib.util.spec_from_file_location('sitio', str(AQ.parent / 'site.py')); S = importlib.util.module_from_spec(sp); sp.loader.exec_module(S)
S.ROOT = pathlib.Path(os.environ.get('SITIO') or AQ.parent.parent); R = S.ROOT; O = S.ORI
from playwright.async_api import async_playwright
ok = []; mal = []
def chk(n, c, info=''):
    (ok if c else mal).append(n); print(('OK  ' if c else 'MAL ') + n + (' · ' + str(info)[:400] if info and not c else ''))
dec = json.JSONDecoder()
def tabla(t, marca):
    i = t.index(marca) + len(marca); return dec.raw_decode(t[i:])[0]
TIERRA = {'isla': 'isla.html', 'aurora': 'ciudad-aurora.html', 'caldera': 'ciudad-caldera.html', 'coralina': 'ciudad-coralina.html', 'cempasuchil': 'ciudad-cempasuchil.html', 'draco': 'ciudad-draco.html', 'dulce': 'ciudad-dulce.html'}
COLG = ['o24_amuleto_de_concha', 'o24_amuleto_de_ojo_celestial', 'o24_amuleto_del_corazon_sagrado', 'o24_collar_constelacion_de_la_espe', 'o24_medallon_solar', 'o24_silbato_de_madera', 'o24_talisman_del_sol_y_luna']
BOTAS = ['o24_botas_de_viajero', 'o24_botas_de_charco_saltarin']

def archivos():
    lj = (R / 'lugares.js').read_text(encoding='utf-8'); L = tabla(lj, 'var LUGARES = '); T = tabla(lj, 'var TIERRAS = ')
    chk('archivos: al menos los 57 lugares de v25.4, en sus 7 tierras', len(L) >= 57 and set(TIERRA) <= set(k.split('-')[0] for k in L) == set(T), len(L))
    falt = [k + s for k in L for s in ('-640.avif', '-640.webp', '-1280.avif', '-1280.webp', '-1920.avif', '-1920.webp', '-2688.avif') if not (R / 'img/interiores' / ('int-' + k + s)).is_file()]
    chk('archivos: cada lugar tiene sus 7 tamaños de imagen', not falt, falt[:5])
    chk('archivos: la página de cada lugar existe', all((R / v[0]).is_file() for v in L.values()), [v[0] for v in L.values() if not (R / v[0]).is_file()])
    malos = []; usados = set(); tiendas = re.findall(r'"([a-z]+-[a-z0-9-]+)":\{"nombre"', next(R.glob('datos.*.js')).read_text(encoding='utf-8'))
    for t, pg in ((t, v[1]) for t, v in T.items()):          # todas las tierras con lugares, también las que llegaron después
        h = (R / pg).read_text(encoding='utf-8')
        for m in re.finditer(r'href="([a-z0-9-]+\.html)\?en=([a-z0-9-]+)"', h):
            if m.group(1) == 'rueda.html' or m.group(2).startswith('puesto-'): continue          # la rueda y los puestos no son lugares
            if m.group(2) in tiendas and m.group(2) not in L and m.group(1) == 'puesto.html': continue          # una tienda que aún no tiene interior dibujado
            usados.add(m.group(2))
            if m.group(2) not in L or L[m.group(2)][0] != m.group(1) or not m.group(2).startswith(t + '-'): malos.append((pg, m.group(0)))
    chk('archivos: los letreros de los mapas llevan a lugares que existen, en su página y en su tierra', not malos, malos[:4])
    sin = sorted(set(L) - usados - {'isla-rio', 'isla-orilla-del-rio', 'aurora-carrito-de-la-suerte', 'dulce-torre-dona'})
    chk('archivos: ningún lugar se queda sin letrero', not sin, sin)
    pref = (R / 'pref.js').read_text(encoding='utf-8')
    chk('archivos: pref.js pide lugares.js una sola vez y nunca en el buscador', pref.count('<script src="lugares.js">') == 1 and 'PAGINAS_SIN_LUGARES = ["buscar.html"]' in pref)
    sw = (R / 'sw.js').read_text(encoding='utf-8'); MAN = tabla(sw, 'const MAN='); ver = json.loads((R / 'version.json').read_text())
    viejos = [k for k in MAN if hashlib.sha256((R / k).read_bytes()).hexdigest()[:8] != MAN[k]]
    chk('cierre: el manifiesto sin conexión está al día', not viejos, viejos[:6])
    chk('cierre: lugares.js va en el manifiesto y los interiores nuevos no', 'lugares.js' in MAN and not any(k.startswith('img/interiores/int-') and k[15:].rsplit('-', 1)[0] in L for k in MAN))
    hu = hashlib.sha256(json.dumps(MAN, separators=(',', ':'), ensure_ascii=False).encode()).hexdigest()[:10]
    chk('cierre: versión 25.4 o posterior y huella iguales en sw.js y version.json', float(ver['version']) >= 25.4 and ver['huella'] == hu and "CACHE='mitopia-clasica-%s'" % hu in sw, ver)
    chk('cierre: la noticia n25-4 sigue en su mes y la portada conserva las 3 más nuevas', 'id="n25-4"' in (R / 'heraldo-2026-12.html').read_text(encoding='utf-8') and len(re.findall(r'<article class="noticia[^"]*" id="n\d+-', (R / 'index.html').read_text(encoding='utf-8'))) == 3)
    f2 = [f for f in ['img/ui/pas-%s%s.webp' % (k, g) for k in ('comerciante', 'ahorro', 'constancia', 'nivel-10') for g in ('', '-gris')] + ['img/misterio/mis-%s.webp' % k for k in ('cap-1', 'cap-2', 'cap-3', 'cap-4', 'final', 'flores')]
          + ['img/especies/pintados/aeris-navideno.webp', 'img/especies/pintados/burbu-abuelito.webp'] + ['img/objetos/arte/%s-1.webp' % k for k in COLG + BOTAS] if not (R / f).is_file()]
    chk('archivos: medallas, viñetas, pintadas y piezas para vestir', not f2, f2)
    for m in ('motor/arte-w.js', 'motor/arte.html', 'motor/juegos.html', 'motor/motor.html'):
        t = (R / m).read_text(encoding='utf-8'); P = tabla(t, 'N24P='); C = tabla(t, '/*v254c*/var N25C=')
        chk('motor %s: tabla de dijes, arreglo del cuello y 2 pintadas nuevas' % m.split('/')[1], t.count('/*v254c*/') == 1 and t.count('/*v254*/') == 1 and set(C) == set(COLG) and 'aeris|navideno' in P and 'burbu|abuelito' in P)
    return L

def pet(sp, acc, paint=None):
    return {"name": sp, "species": sp, "c1": "#f4a261", "c2": "#fff", "c3": "#333", "eye": "#333", "pattern": "liso", "eyes": "brillantes", "mouth": "sonrisa", "cheeks": True, "size": 1, "build": 1, "persona": "juguetona", "acc": acc, "needs": {"h": 85, "e": 85, "f": 85, "l": 85}, "growth": 999, "paint": paint}
MOTOR = '''async (jobs)=>{const f=document.createElement('iframe');f.src='motor/arte.html?modo=arte';document.body.appendChild(f);
 await new Promise(r=>{addEventListener('message',function h(e){if(e.data&&e.data.tipo==='listo'){removeEventListener('message',h);r()}})});const out={};
 for(let k=0;k<3;k++)for(const [id,p] of jobs)out[id]=await new Promise(r=>{const h=e=>{if(e.data&&e.data.tipo==='criatura'&&e.data.id===id){removeEventListener('message',h);r(e.data.svg||'')}};addEventListener('message',h);f.contentWindow.postMessage({tipo:'criatura',id,pet:p,o:{expr:'happy',pose:'stand'}},'*');setTimeout(()=>r('TIMEOUT'),15000)});
 return out}'''
# «volver» = data-padre de la flecha (a dónde regresa el lugar); si llegaste desde otra página, el portal apunta la flecha a esa página (ruta v22.9)
EST = '''(()=>{const H=document.documentElement,q=s=>document.querySelector(s),e=q('.escena22.lug254 img');return{u:location.pathname.split('/').pop()+location.search,lugar:H.dataset.lugar||'',pil:(q('.lugar254')||{}).innerText||'',
 esc:!!e&&e.naturalWidth>0,vieja:[...document.querySelectorAll('main .escena22:not(.lug254)')].filter(x=>x.offsetParent).length,volver:(q('a.volver')||{dataset:{}}).dataset.padre||'',
 migas:[...document.querySelectorAll('nav.migas a,nav.migas span')].map(x=>x.textContent).join(' > '),anf:(q('.anf254')||{}).innerText||'',tierra:document.body.dataset.tierra||'',ancho:H.scrollWidth-H.clientWidth,
 aviso:((q('#aviso:not([hidden])')||{}).innerText||'')}})()'''

async def main():
    L = archivos()
    est = json.load(open(AQ.parent / 'mejoras' / 'v249_estado.json'))
    def con(f):
        d = json.loads(json.dumps(est))
        for it in d['origins'][0]['localStorage']:
            if re.fullmatch(r'mitopia_v1:[^:]+', it['name']): v = json.loads(it['value']); f(v); it['value'] = json.dumps(v)
        return d
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome')); err = []; ped = []
        async def nueva(estado, w=1280, h=850):
            c = await b.new_context(viewport={'width': w, 'height': h}, service_workers='block', storage_state=estado); await c.route(O + '/**', S.serve)
            await c.route(lambda u: not u.startswith(O) and not re.match(r'(data|blob|about):', u), lambda r: r.abort())
            pg = await c.new_page(); pg.on('pageerror', lambda e: err.append(str(e)[:200])); pg.on('request', lambda r: r.url.startswith(O + '/') and ped.append(r.url[len(O) + 1:].split('?')[0].split('#')[0])); return c, pg
        c, pg = await nueva(est)
        async def ir(u, t=800): await pg.goto(O + '/' + u); await pg.wait_for_timeout(t); return await pg.evaluate(EST)
        # --- lugares
        e = await ir('cocina.html')
        chk('sin «?en=» la Cocina queda como antes', not e['lugar'] and not e['esc'] and not e['pil'] and 'lugares.js' not in ped, e)
        e = await ir('cocina.html?en=aurora-chocolateria-alpina')
        chk('Chocolatería alpina: escena, pastilla, migas, tierra y flecha de volver', e['lugar'] == 'aurora-chocolateria-alpina' and e['esc'] and 'Aldea Aurora' in e['pil'] and 'Aldea Aurora > Chocolatería alpina' in e['migas'] and e['tierra'] == 'aurora' and e['volver'] == 'ciudad-aurora.html' and e['vieja'] == 0, e)
        chk('Chocolatería alpina: te recibe su anfitrión', 'te recibe' in e['anf'], e)
        cls = await pg.evaluate('new Promise(r=>{let s=0;new PerformanceObserver(l=>{for(const x of l.getEntries())if(!x.hadRecentInput)s+=x.value}).observe({type:"layout-shift",buffered:true});setTimeout(()=>r(s),700)})')
        chk('Chocolatería alpina: sin saltos al cargar', cls < 0.02, cls)
        for k in ('isla-museo', 'caldera-estacion-de-vapor', 'cempasuchil-mariachi-del-mas-alla', 'coralina-' + [x for x in L if x.startswith('coralina-')][0][9:], 'draco-' + [x for x in L if x.startswith('draco-')][0][6:], 'dulce-museo-de-gelatina'):
            e = await ir(L[k][0] + '?en=' + k); chk('lugar %s: escena y regreso a su tierra' % k, e['lugar'] == k and e['esc'] and e['volver'] == TIERRA[k.split('-')[0]] and e['ancho'] <= 1, e)
        e = await ir('cocina.html?en=dulce-museo-de-gelatina'); chk('con la clave de otra página, llega a la suya', e['u'] == L['dulce-museo-de-gelatina'][0] + '?en=dulce-museo-de-gelatina' and e['esc'], e)
        e = await ir('cocina.html?en=%3Cimg%20src=x%20onerror=alert(1)%3E'); chk('clave inventada: no hace nada', not e['lugar'] and not e['esc'], e)
        del ped[:]; await pg.goto(O + '/buscar.html?q=corona&en=acc'); await pg.wait_for_timeout(1500)
        chk('el buscador sigue usando «en» como filtro y no pide lugares', 'lugares.js' not in ped and await pg.evaluate('document.querySelectorAll("#buscar-dyn .tabla tr").length') > 0)
        e = await ir('rueda.html?en=aurora'); chk('Carrito de la suerte: sigue girando en Aurora y trae su escena', e['lugar'] == 'aurora-carrito-de-la-suerte' and e['esc'] and await pg.evaluate('!!document.querySelector("#rueda")'), e)
        e = await ir('regalo.html?en=isla-fuente-de-los-deseos'); chk('Fuente de los deseos: lugar puesto', e['lugar'] == 'isla-fuente-de-los-deseos' and e['esc'], e)
        async with pg.expect_navigation(): await pg.click('main a[href*="accion="]')
        await pg.wait_for_timeout(1200); e = await pg.evaluate(EST)
        chk('una acción dentro del lugar no te saca de él', e['lugar'] == 'isla-fuente-de-los-deseos' and e['esc'] and 'en=isla-fuente-de-los-deseos' in e['u'], e)
        await ir('index.html', 300); e = await ir('regalo.html'); chk('por el menú la página llega sin lugar', not e['lugar'] and not e['esc'] and 'en=' not in e['u'], e)
        await ir('ciudad-dulce.html'); h = await pg.evaluate('(()=>{var a=[...document.querySelectorAll("map area[href]")].find(x=>/\\?en=dulce-/.test(x.getAttribute("href")));return a?a.getAttribute("href"):""})()')
        async with pg.expect_navigation(): await pg.evaluate('h=>document.querySelector(`map area[href="${h}"]`).click()', h)
        await pg.wait_for_timeout(800); e = await pg.evaluate(EST); chk('Villa Dulce: el enlace del mapa entra al lugar', e['lugar'].startswith('dulce-') and e['esc'], e)
        async with pg.expect_navigation(): await pg.click('a.volver')
        chk('la flecha regresa a Villa Dulce', pg.url.split('/')[-1].startswith('ciudad-dulce.html'), pg.url)
        # --- postal del río y de la orilla
        for a, k in (('manantial', 'isla-rio'), ('playa', 'isla-orilla-del-rio'), ('manantial', 'isla-rio')):
            await pg.goto(O + '/isla.html?accion=' + a); await pg.wait_for_timeout(1300)
            d = await pg.evaluate('(()=>{var g=document.querySelector("dialog.postal254"),i=g&&g.querySelector("img"),av=document.getElementById("aviso");return{ab:!!g&&g.open,t:g?g.innerText:"",img:!!i&&i.naturalWidth>0,av:av?av.innerText:"",vis:av?getComputedStyle(av).display:""}})()')
            chk('postal de «%s»: abre con su ilustración y el mismo mensaje del aviso' % a, d['ab'] and d['img'] and len(d['av']) > 10 and d['av'].strip() in d['t'] and d['vis'] == 'none', d)
            await pg.locator('dialog.postal254 button').last.click(); await pg.wait_for_timeout(300); chk('postal de «%s»: se cierra' % a, not await pg.evaluate('!!document.querySelector("dialog.postal254[open]")'))
        # --- motor: atuendos y pintadas
        await pg.goto(O + '/404.html')
        J = [('col-' + s + '-' + i, pet(s, {"cuello": i})) for s in ('pelusi', 'aeris', 'mono', 'burbu') for i in COLG] + [('bot-' + i, pet('pelusi', {"pies": i})) for i in BOTAS]
        J += [('buf', pet('pelusi', {"cuello": "o24_bufanda_de_nube_con_arcoiris"})), ('mago', pet('pompon', {"cabeza": "mago"})), ('nav', pet('aeris', {}, 'navideno')), ('abu', pet('burbu', {}, 'abuelito')), ('nav-mago', pet('aeris', {"cabeza": "mago"}, 'navideno'))]
        G = await pg.evaluate(MOTOR, J); Lm = {k: re.sub(r'href="data:[^"]*"', 'href=""', v) for k, v in G.items()}
        chk('motor: las %d criaturas de prueba se dibujan, sin números rotos' % len(J), all(v.startswith('<svg') and 'NaN' not in v and 'undefined' not in v for v in Lm.values()), [k for k, v in Lm.items() if not v.startswith('<svg') or 'NaN' in v or 'undefined' in v][:5])
        t = (R / 'motor/arte.html').read_text(encoding='utf-8'); C = tabla(t, '/*v254c*/var N25C='); P = tabla(t, 'N24P='); fallan = []
        for k, v in Lm.items():
            if not k.startswith('col-'): continue
            i = k.split('-', 2)[2]; g = v[v.index('class="acc-cuello"'):] if 'class="acc-cuello"' in v else ''; m = re.search(r'<image href="" x="[-\d.]+" y="[-\d.]+" width="([\d.]+)" height="([\d.]+)"', g)
            if not m or g.count('<path') < 2 or abs(float(m.group(2)) / float(m.group(1)) - C[i]) > .02: fallan.append(k)
        chk('motor: los 7 colgantes cuelgan de su cordón y usan el dije sin cordón (4 especies)', not fallan, fallan[:5])
        chk('motor: la bufanda va entera, sin cordón', 'class="acc-cuello"' in Lm['buf'] and '<path' not in Lm['buf'][Lm['buf'].index('class="acc-cuello"'):])
        chk('motor: una bota por pata con las botas nuevas', all(Lm['bot-' + i].count('class="acc-pies"') >= 1 and Lm['bot-' + i].count('<image') >= 4 for i in BOTAS), [Lm['bot-' + i].count('<image') for i in BOTAS])
        chk('motor: sombrero de mago puesto', 'class="acc-cabeza"' in Lm['mago'])
        def caja(v): m = re.search(r'<image id="n\d+i" href="" x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"', v); return [float(x) for x in m.groups()] if m else None
        chk('motor: Aeris navideño y Burbu abuelito usan su dibujo pintado', caja(Lm['nav']) == P['aeris|navideno'][:4] and caja(Lm['abu']) == P['burbu|abuelito'][:4], (caja(Lm['nav']), caja(Lm['abu'])))
        chk('motor: con el disfraz navideño no se encima el sombrero', 'class="acc-cabeza"' not in Lm['nav-mago'])
        await c.close()
        # --- misterio, isla que florece y pasaporte
        def medio(v): v.setdefault('clasico', {}); v['clasico']['m237'] = {'hz': {"central-2": 1, "draco-2": 1, "heroes-1": 1, "aurora-1": 1, "oasis-2": 1}}; v['clasico']['m240'] = {'mis': {'0': '2026-12-20', '1': '2026-12-21'}}
        c, pg = await nueva(con(medio)); await pg.goto(O + '/misterio.html'); await pg.wait_for_timeout(900)
        d = await pg.evaluate('Promise.all([...document.querySelectorAll(".cap240")].map(async e=>{var i=e.querySelector(".vin254");if(i)try{await i.decode()}catch(x){};return[e.className.replace("caja cap240 ",""),i?i.className:"",i?i.naturalWidth:0,i?i.getAttribute("src"):""]}))')
        chk('misterio a medias: 2 resueltos y el abierto con su viñeta, cerrados con la viñeta velada', [x[:2] for x in d] == [['hecho', 'vin254'], ['hecho', 'vin254'], ['abierto', 'vin254'], ['cerrado', 'vin254 velo'], ['cerrado', 'vin254 velo']] and all(x[2] > 0 for x in d) and [x[3] for x in d] == ['img/misterio/mis-%s.webp' % k for k in ('cap-1', 'cap-2', 'cap-3', 'cap-4', 'final')], d)
        await c.close()
        def fin(v): medio(v); v['clasico']['m240']['mis'] = {'0': '2026-12-20', '1': '2026-12-21', '2': '2026-12-22', '3': '2026-12-23', 'fin': '2026-12-24'}; v['level'] = 10; v['clasico']['visitas'] = 120
        for w in (1280, 390):
            c, pg = await nueva(con(fin), w); await pg.goto(O + '/misterio.html'); await pg.wait_for_timeout(900)
            d = await pg.evaluate('(()=>{var H=document.documentElement,f=document.querySelector(".cap240.final .vin254");return{n:document.querySelectorAll(".cap240 .vin254:not(.velo)").length,fin:f?f.getAttribute("src"):"",ancho:H.scrollWidth-H.clientWidth}})()')
            chk('misterio completo a %d px: 5 viñetas a color y sin desbordar' % w, d == {'n': 5, 'fin': 'img/misterio/mis-final.webp', 'ancho': 0}, d)
            await pg.goto(O + '/isla.html'); await pg.wait_for_timeout(900)
            chk('la Isla florece a %d px: el aviso lleva las flores doradas' % w, await pg.evaluate('(()=>{var i=document.querySelector(".florece240-txt img.vin254.flor");return !!i&&/mis-flores\\.webp$/.test(i.getAttribute("src"))})()'))
            await pg.goto(O + '/pasaporte.html'); await pg.wait_for_timeout(900)
            m = await pg.evaluate('Promise.all([...document.querySelectorAll(".medallas .medalla")].map(async e=>{var i=e.querySelector("img.pas247");if(i)try{await i.decode()}catch(x){};return[e.classList.contains("ganada"),i?i.getAttribute("src"):"",i?i.naturalWidth:0]}))')
            chk('pasaporte a %d px: las 12 medallas tienen dibujo (color si se ganó, gris si no)' % w, len(m) == 12 and all(x[2] > 0 and x[1].endswith('-gris.webp') != x[0] for x in m) and [x[1] for x in m[8:]] == ['img/ui/pas-comerciante-gris.webp', 'img/ui/pas-ahorro-gris.webp', 'img/ui/pas-constancia.webp', 'img/ui/pas-nivel-10.webp'], m[8:])
            await c.close()
        f404 = sorted(set(x for x in ped if x and not (R / x).is_file() and not x.endswith('/')))
        chk('ningún archivo pedido falta en el sitio', not f404, f404[:8])
        chk('sin errores de JavaScript', not err, err[:5])
        await b.close()
    print('\n%d bien, %d mal' % (len(ok), len(mal)))
    for n in mal: print('MAL:', n)
asyncio.run(main())
