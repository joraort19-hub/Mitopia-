"""Las palancas de la economía y el libro del día, del lado de quien juega.

Qué deja este paso en el sitio:
 1. El portal, bloque ``portal/src/economia/libro.js``: de ahí salen el interés del banco, su máximo, los premios de las
    ruedas y el premio doble. Antes cada número estaba escrito donde se usaba (tres veces el interés, siete los premios).
 2. El libro del día: al guardar una partida se anota cuánto ganó y gastó, y en qué parte de Mitopía
    (``datos/origenes.json``). De ahí sale el tablero de la pestaña Economía.
 3. en-linea.js: los premios de JROV se anotan aparte en el libro, y el libro por sí solo no hace subir la partida.
 4. calculadora.html y rueda.html dicen los números que valen hoy.

``datos/palancas.json`` son los números de fábrica, los mismos que ``mitopia_ajuste`` en el servidor
(``pruebas/prueba_datos.py`` revisa que coincidan). El tope diario de los juegos y su premio doble viven en el medidor
(``herramientas/portal/src/economia/medidor.js``).

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import parches
from comun.sitio import Sitio

EN_LINEA: tuple[parches.Cambio, ...] = (
    ('los premios de JROV se anotan aparte', '          S.last = Date.now(); M().escribe(L.uid, S);', '          M().anota(S, "premios"); S.last = Date.now(); M().escribe(L.uid, S);'),
    # El libro se deduce de lo demás. Si contara como un cambio, abrir una página en un dispositivo haría que la nube
    # tirara lo que otro está por subir.
    ('el libro solo no hace que la partida suba', 'hambre, hora del último guardado) */', 'hambre, hora del último guardado, libro del día) */'),
    ('el libro queda fuera de la huella', 'delete c.last; delete c.firma; delete c._f;', 'delete c.last; delete c.firma; delete c._f; delete c.libro;'),
)
EN_LA_CALCULADORA = ('El banco paga 1 % diario, hasta 50,000 Mitopuntos por día.', 'El banco paga <span id="interes-hoy">1 % diario, hasta 50,000 Mitopuntos por día</span>.')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('en-linea.js', lambda texto: parches.aplica_cambios(texto, EN_LINEA))
    sitio.cambia('calculadora.html', lambda pagina: parches.reemplaza(pagina, *EN_LA_CALCULADORA))
    print('economía: palancas, premio doble en las ruedas y libro del día')
