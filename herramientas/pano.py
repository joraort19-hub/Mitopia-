"""Mitopía v20.8 · 171: panorámicas de dos pantallas dibujadas por el motor (no la escena ampliada).
Abre cada región con una vista de 3200x900 (el doble de ancho que los fondos 16:9) y la guarda de día y de noche."""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright
from PIL import Image

ROOT = pathlib.Path('/root/w/web/mitopia-web')
OUT = ROOT / 'img' / 'pano'
RAW = pathlib.Path('/root/w/raw_pano'); RAW.mkdir(exist_ok=True)
OUT.mkdir(exist_ok=True)

async def one(b, rid, noche):
    ctx = await b.new_context(viewport={'width': 3200, 'height': 900}, timezone_id='America/Mexico_City')
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto((ROOT / 'motor/motor.html').as_uri() + '?modo=captura')
    await pg.wait_for_function('typeof MOT18!=="undefined" && MOT18.cap', timeout=60000)
    if noche:
        await pg.evaluate('window.MOT_HORA && MOT_HORA(22)')
    ok = await pg.evaluate(f'WORLDS.some(w=>w.id==="{rid}")')
    if not ok:
        await ctx.close(); return f'{rid}: no existe'
    await pg.evaluate(f'MOT18.cap.region("{rid}", .42)')
    await pg.wait_for_timeout(3000)
    await pg.evaluate('(()=>{const s=WSC,u=s.update;s.update=function(r){u.call(this,r);this.cam=Math.max(0,Math.min(this.w.len-this.vw,this.cam+70))}})()')
    await pg.wait_for_timeout(1500)
    raw = RAW / f'{"n-" if noche else ""}{rid}.png'
    await pg.screenshot(path=str(raw))
    await ctx.close()
    im = Image.open(raw).convert('RGB')
    base = OUT / f'{"n-" if noche else ""}{rid}'
    big = im.resize((2400, 675), Image.LANCZOS)
    big.save(str(base) + '-2400.avif', quality=56)
    sm = im.resize((1280, 360), Image.LANCZOS)
    sm.save(str(base) + '-1280.avif', quality=58)
    sm.save(str(base) + '-1280.webp', quality=74, method=6)
    return f'{rid}{" noche" if noche else ""}: ok {errs[:2]}'

async def main(ids):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for rid in ids:
            for noche in (False, True):
                print(await one(b, rid, noche), flush=True)
        await b.close()

ids = sys.argv[1:] or sorted({f.name.split('-')[0] for f in (ROOT / 'img/fondos').iterdir() if not f.name.startswith('n-') and not f.name.startswith('isla')})
asyncio.run(main(ids))
