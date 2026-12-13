#!/usr/bin/env python3
"""Prueba cada juego 3D solo (sin portal): arranca, juega con toques al azar, termina y no truena."""
import asyncio, pathlib, mimetypes, sys, json, random, time
from playwright.async_api import async_playwright
R = pathlib.Path('/root/w/web/mitopia-web'); ORI = 'https://mitopia.test'
async def serve(route):
    rel = route.request.url.split('?')[0].split('#')[0][len(ORI) + 1:]
    f = R / rel
    if f.is_file():
        ct = mimetypes.guess_type(str(f))[0] or 'application/octet-stream'
        if rel.endswith('.js'): ct = 'text/javascript'
        await route.fulfill(status=200, body=f.read_bytes(), headers={'content-type': ct})
    else: await route.fulfill(status=404, body=b'')
ARGS = ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader', '--enable-features=Vulkan', '--autoplay-policy=no-user-gesture-required']
async def uno(b, j, gl, dur, shot, esp):
    ctx = await b.new_context(viewport={'width': 640, 'height': 480}, device_scale_factor=1)
    await ctx.route(ORI + '/**', serve)
    pg = await ctx.new_page(); errs = []
    pg.on('console', lambda m: m.type in ('error',) and errs.append(m.text[:200]))
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:300]))
    url = f'{ORI}/juegos3d/juego.html?j={j}&demo=1&rapido=1&dur={dur}&esp={esp}' + ('&gl=1' if gl else '')
    t0 = time.time(); await pg.goto(url)
    est = None
    for _ in range(80):
        est = await pg.evaluate('window.__mj && window.__mj.estado')
        if est == 'jugando' or await pg.evaluate('!!(window.__mj&&window.__mj.error)'): break
        await pg.wait_for_timeout(250)
    back = await pg.evaluate('window.__mj && window.__mj.backend')
    taps = 0; fin = None; t1 = time.time()
    while time.time() - t1 < dur + 25:
        r = random.random()
        if r < 0.4: await pg.keyboard.press(random.choice(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']))
        else: await pg.mouse.click(random.randint(40, 600), random.randint(80, 440))
        taps += 1
        if shot and taps == 18: await pg.screenshot(path=shot)
        fin = await pg.evaluate('window.__mj && window.__mj.fin')
        if fin: break
        await pg.wait_for_timeout(random.randint(80, 260))
        if time.time() - t1 > dur + 2 and not fin and j in FORZAR:
            await pg.evaluate('window.__mj.terminar()')
    await pg.wait_for_timeout(1300)
    if shot: await pg.screenshot(path=shot.replace('.png', '-fin.png'))
    errj = await pg.evaluate('window.__mj && (window.__mj.error||window.__mj.errorJs)')
    await ctx.close()
    return {'juego': j, 'gl': gl, 'backend': back, 'estado': est, 'fin': fin, 'errores': errs[:6], 'err': errj, 's': round(time.time() - t0, 1)}
FORZAR = set()
async def main():
    js = sys.argv[1].split(',') if len(sys.argv) > 1 else []
    modos = sys.argv[2].split(',') if len(sys.argv) > 2 else ['gl']
    dur = int(sys.argv[3]) if len(sys.argv) > 3 else 12
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        res = []
        for j in js:
            for mo in modos:
                r = await uno(b, j, mo == 'gl', dur, f'/tmp/mj-{j}-{mo}.png', random.choice(['pelusi', 'draco', 'burbu', 'pip', 'tilo', 'zumbis']))
                ok = r['fin'] and not r['errores'] and not r['err']
                print(('OK ' if ok else 'MAL'), json.dumps(r, ensure_ascii=False)); res.append(r)
        await b.close()
        json.dump(res, open('/tmp/mj-res.json', 'w'), ensure_ascii=False, indent=1)
if __name__ == "__main__": asyncio.run(main())
