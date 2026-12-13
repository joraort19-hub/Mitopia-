#!/usr/bin/env python3
"""Rehace img/juegos/<id>.webp (320×240 y 640×480) con capturas reales de cada juego 3D a media partida."""
import asyncio, sys, time
sys.path.insert(0, '/root/w/mj/prueba')
from juegos import serve, ARGS, ORI
from bot import JS
from playwright.async_api import async_playwright
from PIL import Image
OUT = '/root/w/web/mitopia-web/img/juegos/'
SINBOT = {'juguetes', 'calaveritas', 'fantasmas', 'luciernagas', 'espiritus', 'asteroides', 'guardianes'}
ESP = {'vuelohada': 'pip', 'memoplaza': 'pelusi', 'rebotecoco': 'pompon', 'trineo': 'chispita', 'patinaje': 'pipin', 'juguetes': 'lanitas', 'lava': 'flamas', 'vagoneta': 'boti', 'meteoritos': 'ignis', 'nado': 'burbu', 'coro': 'keta', 'rebotelago': 'croac', 'calaveritas': 'velo', 'fantasmas': 'nebulo', 'espiritus': 'siseo', 'guardianes': 'draco', 'ascenso': 'aeris', 'luciernagas': 'celeste', 'petalos': 'pelusa', 'ritmo': 'pogu', 'torre': 'zumbis', 'pelota': 'zarpon', 'saltos': 'brinco', 'coco': 'rino', 'memorama': 'zafir', 'asteroides': 'plumas', 'dunas': 'melenas', 'tablero': 'pelusi'}
async def uno(b, j, seg):
    ctx = await b.new_context(viewport={'width': 640, 'height': 480}, device_scale_factor=2)
    await ctx.route(ORI + '/**', serve)
    pg = await ctx.new_page()
    extra = '&auto=1' if j == 'tablero' else ''
    await pg.goto(f'{ORI}/juegos3d/juego.html?j={j}&demo=1&rapido=1&gl=1&esp={ESP[j]}{extra}')
    for _ in range(120):
        if await pg.evaluate('window.__mj && window.__mj.estado') == 'jugando': break
        await pg.wait_for_timeout(250)
    await pg.evaluate("document.getElementById('h-ayuda') && (document.getElementById('h-ayuda').style.display='none')")
    t1 = time.time()
    while time.time() - t1 < seg:
        r = None if j in SINBOT else await pg.evaluate(JS)
        if isinstance(r, dict):
            if 'x' in r: await pg.mouse.click(r['x'], r['y'])
            elif r.get('k'): await pg.keyboard.press('Space')
            elif r.get('baja'): await pg.mouse.move(320, 240); await pg.mouse.down()
            elif r.get('sube'): await pg.mouse.up()
        elif j in ('trineo', 'lava', 'vagoneta', 'nado', 'vuelohada', 'dunas', 'patinaje', 'rebotecoco', 'meteoritos', 'petalos', 'ascenso') and time.time() % 1.5 < 0.2:
            import random; await pg.keyboard.press(random.choice(['ArrowLeft', 'ArrowRight', 'ArrowUp']))
        await pg.wait_for_timeout(60)
    await pg.evaluate("document.querySelectorAll('.evento').forEach(e=>e.remove())")
    await pg.screenshot(path=f'/tmp/prev-{j}.png')
    await ctx.close()
    im = Image.open(f'/tmp/prev-{j}.png').convert('RGB')
    im.resize((640, 480), Image.LANCZOS).save(OUT + j + '-2x.webp', quality=82, method=6)
    im.resize((320, 240), Image.LANCZOS).save(OUT + j + '.webp', quality=84, method=6)
async def main():
    js = sys.argv[1].split(','); seg = float(sys.argv[2]) if len(sys.argv) > 2 else 6
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        for j in js:
            await uno(b, j, seg if j != 'tablero' else 3); print('ok', j, flush=True)
        await b.close()
asyncio.run(main())
