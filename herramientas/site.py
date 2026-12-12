import asyncio, pathlib, mimetypes, sys, json
from playwright.async_api import async_playwright
ROOT = pathlib.Path('/root/w/web/mitopia-web')
ORI = 'http://mitopia.test'
async def serve(route):
    u = route.request.url.split('?')[0].split('#')[0]
    rel = u[len(ORI)+1:] or 'index.html'
    f = ROOT / rel
    if f.is_file():
        ct = mimetypes.guess_type(str(f))[0] or ('image/avif' if rel.endswith('.avif') else 'application/octet-stream')
        await route.fulfill(status=200, body=f.read_bytes(), headers={'content-type': ct})
    else:
        await route.fulfill(status=404, body=b'no')
async def nuevo(p, w=1280, h=800):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx = await b.new_context(viewport={'width': w, 'height': h}, service_workers='block')
    await ctx.route(ORI + '/**', serve)
    return b, ctx
