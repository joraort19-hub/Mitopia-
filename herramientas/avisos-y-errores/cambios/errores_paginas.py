"""Cargas y errores con salida (P15), en las páginas, pref.js, la hoja de estilo y la copia sin conexión."""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

# ---------- páginas ----------

# Las páginas que dibuja su propio guion guardan un hueco para la espera. Se reconocen por lo que decían.
CARGANDO, HUECO = '<p class="centro">Cargando…</p>', '<div data-espera></div>'

PERDIDA = (
    '<div id="perdida-dyn"></div><div class="vacio"><span class="mo" style="--hoja:url(img/criaturas/m-nebulo.webp);--k:4;width:200px" role="img" aria-label="Mapachito"></span>'
    '<p>No encontramos la página que buscas. Quizá cambió de lugar o el enlace tiene un error.</p><p class="fila" style="justify-content:center">'
    '<a class="btn verde-b" href="index.html">Volver al inicio</a><a class="btn azul" href="mapa.html">Ver el mapa</a><a class="btn" href="sitio.html">Mapa del sitio</a></p></div>',
    '<div class="tarjeta-estado"><img class="te-dibujo" src="img/estados/perdida.webp" width="320" height="240" alt="Una criatura con un farol mira un poste lleno de flechas que apuntan a todos lados">'
    '<div class="te-dice"><p class="te-titulo">Este camino no llega a ningún lado</p><p class="te-texto">Quizá la página cambió de lugar o el enlace tiene un error.</p>'
    '<p class="te-salidas"><a class="btn verde-b" href="mapa.html">Volver al mapa</a><a class="btn azul" href="index.html">Ir al inicio</a><a class="btn" href="buscar.html">Buscar en Mitopía</a></p></div></div>',
)
SIN_CONEXION = (
    '<div id="sinconexion-dyn"></div><p class="fila" style="justify-content:center"><button type="button" class="btn verde-b" id="reintenta">Reintentar</button>'
    '<a class="btn azul" href="index.html">Ir al inicio</a></p>',
    '<div data-espera="sin-senal"></div>',
)
# Dos recuadros dentro de otra página: los llena su guion, y si no llega, la página entera lo dice arriba.
RECUADROS = {
    'ajustes.html': ('id="pieles-dyn"><p>Cargando temas…</p></div>', 'id="pieles-dyn"></div>'),
    'reglamento.html': ('id="tus-reportes-dyn"><p class="nota">Cargando tus reportes…</p></div>', 'id="tus-reportes-dyn"></div>'),
}


def que_se_dibujan_solas(sitio: Sitio) -> list[str]:
    paginas = [pagina for pagina in sitio.archivos('*.html') if CARGANDO in sitio.lee(pagina) or HUECO in sitio.lee(pagina)]
    if not paginas:
        raise parches.ParcheNoAplica('ninguna página dice «Cargando…» ni guarda el hueco de la espera')
    return paginas


# ---------- pref.js ----------

ESPERA_DE_ANTES = (
    '/* v24.5 · el contenido espera invisible hasta que el portal lo dibuja (sin saltos); a los 3.2 s se muestra pase lo que pase */\n'
    '(function(){try{var h=document.documentElement;h.classList.add("cargando245");setTimeout(function(){h.classList.remove("cargando245")},3200)}catch(e){}})();\n'
)
ANTES_DE_LAS_PREFERENCIAS = '/* preferencias que se aplican antes de dibujar la página:'


def cambia_pref(texto: str) -> str:
    texto = parches.pon_bloque_antes(texto, ANTES_DE_LAS_PREFERENCIAS, 'estados', recurso('errores.pref.js'))
    return parches.quita(texto, ESPERA_DE_ANTES)


# ---------- hojas de estilo y copia sin conexión ----------

REGLAS_QUE_SALEN = (
    '.cargando{font:600 .95rem var(--red);color:#fff;text-align:center;padding:40px 12px}\n',
    '.err-cria{text-align:center;margin:8px 0 12px}\n',
    '.err-cria img{display:block;margin:0 auto 8px;height:auto;max-width:60vw}\n',
    '.mn-cargando{color:#5d5275}',                    # la espera del Centro de mando ya es la de todos
    ',html.noche .mn-cargando',
)
DESDE_LA_PRIMERA_VISITA = ('sin-conexion.html', 'img/estados/espera.webp', 'img/estados/falla.webp', 'img/estados/sin-senal.webp')


def cambia_lo_esencial(trabajador: str) -> str:
    def suma(esencial: list) -> None:
        esencial.extend(archivo for archivo in DESDE_LA_PRIMERA_VISITA if archivo not in esencial)
    return parches.cambia_tabla(trabajador, 'const ESENCIAL=', suma)


def cambia_la_hoja(hoja: str) -> str:
    for regla in REGLAS_QUE_SALEN:
        hoja = parches.quita(hoja, regla)
    return parches.pon_bloque(hoja, 'errores', recurso('errores.css'))
