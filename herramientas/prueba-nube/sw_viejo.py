"""Simula un teléfono que visitó la Mitopía vieja (nov 2026) y luego entra a la nueva: el botón Volver de entrar.html no debe llevar a la página vieja."""
import asyncio, pathlib, mimetypes, sys
from playwright.async_api import async_playwright
ORI = 'https://mitopia.test'
VIEJO = pathlib.Path('/tmp/viejo'); NUEVO = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/root/w/web/mitopia-web')
raiz = [VIEJO]
async def serve(route):
    rel = route.request.url.split('?')[0].split('#')[0][len(ORI) + 1:] or 'index.html'
    f = raiz[0] / rel
    if f.is_file(): await route.fulfill(status=200, body=f.read_bytes(), headers={'content-type': mimetypes.guess_type(str(f))[0] or 'application/octet-stream'})
    else: await route.fulfill(status=404, body=b'no')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}); await ctx.route(ORI + '/**', serve)
        pg = await ctx.new_page(); await pg.goto(ORI + '/'); await pg.wait_for_timeout(2000)
        await pg.evaluate("navigator.serviceWorker.register('sw.js').then(r=>new Promise(ok=>{const w=r.installing||r.waiting||r.active;if(w.state==='activated')return ok();w.addEventListener('statechange',()=>{if(w.state==='activated')ok()})}))")
        await pg.goto(ORI + '/'); await pg.wait_for_timeout(1500)
        print('1) versión vieja:', await pg.title(), '| cachés', await pg.evaluate('caches.keys()'))
        raiz[0] = NUEVO
        await pg.goto(ORI + '/entrar.html'); await pg.wait_for_timeout(5000)
        # Playwright no deja que el navegador baje la actualización del sw.js, así que se simula: se quita el trabajador viejo
        # (su caché mitopia-web-15 se queda, como pasa en un teléfono real) y el nuevo se instala al entrar
        await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.unregister())")
        await pg.goto(ORI + '/entrar.html'); await pg.wait_for_timeout(6000)
        await pg.goto(ORI + '/entrar.html'); await pg.wait_for_timeout(2000)
        print('2) entrar:', await pg.title(), '| sw:', await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r?JSON.stringify({a:r.active&&r.active.state,w:r.waiting&&r.waiting.state,i:r.installing&&r.installing.state,ctl:!!navigator.serviceWorker.controller}):'ninguno')"), await pg.evaluate('caches.keys()'))
        await pg.click('.titulo-pag a.volver'); await pg.wait_for_timeout(3000)
        print('3) botón Volver ->', pg.url.split('/')[-1], '|', await pg.title())
        await pg.goto(ORI + '/'); await pg.wait_for_timeout(2000)
        print('4) raíz ->', await pg.title(), '| cachés', await pg.evaluate('caches.keys()'))
        await b.close()
asyncio.run(main())
