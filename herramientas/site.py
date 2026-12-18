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

# v25.1 · El portal solo ejecuta ?accion=… (y solo muestra ?aviso=…) cuando la visita viene de Mitopía misma.
# Las pruebas que abren esas direcciones directamente simulan el toque dentro del portal dejando el mismo pase
# que deja el portal al tocar un botón (con fecha siempre vigente, porque varias pruebas cambian el reloj de la página).
# Para probar la puerta de verdad: S.PASE = False antes de crear el contexto.
PASE = True
_PASE_JS = ("try{if(location.hostname==='%s'){var q=new URLSearchParams(location.search);"
            "if(q.get('accion'))sessionStorage.setItem('mitopia_paso251',JSON.stringify({p:location.pathname,a:q.get('accion'),t:9e15}));"
            "if(q.has('aviso'))sessionStorage.setItem('mitopia_paso251a',JSON.stringify({t:9e15}))}}catch(e){}") % ORI.split('//')[1]
from playwright.async_api import Browser as _Browser
_nuevo_contexto = _Browser.new_context
async def _contexto_con_pase(self, *a, **k):
    c = await _nuevo_contexto(self, *a, **k)
    if PASE: await c.add_init_script(_PASE_JS)
    return c
_Browser.new_context = _contexto_con_pase
