import asyncio, sys, time, json
sys.path.insert(0, '/root/w/mj/prueba')
from juegos import serve, ARGS, ORI
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        ctx = await b.new_context(viewport={'width': 960, 'height': 600}); await ctx.route(ORI + '/**', serve)
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200])); pg.on('pageerror', lambda e: errs.append('PE ' + str(e)[:300]))
        pg.on('response', lambda r: r.status >= 400 and errs.append('HTTP %d %s' % (r.status, r.url[-60:])))
        await pg.goto(f'{ORI}/juegos3d/juego.html?j=tablero&demo=1&rapido=1&auto=1&gl=1&esp=pelusi')
        t0 = time.time(); rul = cof = 0; fin = None
        while time.time() - t0 < 420:
            await pg.wait_for_timeout(40)
            if not rul and await pg.locator('.evento .r22').count():
                await pg.wait_for_timeout(250); await pg.screenshot(path='/tmp/tab-ruleta.png'); rul = 1
                print('ruleta: etiquetas', await pg.evaluate("[...document.querySelectorAll('.r22-disco span')].map(s=>s.textContent).join(',')"), flush=True)
            if not cof and await pg.locator('#cofre-img .cofre22').count():
                await pg.wait_for_timeout(330); await pg.screenshot(path='/tmp/tab-cofre.png'); await pg.wait_for_selector('#cofre-img .abre',timeout=20000); await pg.wait_for_timeout(250); await pg.screenshot(path='/tmp/tab-cofre2.png'); cof = 1
            fin = await pg.evaluate('window.__mj && window.__mj.fin')
            if fin: break
        print(json.dumps({'ruleta': rul, 'cofre': cof, 'fin': fin, 'tab': await pg.evaluate('__mj.tablero'), 'errores': errs[:6], 's': round(time.time() - t0)}, ensure_ascii=False))
        await b.close()
asyncio.run(main())
