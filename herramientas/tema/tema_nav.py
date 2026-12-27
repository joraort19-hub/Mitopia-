"""Prueba v23.1 en navegador: JROV pone el tema para todos desde el Centro de mando (Supabase falso con Postgres real)
y el portal de cada jugador lo respeta (forzar / omisión / quitar / vencido)."""
import asyncio, sys, json, hashlib, os, pathlib
sys.argv = [sys.argv[0]]
exec(open('/root/w/prueba-nube/escenario.py').read().split('async def main')[0])
OUT = pathlib.Path('/tmp/tema'); OUT.mkdir(exist_ok=True)
def sql(q, a=()):
    c = F.db.cursor(); c.execute(q, a); r = c.fetchall() if c.description else []; F.db.commit(); return r
ok = mal = 0
def check(n, c, x=''):
    global ok, mal
    if c: ok += 1; print('  ✓', n)
    else: mal += 1; print('  ✗', n, x)
sha = lambda s: hashlib.sha256(s.encode()).hexdigest()
CLAVE = os.environ.get('MITOPIA_CLAVE_JROV', 'clave-de-prueba-jrov')
JMAIL = 'j' + sha('mitopia-correo|jrov')[:30] + '@jugadores.mitopia.app'
JUID = '00000000-0000-4000-8000-0000000000a1'
F.users[JMAIL] = {'id': JUID, 'pw': 'Mn1-' + sha('mitopia-nube|jrov|' + CLAVE), 'nick': 'JROV'}
sql('insert into auth.users values (%s) on conflict do nothing', (JUID,))
sql('insert into admins(id) values (%s) on conflict do nothing', (JUID,))
sql('truncate tema_global')
LLAMADAS = []
def anon(nombre):
    async def r(route):
        if route.request.method == 'OPTIONS':
            return await route.fulfill(status=204, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': 'apikey, content-type', 'access-control-allow-methods': 'POST'})
        LLAMADAS.append(nombre); x = F.rpc({'name': nombre, 'args': {}, 'uid': None})
        await route.fulfill(status=200, body=json.dumps(x['data']), headers={'content-type': 'application/json', 'access-control-allow-origin': '*'})
    return r
async def ctx2(b, w=1280, h=850):
    c = await contexto(b, w, h)
    await c.route('https://prueba.supabase.co/rest/v1/rpc/aviso_vigente', anon('aviso_vigente'))
    await c.route('https://prueba.supabase.co/rest/v1/rpc/tema_vigente', anon('tema_vigente'))
    return c
async def piel(pg): return await pg.evaluate("document.documentElement.getAttribute('data-piel')")
async def caduca(pg): await pg.evaluate("(()=>{const o=JSON.parse(localStorage.getItem('mitopia_tema_global')||'null');if(o){o.t=0;localStorage.setItem('mitopia_tema_global',JSON.stringify(o))}})()")
async def vuelve(pg, url='/index.html', espera=2500):
    await caduca(pg); await pg.goto(S.ORI + url); await pg.wait_for_timeout(espera)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        A = await ctx2(b); a = await pagina(A, 'Luna'); await cuenta(a, 'Luna', 'pelusi', 'Mishi')
        V = await ctx2(b, 390, 844); v = await pagina(V, 'Visita'); await v.goto(S.ORI + '/index.html'); await v.wait_for_timeout(2000)
        await a.goto(S.ORI + '/index.html'); await a.wait_for_timeout(2000)
        await a.evaluate("localStorage.setItem('mitopia_pref',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('mitopia_pref')||'{}'),{piel:'real'})))")
        await vuelve(a)
        print('0) Sin tema para todos')
        check('Luna ve el suyo (Real)', await piel(a) == 'real', await piel(a))
        check('la visita ve el principal, Bosque dorado', await piel(v) == 'bosque', await piel(v))
        check('el portal preguntó a la nube', 'tema_vigente' in LLAMADAS, LLAMADAS)

        print('1) JROV entra y pone Nochebuena para todos, 1 día')
        J = await ctx2(b); j = await pagina(J, 'JROV')
        await j.goto(S.ORI + '/entrar.html'); await j.wait_for_timeout(1500)
        await j.fill('#form-entrar [name=nick]', 'JROV'); await j.fill('#form-entrar [name=clave]', CLAVE); await j.click('#form-entrar button'); await j.wait_for_timeout(3500)
        for i in range(5): await j.click('#reloj'); await j.wait_for_timeout(120)
        await j.wait_for_timeout(4500)
        check('Centro de mando abierto', 'mando.html' in j.url, j.url)
        for i in range(20):
            if 'verificada' in await txt(j, '.mn-estado-t'): break
            await j.wait_for_timeout(500)
        await j.click('#pt-avisos'); await j.wait_for_timeout(1500)
        print(ERR[-5:], await txt(j, '.mn-estado-t'), (await j.evaluate("document.querySelector('#pm-avisos')?.outerHTML.slice(0,300)")))
        check('caja de tema para todos', 'Tema del portal para todos' in await txt(j, '#pm-avisos h2'))
        check('8 opciones con vistas', await j.evaluate("document.querySelectorAll('.mn-temas button').length") == 8)
        check('dice que ahora no hay tema', 'no hay tema' in await txt(j, '.mn-tema-caja .mn-tema-actual'), await txt(j, '.mn-tema-caja .mn-tema-actual'))
        await j.click('.mn-tema-caja .btn.verde-b'); await j.wait_for_timeout(600)
        check('sin elegir no manda nada', sql('select count(*) from tema_global')[0][0] == 0)
        await j.click('.mn-temas button[data-tema=nochebuena]'); await j.select_option('.mn-tema-caja select', '24'); await j.wait_for_timeout(200)
        await j.screenshot(path=str(OUT / 'mando-tema.png'), full_page=True)
        await j.click('.mn-tema-caja .btn.verde-b'); await j.wait_for_timeout(2500)
        r = sql("select piel, modo, round(extract(epoch from hasta-desde)/3600) from tema_global where hasta > now()")
        check('guardado en la nube: nochebuena, forzar, 24 h', r == [('nochebuena', 'forzar', 24)], r)
        check('el estado lo muestra', 'Nochebuena' in await txt(j, '.mn-tema-caja .mn-tema-actual'), await txt(j, '.mn-tema-caja .mn-tema-actual'))
        check('historial', 'Nochebuena' in await txt(j, '.mn-tema-caja .mn-mini'), await txt(j, '.mn-tema-caja .mn-mini'))
        check('el propio portal de JROV cambia', await piel(j) == 'nochebuena', await piel(j))
        await j.click('#pt-resumen'); await j.wait_for_timeout(300)
        await vuelve(j, '/mando.html', 6000)
        check('Resumen muestra el tema', 'Nochebuena' in await txt(j, '#pm-resumen .mn-tema-actual'), await txt(j, '#pm-resumen .mn-tema-actual'))
        await j.screenshot(path=str(OUT / 'mando-resumen.png'), full_page=False)

        print('2) Los jugadores lo ven')
        await vuelve(a); await vuelve(v)
        check('Luna (que eligió Real) ve Nochebuena', await piel(a) == 'nochebuena', await piel(a))
        check('la visita ve Nochebuena', await piel(v) == 'nochebuena', await piel(v))
        check('pref.js lo aplica antes de pintar (otra página sin esperar)', await (lambda: a.goto(S.ORI + '/mapa.html'))() is not None and await a.evaluate("document.documentElement.getAttribute('data-piel')") == 'nochebuena')
        check('Luna conserva su elección guardada', await a.evaluate("JSON.parse(localStorage.getItem('mitopia_pref')).piel") == 'real')
        await a.wait_for_timeout(1500)
        await a.click('#lateral .elige-piel'); await a.wait_for_timeout(500)
        t = await txt(a, '.piel-modal .piel-evento'); check('el selector avisa del evento', 'JROV puso el tema' in t and 'Nochebuena' in t, t)
        check('botón lateral dice «evento»', 'evento' in await txt(a, '#lateral .elige-piel'), await txt(a, '#lateral .elige-piel'))
        await a.screenshot(path=str(OUT / 'selector-evento.png'), full_page=False)
        await a.click('.piel-modal [data-p=bosque]'); await a.wait_for_timeout(300)
        check('elegir otro durante el evento lo guarda pero sigue Nochebuena', await piel(a) == 'nochebuena' and await a.evaluate("JSON.parse(localStorage.getItem('mitopia_pref')).piel") == 'bosque')
        await a.click('.piel-modal .cerrar')
        await a.goto(S.ORI + '/ajustes.html'); await a.wait_for_timeout(1500)
        check('Ajustes avisa del evento', 'JROV puso el tema' in await txt(a, '#pieles-dyn'), await txt(a, '#pieles-dyn'))

        print('3) Cambio a «solo quien no ha elegido» (Aurora)')
        await j.click('#pt-avisos'); await j.wait_for_timeout(1500)
        await j.click('.mn-temas button[data-tema=aurora]'); await j.check('.mn-tema-caja input[value=omision]'); await j.select_option('.mn-tema-caja select', '0')
        await j.click('.mn-tema-caja .btn.verde-b'); await j.wait_for_timeout(2000)
        check('nube: aurora, omision, sin fin; solo uno vigente', sql("select piel, modo, hasta from tema_global where hasta is null or hasta > now()") == [('aurora', 'omision', None)])
        await vuelve(a); await vuelve(v)
        check('Luna ve el suyo (Bosque)', await piel(a) == 'bosque', await piel(a))
        check('la visita ve Aurora', await piel(v) == 'aurora', await piel(v))
        await v.set_viewport_size({'width': 1280, 'height': 850}); await v.wait_for_timeout(300); await v.click('#lateral .elige-piel'); await v.wait_for_timeout(500)
        check('la visita ve la nota «tema que JROV eligió»', 'JROV eligió' in await txt(v, '.piel-modal .piel-evento'), await txt(v, '.piel-modal'))
        await v.screenshot(path=str(OUT / 'visita-omision.png')); await v.click('.piel-modal .cerrar'); await v.set_viewport_size({'width': 390, 'height': 844})
        print('4) JROV lo quita')
        await j.click('.mn-tema-caja .btn.gris'); await j.wait_for_timeout(2000)
        check('nube sin tema vigente', sql("select count(*) from tema_global where hasta is null or hasta > now()")[0][0] == 0)
        await vuelve(a); await vuelve(v)
        check('Luna: Bosque', await piel(a) == 'bosque', await piel(a)); check('visita: el principal', await piel(v) == 'bosque', await piel(v))

        print('5) Un evento que vence solo y caché de 3 min')
        await v.evaluate("localStorage.setItem('mitopia_tema_global',JSON.stringify({t:Date.now(),g:{piel:'jengibre',modo:'forzar',hasta:new Date(Date.now()-1000).toISOString()}}))")
        await v.goto(S.ORI + '/index.html'); await v.wait_for_timeout(800)
        check('tema vencido ya no se aplica aunque siga guardado', await piel(v) == 'bosque', await piel(v))
        n = len(LLAMADAS); await v.evaluate("localStorage.setItem('mitopia_tema_global',JSON.stringify({t:Date.now(),g:null}))")
        await v.goto(S.ORI + '/mapa.html'); await v.wait_for_timeout(1500)
        check('dentro de 3 min no vuelve a preguntar', LLAMADAS[n:].count('tema_vigente') == 0, LLAMADAS[n:])
        await v.screenshot(path=str(OUT / 'visita-390.png'))
        r = F.rpc({'name': 'adm_tema', 'args': {'p_piel': 'real', 'p_modo': 'forzar', 'p_horas': 0}, 'uid': sql("select id from perfiles where nick='Luna'")[0][0]})
        check('Luna no puede poner tema (servidor)', r['error'] is not None, r)
        e = [x for x in ERR if 'favicon' not in x]
        check('sin errores de JS ni recursos', not e, e[:6])
        await b.close()
    print(f'{ok} bien, {mal} mal')
asyncio.run(main())
