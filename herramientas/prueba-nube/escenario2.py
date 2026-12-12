import asyncio, sys, collections, json
sys.argv = [sys.argv[0]]
exec(open('/root/w/prueba-nube/escenario.py').read().split('async def main')[0])
def sql(q):
    c = F.db.cursor(); c.execute(q); r = c.fetchall(); F.db.commit(); return r
async def inv(pg): return await pg.evaluate("(()=>{const d=MITOPIA_CLASICA.lee(sessionStorage.getItem('mitopia_sesion_tmp')||localStorage.getItem('mitopia_sesion'));return {inv:d.inv,coins:d.coins,pets:(d.pets||[]).map(p=>p.name)}})()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        A = await contexto(b); B = await contexto(b, 390, 844)
        a = await pagina(A, 'A'); bb = await pagina(B, 'B')
        await cuenta(a, 'Luna', 'gato', 'Mishi'); await cuenta(bb, 'Sol', 'dragon', 'Chispa')
        await a.goto(S.ORI + '/mapa.html'); await bb.goto(S.ORI + '/mapa.html'); await a.wait_for_timeout(3000)
        print('1) partidas en la nube:', sql("select p.nick, x.version, x.datos->'coins', x.datos->'inv' from partidas x join perfiles p using(id) order by 1"))
        print('   píldoras:', await txt(a, '.nube-pildora'), '|', await txt(bb, '.nube-pildora'))
        # regalo verificado
        sol = [u['id'] for u in F.users.values() if u['nick'] == 'Sol'][0]; luna = [u['id'] for u in F.users.values() if u['nick'] == 'Luna'][0]
        await a.goto(S.ORI + '/jugadores.html?j=' + sol); await a.wait_for_timeout(2500)
        await a.select_option('.jug-regalo select >> nth=0', 'manzana'); await a.select_option('.jug-regalo select >> nth=1', '2'); await a.click('.jug-regalo button >> nth=0'); await a.wait_for_timeout(3000)
        print('2) regalo:', await txt(a, '#aviso'), '| inv local Luna', (await inv(a))['inv'], '| nube', sql("select datos->'inv', version from partidas where id='%s'" % luna))
        await bb.goto(S.ORI + '/jugadores.html#buzon'); await bb.wait_for_timeout(3000); await bb.click('#buzon button'); await bb.wait_for_timeout(3000)
        print('   recibido:', await txt(bb, '#aviso'), '| inv local Sol', (await inv(bb))['inv'], '| nube', sql("select datos->'inv' from partidas where id='%s'" % sol))
        # récord cronometrado jugando de verdad
        await bb.goto(S.ORI + '/juego-luciernagas.html'); await bb.wait_for_timeout(2500); await bb.click('#jugar'); await bb.wait_for_timeout(4000)
        box = await bb.evaluate("(()=>{const r=document.querySelector('iframe[src*=\"modo=juego\"]').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
        for i in range(140):
            await bb.mouse.click(box[0] + box[2] * ((i * 37) % 100) / 100, box[1] + box[3] * (0.25 + ((i * 53) % 60) / 100)); await bb.wait_for_timeout(300)
        await bb.wait_for_timeout(8000)
        print('3) récord en la nube:', sql("select juego, puntos from records"), '| sesiones', sql("select juego, usada, round(extract(epoch from now()-inicio)) from juegos_sesiones"), '| local', await bb.evaluate("JSON.stringify(MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')||sessionStorage.getItem('mitopia_sesion_tmp')).clasico.records)"))
        print('   alertas:', sql("select tipo, detalle from alertas"))
        # otro teléfono: Luna entra sin tener la cuenta en ese dispositivo
        A2 = await contexto(b, 390, 844); a2 = await pagina(A2, 'A2')
        await a2.goto(S.ORI + '/entrar.html'); await a2.wait_for_timeout(2500)
        await a2.fill('#form-entrar [name=nick]', 'Luna'); await a2.fill('#form-entrar [name=clave]', 'mala'); await a2.click('#form-entrar button'); await a2.wait_for_timeout(2500)
        print('4) otro teléfono, clave mala:', await txt(a2, '#msg-entrar'))
        await a2.fill('#form-entrar [name=clave]', 'clave1'); await a2.click('#form-entrar button'); await a2.wait_for_timeout(4000)
        print('   clave buena ->', a2.url.split('/')[-1][:60], '| partida traída', await inv(a2), '| aviso', (await txt(a2, '#aviso'))[:80])
        print('   partida en el teléfono 1:', await inv(a))
        # choque: los dos cambian monedas
        await a2.evaluate("(()=>{const u=sessionStorage.getItem('mitopia_sesion_tmp')||localStorage.getItem('mitopia_sesion');const d=MITOPIA_CLASICA.lee(u);d.coins=777;d.last=Date.now();MITOPIA_CLASICA.escribe(u,d)})()")
        await a2.goto(S.ORI + '/index.html'); await a2.wait_for_timeout(3500)
        print('5) tras jugar en teléfono 2, nube:', sql("select datos->'coins', version, dispositivo from partidas where id='%s'" % luna))
        dbg = "(()=>{const u=localStorage.getItem('mitopia_sesion')||sessionStorage.getItem('mitopia_sesion_tmp');const k=Object.keys(localStorage).filter(x=>x.startsWith('mitopia_nube_sync'));return JSON.stringify({meta:k.map(x=>localStorage.getItem(x)),last:MITOPIA_CLASICA.lee(u).last,url:location.pathname})})()"
        await a.goto(S.ORI + '/index.html'); await a.wait_for_timeout(3500)
        print('   versiones subidas solo por mirar páginas (debe ser 0):', sql("select version from partidas where id='%s'" % luna)[0][0] - 8)
        print('   teléfono 1 sin cambios propios -> baja sola:', (await inv(a))['coins'], '| choque visible', await a.evaluate("!!document.querySelector('.nube-choque')"))
        await a.evaluate("(()=>{const u=localStorage.getItem('mitopia_sesion')||sessionStorage.getItem('mitopia_sesion_tmp');const d=MITOPIA_CLASICA.lee(u);d.coins=1234;d.last=Date.now();MITOPIA_CLASICA.escribe(u,d)})()")
        await a2.evaluate("(()=>{const u=sessionStorage.getItem('mitopia_sesion_tmp')||localStorage.getItem('mitopia_sesion');const d=MITOPIA_CLASICA.lee(u);d.coins=555;d.last=Date.now();MITOPIA_CLASICA.escribe(u,d)})()")
        await a2.goto(S.ORI + '/mapa.html'); await a2.wait_for_timeout(3500)
        await a.goto(S.ORI + '/mapa.html'); await a.wait_for_timeout(3500)
        print('   nube tras los dos cambios:', sql("select datos->'coins', version from partidas where id='%s'" % luna))
        for nom, pg in (('teléfono 1', a), ('teléfono 2', a2)):
            if await pg.evaluate("!!document.querySelector('.nube-choque')"):
                print('6) choque en', nom + ':', (await txt(pg, '.nube-choque p'))[:200])
                await pg.screenshot(path=str(OUT / 'choque.png'))
                await pg.click('.nube-choque button >> nth=0'); await pg.wait_for_timeout(4000)
                print('   eligió la nube -> monedas', (await inv(pg))['coins'], '| choque', await pg.evaluate("!!document.querySelector('.nube-choque')"))
            else: print('6) sin choque en', nom, '| monedas', (await inv(pg))['coins'])
        # plaza verificada
        await a.goto(S.ORI + '/plaza.html'); await bb.goto(S.ORI + '/plaza.html'); await a.wait_for_timeout(3500); await bb.wait_for_timeout(1000)
        await a.fill('.plz-form input', 'Hola, soy Luna de verdad'); await a.press('.plz-form input', 'Enter'); await a.wait_for_timeout(1500)
        print('7) plaza B ve:', await txt(bb, '.plz-per .plz-nom, .plz-per b'), '| log:', await txt(bb, '.plz-l:not(.sis)'))
        r = await bb.evaluate("([id])=>MitopiaNube.cliente().from('plaza').insert({sala:'plaza',tipo:'msg',texto:'soy Luna (falso)',de:id})", [luna])
        print('   intento de hacerse pasar por Luna:', r)
        await bb.evaluate("MitopiaNube.cliente().from('plaza').insert({sala:'plaza',tipo:'msg',texto:'mensaje real de Sol'})"); await a.wait_for_timeout(1500)
        print('   A ve:', await txt(a, '.plz-l:not(.sis)'))
        await bb.screenshot(path=str(OUT / 'plaza2.png'), full_page=True)
        # visitante y sin configuración
        D = await b.new_context(service_workers='block'); await D.route(S.ORI + '/**', S.serve); d = await pagina(D, 'D'); await d.goto(S.ORI + '/entrar.html'); await d.wait_for_timeout(1500)
        await d.fill('#form-entrar [name=nick]', 'Nadie'); await d.fill('#form-entrar [name=clave]', 'x1234'); await d.click('#form-entrar button'); await d.wait_for_timeout(1500)
        print('8) sin configuración, entrar con cuenta inexistente:', await txt(d, '#msg-entrar'))
        print('ERRORES', len(ERR), collections.Counter(ERR).most_common(6))
        await b.close()
asyncio.run(main())
