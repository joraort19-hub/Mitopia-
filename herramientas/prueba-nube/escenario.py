import asyncio, importlib.util, pathlib, sys, json
sys.path.insert(0, '/root/w/prueba-nube'); import servidor
spec = importlib.util.spec_from_file_location('sitio', '/root/w/tools/site.py'); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
OUT = pathlib.Path('/tmp/nb'); OUT.mkdir(exist_ok=True)
S.ORI = 'https://mitopia.test'
F = servidor.Falso(); ERR = []
CFG = b'window.MITOPIA_SOCIAL={url:"https://prueba.supabase.co",clave:"sb_publishable_prueba",dominio:"jugadores.mitopia.app"};'
LIB = open('/root/w/prueba-nube/sb-falso.js', 'rb').read()
async def contexto(b, w=1280, h=850):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, service_workers='block', timezone_id='America/Mexico_City')
    await ctx.route(S.ORI + '/**', S.serve)
    async def cfg(r): await r.fulfill(status=200, body=CFG, headers={'content-type': 'text/javascript'})
    async def lib(r): await r.fulfill(status=200, body=LIB, headers={'content-type': 'text/javascript'})
    await ctx.route(S.ORI + '/social-config.js', cfg); await ctx.route(S.ORI + '/lib/supabase-2.120.0.js', lib)
    await ctx.expose_binding('__sb', F.binding)
    return ctx
async def pagina(ctx, et):
    pg = await ctx.new_page()
    pg.on('pageerror', lambda e: ERR.append(et + ' PE ' + pg.url.split('/')[-1][:25] + ' ' + str(e)[:60]))
    pg.on('console', lambda m: m.type == 'error' and ERR.append(et + ' CE ' + m.text[:200]))
    pg.on('response', lambda r: r.status >= 400 and ERR.append(et + ' HTTP ' + str(r.status) + ' ' + r.url[-80:] + ' desde ' + pg.url.split('/')[-1][:30]))
    pg.on('framenavigated', lambda fr: fr == pg.main_frame and F.limpia_pagina(pg))
    pg.on('close', lambda p: F.limpia_pagina(pg))
    return pg
async def cuenta(pg, nick, especie, nombre):
    await pg.goto(S.ORI + '/entrar.html'); await pg.wait_for_timeout(800)
    await pg.fill('#form-crear [name=nick]', nick); await pg.fill('#form-crear [name=clave]', 'clave1'); await pg.fill('#form-crear [name=clave2]', 'clave1'); await pg.check('#form-crear [name=reglas]'); await pg.check('#form-crear [name=permiso]')
    await pg.click('#form-crear button'); await pg.wait_for_timeout(2000)
    await pg.evaluate("([e,n])=>{const f=document.querySelector('#adoptar-form');f.especie.value=e;f.nombre.value=n;f.requestSubmit()}", [especie, nombre]); await pg.wait_for_timeout(2500)
async def txt(pg, sel): return await pg.evaluate("s=>[...document.querySelectorAll(s)].map(x=>x.textContent.trim()).join(' | ')", sel)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        A = await contexto(b); B = await contexto(b, 390, 844)
        a = await pagina(A, 'A'); bb = await pagina(B, 'B')
        await cuenta(a, 'Luna', 'gato', 'Mishi'); await cuenta(bb, 'Sol', 'dragon', 'Chispa')
        print('usuarios en la nube', [u['nick'] for u in F.users.values()])
        # los dos en el mapa
        await a.goto(S.ORI + '/mapa.html'); await bb.goto(S.ORI + '/mapa.html'); await a.wait_for_timeout(3000)
        print('A píldora:', await txt(a, '.nube-pildora'), '| B píldora:', await txt(bb, '.nube-pildora'))
        print('A mini-retratos aquí:', await a.evaluate("document.querySelectorAll('.nube-pildora img').length"))
        await a.click('.nube-pildora'); await a.wait_for_timeout(400); print('A panel:', await txt(a, '.nube-panel'))
        await a.screenshot(path=str(OUT / 'a-mapa.png')); await bb.screenshot(path=str(OUT / 'b-mapa.png'))
        # A va al mundo en línea; B sigue en el mapa
        await a.goto(S.ORI + '/jugadores.html'); await a.wait_for_timeout(3000)
        print('A resumen:', await txt(a, '.jug-dato')); print('A en línea:', await txt(a, '#jugadores-dyn .caja:nth-of-type(1) .jug-tar'))
        await a.screenshot(path=str(OUT / 'a-mundo.png'), full_page=True)
        sol = [u['id'] for u in F.users.values() if u['nick'] == 'Sol'][0]
        await a.goto(S.ORI + '/jugadores.html?j=' + sol); await a.wait_for_timeout(2500)
        print('A perfil de Sol:', await txt(a, '.jug-perfil'))
        await a.fill('.jug-muro', '') if False else None
        await a.fill('section.caja:has(.jug-muro) .plz-form input', '¡Hola Sol! Tu dragón está precioso, idiota no'); await a.click('section.caja:has(.jug-muro) .plz-form button'); await a.wait_for_timeout(1200)
        print('Muro de Sol:', await txt(a, '.jug-muro li'))
        inv0 = await a.evaluate("MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).inv")
        await a.select_option('.jug-regalo select >> nth=0', 'manzana'); await a.select_option('.jug-regalo select >> nth=1', '2'); await a.fill('.jug-regalo input >> nth=0', 'Para tu dragón')
        await a.click('.jug-regalo button >> nth=0'); await a.wait_for_timeout(2500)
        inv1 = await a.evaluate("MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).inv")
        print('A inventario antes/después:', inv0, inv1, '| aviso:', await txt(a, '#aviso'))
        await a.screenshot(path=str(OUT / 'a-perfil.png'), full_page=True)
        # B ve el regalo y lo recibe
        await bb.goto(S.ORI + '/index.html'); await bb.wait_for_timeout(3000); print('B píldora:', await txt(bb, '.nube-pildora'))
        invb0 = await bb.evaluate("MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).inv")
        await bb.goto(S.ORI + '/jugadores.html#buzon'); await bb.wait_for_timeout(3000); print('B buzón:', await txt(bb, '.jug-regalos li'))
        await bb.click('#buzon button'); await bb.wait_for_timeout(3000)
        invb1 = await bb.evaluate("MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).inv")
        print('B inventario antes/después:', invb0, invb1, '| aviso:', await txt(bb, '#aviso'))
        await bb.goto(S.ORI + '/mochila.html'); await bb.wait_for_timeout(2500)
        print('B mochila muestra manzana:', await bb.evaluate("document.body.innerText.includes('Manzana')"), await bb.evaluate("MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).inv"))
        # récord de A sube al salón mundial
        await a.evaluate("(()=>{const u=localStorage.getItem('mitopia_sesion');const d=MITOPIA_CLASICA.lee(u);d.clasico.records.nado={p:420,t:Date.now()};MITOPIA_CLASICA.escribe(u,d)})()")
        await a.goto(S.ORI + '/index.html'); await a.wait_for_timeout(2500)
        await bb.goto(S.ORI + '/jugadores.html'); await bb.wait_for_timeout(2500); await bb.select_option('.caja select', 'nado'); await bb.wait_for_timeout(1200)
        print('Salón mundial (nado):', await txt(bb, '.jug-fama li'))
        await bb.screenshot(path=str(OUT / 'b-mundo.png'), full_page=True)
        # plaza con los dos
        await a.goto(S.ORI + '/plaza.html'); await bb.goto(S.ORI + '/plaza.html'); await a.wait_for_timeout(3000)
        await a.fill('.plz-form input', 'Hola desde la plaza'); await a.press('.plz-form input', 'Enter'); await a.wait_for_timeout(800)
        print('B ve en la plaza:', await txt(bb, '.plz-per b, .plz-per .plz-nom'), '| log B:', await txt(bb, '.plz-l:not(.sis)'))
        print('B enlace a perfil:', await bb.evaluate("(document.querySelector('.plz-nom')||{}).href||''"))
        await bb.screenshot(path=str(OUT / 'b-plaza.png'), full_page=True)
        # C: sesión local sin contraseña guardada -> pide contraseña
        C = await contexto(b); c = await pagina(C, 'C'); await cuenta(c, 'Nube', 'conejo', 'Algodón')
        await c.evaluate("localStorage.removeItem('mitopia_nube');sessionStorage.clear()")
        await c.goto(S.ORI + '/jugadores.html'); await c.wait_for_timeout(2500); print('C sin llave:', await txt(c, '#jugadores-dyn h2'))
        await c.fill('#jugadores-dyn input[type=password]', 'mala'); await c.click('#jugadores-dyn button'); await c.wait_for_timeout(2500); print('C clave mala:', await txt(c, '.jug-error'))
        await c.fill('#jugadores-dyn input[type=password]', 'clave1'); await c.click('#jugadores-dyn button'); await c.wait_for_timeout(3500); print('C clave buena:', await txt(c, '#jugadores-dyn h2'))
        # sin configuración: nada cambia
        D = await b.new_context(service_workers='block'); await D.route(S.ORI + '/**', S.serve); d = await pagina(D, 'D'); await d.goto(S.ORI + '/index.html'); await d.wait_for_timeout(2000)
        print('Sin config: aviso flotante', await d.evaluate("!!document.querySelector('.nube-aviso')"), 'MitopiaNube', await d.evaluate("typeof MitopiaNube"))
        import collections; print('ERRORES', len(ERR), collections.Counter(ERR).most_common(8))
        await b.close()
asyncio.run(main())
