import sys, asyncio, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path('/root/w/web/mitopia-web')
async def main(expr):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page()
        await pg.goto((ROOT/'motor/arte.html').as_uri()+'?modo=captura')
        await pg.wait_for_timeout(2500)
        print(await pg.evaluate(expr))
        await b.close()
asyncio.run(main(sys.argv[1]))
