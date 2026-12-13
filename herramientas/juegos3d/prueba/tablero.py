#!/usr/bin/env python3
"""Juega partidas completas del Gran Tablero solo (auto + rápido) y revisa reglas, premio y errores."""
import asyncio, sys, json, time
sys.path.insert(0, '/root/w/mj/prueba')
from juegos import serve, ARGS, ORI
from playwright.async_api import async_playwright
async def una(b, k, shots):
    ctx = await b.new_context(viewport={'width': 960, 'height': 600}, device_scale_factor=1)
    await ctx.route(ORI + '/**', serve)
    pg = await ctx.new_page(); errs = []
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:300]))
    await pg.goto(f'{ORI}/juegos3d/juego.html?j=tablero&demo=1&rapido=1&auto=1&gl=1&esp=pelusi')
    t0 = time.time(); n = 0; fin = None
    while time.time() - t0 < 400:
        await pg.wait_for_timeout(1000)
        if shots and n < 8 and int(time.time() - t0) % 6 == 0: await pg.screenshot(path=f'/tmp/tab-{k}-{n}.png'); n += 1
        fin = await pg.evaluate('window.__mj && window.__mj.fin')
        e = await pg.evaluate('window.__mj && (window.__mj.error||window.__mj.errorJs)')
        if fin or e: break
    await pg.wait_for_timeout(1500)
    if shots: await pg.screenshot(path=f'/tmp/tab-{k}-fin.png')
    info = await pg.evaluate('({fin:__mj.fin, tab:__mj.tablero, turnos:__mj.turnos, err:__mj.error||__mj.errorJs, jug:(__mj.tableroJug||[]).map(j=>({n:j.nombre,pos:j.pos,lugar:j.lugar,bolsa:j.bolsa}))})')
    await ctx.close(); info['errores'] = errs[:5]; info['s'] = round(time.time() - t0); return info
async def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        for k in range(n):
            r = await una(b, k, k == 0)
            t = r.get('tab') or {}
            ok = r['fin'] and not r['errores'] and not r['err'] and t.get('premio') in (10000, 20000, 50000, 80000, 100000) and 0 <= t.get('bolsa', -1) <= 30000 and r['fin']['mitopuntos'] == t['premio'] + t['bolsa']
            print('OK ' if ok else 'MAL', json.dumps(r, ensure_ascii=False), flush=True)
        await b.close()
asyncio.run(main())
