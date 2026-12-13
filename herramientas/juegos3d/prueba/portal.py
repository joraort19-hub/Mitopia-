#!/usr/bin/env python3
"""Prueba de punta a punta en el portal: entra con cuenta, abre la página del juego, juega dentro del iframe y revisa que el premio llegue a la partida."""
import asyncio, sys, json, time, copy
sys.path.insert(0, '/root/w/mj/prueba')
from juegos import serve, ARGS, ORI
from bot import JS
VECES = 1
from playwright.async_api import async_playwright
def estado():
    d = json.load(open('/tmp/estado_pets.json')); d = copy.deepcopy(d)
    for o in d['origins']: o['origin'] = ORI
    return d
SALDO = '''(()=>{const k=Object.keys(localStorage).find(k=>/^mitopia_v1:[^:]+$/.test(k));try{const p=JSON.parse(localStorage.getItem(k));let inv={};try{inv=JSON.parse(localStorage.getItem(k+':inv'))||{}}catch(e){};const I=inv.inv||inv;return {coins:p.coins,eco:p.eco,tab:(p.clasico||{}).tablero||null,premios:(p.clasico||{}).premios||null,owned:(inv.owned||p.owned||[]).length,inv:Object.values(I||{}).filter(x=>typeof x=='number').reduce((a,b)=>a+b,0),claves:Object.keys(p).slice(0,30)}}catch(e){return {err:String(e),k}}})()'''
async def uno(b, j, dur):
    ctx = await b.new_context(viewport={'width': 1100, 'height': 900}, device_scale_factor=1, storage_state=estado())
    await ctx.route(ORI + '/**', serve)
    pg = await ctx.new_page(); errs = []
    pg.on('console', lambda m: m.type == 'error' and 'mitopia.test' not in m.text and errs.append(m.text[:200]))
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:300]))
    ctx.on('response', lambda r: r.status >= 400 and errs.append('HTTP %d %s' % (r.status, r.url[:120])))
    out=[]
    for vez in range(VECES):
        q = 'rapido%26gl%26auto' if j == 'tablero' else f'rapido%26gl%26dur={dur}'
        await pg.goto(f'{ORI}/juego-{j}.html?j3d={q}'); await pg.wait_for_timeout(1500)
        antes = await pg.evaluate(SALDO); ph = await pg.inner_text('#premios-hoy')
        await pg.click('#jugar')
        fr = None
        for _ in range(120):
            await pg.wait_for_timeout(500)
            el = await pg.query_selector('#applet iframe')
            if el:
                fr = await el.content_frame()
                if fr and await fr.evaluate('window.__mj && window.__mj.estado') == 'jugando': break
        await (await pg.query_selector('#applet iframe')).scroll_into_view_if_needed()
        img = await fr.evaluate('__mj.J.datos.img ? String(__mj.J.datos.img).slice(0,30) : null')
        t1 = time.time(); fin = None
        while time.time() - t1 < (400 if j == 'tablero' else dur + 40):
            r = await fr.evaluate(JS)
            if isinstance(r, dict):
                box = await (await pg.query_selector('#applet iframe')).bounding_box()
                if 'x' in r: await pg.mouse.click(box['x'] + r['x'], box['y'] + r['y'])
                elif r.get('k'): await pg.keyboard.press('Space')
            fin = await fr.evaluate('window.__mj && window.__mj.fin')
            if fin: break
            await pg.wait_for_timeout(80)
        await pg.wait_for_timeout(3500)
        despues = await pg.evaluate(SALDO); aviso = await pg.evaluate("(document.getElementById('aviso')||{}).textContent||''")
        await pg.screenshot(path=f'/tmp/portal-{j}.png')

        out.append({'juego': j, 'vez': vez+1, 'premiosHoy': ph, 'img': img, 'fin': fin, 'antes': antes, 'despues': despues, 'aviso': aviso, 'errores': errs[:5]}); errs.clear()
    await ctx.close()
    return out
async def main():
    global VECES
    VECES = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    js = sys.argv[1].split(','); dur = int(sys.argv[2]) if len(sys.argv) > 2 else 12
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        for j in js:
            for r in await uno(b, j, dur): print(json.dumps(r, ensure_ascii=False), flush=True)
        await b.close()
if __name__ == "__main__": asyncio.run(main())
