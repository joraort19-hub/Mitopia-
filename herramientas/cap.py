import sys, asyncio, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path('/root/w/web/mitopia-web')
async def main(region, w, h, out, a):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto((ROOT/'motor/motor.html').as_uri()+'?modo=captura')
        await pg.wait_for_function('typeof MOT18!=="undefined" && MOT18.cap', timeout=30000)
        await pg.evaluate(f'MOT18.cap.region("{region}", {a})')
        await pg.wait_for_timeout(4000)
        info = await pg.evaluate('({len:WSC.w&&WSC.w.len, vw:WSC.vw, cam:WSC.cam, cw:document.querySelector("#cv").width, ch:document.querySelector("#cv").height})')
        print(info, errs[:3])
        await pg.screenshot(path=out)
        await b.close()
asyncio.run(main(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5] if len(sys.argv)>5 else '.45'))
