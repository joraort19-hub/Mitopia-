"""Prueba en navegador de v23.9 con dos jugadores y el Supabase falso (Postgres real con las mismas reglas):
ruedas sorteadas en el servidor, torneo de la semana, meta de la comunidad, trueques, retos y cuenta familiar.
Uso: bash db.sh && python3 v239_nav.py"""
import asyncio, sys, json, pathlib
sys.argv = [sys.argv[0]]
exec(open('/root/w/prueba-nube/escenario.py').read().split('async def main')[0])
OUT = pathlib.Path('/tmp/v239'); OUT.mkdir(exist_ok=True)
def sql(q, a=()):
    c = F.db.cursor(); c.execute(q, a); r = c.fetchall() if c.description else []; F.db.commit(); return r
ok = mal = 0
def check(n, c, x=''):
    global ok, mal
    if c: ok += 1; print('  ✓', n)
    else: mal += 1; print('  ✗', n, x)
LEE = "(()=>{const u=localStorage.getItem('mitopia_sesion')||sessionStorage.getItem('mitopia_sesion_tmp');return MITOPIA_CLASICA.lee(u)})()"
async def ponLocal(pg, js):
    await pg.evaluate("(()=>{const u=localStorage.getItem('mitopia_sesion')||sessionStorage.getItem('mitopia_sesion_tmp');const d=MITOPIA_CLASICA.lee(u);(" + js + ")(d);d.last=Date.now();MITOPIA_CLASICA.escribe(u,d)})()")
def nube(uid): return sql("select datos from partidas where id=%s", (uid,))[0][0]
async def limpia(pg): await pg.evaluate("document.querySelectorAll('.avisos236,.dlg,.carta237').forEach(e=>e.remove())")
async def avisos(pg): return await pg.evaluate("[...document.querySelectorAll('.avisos236 *')].map(e=>e.textContent).join(' ')")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        A = await contexto(b); a = await pagina(A, 'Luna'); B = await contexto(b, 390, 844); bb = await pagina(B, 'Sol')
        await cuenta(a, 'Luna', 'pelusi', 'Mishi'); await cuenta(bb, 'Sol', 'draco', 'Chispa')
        LU = [u['id'] for u in F.users.values() if u['nick'] == 'Luna'][0]; SO = [u['id'] for u in F.users.values() if u['nick'] == 'Sol'][0]
        await ponLocal(a, "d=>{d.inv=Object.assign(d.inv||{},{manzana:5,taco:2});d.clasico.m236=Object.assign(d.clasico.m236||{},{guia:{fin:1}})}")
        await ponLocal(bb, "d=>{d.inv=Object.assign(d.inv||{},{taco:3,pastel:1});d.clasico.m236=Object.assign(d.clasico.m236||{},{guia:{fin:1}})}")
        await a.goto(S.ORI + '/index.html'); await bb.goto(S.ORI + '/index.html'); await a.wait_for_timeout(3500)
        check('las dos partidas están en la nube', len(sql("select id from partidas")) == 2)

        print('1) Ruedas: el premio lo sortea el servidor')
        await a.goto(S.ORI + '/rueda.html'); await a.wait_for_timeout(1500)
        c0 = (await a.evaluate(LEE))['coins']
        await a.evaluate("window.__sin_recarga=1"); await a.evaluate("window.scrollTo(0,300)"); y0 = await a.evaluate("scrollY")
        await a.click('#rueda-dyn a[href*="accion=rueda"]'); await a.wait_for_timeout(7000)
        url = a.url; d = await a.evaluate(LEE); srv = nube(LU)
        check('la vuelta pasa por el servidor', sql("select n from ruedas_giros where jugador=%s", (LU,)) == [(1,)], sql("select * from ruedas_giros"))
        check('v24.5: gira en su sitio, sin recargar la página', await a.evaluate("window.__sin_recarga===1") and 'accion=' not in url, url)
        check('v24.5: el premio sale en la ventana centrada y dice cuántas vueltas quedan', 'Te quedan 2 de 3' in await txt(a, '.dlg'), await txt(a, '.dlg'))
        await a.evaluate("document.querySelectorAll('.dlg').forEach(e=>e.remove())")
        check('el dispositivo queda igual que el servidor (MP)', d['coins'] == srv['coins'], (d['coins'], srv['coins'], c0))
        check('el contador local se alinea', d['clasico']['ruedas']['n'].get('arbol') == 1, d['clasico'].get('ruedas'))
        await a.screenshot(path=str(OUT / 'rueda.png'))
        for i in range(2):
            await a.goto(S.ORI + '/rueda.html?accion=rueda'); await a.wait_for_timeout(4500)
        check('3 vueltas', sql("select n from ruedas_giros where jugador=%s", (LU,)) == [(3,)])
        check('ya no ofrece girar', await a.evaluate("!document.querySelector('#rueda-dyn a[href*=\"accion=rueda\"]')"))
        # el dispositivo cree que no ha girado, pero el servidor sabe que sí
        await ponLocal(a, "d=>{d.clasico.ruedas={d:'x',n:{}};delete d.clasico.rueda}")
        await a.goto(S.ORI + '/rueda.html?accion=rueda'); await a.wait_for_timeout(4500)
        check('el servidor no deja una cuarta vuelta', 'mal=1' in a.url and '3 vueltas' in await txt(a, '#aviso'), (a.url, await txt(a, '#aviso')))
        check('…y el dispositivo se corrige', (await a.evaluate(LEE))['clasico']['ruedas']['n'].get('arbol') == 3)
        await a.goto(S.ORI + '/rueda.html?en=dulce&accion=rueda'); await a.wait_for_timeout(4500)
        check('la rueda de la Torre Dona tiene sus propias vueltas', sql("select n from ruedas_giros where jugador=%s and rueda='dulce'", (LU,)) == [(1,)] and 'en=dulce' in a.url, a.url)

        print('2) Torneo de la semana y meta de la comunidad')
        T = sql("select torneo_tierra(mitopia_semana())")[0][0]; P = sql("select torneo_tierra(mitopia_semana()-7)")[0][0]
        sql("insert into records_semana(jugador,juego,semana,puntos) values (%s,%s,mitopia_semana(),800),(%s,%s,mitopia_semana(),400),(%s,%s,mitopia_semana(),300)", (LU, T['juegos'][0], SO, T['juegos'][0], SO, T['juegos'][1]))
        sql("insert into records_semana(jugador,juego,semana,puntos) values (%s,%s,mitopia_semana()-7,900)", (LU, P['juegos'][0]))
        await a.goto(S.ORI + '/torneo.html'); await a.wait_for_timeout(4500)
        check('nombra la tierra de la semana', T['nombre'] in await txt(a, '.tor-cab h2'), await txt(a, '.tor-cab h2'))
        check('los 3 juegos con enlace', await a.evaluate("[...document.querySelectorAll('.tor-j')].map(x=>x.getAttribute('href'))") == ['juego-%s.html' % j for j in T['juegos']])
        filas = await a.evaluate("document.querySelector('.tabla239').innerText")
        check('clasificación: Sol 1,500 y Luna 1,000', 'Sol' in filas and '1,500' in filas and '1,000' in filas, filas)
        check('dice tu lugar', 'lugar 2' in await txt(a, '.tor-yo'), await txt(a, '.tor-yo'))
        check('premio de la semana pasada cobrado solo', sql("select premio from torneo_premios where jugador=%s", (LU,)) == [(105000,)], sql("select * from torneo_premios"))
        await a.wait_for_timeout(500)
        check('aviso del premio del torneo', 'Torneo de' in await avisos(a), await avisos(a))
        check('el dispositivo tiene los MP del servidor', (await a.evaluate(LEE))['coins'] == nube(LU)['coins'])
        await a.select_option('.sel239', T['juegos'][1]); await a.wait_for_timeout(1500)
        check('tabla semanal por juego', 'Sol' in await txt(a, '.ts239') and 'Luna' not in await txt(a, '.ts239'), await txt(a, '.ts239'))
        check('meta de la comunidad con barra', await a.evaluate("!!document.querySelector('.meta239 .barra239 i')"))
        await limpia(a); await a.screenshot(path=str(OUT / 'torneo.png'), full_page=True)
        sql("update comunidad_metas set meta=1"); sql("insert into comunidad_aportes(semana,jugador,partidas,regalos,trueques) values (mitopia_semana(),%s,2,2,2) on conflict (semana,jugador) do update set partidas=2,regalos=2,trueques=2", (LU,))
        await a.goto(S.ORI + '/torneo.html'); await a.wait_for_timeout(4000)
        c0 = (await a.evaluate(LEE))['coins']
        await a.click('.meta-cobra'); await a.wait_for_timeout(4000)
        check('cobrar la meta: +20,000 MP', (await a.evaluate(LEE))['coins'] - c0 == 20000 and nube(LU)['coins'] == (await a.evaluate(LEE))['coins'], ((await a.evaluate(LEE))['coins'], c0))
        check('dice que ya cobraste', 'ya cobraste' in await txt(a, '.meta239'), await txt(a, '.meta239'))

        print('3) Perfil de otro jugador')
        await a.goto(S.ORI + '/jugadores.html?j=' + SO); await a.wait_for_timeout(3500)
        check('ofrece trueque y reto', 'Trueque o reto con Sol' in await txt(a, '#jugadores-dyn h2, #jugadores-dyn h3, .caja h2'), await txt(a, '.caja h2'))
        await a.click('text=Proponer un trueque'); await a.wait_for_timeout(4000)
        check('lleva a trueques con el nombre puesto', 'trueques.html?nick=Sol' in a.url and await a.input_value('.tq-nick') == 'Sol', a.url)

        print('4) Trueques')
        m0 = (await a.evaluate(LEE))['inv'].get('manzana', 0)  # las ruedas pueden haber dado manzanas: se cuenta desde aquí
        await a.select_option('.tq-da >> nth=0', 'manzana'); await a.fill('.tq-da-n >> nth=0', '2')
        await a.select_option('.tq-pide >> nth=0', 'taco'); await a.fill('.tq-nota', 'hola idiota')
        await a.click('.tq-form button[type=submit]'); await a.wait_for_timeout(4500)
        t = sql("select da, pide, nota, estado from trueques")
        check('el trueque llega al servidor', len(t) == 1 and t[0][0] == [{'o': 'manzana', 'n': 2}] and t[0][1] == [{'o': 'taco', 'n': 1}], t)
        check('la nota pasa por el filtro amable', 'idiota' not in t[0][2], t[0][2])
        check('las manzanas salen del dispositivo y del servidor', (await a.evaluate(LEE))['inv'].get('manzana') == m0 - 2 and nube(LU)['inv'].get('manzana') == m0 - 2)
        check('aparece en «enviados»', 'Sol' in await txt(a, '.lista239'), await txt(a, '.lista239'))
        await limpia(a); await a.screenshot(path=str(OUT / 'trueques.png'), full_page=True)
        await bb.goto(S.ORI + '/trueques.html'); await bb.wait_for_timeout(4500)
        check('Sol ve el trueque', 'Luna' in await txt(bb, '.lista239 li') and 'Manzana' in await txt(bb, '.lista239 li'), await txt(bb, '.lista239 li'))
        await limpia(bb); await bb.screenshot(path=str(OUT / 'trueques-cel.png'), full_page=True)
        ib0 = (await bb.evaluate(LEE))['inv']
        await bb.click('.tq-si'); await bb.wait_for_timeout(4500)
        ib = (await bb.evaluate(LEE))['inv']
        check('Sol acepta: recibe 2 manzanas y da un taco', ib.get('manzana', 0) - ib0.get('manzana', 0) == 2 and ib.get('taco') == ib0.get('taco') - 1 and nube(SO)['inv'] == ib, (ib0, ib))
        await a.goto(S.ORI + '/trueques.html'); await a.wait_for_timeout(4500)
        check('Luna recibe el taco al abrir trueques', (await a.evaluate(LEE))['inv'].get('taco') == 3 and nube(LU)['inv'].get('taco') == 3, (await a.evaluate(LEE))['inv'])
        check('aviso de trueque aceptado', 'aceptado' in await avisos(a), await avisos(a))
        await a.select_option('.tq-da >> nth=0', 'manzana'); await a.select_option('.tq-pide >> nth=0', 'pastel'); await a.fill('.tq-nick', 'Sol'); await a.click('.tq-form button[type=submit]'); await a.wait_for_timeout(4500)
        check('segundo trueque: una manzana menos', (await a.evaluate(LEE))['inv'].get('manzana') == m0 - 3)
        await a.click('.tq-cancela'); await a.wait_for_timeout(4500)
        check('cancelar regresa la manzana', (await a.evaluate(LEE))['inv'].get('manzana') == m0 - 2 and nube(LU)['inv'].get('manzana') == m0 - 2, (await a.evaluate(LEE))['inv'])
        await a.fill('.tq-nick', 'NoExiste'); await a.select_option('.tq-da >> nth=0', 'manzana'); await a.select_option('.tq-pide >> nth=0', 'pastel'); await a.click('.tq-form button[type=submit]'); await a.wait_for_timeout(2500)
        check('jugador inexistente: avisa', 'No encontramos' in await a.evaluate("document.body.innerText"), '')

        print('5) Retos')
        g = T['juegos'][0]
        await a.goto(S.ORI + '/trueques.html?nick=Sol#retos'); await a.wait_for_timeout(4000)
        await a.select_option('.rt-juego', g); await a.click('.rt-form button'); await a.wait_for_timeout(3500)
        check('el reto llega al servidor con tu marca', sql("select meta, juego from retos") == [(800, g)], sql("select * from retos"))
        await bb.goto(S.ORI + '/trueques.html'); await bb.wait_for_timeout(4500)
        check('Sol ve el reto con botón para jugar', await bb.evaluate("!!document.querySelector('a[href=\"juego-%s.html\"].btn')" % g))
        s = F.rpc({'name': 'iniciar_juego', 'args': {'p_juego': g}, 'uid': SO})['data']; sql("update juegos_sesiones set inicio=now()-interval '60 seconds' where id=%s", (s,))
        r = F.rpc({'name': 'registrar_record', 'args': {'p_sesion': s, 'p_puntos': 950}, 'uid': SO})['data']
        check('Sol supera la marca', r['retos'] == 1, r)
        c0 = (await bb.evaluate(LEE))['coins']
        await bb.goto(S.ORI + '/trueques.html'); await bb.wait_for_timeout(4500)
        check('Sol cobra 5,000 MP al abrir trueques', (await bb.evaluate(LEE))['coins'] - c0 == 5000, ((await bb.evaluate(LEE))['coins'], c0))

        print('6) Cuenta familiar')
        await bb.goto(S.ORI + '/familia.html'); await bb.wait_for_timeout(4000)
        await bb.check('[name=sin_plaza]'); await bb.select_option('[name=minutos]', '30')
        await bb.fill('[name=pin]', '2468'); await bb.fill('[name=pin2]', '2468'); await bb.click('.fam-form button[type=submit]'); await bb.wait_for_timeout(4000)
        f = sql("select sin_trueques, sin_plaza, minutos from familiar where jugador=%s", (SO,))
        check('se activa en el servidor', f == [(True, True, 30)], f)
        check('la página dice activa', 'activa' in await txt(bb, '.fam239'), await txt(bb, '.fam239'))
        await limpia(bb); await bb.screenshot(path=str(OUT / 'familia-cel.png'), full_page=True)
        await a.goto(S.ORI + '/trueques.html?nick=Sol'); await a.wait_for_timeout(4000)
        await a.select_option('.tq-da >> nth=0', 'manzana'); await a.select_option('.tq-pide >> nth=0', 'taco'); await a.click('.tq-form button[type=submit]'); await a.wait_for_timeout(3000)
        check('a Sol ya no le llegan trueques', 'no recibe trueques' in await a.evaluate("document.body.innerText") and (await a.evaluate(LEE))['inv'].get('manzana') == m0 - 2)
        await bb.goto(S.ORI + '/plaza.html'); await bb.wait_for_timeout(3500)
        check('la Plaza avisa que está apagada', await bb.evaluate("!!document.querySelector('.aviso-fam')"))
        await bb.evaluate("localStorage.setItem('mitopia_reloj:'+(localStorage.getItem('mitopia_sesion')),JSON.stringify({d:'%s',s:1801,extra:0}))" % (await bb.evaluate("(()=>{const f=new Date();return f.getFullYear()+'-'+String(f.getMonth()+1).padStart(2,'0')+'-'+String(f.getDate()).padStart(2,'0')})()")))
        await bb.goto(S.ORI + '/index.html'); await bb.wait_for_timeout(3000)
        hay = await bb.evaluate("!!document.querySelector('.descanso239')")
        check('al llegar al límite: «¡Hora de descansar!»', hay, await bb.evaluate("JSON.stringify(MITOPIA_PRUEBAS.relojDeFamilia())"))
        await bb.screenshot(path=str(OUT / 'descanso-cel.png'))
        if hay:
            await bb.fill('.descanso239 input', '1111'); await bb.click('.descanso239 button'); await bb.wait_for_timeout(2500)
            check('PIN equivocado: sigue', 'no es' in await txt(bb, '.dc-msg'))
            await bb.fill('.descanso239 input', '2468'); await bb.click('.descanso239 button'); await bb.wait_for_timeout(2500)
            check('con el PIN: 30 minutos más', not await bb.evaluate("!!document.querySelector('.descanso239')") and (await bb.evaluate("MITOPIA_PRUEBAS.relojDeFamilia()"))['extra'] == 30)
        await bb.goto(S.ORI + '/familia.html'); await bb.wait_for_timeout(3500)
        await bb.fill('[name=pin]', '2468'); await bb.click('.fam-quita'); await bb.wait_for_timeout(3500)
        check('quitar con el PIN', sql("select count(*) from familiar") == [(0,)])

        errs = [e for e in ERR if 'favicon' not in e]
        errs = [e for e in errs if 'ERR_TUNNEL_CONNECTION_FAILED' not in e and 'ERR_INTERNET_DISCONNECTED' not in e]  # recursos de fuera que el entorno de prueba no deja salir
        check('sin errores de JavaScript', not [e for e in errs if ' PE ' in e or ' CE ' in e], errs[:8])
        await b.close()
    print('\n%d bien, %d mal' % (ok, mal))
asyncio.run(main())
