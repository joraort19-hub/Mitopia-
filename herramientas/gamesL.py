"""Captura los 25 juegos del motor en marcha para revisarlos a la vista.
usage: games.py out.png [ids...]"""
import sys, asyncio, pathlib, io
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw

ROOT = pathlib.Path('/root/w/web/mitopia-web')
ALL = [f.stem for f in sorted((ROOT / 'img/juegos').iterdir())]

async def main(out, ids):
    shots = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for g in ids:
            pg = await b.new_page(viewport={'width': 800, 'height': 500})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto((ROOT / 'motor/juegos.html').as_uri() + '?modo=juego&j=' + g)
            await pg.wait_for_timeout(3200)
            await pg.mouse.click(400, 300)
            await pg.wait_for_timeout(3400)
            for k in range(5):
                await pg.mouse.move(300 + k * 50, 330)
                await pg.mouse.click(300 + k * 50, 300 + (k % 2) * 60)
                await pg.wait_for_timeout(450)
            png = await pg.screenshot()
            shots.append((g, Image.open(io.BytesIO(png)).convert('RGB'), errs))
            if errs: print(g, errs[:2])
            await pg.close()
        await b.close()
    cols = 2
    rows = (len(shots) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * 800, rows * 500), 'white')
    for k, (g, im, _) in enumerate(shots):
        im = im.resize((800, 500))
        ImageDraw.Draw(im).text((6, 4), g, fill='white', stroke_width=2, stroke_fill='black')
        sheet.paste(im, ((k % cols) * 800, (k // cols) * 500))
    sheet.save(out)
    print('ok', len(shots))

asyncio.run(main(sys.argv[1], sys.argv[2:] or ALL))
