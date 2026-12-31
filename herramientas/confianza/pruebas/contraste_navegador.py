"""Revisión en navegador · «Alto contraste»: los botones y los textos se leen, de día y de noche.

Mide el contraste entre la letra y el fondo liso que tiene detrás, con la fórmula de las pautas WCAG: hace falta 4.5 a 1.
Lo que va sobre una imagen o un degradado no se puede medir así y no se cuenta.

Necesita lo mismo que ``novedades_navegador.py``.

Uso:  python3 contraste_navegador.py
"""
import asyncio
import os
import sys

from playwright.async_api import async_playwright

from novedades_navegador import APARATOS, ORIGEN, fallos, revisa, sirve

PAGINAS = ('index.html', 'privacidad.html', 'terminos.html', 'ayuda.html?hoja=familias', 'noticias.html?hoja=novedades', 'noticias.html',
           'heraldo-2026-12.html', 'entrar.html', 'ajustes.html', 'ayuda.html', 'ayuda.html?hoja=reglamento')
MODOS = {'de día': ['contraste'], 'de noche': ['contraste', 'noche']}

LO_QUE_NO_SE_LEE = '''() => {
  const numeros = color => { const n = color.match(/[\\d.]+/g).map(Number); return color.startsWith('color(') ? [...n.slice(0, 3).map(x => x * 255), n[3] ?? 1] : [...n.slice(0, 3), n[3] ?? 1]; };
  const luz = color => { const [r, g, b] = color.slice(0, 3).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const fondoDe = caja => {                              // null si hay un dibujo detrás
    for (let una = caja; una; una = una.parentElement) {
      const estilo = getComputedStyle(una), color = numeros(estilo.backgroundColor);
      if (estilo.backgroundImage !== 'none') return null;
      if (color[3] > .9) return color;
    }
    return [255, 255, 255, 1];
  };
  const conTexto = [...document.querySelectorAll('body *')].filter(caja => caja.getClientRects().length && [...caja.childNodes].some(nodo => nodo.nodeType === 3 && nodo.data.trim()));
  return [...new Set(conTexto.flatMap(caja => {
    const fondo = fondoDe(caja);
    if (!fondo) return [];
    const a = luz(numeros(getComputedStyle(caja).color)), b = luz(fondo), razon = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    return razon < 4.5 ? [caja.tagName + '.' + caja.className + ' «' + caja.textContent.trim().slice(0, 30) + '» ' + razon.toFixed(1)] : [];
  }))];
}'''


async def principal() -> None:
    async with async_playwright() as playwright:
        navegador = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
                                                     args=['--no-proxy-server'])
        for aparato, opciones in APARATOS.items():
            contexto = await navegador.new_context(service_workers='block', reduced_motion='reduce', **opciones)
            await contexto.route('**/*', sirve)
            pagina = await contexto.new_page()
            for archivo in PAGINAS:
                await pagina.goto('%s/%s' % (ORIGEN, archivo))
                await pagina.wait_for_timeout(700)
                for modo, clases in MODOS.items():
                    await pagina.evaluate('clases => { const raiz = document.documentElement.classList; raiz.remove("noche"); raiz.add(...clases); }', clases)
                    await pagina.wait_for_timeout(400)
                    mal = await pagina.evaluate(LO_QUE_NO_SE_LEE)
                    revisa('%s: %s se lee en alto contraste, %s' % (aparato, archivo, modo), not mal, mal[:5])
            await contexto.close()
        await navegador.close()
    print('\n%s' % ('TODO BIEN' if not fallos else '%d fallos' % len(fallos)))
    sys.exit(bool(fallos))


if __name__ == '__main__':
    asyncio.run(principal())
