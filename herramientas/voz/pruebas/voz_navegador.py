"""Una sola voz, en el navegador: lo que el código arma mientras se juega también sigue la guía, y lo que se arregló se ve bien.

  lectura   abre todas las páginas, de visita y con cuenta, y pasa por el revisor lo que quedó escrito en ellas
  cosas     el anuncio del adviento, las rarezas, la Guía de estilo, el Mapa del sitio y el Libro de hallazgos

Uso:  python3 voz_navegador.py [--sitio <raíz>] [--capturas <carpeta>] [--solo lectura|cosas]
      CHROME=<ejecutable> si Chrome no está en /usr/bin/google-chrome. Necesita ``pip install playwright``.
"""
import argparse
import asyncio
import os
import pathlib
import re
import sys

from playwright.async_api import async_playwright

VOZ = pathlib.Path(__file__).resolve().parents[1]
sys.path[:0] = [str(VOZ), str(VOZ.parent / 'paquetes'), str(VOZ.parent / 'v256' / 'pruebas')]

import chrome_de_pruebas as chrome                   # noqa: E402  (después de poner las rutas)
from chrome_de_pruebas import Aparato, Chrome        # noqa: E402
from cambios import dato                             # noqa: E402
from comun.sitio import Sitio                        # noqa: E402
from pasos import mapa_del_sitio                     # noqa: E402
from reglas import guia                              # noqa: E402
from reglas.textos import de_html                    # noqa: E402

CELULAR, COMPUTADORA = 390, 1280
A_LA_VEZ = 3
FECHA = "(() => { const DeVerdad = Date, corre = new DeVerdad('%s').getTime() - DeVerdad.now(); window.Date = class extends DeVerdad { " \
        "constructor(...partes) { if (partes.length) super(...partes); else super(DeVerdad.now() + corre); } static now() { return DeVerdad.now() + corre; } }; })();"
# Una partida con días encima: lo guardado con fecha (banco, diario, cartas, hallazgos, secretos…) solo se lee si ya pasó algo.
CON_HISTORIA = '''partida => {
  const EL_DIA = '2026-12-13', clasico = partida.clasico;
  partida.coins = 1234567;
  partida.banco.libro.unshift({ t: Date.now(), tipo: 'interés', n: 25000, saldo: 125000, clasico: 1 });
  const viaje = clasico.m237 = clasico.m237 || {};
  viaje.hz = viaje.hz || {};
  for (const tierra of ['isla', ...Object.keys(MDAT.tierras)]) [0, 1, 2].forEach(cual => { viaje.hz[tierra + '-' + cual] = EL_DIA; });
  viaje.cartas = [{ de: 'Ziggy', d: EL_DIA, txt: 'Te extrañé.', reg: 'mp' }];
  clasico.diario = [[EL_DIA, ['Llegué a mi nuevo hogar.']]];
}'''
SIN_CUENTA = 'localStorage.removeItem("mitopia_sesion"); localStorage.removeItem("mitopia_clasico_sesion");'

fallos: list[str] = []


def revisa(que: str, bien, visto='') -> None:
    print(('bien  ' if bien else 'MAL   ') + que + ('' if bien else ' · se vio: %s' % (visto,)))
    if not bien:
        fallos.append(que)


async def lectura(lanzado: Chrome, sitio: Sitio, _) -> None:
    """Pasa por el revisor el documento ya armado: así también se leen las frases que el portal une al momento."""
    reglas = guia.lee(dato('guia'))
    for quien in ('con cuenta', 'de visita'):
        cola, halladas, leidos = list(mapa_del_sitio.las_que_se_visitan(sitio)), [], 0

        async def obrero() -> None:
            nonlocal leidos
            aparato = await lanzado.aparato(COMPUTADORA)
            if quien == 'con cuenta':
                await aparato.abre('ayuda.html')
                await aparato.cambia_la_partida(CON_HISTORIA)
            else:
                await aparato.contexto.add_init_script(SIN_CUENTA)
            while cola:
                archivo = cola.pop()
                await aparato.pagina.goto(chrome.ORIGEN + '/' + archivo)
                await aparato.pagina.wait_for_timeout(700)
                await aparato.pagina.wait_for_load_state()
                armada = await aparato.pagina.evaluate("document.querySelectorAll('script, style').forEach(uno => uno.remove()); document.documentElement.outerHTML")
                textos = de_html(re.sub('&nbsp;', '\u00a0', armada))
                leidos += len(textos)
                halladas.extend(map(str, guia.fallas(archivo, re.sub('&nbsp;', '\u00a0', armada), textos, reglas)))
            await aparato.cierra()

        await asyncio.gather(*(obrero() for _ in range(A_LA_VEZ)))
        revisa('%s, los %d textos que se leen siguen la guía' % (quien, leidos), not halladas, '\n      '.join(sorted(set(halladas))))


async def _captura(aparato: Aparato, carpeta: pathlib.Path | None, nombre: str) -> None:
    if carpeta:
        carpeta.mkdir(parents=True, exist_ok=True)
        await aparato.pagina.screenshot(path=str(carpeta / ('%s-%s.png' % (nombre, 'celular' if aparato.es_celular else 'computadora'))), full_page=True)


async def _cabe(aparato: Aparato, donde: str) -> None:
    sobra = await aparato.pagina.evaluate('document.documentElement.scrollWidth - innerWidth')
    revisa('%s cabe a lo ancho en %d px' % (donde, aparato.ancho), sobra <= 0, sobra)


async def cosas(lanzado: Chrome, sitio: Sitio, capturas: pathlib.Path | None) -> None:
    for ancho in (COMPUTADORA, CELULAR):
        en = 'en %d px, ' % ancho

        for dia, seve in (('2026-12-10', 'Calendario de adviento'), ('2026-12-27', 'Calendario de Mitopía')):
            aparato = await lanzado.aparato(ancho, antes_de_cargar=FECHA % (dia + 'T12:00:00'))
            await aparato.abre('index.html')
            a_la_vista = await aparato.pagina.locator('.baldosa.en-adviento, .baldosa.sin-adviento').evaluate_all(
                'baldosas => baldosas.filter(una => una.offsetParent).map(una => una.textContent)')
            revisa(en + 'el %s la portada anuncia «%s» y nada más' % (dia, seve), len(a_la_vista) == 1 and a_la_vista[0].startswith(seve), a_la_vista)
            cuando = (await aparato.pagina.locator('.noticia time').first.text_content()).replace('\u00a0', ' ')
            revisa(en + 'una noticia dice cuándo salió con palabras', re.fullmatch(r'\d+ de [a-z]+(?: de \d{4})?, \d+:\d\d [ap]\. m\.', cuando), cuando)
            await _captura(aparato, capturas, 'portada-' + dia)
            await aparato.cierra()

        aparato = await lanzado.aparato(ancho)
        await aparato.abre('ayuda.html')
        await aparato.cambia_la_partida(CON_HISTORIA)
        await aparato.abre('acerca.html?hoja=estilo')
        revisa(en + 'la Guía de estilo enseña diez reglas con su ejemplo', await aparato.pagina.locator('.como-habla > li:has(b):has(p):has(q)').count() == 10)
        encimadas = await aparato.pagina.locator('.como-habla > li').evaluate_all('''tarjetas => tarjetas.filter(una => {
            const cajas = [...una.children].map(parte => parte.getBoundingClientRect()), suya = una.getBoundingClientRect();
            return cajas.some((caja, lugar) => caja.right > suya.right || caja.bottom > suya.bottom || (lugar && caja.top < cajas[lugar - 1].bottom - 1)); }).map(una => una.textContent)''')
        revisa(en + 'ninguna regla se encima ni se sale de su tarjeta', not encimadas, encimadas)
        await _cabe(aparato, 'la Guía de estilo')
        await _captura(aparato, capturas, 'estilo')

        await aparato.abre('sitio.html')
        temas = await aparato.pagina.locator('main .caja h2').all_text_contents()
        esperados = [tema['titulo'] for lugar in ('antes_de_los_lugares', 'despues_de_los_lugares') for tema in mapa_del_sitio.datos.lee('mapa-del-sitio')[lugar]]
        revisa(en + 'el Mapa del sitio trae todos sus temas', set(esperados) <= set(temas), sorted(set(esperados) - set(temas)))
        await _cabe(aparato, 'el Mapa del sitio')
        await _captura(aparato, capturas, 'mapa-del-sitio')

        await aparato.abre('cuaderno.html?hoja=hallazgos')
        titulos = await aparato.pagina.locator('.hz237 h2').evaluate_all('titulos => titulos.map(uno => [uno, uno.querySelector("a")].map(parte => getComputedStyle(parte).color))')
        revisa(en + 'los títulos del Libro de hallazgos se leen como los demás', titulos and all(franja == enlace for franja, enlace in titulos), titulos[:1])
        await _captura(aparato, capturas, 'hallazgos')

        await aparato.abre('mochila.html')
        de_cada_una = await aparato.pagina.evaluate('''() => Object.fromEntries(Object.entries(MDAT.acc).map(([id, pieza]) => [pieza[3], id]))''')
        for rareza in ('Normal', 'Muy raro', 'Súper raro', 'Legendario'):
            await aparato.pagina.goto('%s/mochila.html?dlg=ok&t=acc&id=%s' % (chrome.ORIGEN, de_cada_una[rareza]))
            etiqueta = aparato.pagina.locator('.dlg .etq-rz238')
            await etiqueta.wait_for()
            revisa(en + 'al comprar un objeto %s, la tarjeta dice eso mismo' % rareza, await etiqueta.text_content() == rareza, await etiqueta.text_content())
        await _captura(aparato, capturas, 'tarjeta-de-rareza')
        revisa(en + 'sin errores ni archivos que falten', not aparato.errores and not aparato.faltan, aparato.errores + aparato.faltan)
        await aparato.cierra()


PARTES = {'lectura': lectura, 'cosas': cosas}


async def corre(opciones) -> None:
    raiz = pathlib.Path(opciones.sitio).resolve()
    chrome.sirve_el_sitio(raiz)
    async with async_playwright() as automata:
        navegador = await automata.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-proxy-server'])
        for nombre, parte in PARTES.items():
            if opciones.solo in (None, nombre):
                await parte(Chrome(navegador), Sitio(str(raiz)), pathlib.Path(opciones.capturas) if opciones.capturas else None)
        await navegador.close()


if __name__ == '__main__':
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('--sitio', default=str(VOZ.parents[1]))
    argumentos.add_argument('--capturas')
    argumentos.add_argument('--solo', choices=PARTES)
    asyncio.run(corre(argumentos.parse_args()))
    print('todo bien' if not fallos else '%d fallas' % len(fallos))
    sys.exit(bool(fallos))
