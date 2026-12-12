import asyncio, sys, collections
sys.argv = [sys.argv[0]]
exec(open('/root/w/prueba-nube/escenario.py').read().split('async def main')[0])
PORTAL = open(str(S.ROOT / 'portal.js')).read().replace('function Gn(){', 'function Gn(){return true;', 1).encode()
def sql(q):
    c = F.db.cursor(); c.execute(q); r = c.fetchall(); F.db.commit(); return r
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        A = await contexto(b, 390, 844)
        async def por(r): await r.fulfill(status=200, body=PORTAL, headers={'content-type': 'text/javascript'})
        await A.route(S.ORI + '/portal.js', por)
        a = await pagina(A, 'ADM')
        await a.goto(S.ORI + '/entrar.html'); await a.wait_for_timeout(1200)
        await a.evaluate("""sessionStorage.setItem('mitopia_nube_pend', JSON.stringify({n:'JROV', c:'clave-admin'}));
          (()=>{const M=MITOPIA_CLASICA, d=M.lee('admin-jrov')||{}; if(!(d.pets||[]).length){d.pets=[{species:'gato',name:'Michi',c1:'#ffb3c7',c2:'#fff',c3:'#333',eye:'#333',needs:{h:80,e:80,f:80,l:80},born:Date.now()}];d.active=0;} d.coins=d.coins||500; d.last=Date.now(); M.escribe('admin-jrov', d)})()""")
        await a.goto(S.ORI + '/mapa.html'); await a.wait_for_timeout(4000)
        print('píldora:', await txt(a, '.nube-pildora, .nube-aviso button'))
        print('perfil en la nube:', sql("select nick, nivel from perfiles"), '| partida', sql("select datos->'coins', cuenta from partidas"))
        await a.screenshot(path='/tmp/admin-pildora.png')
        await a.goto(S.ORI + '/plaza.html'); await a.wait_for_timeout(4000)
        await a.fill('.plz-form input', 'Hola, soy el admin'); await a.press('.plz-form input', 'Enter'); await a.wait_for_timeout(1500)
        print('plaza:', await txt(a, '.plz-l:not(.sis)'), '| filas', sql("select tipo, texto from plaza where tipo='msg'"))
        print('ERRORES', len(ERR), collections.Counter(ERR).most_common(5))
        await b.close()
asyncio.run(main())
