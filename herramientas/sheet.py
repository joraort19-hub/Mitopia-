"""Renders a contact sheet of Mitopía engine drawings for visual review.
usage: python3 sheet.py out.png expr.js [page_path]
"""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path('/root/w/web/mitopia-web')

async def main(out, expr, page_path, w=1600):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': w, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto((ROOT / page_path).as_uri() + '?modo=captura')
        await pg.wait_for_timeout(2500)
        html = await pg.evaluate(expr)
        pg2 = await b.new_page(viewport={'width': w, 'height': 900})
        await pg2.set_content('<html><body style="margin:0;background:#fff8ef;font:12px sans-serif">' + html + '</body></html>')
        await pg2.wait_for_timeout(500)
        await pg2.screenshot(path=out, full_page=True)
        print('errors:', errs[:5])
        await b.close()

asyncio.run(main(sys.argv[1], open(sys.argv[2]).read(), sys.argv[3] if len(sys.argv) > 3 else 'motor/arte.html'))
