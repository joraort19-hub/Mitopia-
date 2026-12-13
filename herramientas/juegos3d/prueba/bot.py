#!/usr/bin/env python3
"""Juega cada juego con un «bot» que apunta a lo correcto (J.bot) para comprobar que sí se pueden ganar puntos y premio."""
import asyncio, sys, json, time, random
sys.path.insert(0, '/root/w/mj/prueba')
from juegos import serve, ARGS, ORI
from playwright.async_api import async_playwright
JS = '''(()=>{const J=window.__mj&&__mj.J; if(!J||!J.jugando||!J.bot) return null; const b=J.bot(); if(!b) return 0; if(b.k||b.baja||b.sube) return b; const s=J.m.aPantalla(b.p); return {x:s.x,y:s.y};})()'''
async def uno(b, j, dur):
    ctx = await b.new_context(viewport={'width': 800, 'height': 600}, device_scale_factor=1)
    await ctx.route(ORI + '/**', serve)
    pg = await ctx.new_page(); errs = []
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:300]))
    await pg.goto(f'{ORI}/juegos3d/juego.html?j={j}&demo=1&rapido=1&dur={dur}&gl=1&esp=pelusi')
    for _ in range(80):
        if await pg.evaluate('window.__mj && window.__mj.estado') == 'jugando': break
        await pg.wait_for_timeout(250)
    t1 = time.time(); acc = 0; fin = None
    while time.time() - t1 < dur + 30:
        r = await pg.evaluate(JS)
        if isinstance(r, dict):
            if 'x' in r: await pg.mouse.click(r['x'], r['y']); acc += 1; await pg.wait_for_timeout(120)
            elif r.get('k'): await pg.keyboard.press('Space'); acc += 1
            elif r.get('baja'): await pg.mouse.move(400, 300); await pg.mouse.down()
            elif r.get('sube'): await pg.mouse.up(); acc += 1
        fin = await pg.evaluate('window.__mj && window.__mj.fin')
        if fin: break
        await pg.wait_for_timeout(30)
    await pg.screenshot(path=f'/tmp/bot-{j}.png')
    err = await pg.evaluate('window.__mj && (window.__mj.error||window.__mj.errorJs)')
    await ctx.close()
    return {'juego': j, 'acciones': acc, 'fin': fin, 'errores': errs[:4], 'err': err}
async def main():
    js = sys.argv[1].split(','); dur = int(sys.argv[2]) if len(sys.argv) > 2 else 20
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        for j in js:
            r = await uno(b, j, dur)
            ok = r['fin'] and r['fin']['mitopuntos'] > 0 and not r['errores'] and not r['err']
            print('OK ' if ok else 'MAL', json.dumps(r, ensure_ascii=False), flush=True)
        await b.close()
if __name__ == "__main__": asyncio.run(main())
